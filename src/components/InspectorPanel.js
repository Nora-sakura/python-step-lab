/**
 * 右栏中部：变量与执行状态监视器 (Visual Inspector)
 * - 标签盒子展示变量名、通俗类型、实时值，并对变动变量闪烁高亮
 * - 支持函数作用域分组：进入函数/方法时清晰区分「当前函数内变量」与「全局变量」
 * - 支持短一维列表「数组与指针格子视图」：下标编号 + 变动格子闪烁 + 常见指针标签（left/right/mid/i/j/slow/fast/min_idx/start/end）
 * - 支持自定义类对象展开、链表路径视图、二叉树层级视图、collections 中文标签与共享引用标注
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const POINTER_NAMES = new Set([
  'i', 'j', 'k',
  'left', 'right', 'mid',
  'slow', 'fast', 'min_idx',
  'start', 'end', 'l', 'r',
  'p1', 'p2',
]);

function getPointerBadgeClass(name) {
  if (name === 'left' || name === 'start' || name === 'slow' || name === 'i' || name === 'l' || name === 'p1') {
    return 'bg-blue-600 text-white';
  }
  if (name === 'right' || name === 'end' || name === 'fast' || name === 'j' || name === 'r' || name === 'p2') {
    return 'bg-rose-600 text-white';
  }
  if (name === 'mid' || name === 'min_idx' || name === 'k') {
    return 'bg-emerald-600 text-white';
  }
  return 'bg-indigo-600 text-white';
}

function typeBadgeClass(rawType, isCustomObj = false) {
  if (isCustomObj) return 'bg-cyan-100 text-cyan-800';
  switch (rawType) {
    case 'str':
      return 'bg-emerald-100 text-emerald-800';
    case 'int':
    case 'float':
      return 'bg-blue-100 text-blue-800';
    case 'bool':
      return 'bg-purple-100 text-purple-800';
    case 'list':
    case 'tuple':
    case 'dict':
    case 'set':
      return 'bg-amber-100 text-amber-800';
    case 'deque':
    case 'Counter':
    case 'defaultdict':
      return 'bg-violet-100 text-violet-800';
    case 'module':
    case 'type':
    case 'generator':
      return 'bg-indigo-100 text-indigo-800';
    default:
      return 'bg-slate-100 text-slate-700';
  }
}

function collectScopePointers(scopeVariables) {
  const pointers = [];
  for (const v of scopeVariables) {
    if (!POINTER_NAMES.has(v.name)) continue;
    let intVal = typeof v.intValue === 'number' ? v.intValue : null;
    if (intVal === null && v.rawType === 'int' && /^-?\d+$/.test(String(v.value || ''))) {
      intVal = Number(v.value);
    }
    if (intVal !== null && Number.isInteger(intVal)) {
      pointers.push({ name: v.name, index: intVal });
    }
  }
  return pointers;
}

function renderArrayGridBody(arrayMeta, scopePointers) {
  const items = arrayMeta.items || [];
  const changedSet = new Set(arrayMeta.changedIndices || []);

  // 仅映射落在当前数组合法下标范围内的指针
  const ptrsByIndex = new Map();
  let hasAnyPointer = false;
  let leftVal = null;
  let rightVal = null;

  for (const p of scopePointers) {
    if (p.index >= 0 && p.index < items.length) {
      hasAnyPointer = true;
      const list = ptrsByIndex.get(p.index) || [];
      list.push(p.name);
      ptrsByIndex.set(p.index, list);
      if (p.name === 'left' || p.name === 'start') leftVal = p.index;
      if (p.name === 'right' || p.name === 'end') rightVal = p.index;
    }
  }

  const hasWindowRange =
    leftVal !== null && rightVal !== null && leftVal <= rightVal;

  const cellsHtml = items
    .map((disp, idx) => {
      const isCellChanged = changedSet.has(idx);
      const cellPtrs = ptrsByIndex.get(idx) || [];
      const inWindow = hasWindowRange && idx >= leftVal && idx <= rightVal;

      const ptrTagsHtml = hasAnyPointer
        ? `<div class="min-h-[18px] flex flex-col items-center justify-end gap-0.5 mb-1">
            ${cellPtrs
              .map(
                (pName) =>
                  `<span class="px-1.5 py-0.2 rounded text-[9px] font-mono font-bold leading-tight shadow-2xs ${getPointerBadgeClass(pName)}">${escapeHtml(pName)}</span>`
              )
              .join('')}
          </div>`
        : '';

      const boxStyle = isCellChanged
        ? 'array-cell-changed border-amber-400 bg-amber-50 text-amber-950 font-bold'
        : inWindow
          ? 'border-sky-300 bg-sky-50/80 text-slate-900 font-semibold'
          : cellPtrs.length > 0
            ? 'border-indigo-300 bg-indigo-50/60 text-slate-900 font-semibold'
            : 'border-slate-200 bg-white text-slate-800 font-medium';

      return `
        <div class="flex flex-col items-center shrink-0">
          ${ptrTagsHtml}
          <div class="min-w-[36px] px-2 py-1.5 rounded-lg border font-mono text-xs text-center transition-all ${boxStyle}">
            ${escapeHtml(disp)}
          </div>
          <span class="mt-0.5 font-mono text-[10px] ${
            cellPtrs.length > 0 ? 'text-indigo-600 font-bold' : 'text-slate-400'
          }">${idx}</span>
        </div>
      `;
    })
    .join('');

  return `
    <div class="rounded-lg bg-slate-50/90 border border-slate-200/80 px-2.5 py-2 overflow-x-auto custom-scroll">
      <div class="flex items-end gap-1.5 min-w-max">
        ${cellsHtml}
      </div>
    </div>
  `;
}

function renderStructureView(structureMeta) {
  if (!structureMeta) return '';
  if (structureMeta.kind === 'linked_list') {
    return `
      <div class="mb-1.5 rounded-lg bg-violet-50/80 border border-violet-200 px-2.5 py-2">
        <div class="flex items-center justify-between gap-2 text-[10px] font-semibold text-violet-800 mb-1">
          <span>🚂 链表结构路径</span>
          ${
            structureMeta.hasCycle
              ? '<span class="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700">检测到循环引用</span>'
              : ''
          }
        </div>
        <div class="font-mono text-xs text-violet-950 break-all leading-relaxed">${escapeHtml(structureMeta.chainText || '')}</div>
      </div>
    `;
  }

  if (structureMeta.kind === 'binary_tree') {
    const lines = structureMeta.treeLines || [];
    return `
      <div class="mb-1.5 rounded-lg bg-emerald-50/75 border border-emerald-200 px-2.5 py-2">
        <div class="flex items-center justify-between gap-2 text-[10px] font-semibold text-emerald-800 mb-1">
          <span>🌳 二叉树层级视图</span>
          ${
            structureMeta.hasCycle
              ? '<span class="px-1.5 py-0.2 rounded bg-rose-100 text-rose-700">检测到循环引用</span>'
              : ''
          }
        </div>
        <pre class="font-mono text-[11px] text-emerald-950 whitespace-pre overflow-x-auto leading-snug">${escapeHtml(lines.join('\n'))}</pre>
      </div>
    `;
  }

  return '';
}

function renderObjectBody(objMeta) {
  const attrs = objMeta.attrs || [];
  const changedSet = new Set(objMeta.changedAttrs || []);
  const structureHtml = renderStructureView(objMeta.structureMeta);

  if (!attrs.length) {
    return `
      ${structureHtml}
      <div class="text-[11px] text-slate-400 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 font-mono">
        ${escapeHtml(objMeta.className)} { 暂无实例属性 }
      </div>
    `;
  }

  const rowsHtml = attrs
    .map((attr) => {
      const isAttrChanged = changedSet.has(attr.key);
      return `
        <div class="flex items-center justify-between gap-2 px-2 py-1 rounded-md border ${
          isAttrChanged
            ? 'bg-amber-50 border-amber-300'
            : 'bg-white border-slate-100'
        }">
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="font-mono text-[11px] font-semibold text-cyan-800">.${escapeHtml(attr.key)}</span>
            ${
              isAttrChanged
                ? '<span class="text-[9px] font-semibold px-1 py-0.2 rounded bg-amber-200 text-amber-900">更新</span>'
                : ''
            }
          </div>
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="font-mono text-xs text-slate-800 truncate">${escapeHtml(attr.value)}</span>
            <span class="text-[10px] text-slate-400 shrink-0">${escapeHtml(attr.rawType)}</span>
          </div>
        </div>
      `;
    })
    .join('');

  return `
    ${structureHtml}
    <div class="rounded-lg bg-cyan-50/40 border border-cyan-200/70 p-2 space-y-1">
      <div class="text-[10px] font-semibold text-cyan-800 flex items-center justify-between">
        <span>🧩 ${escapeHtml(objMeta.className)} 实例属性</span>
        <span class="font-mono text-cyan-600">${attrs.length} 项</span>
      </div>
      <div class="space-y-1">${rowsHtml}</div>
    </div>
  `;
}

function buildSharedRefMap(variables) {
  const idToNames = new Map();
  for (const v of variables) {
    if (!v.objId) continue;
    const list = idToNames.get(v.objId) || [];
    if (!list.includes(v.name)) list.push(v.name);
    idToNames.set(v.objId, list);
  }
  return idToNames;
}

function renderVarCard(v, sharedRefMap, scopePointers) {
  const isCustomObj = Boolean(v.objectMeta);
  const isArrayGrid = Boolean(v.arrayMeta && Array.isArray(v.arrayMeta.items) && v.arrayMeta.items.length > 0);
  const highlightClass = v.changed
    ? 'var-card-changed border-amber-300 bg-amber-50/40'
    : 'border-slate-200 bg-white';
  const changeTag = v.changed
    ? `<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-amber-200 text-amber-900">${
        v.isNew ? '新建盒子' : '值已更新'
      }</span>`
    : '';
  const selfTag =
    v.name === 'self' && isCustomObj
      ? '<span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-cyan-600 text-white">当前对象</span>'
      : '';

  const peers = v.objId ? (sharedRefMap.get(v.objId) || []).filter((n) => n !== v.name && n !== 'self') : [];
  const sharedTag =
    peers.length > 0 && v.name !== 'self'
      ? `<span class="text-[10px] font-medium px-1.5 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200" title="指向内存里的同一个对象">🔗 与 ${escapeHtml(peers.slice(0, 2).join('/'))} 共用</span>`
      : '';

  let bodyHtml = '';
  if (isCustomObj) {
    bodyHtml = renderObjectBody(v.objectMeta);
  } else if (isArrayGrid) {
    bodyHtml = renderArrayGridBody(v.arrayMeta, scopePointers);
  } else {
    bodyHtml = `
      <div class="font-mono text-[13px] text-slate-800 bg-slate-50 border border-slate-100 rounded-lg px-2.5 py-1.5 break-all">
        ${escapeHtml(v.value)}
      </div>
    `;
  }

  return `
    <div class="rounded-xl border p-2.5 transition-all ${highlightClass}">
      <div class="flex items-center justify-between gap-2 mb-1.5 flex-wrap">
        <div class="flex items-center gap-1.5 min-w-0 flex-wrap">
          <span class="px-1.5 py-0.5 rounded bg-slate-800 text-white font-mono text-xs font-semibold truncate">${escapeHtml(v.name)}</span>
          ${selfTag}
          ${changeTag}
          ${sharedTag}
        </div>
        <span class="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0 ${typeBadgeClass(v.rawType, isCustomObj)}">
          ${escapeHtml(v.friendlyType)}
        </span>
      </div>
      ${bodyHtml}
    </div>
  `;
}

export function renderInspectorPanel({
  container,
  badgeEl,
  variables = [],
  hasExecuted = false,
  traceStepInfo = null,
}) {
  if (!container) return;

  const activeScope = traceStepInfo?.activeScope || null;
  const localVars = variables.filter((v) => v.scope === 'local');
  const globalVars = variables.filter((v) => v.scope !== 'local');
  const sharedRefMap = buildSharedRefMap(variables);

  const localPointers = collectScopePointers(localVars);
  const globalPointers = collectScopePointers(globalVars);

  if (badgeEl) {
    badgeEl.textContent = activeScope
      ? `局部 ${localVars.length} / 全局 ${globalVars.length}`
      : `${variables.length} 个变量`;
  }

  if (!variables.length && !activeScope) {
    container.innerHTML = `
      <div class="text-xs text-slate-400 py-4 text-center leading-relaxed">
        ${
          hasExecuted
            ? '当前代码里还没有创建变量盒子。<br/>（用到 <code class="font-mono text-slate-600">名称 = 值</code> 时，变量会立刻出现在这里）'
            : '运行代码或开启「单步跟踪」后，<br/>内存中所有变量的实时值和变化都会以标签盒子展示在这里。'
        }
      </div>
    `;
    return;
  }

  const headerTip = traceStepInfo
    ? `<div class="text-[11px] text-indigo-700 mb-2 flex items-center justify-between gap-2">
        <span>执行完第 <strong>${traceStepInfo.lineno}</strong> 行后的内存快照：</span>
        ${
          activeScope
            ? `<span class="px-1.5 py-0.5 rounded bg-indigo-100 text-indigo-800 font-mono text-[10px] font-semibold">函数 ${escapeHtml(activeScope)}() 内</span>`
            : ''
        }
      </div>`
    : '';

  if (activeScope) {
    const localSectionHtml = `
      <div class="rounded-xl border border-indigo-200 bg-indigo-50/45 p-2 space-y-2">
        <div class="flex items-center justify-between px-1">
          <span class="text-[11px] font-bold text-indigo-800">📦 当前函数内变量（${escapeHtml(activeScope)}）</span>
          <span class="text-[10px] text-indigo-600 font-medium">仅函数内部可见</span>
        </div>
        ${
          localVars.length
            ? `<div class="grid grid-cols-1 gap-2">${localVars.map((v) => renderVarCard(v, sharedRefMap, localPointers)).join('')}</div>`
            : '<div class="text-[11px] text-indigo-500/80 text-center py-2">该函数内暂未创建局部变量</div>'
        }
      </div>
    `;

    const globalSectionHtml = `
      <div class="rounded-xl border border-slate-200 bg-slate-50/60 p-2 space-y-2">
        <div class="flex items-center justify-between px-1">
          <span class="text-[11px] font-bold text-slate-700">🌐 全局变量（函数外部）</span>
          <span class="text-[10px] text-slate-500 font-medium">${globalVars.length} 个</span>
        </div>
        ${
          globalVars.length
            ? `<div class="grid grid-cols-1 gap-2">${globalVars.map((v) => renderVarCard(v, sharedRefMap, globalPointers)).join('')}</div>`
            : '<div class="text-[11px] text-slate-400 text-center py-1.5">暂无全局变量</div>'
        }
      </div>
    `;

    container.innerHTML = `${headerTip}<div class="space-y-2.5">${localSectionHtml}${globalSectionHtml}</div>`;
    return;
  }

  container.innerHTML = `${headerTip}<div class="grid grid-cols-1 gap-2">${variables.map((v) => renderVarCard(v, sharedRefMap, globalPointers)).join('')}</div>`;
}
