/**
 * 中栏上半区：精简教学卡组件
 * - 一句话看懂
 * - 3 步任务切换 Tab：[1. 跟着跑示例] / [2. 改一改实验] / [3. 举一反三闯关]
 * - 逐行点击解剖区（并可与单步跟踪高亮联动）
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const TABS = [
  { key: 'example', label: '1. 跟着跑示例' },
  { key: 'tweak', label: '2. 改一改实验' },
  { key: 'challenge', label: '3. 举一反三闯关' },
];

function statusLabel(status) {
  if (status === 'completed') {
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-700">✓ 已通关</span>';
  }
  if (status === 'in_progress') {
    return '<span class="px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800">● 进行中</span>';
  }
  return '<span class="px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-500">未开始</span>';
}

export function renderLessonPanel({
  container,
  lesson,
  moduleTitle,
  status,
  activeTab,
  selectedAnatomyLine,
  traceActiveLine,
  solutionVisible,
  onSwitchTab,
  onSelectAnatomyLine,
  onLoadExampleCode,
  onLoadStarterCode,
  onToggleSolution,
  onCopySolutionToEditor,
}) {
  if (!container || !lesson) return;

  const exampleLines = lesson.exampleCode.split('\n');
  const activeLine = traceActiveLine || selectedAnatomyLine || 1;
  const lineExpObj =
    lesson.lineExplanations.find((item) => item.line === activeLine) ||
    lesson.lineExplanations[0];

  const tabsHtml = TABS.map((t) => {
    const isCurrent = activeTab === t.key;
    return `
      <button
        type="button"
        data-tab-key="${t.key}"
        class="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
          isCurrent
            ? 'bg-brand-600 text-white shadow-xs'
            : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
        }"
      >
        ${t.label}
      </button>
    `;
  }).join('');

  let tabBodyHtml = '';

  if (activeTab === 'example') {
    const codeRowsHtml = exampleLines
      .map((lineText, idx) => {
        const lineNo = idx + 1;
        const isTrace = traceActiveLine === lineNo;
        const isSelected = !traceActiveLine && activeLine === lineNo;
        const rowClass = isTrace
          ? 'anatomy-line-trace'
          : isSelected
            ? 'anatomy-line-active'
            : '';

        return `
          <button
            type="button"
            data-anatomy-line="${lineNo}"
            class="anatomy-line w-full text-left flex items-baseline gap-3 px-3 py-1.5 font-mono text-[13px] border-b border-slate-100 last:border-b-0 ${rowClass}"
          >
            <span class="w-5 text-right text-[11px] text-slate-400 shrink-0 select-none">${lineNo}</span>
            <code class="text-slate-800 whitespace-pre flex-1">${escapeHtml(lineText || ' ')}</code>
            <span class="text-[11px] ${
              isTrace
                ? 'text-amber-700 font-semibold'
                : isSelected
                  ? 'text-brand-600 font-medium'
                  : 'text-slate-300'
            } shrink-0">${isTrace ? '正在执行' : isSelected ? '查看中' : '点我看作用'}</span>
          </button>
        `;
      })
      .join('');

    tabBodyHtml = `
      <div class="space-y-2.5">
        <div class="flex items-center justify-between gap-2">
          <div class="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
            <span>逐行解剖区</span>
            <span class="font-normal text-slate-400">（点击任意一行代码，立刻看这行干了什么）</span>
          </div>
          <button
            type="button"
            id="btn-load-example"
            class="text-xs text-brand-600 hover:text-brand-700 font-medium hover:underline shrink-0"
          >
            载入示例代码到编辑器
          </button>
        </div>

        <div class="rounded-xl border border-slate-200 bg-white overflow-hidden">
          ${codeRowsHtml}
        </div>

        <div class="rounded-xl bg-brand-50/80 border border-brand-200/80 px-3.5 py-2.5">
          <div class="flex items-center gap-2 mb-1">
            <span class="px-1.5 py-0.5 rounded bg-brand-600 text-white font-mono text-[11px] font-semibold">
              第 ${lineExpObj?.line || activeLine} 行作用
            </span>
            ${
              traceActiveLine
                ? '<span class="text-[11px] text-amber-700 font-medium">（已自动跟随单步执行高亮）</span>'
                : ''
            }
          </div>
          <p class="text-[13px] text-slate-700 leading-relaxed">${escapeHtml(lineExpObj?.text || '点击上方代码行查看解释。')}</p>
        </div>
      </div>
    `;
  } else if (activeTab === 'tweak') {
    tabBodyHtml = `
      <div class="space-y-3">
        <div class="rounded-xl border border-indigo-200 bg-indigo-50/60 p-3.5">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-xs font-semibold text-indigo-800">🧪 动手改一改</span>
            <button
              type="button"
              id="btn-reset-to-example"
              class="text-xs text-indigo-600 hover:text-indigo-800 hover:underline font-medium"
            >
              恢复原始示例代码
            </button>
          </div>
          <p class="text-[13px] text-slate-700 leading-relaxed">${escapeHtml(lesson.tweakTask.instruction)}</p>
        </div>

        <div class="rounded-xl border border-amber-200 bg-amberSoft-50 p-3.5">
          <div class="text-xs font-semibold text-amber-800 mb-1">👀 改完运行后，留意观察</div>
          <p class="text-[13px] text-amber-950/90 leading-relaxed">${escapeHtml(lesson.tweakTask.observeQuestion)}</p>
        </div>
      </div>
    `;
  } else if (activeTab === 'challenge') {
    const ch = lesson.challenge;
    const reqListHtml = (ch.requirements || [])
      .map(
        (req) => `
        <li class="flex items-start gap-2 text-[13px] text-slate-700">
          <span class="text-mint-600 font-bold mt-0.5">•</span>
          <span>${escapeHtml(req)}</span>
        </li>`
      )
      .join('');

    tabBodyHtml = `
      <div class="space-y-3">
        <div class="rounded-xl border border-emerald-200 bg-mint-50/60 p-3.5">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <span class="text-xs font-semibold text-emerald-800">🎯 实战场景：${escapeHtml(ch.title || '举一反三闯关')}</span>
            <button
              type="button"
              id="btn-load-starter"
              class="text-xs text-emerald-700 hover:text-emerald-900 hover:underline font-medium"
            >
              恢复闯关初始框架
            </button>
          </div>
          <p class="text-[13px] text-slate-800 leading-relaxed">${escapeHtml(ch.scenario)}</p>
          ${reqListHtml ? `<ul class="mt-2.5 pt-2.5 border-t border-emerald-200/70 space-y-1">${reqListHtml}</ul>` : ''}
        </div>

        <div class="flex items-center justify-between gap-2 text-xs text-slate-500">
          <span>卡壳了？可点编辑器上方「💡 分步提示」逐条看线索，写好后点右侧「✓ 提交闯关判题」。</span>
          <button
            type="button"
            id="btn-toggle-solution"
            class="shrink-0 px-2.5 py-1 rounded-md border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 font-medium"
          >
            ${solutionVisible ? '收起参考答案' : '查看参考答案'}
          </button>
        </div>

        ${
          solutionVisible
            ? `
            <div class="rounded-xl border border-slate-200 bg-slate-50 p-3">
              <div class="flex items-center justify-between mb-1.5">
                <span class="text-xs font-semibold text-slate-600">参考答案（建议先自己敲一遍理解）</span>
                <button type="button" id="btn-copy-solution" class="text-xs text-brand-600 hover:underline font-medium">
                  填入下方编辑器试试
                </button>
              </div>
              <pre class="font-mono text-xs text-slate-800 bg-white border border-slate-200 rounded-lg p-2.5 overflow-x-auto leading-relaxed">${escapeHtml(ch.solution)}</pre>
            </div>
          `
            : ''
        }
      </div>
    `;
  }

  container.innerHTML = `
    <div class="space-y-3">
      <!-- 标题行 -->
      <div class="flex items-start justify-between gap-2">
        <div class="min-w-0">
          <div class="text-[11px] font-medium text-slate-400">${escapeHtml(moduleTitle)}</div>
          <h2 class="text-base font-bold text-slate-900 leading-snug mt-0.5">
            <span class="font-mono text-brand-600 mr-1">${escapeHtml(lesson.code)}</span>
            ${escapeHtml(lesson.title)}
          </h2>
        </div>
        <div class="shrink-0 pt-0.5">${statusLabel(status)}</div>
      </div>

      <!-- 一句话看懂 -->
      <div class="rounded-xl bg-slate-50 border border-slate-200/90 px-3.5 py-2.5">
        <div class="text-[11px] font-semibold text-slate-500 uppercase tracking-wide mb-0.5">一句话看懂</div>
        <p class="text-[13.5px] text-slate-800 leading-relaxed">${escapeHtml(lesson.coreConcept)}</p>
      </div>

      <!-- 三步切换 Tab -->
      <div class="flex items-center gap-1.5 flex-wrap pt-0.5">
        ${tabsHtml}
      </div>

      <!-- 当前 Tab 内容 -->
      <div>${tabBodyHtml}</div>
    </div>
  `;

  container.querySelectorAll('[data-tab-key]').forEach((btn) => {
    btn.addEventListener('click', () => onSwitchTab(btn.getAttribute('data-tab-key')));
  });

  container.querySelectorAll('[data-anatomy-line]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectAnatomyLine(Number(btn.getAttribute('data-anatomy-line')));
    });
  });

  container.querySelector('#btn-load-example')?.addEventListener('click', onLoadExampleCode);
  container.querySelector('#btn-reset-to-example')?.addEventListener('click', onLoadExampleCode);
  container.querySelector('#btn-load-starter')?.addEventListener('click', onLoadStarterCode);
  container.querySelector('#btn-toggle-solution')?.addEventListener('click', onToggleSolution);
  container.querySelector('#btn-copy-solution')?.addEventListener('click', onCopySolutionToEditor);
}
