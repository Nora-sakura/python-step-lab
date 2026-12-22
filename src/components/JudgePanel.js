/**
 * 右栏底部：举一反三判题反馈区
 * 展示客观的逐项检查结果，并在通关后提供“进入下一节”按钮
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function renderJudgePanel({
  container,
  statusPillEl,
  judgeResult,
  activeTab,
  nextLesson,
  onGoNextLesson,
  onSwitchToChallenge,
}) {
  if (!container) return;

  if (!judgeResult) {
    if (statusPillEl) {
      statusPillEl.textContent = '等待提交';
      statusPillEl.className = 'text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 font-medium';
    }
    container.innerHTML =
      activeTab === 'challenge'
        ? `
          <div class="text-xs text-slate-500 py-3 text-center leading-relaxed">
            写完你的闯关代码后，点击编辑器右上角的<br/>
            <span class="font-semibold text-emerald-700">「✓ 提交闯关判题」</span>，系统会自动检验输出与代码结构。
          </div>
        `
        : `
          <div class="text-xs text-slate-400 py-3 text-center leading-relaxed">
            看完示例并动手改一改后，切换到
            <button type="button" id="btn-jump-challenge" class="text-brand-600 font-semibold hover:underline">「3. 举一反三闯关」</button>
            提交代码，就能拿到本节通关徽章。
          </div>
        `;
    container.querySelector('#btn-jump-challenge')?.addEventListener('click', onSwitchToChallenge);
    return;
  }

  const passed = Boolean(judgeResult.passed);

  if (statusPillEl) {
    statusPillEl.textContent = passed ? '✓ 已通关' : '未通过';
    statusPillEl.className = passed
      ? 'text-[11px] px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 font-semibold'
      : 'text-[11px] px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-semibold';
  }

  const checksHtml = (judgeResult.checks || [])
    .map(
      (chk) => `
      <li class="rounded-lg border px-2.5 py-2 text-xs ${
        chk.passed
          ? 'border-emerald-200/80 bg-emerald-50/50 text-emerald-950'
          : 'border-rose-200/80 bg-rose-50/60 text-rose-950'
      }">
        <div class="flex items-center gap-1.5 font-semibold">
          <span>${chk.passed ? '✓' : '✗'}</span>
          <span>${escapeHtml(chk.label)}</span>
        </div>
        <div class="mt-0.5 pl-4 text-[11px] opacity-85 leading-relaxed">${escapeHtml(chk.detail)}</div>
      </li>`
    )
    .join('');

  const nextActionHtml = passed
    ? nextLesson
      ? `
        <button
          type="button"
          id="btn-next-lesson"
          class="w-full mt-2.5 py-2 px-3 rounded-lg bg-brand-600 hover:bg-brand-700 text-white text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 shadow-xs"
        >
          <span>进入下一节：${escapeHtml(nextLesson.code)} ${escapeHtml(nextLesson.title)}</span>
          <span>→</span>
        </button>
      `
      : `
        <div class="mt-2.5 text-center text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg py-2 px-3">
          🎉 当前已开放的全部小节已通关！
        </div>
      `
    : '';

  container.innerHTML = `
    <div class="space-y-2">
      <div class="rounded-lg px-3 py-2 text-xs font-semibold ${
        passed
          ? 'bg-emerald-600 text-white'
          : 'bg-amber-100 text-amber-900 border border-amber-200'
      }">
        ${escapeHtml(judgeResult.summary)}
      </div>
      <ul class="space-y-1.5">${checksHtml}</ul>
      ${nextActionHtml}
    </div>
  `;

  container.querySelector('#btn-next-lesson')?.addEventListener('click', () => {
    if (nextLesson) onGoNextLesson(nextLesson.id);
  });
}
