/**
 * 右栏新增：虚拟文件沙盒 (Files) 面板
 * - 扫描 Pyodide /workspace 工作目录，展示所有文件与大小
 * - 点击任意文件名直接展开/收起纯文本预览
 * - 支持一键“重置本节预置文件”
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} B`;
  return `${(n / 1024).toFixed(1)} KB`;
}

export function renderFileSandboxPanel({
  container,
  badgeEl,
  files = [],
  selectedFileName = null,
  hasPresetFiles = false,
  onSelectFile,
}) {
  if (!container) return;

  if (badgeEl) {
    badgeEl.textContent = `${files.length} 个文件`;
  }

  if (!files.length) {
    container.innerHTML = `
      <div class="text-xs text-slate-400 py-3 text-center leading-relaxed">
        当前 <code class="font-mono text-slate-500">/workspace</code> 暂无文件。<br/>
        用 <code class="font-mono text-slate-500">with open(...)</code> 创建或写入文件后，会立刻显示在这里供预览。
      </div>
    `;
    return;
  }

  const activeFile = files.find((f) => f.name === selectedFileName) || null;

  const listHtml = files
    .map((f) => {
      const isSelected = activeFile && activeFile.name === f.name;
      return `
        <button
          type="button"
          data-sandbox-file="${escapeHtml(f.name)}"
          class="w-full text-left px-2.5 py-1.5 rounded-lg border flex items-center justify-between gap-2 transition-colors ${
            isSelected
              ? 'border-teal-300 bg-teal-50/80 text-teal-900'
              : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
          }"
        >
          <div class="flex items-center gap-1.5 min-w-0">
            <span class="text-xs shrink-0">${isSelected ? '📂' : '📄'}</span>
            <span class="font-mono text-xs font-semibold truncate">${escapeHtml(f.name)}</span>
            <span class="text-[10px] px-1.5 py-0.2 rounded-full shrink-0 ${
              f.isPreset
                ? 'bg-sky-100 text-sky-700'
                : 'bg-emerald-100 text-emerald-700'
            }">${f.isPreset ? '预置' : '产出'}</span>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <span class="font-mono text-[11px] text-slate-400">${formatBytes(f.size)}</span>
            <span class="text-[11px] ${isSelected ? 'text-teal-700 font-medium' : 'text-slate-400'}">${isSelected ? '收起' : '预览'}</span>
          </div>
        </button>
      `;
    })
    .join('');

  const previewHtml = activeFile
    ? `
      <div class="mt-2 rounded-lg border border-teal-200 bg-slate-50 overflow-hidden">
        <div class="px-2.5 py-1 bg-teal-50/90 border-b border-teal-200/80 flex items-center justify-between text-[11px] text-teal-800">
          <span class="font-mono font-semibold">/workspace/${escapeHtml(activeFile.name)}</span>
          <span class="font-mono">${formatBytes(activeFile.size)}</span>
        </div>
        <pre class="p-2.5 font-mono text-xs text-slate-800 whitespace-pre-wrap break-all max-h-[170px] overflow-y-auto custom-scroll leading-relaxed">${
          activeFile.content ? escapeHtml(activeFile.content) : '<span class="text-slate-400 italic">（空文件）</span>'
        }</pre>
      </div>
    `
    : `<div class="mt-1.5 text-[11px] text-slate-400 text-center">${
        hasPresetFiles ? '点击上方文件名可立刻查看本节预置或新写入的文本内容' : '点击上方任意文件名展开预览文本内容'
      }</div>`;

  container.innerHTML = `<div class="space-y-1.5">${listHtml}</div>${previewHtml}`;

  container.querySelectorAll('[data-sandbox-file]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const fname = btn.getAttribute('data-sandbox-file');
      onSelectFile(selectedFileName === fname ? null : fname);
    });
  });
}
