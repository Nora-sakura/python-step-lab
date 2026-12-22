/**
 * 本地学习进度与草稿代码持久化 (localStorage)
 * 状态定义：'not_started' (未开始) | 'in_progress' (进行中) | 'completed' (已通关)
 */

const STORAGE_KEY = 'pystep_lab_progress_v1';

function readStore() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw);
    return {
      statusByLesson: parsed.statusByLesson || {},
      drafts: parsed.drafts || {},
      lastLessonId: parsed.lastLessonId || null,
      collapsedModules: parsed.collapsedModules || {},
      collapsedCategories: parsed.collapsedCategories || {},
      playgroundCode: typeof parsed.playgroundCode === 'string' ? parsed.playgroundCode : null,
    };
  } catch {
    return createEmptyState();
  }
}

function createEmptyState() {
  return {
    statusByLesson: {},
    drafts: {},
    lastLessonId: null,
    collapsedModules: {},
    collapsedCategories: {},
    playgroundCode: null,
  };
}

function writeStore(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // 隐私模式或空间满时静默忽略
  }
}

export const progressStore = {
  getState() {
    return readStore();
  },

  getLessonStatus(lessonId) {
    const state = readStore();
    return state.statusByLesson[lessonId] || 'not_started';
  },

  markInProgress(lessonId) {
    const state = readStore();
    if (state.statusByLesson[lessonId] !== 'completed') {
      state.statusByLesson[lessonId] = 'in_progress';
      writeStore(state);
    }
  },

  markCompleted(lessonId) {
    const state = readStore();
    state.statusByLesson[lessonId] = 'completed';
    writeStore(state);
  },

  setLastLessonId(lessonId) {
    const state = readStore();
    state.lastLessonId = lessonId;
    writeStore(state);
  },

  getLastLessonId() {
    return readStore().lastLessonId;
  },

  getDraft(lessonId, tabKey) {
    const state = readStore();
    return state.drafts[`${lessonId}::${tabKey}`] ?? null;
  },

  saveDraft(lessonId, tabKey, code) {
    const state = readStore();
    state.drafts[`${lessonId}::${tabKey}`] = code;
    writeStore(state);
  },

  clearDraft(lessonId, tabKey) {
    const state = readStore();
    delete state.drafts[`${lessonId}::${tabKey}`];
    writeStore(state);
  },

  isModuleCollapsed(moduleId) {
    return Boolean(readStore().collapsedModules[moduleId]);
  },

  toggleModuleCollapsed(moduleId) {
    const state = readStore();
    state.collapsedModules[moduleId] = !state.collapsedModules[moduleId];
    writeStore(state);
    return state.collapsedModules[moduleId];
  },

  isCategoryCollapsed(categoryId) {
    return Boolean(readStore().collapsedCategories[categoryId]);
  },

  toggleCategoryCollapsed(categoryId) {
    const state = readStore();
    state.collapsedCategories[categoryId] = !state.collapsedCategories[categoryId];
    writeStore(state);
    return state.collapsedCategories[categoryId];
  },

  getPlaygroundCode() {
    return readStore().playgroundCode;
  },

  savePlaygroundCode(code) {
    const state = readStore();
    state.playgroundCode = String(code ?? '');
    writeStore(state);
  },

  clearPlaygroundCode() {
    const state = readStore();
    state.playgroundCode = '';
    writeStore(state);
  },

  exportBackupJson() {
    const state = readStore();
    const payload = {
      app: 'pystep-lab',
      version: 1,
      exportedAt: new Date().toISOString(),
      data: state,
    };
    return JSON.stringify(payload, null, 2);
  },

  importBackupJson(rawText) {
    try {
      const parsed = JSON.parse(String(rawText || ''));
      const source = parsed && typeof parsed === 'object' && parsed.data && typeof parsed.data === 'object'
        ? parsed.data
        : parsed;

      if (!source || typeof source !== 'object' || Array.isArray(source)) {
        return { ok: false, error: '文件内容不是有效的 JSON 对象。' };
      }
      if (
        source.statusByLesson !== undefined &&
        (typeof source.statusByLesson !== 'object' || Array.isArray(source.statusByLesson))
      ) {
        return { ok: false, error: '进度字段 statusByLesson 格式无效。' };
      }

      const validStatuses = new Set(['not_started', 'in_progress', 'completed']);
      const cleanStatus = {};
      for (const [k, v] of Object.entries(source.statusByLesson || {})) {
        if (validStatuses.has(v)) cleanStatus[k] = v;
      }

      const cleanDrafts = {};
      if (source.drafts && typeof source.drafts === 'object' && !Array.isArray(source.drafts)) {
        for (const [k, v] of Object.entries(source.drafts)) {
          if (typeof v === 'string') cleanDrafts[k] = v;
        }
      }

      const nextState = {
        statusByLesson: cleanStatus,
        drafts: cleanDrafts,
        lastLessonId: typeof source.lastLessonId === 'string' ? source.lastLessonId : null,
        collapsedModules:
          source.collapsedModules && typeof source.collapsedModules === 'object' && !Array.isArray(source.collapsedModules)
            ? source.collapsedModules
            : {},
        collapsedCategories:
          source.collapsedCategories && typeof source.collapsedCategories === 'object' && !Array.isArray(source.collapsedCategories)
            ? source.collapsedCategories
            : {},
        playgroundCode: typeof source.playgroundCode === 'string' ? source.playgroundCode : null,
      };

      writeStore(nextState);
      const completedCount = Object.values(cleanStatus).filter((v) => v === 'completed').length;
      return { ok: true, completedCount, draftCount: Object.keys(cleanDrafts).length };
    } catch {
      return { ok: false, error: 'JSON 解析失败，请确认选择的是本工作台导出的进度备份文件。' };
    }
  },

  resetAll() {
    const empty = createEmptyState();
    writeStore(empty);
    return empty;
  },
};
