/**
 * 左侧三级折叠目录树组件（大分类 Category → 模块 Module → 原子小节 Lesson）
 * - 支持每个大分类独立折叠与独立进度条统计
 * - 支持模块折叠与三态通关标识（未开始 / 进行中 / 已通关）
 */

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function statusBadgeHtml(status) {
  if (status === 'completed') {
    return `
      <span title="已通关" class="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
        <svg class="w-3 h-3" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24">
          <path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5"/>
        </svg>
      </span>`;
  }
  if (status === 'in_progress') {
    return `<span title="进行中" class="w-2.5 h-2.5 rounded-full bg-amber-400 ring-2 ring-amber-100 shrink-0"></span>`;
  }
  return `<span title="未开始" class="w-2.5 h-2.5 rounded-full bg-slate-200 shrink-0"></span>`;
}

export function renderSidebar({
  categories,
  activeLessonId,
  isPlaygroundMode = false,
  progressStore,
  onSelectLesson,
  onToggleModule,
  onToggleCategory,
}) {
  const navEl = document.getElementById('sidebar-curriculum');
  const progressTextEl = document.getElementById('sidebar-progress-text');
  const progressBarEl = document.getElementById('sidebar-progress-bar');

  const visibleCategories = (categories || []).filter((c) => (c.modules || []).length > 0);
  const allLessons = visibleCategories.flatMap((c) => c.modules.flatMap((m) => m.lessons));
  const completedCount = allLessons.filter(
    (l) => progressStore.getLessonStatus(l.id) === 'completed'
  ).length;
  const pct = allLessons.length > 0 ? Math.round((completedCount / allLessons.length) * 100) : 0;

  if (progressTextEl) progressTextEl.textContent = `${completedCount} / ${allLessons.length} 节`;
  if (progressBarEl) progressBarEl.style.width = `${pct}%`;
  if (!navEl) return;

  const renderModuleCard = (mod) => {
    const collapsed = progressStore.isModuleCollapsed(mod.id);
    const modDone = mod.lessons.filter(
      (l) => progressStore.getLessonStatus(l.id) === 'completed'
    ).length;

    const lessonsHtml = mod.lessons
      .map((lesson) => {
        const status = progressStore.getLessonStatus(lesson.id);
        const isActive = !isPlaygroundMode && lesson.id === activeLessonId;
        return `
          <button
            type="button"
            data-lesson-id="${escapeHtml(lesson.id)}"
            class="w-full text-left px-2.5 py-2 rounded-lg flex items-start gap-2 transition-colors ${
              isActive
                ? 'bg-brand-50 text-brand-700 font-semibold ring-1 ring-brand-200'
                : 'text-slate-700 hover:bg-slate-100'
            }"
          >
            <span class="mt-0.5">${statusBadgeHtml(status)}</span>
            <span class="min-w-0 flex-1 text-xs leading-snug">
              <span class="font-mono text-[11px] ${isActive ? 'text-brand-600' : 'text-slate-400'} mr-1">${escapeHtml(lesson.code)}</span>
              <span>${escapeHtml(lesson.title)}</span>
            </span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="rounded-xl border border-slate-200/80 bg-white overflow-hidden">
        <button
          type="button"
          data-module-toggle="${escapeHtml(mod.id)}"
          class="w-full px-3 py-2 bg-slate-50/90 hover:bg-slate-100/80 flex items-center justify-between gap-2 text-left transition-colors"
        >
          <div class="min-w-0">
            <div class="text-xs font-semibold text-slate-800 truncate">${escapeHtml(mod.title)}</div>
            <div class="text-[11px] text-slate-400 mt-0.5">已完成 ${modDone}/${mod.lessons.length}</div>
          </div>
          <svg class="w-4 h-4 text-slate-400 shrink-0 transition-transform ${collapsed ? '-rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5"/>
          </svg>
        </button>
        <div class="${collapsed ? 'hidden' : 'p-1.5 space-y-1'}">
          ${lessonsHtml}
        </div>
      </div>
    `;
  };

  const categoriesHtml = visibleCategories
    .map((cat) => {
      const catCollapsed = progressStore.isCategoryCollapsed(cat.id);
      const catLessons = cat.modules.flatMap((m) => m.lessons);
      const catDone = catLessons.filter(
        (l) => progressStore.getLessonStatus(l.id) === 'completed'
      ).length;
      const catPct = catLessons.length > 0 ? Math.round((catDone / catLessons.length) * 100) : 0;

      return `
        <div class="space-y-2 pb-1.5">
          <button
            type="button"
            data-category-toggle="${escapeHtml(cat.id)}"
            class="w-full text-left px-2 py-1.5 rounded-lg hover:bg-slate-100/90 transition-colors"
          >
            <div class="flex items-center justify-between gap-1.5">
              <div class="flex items-center gap-1.5 min-w-0">
                <svg class="w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform ${catCollapsed ? '-rotate-90' : ''}" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" d="m19.5 8.25-7.5 7.5-7.5-7.5"/>
                </svg>
                <span class="px-2 py-0.5 rounded-md text-[11px] font-bold shrink-0 ${cat.badgeClass || 'bg-slate-100 text-slate-700'}">${escapeHtml(cat.title)}</span>
                <span class="text-[11px] text-slate-400 font-medium truncate">${escapeHtml(cat.rangeLabel || '')}</span>
              </div>
              <span class="font-mono text-[11px] text-slate-500 shrink-0">${catDone}/${catLessons.length}</span>
            </div>
            <div class="mt-1.5 h-1 w-full bg-slate-200/80 rounded-full overflow-hidden">
              <div class="h-full rounded-full transition-all duration-300 ${cat.barClass || 'bg-brand-500'}" style="width: ${catPct}%"></div>
            </div>
          </button>
          <div class="${catCollapsed ? 'hidden' : 'space-y-2'}">
            ${cat.modules.map(renderModuleCard).join('')}
          </div>
        </div>
      `;
    })
    .join('');

  navEl.innerHTML = categoriesHtml;

  navEl.querySelectorAll('[data-category-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onToggleCategory?.(btn.getAttribute('data-category-toggle'));
    });
  });

  navEl.querySelectorAll('[data-module-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onToggleModule(btn.getAttribute('data-module-toggle'));
    });
  });

  navEl.querySelectorAll('[data-lesson-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      onSelectLesson(btn.getAttribute('data-lesson-id'));
    });
  });
}
