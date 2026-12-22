/**
 * 右栏顶部：运行结果终端 (Console)
 * - 实时显示 print 输出
 * - 非阻塞行内 input() 输入条
 * - 报错时自动在下方渲染“报错人话翻译卡”
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderConsolePanel({
  container,
  stdout,
  errorCard,
  pendingInput,
  isRunning,
  traceStepInfo,
  onSubmitInput,
}) {
  if (!container) return;

  const parts = [];

  if (traceStepInfo) {
    parts.push(`
      <div class="mb-2 px-2.5 py-1 rounded-md bg-indigo-50 border border-indigo-100 text-[11px] text-indigo-700 flex items-center justify-between">
        <span>单步模式：已执行完第 ${traceStepInfo.lineno} 行</span>
        <span class="font-mono">步骤 ${traceStepInfo.step} / ${traceStepInfo.total}</span>
      </div>
    `);
  }

  if (stdout) {
    parts.push(`
      <pre class="font-mono text-[13px] text-slate-800 bg-slate-50 border border-slate-200/80 rounded-lg p-2.5 whitespace-pre overflow-x-auto leading-relaxed">${escapeHtml(stdout)}</pre>
    `);
  } else if (!errorCard && !pendingInput && !isRunning) {
    parts.push(`
      <div class="text-xs text-slate-400 py-5 text-center">
        点击左侧「▶ 运行代码」或「单步跟踪」，<br/>Python 的真实运行输出会实时显示在这里。
      </div>
    `);
  }

  if (isRunning && !pendingInput) {
    parts.push(`
      <div class="mt-2 flex items-center gap-2 text-xs text-brand-600">
        <span class="w-2 h-2 rounded-full bg-brand-500 animate-ping"></span>
        <span>Python 正在运行你的代码...</span>
      </div>
    `);
  }

  // 非阻塞 input() 交互输入条
  if (pendingInput) {
    parts.push(`
      <form id="console-input-form" class="mt-2.5 rounded-lg border-2 border-brand-400 bg-brand-50/70 p-2.5 space-y-2">
        <div class="text-xs font-semibold text-brand-800 flex items-center gap-1.5">
          <span>⌨️ 程序正在等你输入内容：</span>
          <span class="font-mono text-slate-700">${escapeHtml(pendingInput.prompt || '（请在下方输入）')}</span>
        </div>
        <div class="flex items-center gap-1.5">
          <input
            id="console-input-field"
            type="text"
            autocomplete="off"
            placeholder="在这里输入内容后按回车..."
            class="flex-1 px-2.5 py-1.5 rounded-md border border-brand-300 bg-white text-xs font-mono text-slate-800 focus:outline-none focus:ring-2 focus:ring-brand-500"
          />
          <button
            type="submit"
            class="px-3 py-1.5 rounded-md bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold shrink-0"
          >
            发送
          </button>
        </div>
      </form>
    `);
  }

  // 报错人话翻译卡
  if (errorCard) {
    parts.push(`
      <div class="mt-2.5 rounded-xl border border-rose-200 bg-rose-50/80 p-3 space-y-2">
        <div class="flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[11px] font-semibold">
            报错人话翻译 · ${escapeHtml(errorCard.badge || '运行出错')}
          </span>
          ${
            errorCard.lineNo
              ? `<span class="font-mono text-[11px] font-semibold text-rose-700">定位：第 ${errorCard.lineNo} 行</span>`
              : ''
          }
        </div>

        <div class="text-[13px] font-bold text-rose-900 leading-snug">${escapeHtml(errorCard.title)}</div>

        ${
          errorCard.offendingLine
            ? `<div class="font-mono text-xs bg-white/90 border border-rose-200 rounded-md px-2.5 py-1.5 text-rose-800 overflow-x-auto">${escapeHtml(errorCard.offendingLine)}</div>`
            : ''
        }

        <div class="text-xs text-slate-700 leading-relaxed">
          <span class="font-semibold text-slate-800">原因：</span>${escapeHtml(errorCard.reason)}
        </div>

        <div class="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200/80 rounded-lg px-2.5 py-2 leading-relaxed">
          <span class="font-semibold text-emerald-800">怎么改：</span>${escapeHtml(errorCard.fixTip)}
        </div>

        <details class="pt-1">
          <summary class="text-[11px] text-slate-500 cursor-pointer hover:text-slate-700 select-none">
            查看 Python 原始报错信息 (Traceback)
          </summary>
          <pre class="mt-1.5 font-mono text-[11px] text-rose-700 bg-white/80 border border-rose-100 rounded-md p-2 overflow-x-auto whitespace-pre-wrap leading-normal">${escapeHtml(errorCard.rawTraceback)}</pre>
        </details>
      </div>
    `);
  }

  container.innerHTML = parts.join('');

  if (pendingInput) {
    const form = container.querySelector('#console-input-form');
    const input = container.querySelector('#console-input-field');
    if (input) setTimeout(() => input.focus(), 20);
    if (form) {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        onSubmitInput(input ? input.value : '');
      });
    }
  }
}
