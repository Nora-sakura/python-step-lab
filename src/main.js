import {
  curriculumCategories,
  getAllLessons,
  getCategoryByModuleId,
  getLessonById,
  getModuleById,
  getNextLesson,
} from './data/curriculum/index.js';
import { getPlaygroundTemplateById } from './data/playgroundTemplates.js';
import { progressStore } from './state/progressStore.js';
import { PythonRunner } from './engine/pythonRunner.js';
import { translatePythonError } from './engine/errorTranslator.js';
import { runChallengeValidation } from './engine/validatorEngine.js';
import { CodeEditor } from './components/CodeEditor.js';
import { renderSidebar } from './components/Sidebar.js';
import { renderLessonPanel } from './components/LessonPanel.js';
import { renderConsolePanel } from './components/ConsolePanel.js';
import { renderInspectorPanel } from './components/InspectorPanel.js';
import { renderFileSandboxPanel } from './components/FileSandboxPanel.js';
import { renderJudgePanel } from './components/JudgePanel.js';
import { SplashScreen } from './components/SplashScreen.js';

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// 全局应用状态
const appState = {
  mode: 'lesson', // 'lesson' | 'playground'
  lessonId: null,
  activeTab: 'example', // 'example' | 'tweak' | 'challenge'
  selectedAnatomyLine: 1,
  solutionVisible: false,
  revealedHintCount: 0,

  engineReady: false,
  engineVersion: '',
  isRunning: false,

  // 输出与监视器状态
  hasExecuted: false,
  stdout: '',
  errorCard: null,
  variables: [],
  workspaceFiles: [],
  selectedFileName: null,
  judgeResult: null,

  // 非阻塞 input() 会话状态
  pendingInput: null, // { prompt, mode: 'run' | 'trace', code, inputs: [] }

  // 单步跟踪回放状态
  traceSteps: [],
  traceTruncated: false,
  traceIndex: -1, // -1 表示未处于单步回放模式
};

// DOM 引用
const dom = {
  headerCrumb: document.getElementById('header-lesson-crumb'),
  enginePill: document.getElementById('engine-status-pill'),
  engineDot: document.getElementById('engine-status-dot'),
  engineText: document.getElementById('engine-status-text'),
  engineProgressTrack: document.getElementById('engine-progress-track'),
  engineProgressBar: document.getElementById('engine-progress-bar'),
  btnRetryEngine: document.getElementById('btn-retry-engine'),

  sidebarPanel: document.getElementById('sidebar-panel'),
  btnToggleSidebar: document.getElementById('btn-toggle-sidebar'),
  btnResetProgress: document.getElementById('btn-reset-progress'),
  btnOpenPlayground: document.getElementById('btn-open-playground'),
  playgroundActiveDot: document.getElementById('playground-active-dot'),
  btnExportProgress: document.getElementById('btn-export-progress'),
  btnImportProgress: document.getElementById('btn-import-progress'),
  inputImportProgress: document.getElementById('input-import-progress'),

  middleWorkbench: document.getElementById('middle-workbench'),
  lessonPane: document.getElementById('lesson-pane'),
  splitResizer: document.getElementById('split-resizer'),
  playgroundBar: document.getElementById('playground-bar'),
  playgroundSavePill: document.getElementById('playground-save-pill'),
  btnExitPlayground: document.getElementById('btn-exit-playground'),
  lessonPanelRoot: document.getElementById('lesson-panel-root'),
  editorHost: document.getElementById('code-editor-host'),
  hintDrawer: document.getElementById('editor-hint-drawer'),

  btnRun: document.getElementById('btn-run-code'),
  btnStep: document.getElementById('btn-step-mode'),
  btnStop: document.getElementById('btn-stop-code'),
  btnResetCode: document.getElementById('btn-reset-code'),
  btnHint: document.getElementById('btn-hint-step'),
  btnSubmitChallenge: document.getElementById('btn-submit-challenge'),

  traceBar: document.getElementById('trace-bar'),
  traceStepLabel: document.getElementById('trace-step-label'),
  traceLineNote: document.getElementById('trace-line-note'),
  btnTracePrev: document.getElementById('btn-trace-prev'),
  btnTraceNext: document.getElementById('btn-trace-next'),
  btnTraceExit: document.getElementById('btn-trace-exit'),

  consoleRoot: document.getElementById('console-panel-root'),
  btnClearConsole: document.getElementById('btn-clear-console'),
  inspectorRoot: document.getElementById('inspector-panel-root'),
  inspectorBadge: document.getElementById('inspector-badge'),
  filesRoot: document.getElementById('files-panel-root'),
  filesBadge: document.getElementById('files-badge'),
  btnResetFiles: document.getElementById('btn-reset-files'),
  judgeRoot: document.getElementById('judge-panel-root'),
  judgeStatusPill: document.getElementById('judge-status-pill'),
  judgeSection: document.getElementById('judge-section'),
};

let editor = null;
let runner = null;
let splash = null;

function getCurrentLesson() {
  return getLessonById(appState.lessonId) || getAllLessons()[0];
}

function getDefaultCodeForTab(lesson, tabKey) {
  if (!lesson) return '';
  if (tabKey === 'challenge') return lesson.challenge.starterCode;
  return lesson.exampleCode;
}

function getTraceActiveLine() {
  if (appState.traceIndex < 0 || appState.traceIndex >= appState.traceSteps.length) {
    return null;
  }
  return appState.traceSteps[appState.traceIndex].lineno;
}

function getTraceStepInfo() {
  if (appState.traceIndex < 0 || appState.traceIndex >= appState.traceSteps.length) {
    return null;
  }
  const curr = appState.traceSteps[appState.traceIndex];
  return {
    step: appState.traceIndex + 1,
    total: appState.traceSteps.length,
    lineno: curr.lineno,
    activeScope: curr.activeScope || null,
  };
}

// ===== 渲染协调 =====

function renderModeLayout() {
  const isPlayground = appState.mode === 'playground';

  dom.lessonPane?.classList.toggle('hidden', isPlayground);
  dom.splitResizer?.classList.toggle('hidden', isPlayground);
  dom.playgroundBar?.classList.toggle('hidden', !isPlayground);
  dom.judgeSection?.classList.toggle('hidden', isPlayground);
  dom.btnHint?.classList.toggle('hidden', isPlayground);
  dom.playgroundActiveDot?.classList.toggle('hidden', !isPlayground);

  if (dom.btnOpenPlayground) {
    dom.btnOpenPlayground.className = isPlayground
      ? 'w-full px-3 py-2 rounded-xl border-2 border-indigo-500 bg-indigo-50 text-indigo-900 flex items-center justify-between gap-2 transition-all shadow-sm'
      : 'w-full px-3 py-2 rounded-xl border border-indigo-200 bg-gradient-to-r from-indigo-50 to-sky-50 hover:from-indigo-100 hover:to-sky-100 text-indigo-800 flex items-center justify-between gap-2 transition-all shadow-xs';
  }

  if (dom.btnResetCode) {
    dom.btnResetCode.textContent = isPlayground ? '🗑 清空代码' : '↺ 重置代码';
    dom.btnResetCode.title = isPlayground ? '清空自由练习编辑器中的全部代码' : '恢复当前步骤的初始代码';
  }
}

function renderAll() {
  const isPlayground = appState.mode === 'playground';
  const lesson = getCurrentLesson();
  if (!isPlayground && !lesson) return;
  const mod = lesson ? getModuleById(lesson.moduleId) : null;

  renderModeLayout();

  if (dom.headerCrumb) {
    dom.headerCrumb.textContent = isPlayground
      ? '自由练习（Playground）· 纯净 Python 实验环境（自动保存）'
      : `${mod?.title || ''} · ${lesson.code} ${lesson.title}`;
  }

  renderSidebar({
    categories: curriculumCategories,
    activeLessonId: lesson?.id || null,
    isPlaygroundMode: isPlayground,
    progressStore,
    onSelectLesson: (id) => selectLesson(id),
    onToggleModule: (modId) => {
      progressStore.toggleModuleCollapsed(modId);
      renderAll();
    },
    onToggleCategory: (catId) => {
      progressStore.toggleCategoryCollapsed(catId);
      renderAll();
    },
  });

  if (!isPlayground && lesson) {
    // 判断当前编辑器代码是否与示例代码一致，一致时单步跟踪同步联动逐行解剖区
    const traceLine = getTraceActiveLine();
    const syncAnatomyTrace =
      appState.activeTab === 'example' &&
      traceLine &&
      editor &&
      editor.getValue().trim() === lesson.exampleCode.trim()
        ? traceLine
        : null;

    renderLessonPanel({
      container: dom.lessonPanelRoot,
      lesson,
      moduleTitle: mod?.title || '',
      status: progressStore.getLessonStatus(lesson.id),
      activeTab: appState.activeTab,
      selectedAnatomyLine: appState.selectedAnatomyLine,
      traceActiveLine: syncAnatomyTrace,
      solutionVisible: appState.solutionVisible,
      onSwitchTab: (tabKey) => switchTab(tabKey),
      onSelectAnatomyLine: (lineNo) => {
        appState.selectedAnatomyLine = lineNo;
        renderAll();
      },
      onLoadExampleCode: () => {
        exitTraceMode(false);
        editor?.setValue(lesson.exampleCode);
        progressStore.saveDraft(lesson.id, appState.activeTab, lesson.exampleCode);
        editor?.focus();
      },
      onLoadStarterCode: () => {
        exitTraceMode(false);
        editor?.setValue(lesson.challenge.starterCode);
        progressStore.saveDraft(lesson.id, 'challenge', lesson.challenge.starterCode);
        editor?.focus();
      },
      onToggleSolution: () => {
        appState.solutionVisible = !appState.solutionVisible;
        renderAll();
      },
      onCopySolutionToEditor: () => {
        exitTraceMode(false);
        editor?.setValue(lesson.challenge.solution);
        progressStore.saveDraft(lesson.id, 'challenge', lesson.challenge.solution);
        editor?.focus();
      },
    });
  }

  renderToolbarState();
  renderHintDrawer();
  renderTraceBar();

  const traceInfo = getTraceStepInfo();

  renderConsolePanel({
    container: dom.consoleRoot,
    stdout: appState.stdout,
    errorCard: appState.errorCard,
    pendingInput: appState.pendingInput,
    isRunning: appState.isRunning,
    traceStepInfo: traceInfo,
    onSubmitInput: (value) => handleConsoleInputSubmit(value),
  });

  renderInspectorPanel({
    container: dom.inspectorRoot,
    badgeEl: dom.inspectorBadge,
    variables: appState.variables,
    hasExecuted: appState.hasExecuted,
    traceStepInfo: traceInfo,
  });

  renderFileSandboxPanel({
    container: dom.filesRoot,
    badgeEl: dom.filesBadge,
    files: appState.workspaceFiles,
    selectedFileName: appState.selectedFileName,
    hasPresetFiles:
      !isPlayground && Boolean(lesson?.presetFiles && Object.keys(lesson.presetFiles).length > 0),
    onSelectFile: (fname) => {
      appState.selectedFileName = fname;
      renderAll();
    },
  });

  if (!isPlayground && lesson) {
    renderJudgePanel({
      container: dom.judgeRoot,
      statusPillEl: dom.judgeStatusPill,
      judgeResult: appState.judgeResult,
      activeTab: appState.activeTab,
      nextLesson: getNextLesson(lesson.id),
      onGoNextLesson: (nextId) => selectLesson(nextId),
      onSwitchToChallenge: () => switchTab('challenge'),
    });
  }
}

function renderToolbarState() {
  const isPlayground = appState.mode === 'playground';
  const canExecute = appState.engineReady && !appState.isRunning;
  dom.btnRun.disabled = !canExecute;
  dom.btnStep.disabled = !canExecute;
  dom.btnSubmitChallenge.disabled = !canExecute;

  if (appState.isRunning) {
    dom.btnStop.classList.remove('hidden');
  } else {
    dom.btnStop.classList.add('hidden');
  }

  if (!isPlayground && appState.activeTab === 'challenge') {
    dom.btnSubmitChallenge.classList.remove('hidden');
  } else {
    dom.btnSubmitChallenge.classList.add('hidden');
  }
}

function renderHintDrawer() {
  if (appState.mode === 'playground') {
    dom.hintDrawer.classList.add('hidden');
    dom.hintDrawer.innerHTML = '';
    return;
  }
  const lesson = getCurrentLesson();
  if (!lesson || appState.revealedHintCount <= 0) {
    dom.hintDrawer.classList.add('hidden');
    dom.hintDrawer.innerHTML = '';
    return;
  }

  dom.hintDrawer.classList.remove('hidden');

  if (appState.activeTab === 'challenge') {
    const hints = lesson.challenge.hints || [];
    const shown = hints.slice(0, appState.revealedHintCount);
    const hasMore = appState.revealedHintCount < hints.length;

    dom.hintDrawer.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="space-y-1 flex-1">
          <div class="font-semibold text-amber-900">💡 渐进式线索 (${shown.length} / ${hints.length})</div>
          ${shown
            .map(
              (h, i) =>
                `<div class="text-amber-950/90 leading-relaxed"><span class="font-mono font-semibold mr-1">线索 ${i + 1}：</span>${escapeHtml(h)}</div>`
            )
            .join('')}
          ${
            hasMore
              ? '<div class="text-[11px] text-amber-700 pt-0.5">还需要一点启发？再点一次「💡 分步提示」查看下一条线索。</div>'
              : '<div class="text-[11px] text-amber-700 pt-0.5">已是最后一条线索，也可以在上方展开「查看参考答案」。</div>'
          }
        </div>
        <button id="btn-close-hint" type="button" class="text-amber-700 hover:text-amber-950 text-xs px-1">✕</button>
      </div>
    `;
  } else {
    const tipText =
      appState.activeTab === 'example'
        ? '点击上方「逐行解剖区」里的任意一行代码，就能直接看到这行代码的大白话作用；点击「单步跟踪」还能一行行看运行过程。'
        : `动手实验小提示：${lesson.tweakTask.instruction}`;
    dom.hintDrawer.innerHTML = `
      <div class="flex items-start justify-between gap-2">
        <div class="leading-relaxed"><strong>💡 学习提示：</strong>${escapeHtml(tipText)}</div>
        <button id="btn-close-hint" type="button" class="text-amber-700 hover:text-amber-950 text-xs px-1">✕</button>
      </div>
    `;
  }

  dom.hintDrawer.querySelector('#btn-close-hint')?.addEventListener('click', () => {
    appState.revealedHintCount = 0;
    renderHintDrawer();
  });
}

function renderTraceBar() {
  const info = getTraceStepInfo();
  if (!info) {
    dom.traceBar.classList.add('hidden');
    return;
  }

  dom.traceBar.classList.remove('hidden');
  dom.traceStepLabel.textContent = appState.traceTruncated
    ? `第 ${info.step} / ${info.total} 步（已截取前 500 步）`
    : `第 ${info.step} / ${info.total} 步`;

  const codeLines = (editor?.getValue() || '').split('\n');
  const currentCodeText = (codeLines[info.lineno - 1] || '').trim();
  const scopePrefix = info.activeScope ? `[${info.activeScope}() 内] ` : '';
  const truncTip = appState.traceTruncated ? ' · 循环步数过多，已截取前 500 步用于演示' : '';
  dom.traceLineNote.textContent = `${scopePrefix}刚执行完第 ${info.lineno} 行：${currentCodeText || '（空行）'}${truncTip}`;

  dom.btnTracePrev.disabled = appState.traceIndex <= 0;
  dom.btnTraceNext.disabled = appState.traceIndex >= appState.traceSteps.length - 1;
}

// ===== 课程与 Tab 切换 =====

async function syncCurrentLessonFiles() {
  if (!runner || !appState.engineReady) return;
  const presets = appState.mode === 'playground' ? {} : (getCurrentLesson()?.presetFiles || {});
  const res = await runner.syncFiles(presets);
  appState.workspaceFiles = res.files || [];
  const presetNames = Object.keys(presets);
  appState.selectedFileName = presetNames.length > 0 ? presetNames[0] : null;
  renderAll();
}

function maybePreloadSqliteForLesson(lesson) {
  if (!lesson || !runner || !appState.engineReady) return;
  const cat = getCategoryByModuleId(lesson.moduleId);
  if (cat?.id === 'sql-database') {
    runner.ensurePackage('sqlite3');
  }
}

function enterPlaygroundMode() {
  exitTraceMode(false);
  appState.mode = 'playground';
  appState.revealedHintCount = 0;
  appState.stdout = '';
  appState.errorCard = null;
  appState.variables = [];
  appState.hasExecuted = false;
  appState.pendingInput = null;

  const saved = progressStore.getPlaygroundCode();
  const initialCode = saved !== null ? saved : getPlaygroundTemplateById('blank').code;
  editor?.setValue(initialCode);
  renderAll();
  syncCurrentLessonFiles();
  if (/\bsqlite3\b/.test(initialCode) && runner && appState.engineReady) {
    runner.ensurePackage('sqlite3');
  }
  setTimeout(() => editor?.focusAtEnd(), 20);
}

function exitPlaygroundMode() {
  const lesson = getCurrentLesson();
  if (lesson) {
    selectLesson(lesson.id);
  }
}

function loadPlaygroundTemplate(templateId) {
  const tpl = getPlaygroundTemplateById(templateId);
  if (!tpl) return;
  exitTraceMode(false);
  appState.stdout = '';
  appState.errorCard = null;
  appState.variables = [];
  appState.hasExecuted = false;
  appState.pendingInput = null;
  progressStore.savePlaygroundCode(tpl.code);
  editor?.setValue(tpl.code);
  renderAll();
  if (templateId === 'sqlite' && runner && appState.engineReady) {
    runner.ensurePackage('sqlite3');
  }
  setTimeout(() => editor?.focusAtEnd(), 20);
}

function selectLesson(lessonId) {
  const lesson = getLessonById(lessonId);
  if (!lesson) return;

  exitTraceMode(false);
  appState.mode = 'lesson';
  appState.lessonId = lesson.id;
  appState.activeTab = 'example';
  appState.selectedAnatomyLine = 1;
  appState.solutionVisible = false;
  appState.revealedHintCount = 0;
  appState.stdout = '';
  appState.errorCard = null;
  appState.variables = [];
  appState.workspaceFiles = [];
  appState.selectedFileName = null;
  appState.hasExecuted = false;
  appState.judgeResult = null;
  appState.pendingInput = null;

  progressStore.markInProgress(lesson.id);
  progressStore.setLastLessonId(lesson.id);

  const savedDraft = progressStore.getDraft(lesson.id, 'example');
  editor?.setValue(savedDraft !== null ? savedDraft : lesson.exampleCode);
  renderAll();
  syncCurrentLessonFiles();
  maybePreloadSqliteForLesson(lesson);
}

function switchTab(tabKey) {
  if (appState.activeTab === tabKey) return;
  const lesson = getCurrentLesson();
  if (!lesson) return;

  exitTraceMode(false);
  appState.activeTab = tabKey;
  appState.revealedHintCount = 0;
  appState.pendingInput = null;

  const savedDraft = progressStore.getDraft(lesson.id, tabKey);
  const nextCode = savedDraft !== null ? savedDraft : getDefaultCodeForTab(lesson, tabKey);
  editor?.setValue(nextCode);

  if (tabKey !== 'challenge') {
    appState.solutionVisible = false;
  }
  renderAll();
  if (tabKey === 'challenge' || tabKey === 'tweak') {
    setTimeout(() => editor?.focusAtEnd(), 20);
  }
}

// ===== Python 执行与单步跟踪 =====

async function executeCurrentCode({ enableTrace = false, inputs = [], codeOverride = null } = {}) {
  if (!appState.engineReady || appState.isRunning) return;
  const code = codeOverride !== null ? codeOverride : (editor?.getValue() || '');
  const lesson = getCurrentLesson();

  exitTraceMode(false);
  appState.isRunning = true;
  appState.pendingInput = null;
  appState.errorCard = null;
  if (inputs.length === 0) {
    appState.stdout = '';
  }
  renderAll();

  const presetNames =
    appState.mode === 'playground'
      ? []
      : (lesson?.presetFiles ? Object.keys(lesson.presetFiles) : []);
  const result = await runner.execute(code, { inputs, enableTrace, presetNames });
  appState.isRunning = false;

  if (Array.isArray(result.files)) {
    appState.workspaceFiles = result.files;
    if (
      appState.selectedFileName &&
      !result.files.some((f) => f.name === appState.selectedFileName)
    ) {
      appState.selectedFileName = null;
    }
  }

  if (result.status === 'aborted') {
    appState.stdout = '';
    renderAll();
    return;
  }

  if (result.status === 'need_input') {
    appState.stdout = result.partialStdout || '';
    appState.pendingInput = {
      prompt: result.prompt || '',
      mode: enableTrace ? 'trace' : 'run',
      code,
      inputs: [...inputs],
    };
    renderAll();
    return;
  }

  appState.hasExecuted = true;
  if (appState.mode === 'lesson' && lesson) progressStore.markInProgress(lesson.id);

  if (result.status === 'error') {
    appState.stdout = result.stdout || '';
    appState.variables = result.variables || [];
    appState.errorCard = translatePythonError(result.error, code);
    if (result.error?.lineno) {
      editor?.highlightTraceLine(result.error.lineno);
    }
    renderAll();
    return;
  }

  // 正常执行完成
  if (enableTrace && Array.isArray(result.trace) && result.trace.length > 0) {
    appState.traceSteps = result.trace;
    appState.traceTruncated = Boolean(result.traceTruncated);
    applyTraceStep(0);
    return;
  }

  appState.stdout = result.stdout || '';
  appState.variables = result.variables || [];
  appState.errorCard = null;
  editor?.highlightTraceLine(null);
  renderAll();
}

function handleConsoleInputSubmit(userInput) {
  if (!appState.pendingInput) return;
  const { mode, code, inputs } = appState.pendingInput;
  const nextInputs = [...inputs, userInput];
  appState.pendingInput = null;
  executeCurrentCode({
    enableTrace: mode === 'trace',
    inputs: nextInputs,
    codeOverride: code,
  });
}

function applyTraceStep(index) {
  if (!appState.traceSteps.length) return;
  const bounded = Math.max(0, Math.min(index, appState.traceSteps.length - 1));
  appState.traceIndex = bounded;
  const snap = appState.traceSteps[bounded];

  appState.stdout = snap.stdout || '';
  appState.variables = snap.variables || [];
  appState.errorCard = null;
  appState.hasExecuted = true;

  editor?.highlightTraceLine(snap.lineno);
  renderAll();
}

function exitTraceMode(shouldRender = true) {
  if (appState.traceIndex === -1 && appState.traceSteps.length === 0) return;
  appState.traceSteps = [];
  appState.traceTruncated = false;
  appState.traceIndex = -1;
  editor?.highlightTraceLine(null);
  if (shouldRender) renderAll();
}

// ===== 举一反三提交判题 =====

async function submitChallenge() {
  if (!appState.engineReady || appState.isRunning) return;
  const lesson = getCurrentLesson();
  if (!lesson) return;
  const code = editor?.getValue() || '';

  exitTraceMode(false);
  appState.isRunning = true;
  appState.pendingInput = null;
  appState.errorCard = null;
  renderAll();

  const outcome = await runChallengeValidation(lesson, code, runner);
  appState.isRunning = false;
  appState.hasExecuted = true;
  appState.judgeResult = outcome;

  if (outcome.executionResult) {
    appState.stdout = outcome.executionResult.stdout || '';
    appState.variables = outcome.executionResult.variables || [];
    if (Array.isArray(outcome.executionResult.files)) {
      appState.workspaceFiles = outcome.executionResult.files;
    }
    if (outcome.executionResult.status === 'error') {
      appState.errorCard = translatePythonError(outcome.executionResult.error, code);
      if (outcome.executionResult.error?.lineno) {
        editor?.highlightTraceLine(outcome.executionResult.error.lineno);
      }
    } else {
      editor?.highlightTraceLine(null);
    }
  }

  if (outcome.passed) {
    progressStore.markCompleted(lesson.id);
  }
  renderAll();
}

// ===== 中栏上下拖动分屏 =====

function setupSplitResizer() {
  if (!dom.splitResizer || !dom.lessonPane || !dom.middleWorkbench) return;
  let dragging = false;

  dom.splitResizer.addEventListener('mousedown', (e) => {
    e.preventDefault();
    dragging = true;
    document.body.style.cursor = 'row-resize';
    document.body.style.userSelect = 'none';
  });

  window.addEventListener('mousemove', (e) => {
    if (!dragging) return;
    const rect = dom.middleWorkbench.getBoundingClientRect();
    const offsetY = e.clientY - rect.top;
    const minPx = 175;
    const maxPx = rect.height - 190;
    const clamped = Math.max(minPx, Math.min(offsetY, maxPx));
    dom.lessonPane.style.height = `${clamped}px`;
  });

  window.addEventListener('mouseup', () => {
    if (!dragging) return;
    dragging = false;
    document.body.style.cursor = '';
    document.body.style.userSelect = '';
  });
}

// ===== 顶部引擎状态条更新 =====

let slowLoadHintTimer = null;

function updateEngineBadge(state, percent, text) {
  dom.engineText.textContent = text;
  if (state === 'loading') {
    dom.enginePill.className =
      'flex items-center gap-2 px-3 py-1 rounded-full bg-amberSoft-50 border border-amber-200 text-amber-800 text-xs font-medium';
    dom.engineDot.className = 'w-2 h-2 rounded-full bg-amber-500 animate-pulse';
    dom.engineProgressTrack.classList.remove('hidden');
    dom.engineProgressBar.style.width = `${Math.max(5, Math.min(100, percent))}%`;
    if (!slowLoadHintTimer) {
      slowLoadHintTimer = setTimeout(() => {
        if (!appState.engineReady) {
          dom.btnRetryEngine?.classList.remove('hidden');
        }
      }, 10000);
    }
  } else if (state === 'ready') {
    if (slowLoadHintTimer) {
      clearTimeout(slowLoadHintTimer);
      slowLoadHintTimer = null;
    }
    dom.enginePill.className =
      'flex items-center gap-2 px-3 py-1 rounded-full bg-mint-50 border border-emerald-200 text-emerald-800 text-xs font-medium';
    dom.engineDot.className = 'w-2 h-2 rounded-full bg-emerald-500';
    dom.engineProgressTrack.classList.add('hidden');
    dom.btnRetryEngine?.classList.add('hidden');
  } else if (state === 'error') {
    if (slowLoadHintTimer) {
      clearTimeout(slowLoadHintTimer);
      slowLoadHintTimer = null;
    }
    dom.enginePill.className =
      'flex items-center gap-2 px-3 py-1 rounded-full bg-rose-50 border border-rose-200 text-rose-800 text-xs font-medium';
    dom.engineDot.className = 'w-2 h-2 rounded-full bg-rose-500';
    dom.engineProgressTrack.classList.add('hidden');
    dom.btnRetryEngine?.classList.remove('hidden');
  }
}

function handleExportProgress() {
  const jsonText = progressStore.exportBackupJson();
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const stamp = new Date().toISOString().slice(0, 10);
  const a = document.createElement('a');
  a.href = url;
  a.download = `pystep-progress-${stamp}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function handleImportProgressFile(file) {
  if (!file) return;
  const reader = new FileReader();
  reader.onload = () => {
    const res = progressStore.importBackupJson(reader.result);
    if (!res.ok) {
      window.alert(`导入失败：${res.error}`);
      return;
    }
    window.alert(`进度导入成功！已恢复 ${res.completedCount} 节通关记录与 ${res.draftCount} 份代码草稿。`);
    if (appState.mode === 'playground') {
      const saved = progressStore.getPlaygroundCode();
      if (saved !== null) editor?.setValue(saved);
      renderAll();
    } else {
      const savedId = progressStore.getLastLessonId();
      const target = (savedId && getLessonById(savedId)) || getCurrentLesson() || getAllLessons()[0];
      if (target) selectLesson(target.id);
    }
  };
  reader.onerror = () => {
    window.alert('读取本地备份文件失败，请重试。');
  };
  reader.readAsText(file, 'utf-8');
}

// ===== 绑定全局按钮事件 =====

function bindEvents() {
  dom.btnToggleSidebar.addEventListener('click', () => {
    dom.sidebarPanel.classList.toggle('sidebar-collapsed');
  });

  dom.btnRetryEngine?.addEventListener('click', () => {
    dom.btnRetryEngine?.classList.add('hidden');
    if (slowLoadHintTimer) {
      clearTimeout(slowLoadHintTimer);
      slowLoadHintTimer = null;
    }
    appState.engineReady = false;
    appState.isRunning = false;
    runner?.retryInit();
    renderToolbarState();
  });

  dom.btnOpenPlayground?.addEventListener('click', () => {
    enterPlaygroundMode();
  });

  dom.btnExitPlayground?.addEventListener('click', () => {
    exitPlaygroundMode();
  });

  document.querySelectorAll('[data-playground-template]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tplId = btn.getAttribute('data-playground-template');
      loadPlaygroundTemplate(tplId);
    });
  });

  dom.btnExportProgress?.addEventListener('click', () => {
    handleExportProgress();
  });

  dom.btnImportProgress?.addEventListener('click', () => {
    if (dom.inputImportProgress) {
      dom.inputImportProgress.value = '';
      dom.inputImportProgress.click();
    }
  });

  dom.inputImportProgress?.addEventListener('change', (e) => {
    const file = e.target?.files?.[0];
    handleImportProgressFile(file);
  });

  dom.btnResetProgress.addEventListener('click', () => {
    if (!window.confirm('确定清空本地所有学习进度和已保存的代码草稿吗？')) return;
    progressStore.resetAll();
    const first = getAllLessons()[0];
    if (first) selectLesson(first.id);
  });

  dom.btnRun.addEventListener('click', () => executeCurrentCode({ enableTrace: false }));
  dom.btnStep.addEventListener('click', () => executeCurrentCode({ enableTrace: true }));
  dom.btnStop.addEventListener('click', () => {
    runner?.stopAndRestart();
    appState.isRunning = false;
    appState.engineReady = false;
    renderAll();
  });

  dom.btnResetCode.addEventListener('click', () => {
    exitTraceMode(false);
    if (appState.mode === 'playground') {
      progressStore.clearPlaygroundCode();
      editor?.setValue('');
      appState.stdout = '';
      appState.errorCard = null;
      appState.variables = [];
      appState.pendingInput = null;
      renderAll();
      editor?.focus();
      return;
    }
    const lesson = getCurrentLesson();
    if (!lesson) return;
    const defaultCode = getDefaultCodeForTab(lesson, appState.activeTab);
    progressStore.clearDraft(lesson.id, appState.activeTab);
    editor?.setValue(defaultCode);
    appState.errorCard = null;
    appState.pendingInput = null;
    renderAll();
  });

  dom.btnHint.addEventListener('click', () => {
    if (appState.mode === 'playground') return;
    const lesson = getCurrentLesson();
    if (!lesson) return;
    if (appState.activeTab === 'challenge') {
      const maxHints = (lesson.challenge.hints || []).length;
      appState.revealedHintCount = Math.min(maxHints, appState.revealedHintCount + 1);
    } else {
      appState.revealedHintCount = appState.revealedHintCount > 0 ? 0 : 1;
    }
    renderHintDrawer();
  });

  dom.btnSubmitChallenge.addEventListener('click', () => submitChallenge());

  dom.btnTracePrev.addEventListener('click', () => applyTraceStep(appState.traceIndex - 1));
  dom.btnTraceNext.addEventListener('click', () => applyTraceStep(appState.traceIndex + 1));
  dom.btnTraceExit.addEventListener('click', () => exitTraceMode(true));

  dom.btnClearConsole.addEventListener('click', () => {
    appState.stdout = '';
    appState.errorCard = null;
    appState.pendingInput = null;
    renderAll();
  });

  dom.btnResetFiles?.addEventListener('click', () => {
    syncCurrentLessonFiles();
  });
}

// ===== 应用初始化 =====

async function bootstrap() {
  // 立即挂载首屏玻璃态启动加载屏（毫秒级渲染，支持 ?splash=preview 停留预览）
  splash = new SplashScreen({
    onRetry: () => {
      appState.engineReady = false;
      appState.isRunning = false;
      runner?.retryInit();
      renderToolbarState();
    },
  });
  splash.mount(document.getElementById('splash-screen-root'));

  setupSplitResizer();
  bindEvents();

  const savedId = progressStore.getLastLessonId();
  const initialLesson = (savedId && getLessonById(savedId)) || getAllLessons()[0];
  appState.lessonId = initialLesson.id;
  progressStore.markInProgress(initialLesson.id);

  const initialCode =
    progressStore.getDraft(initialLesson.id, 'example') ?? initialLesson.exampleCode;

  editor = new CodeEditor(dom.editorHost, {
    onChange: (newCode) => {
      if (appState.mode === 'playground') {
        progressStore.savePlaygroundCode(newCode);
        if (dom.playgroundSavePill) {
          dom.playgroundSavePill.textContent = '已自动保存';
        }
      } else {
        const lesson = getCurrentLesson();
        if (lesson) {
          progressStore.saveDraft(lesson.id, appState.activeTab, newCode);
        }
      }
      if (appState.traceIndex !== -1) {
        exitTraceMode(true);
      }
    },
    onRunShortcut: () => {
      executeCurrentCode({ enableTrace: false });
    },
  });

  editor.init(initialCode);
  renderAll();

  // 初始化真实浏览器端 Pyodide 引擎
  runner = new PythonRunner({
    onProgress: (percent, message) => {
      appState.engineReady = false;
      updateEngineBadge('loading', percent, message);
      splash?.setProgress(percent, message);
      renderToolbarState();
    },
    onReady: (version, mirror) => {
      appState.engineReady = true;
      appState.engineVersion = version;
      const suffix = mirror ? ` · ${mirror}` : '';
      updateEngineBadge('ready', 100, `Python ${version} 真实环境已就绪${suffix}`);
      splash?.markReady(version, mirror);
      renderToolbarState();
      syncCurrentLessonFiles();
      if (appState.mode === 'lesson') {
        maybePreloadSqliteForLesson(getCurrentLesson());
      }
    },
    onPackageStatus: ({ pkg, state, message }) => {
      if (state === 'loading') {
        updateEngineBadge('loading', 75, message || `正在加载 ${pkg} 模块...`);
      } else if (state === 'ready' && appState.engineReady) {
        updateEngineBadge('ready', 100, `Python ${appState.engineVersion || '3.12'} 真实环境已就绪（含 SQLite）`);
      } else if (state === 'error' && appState.engineReady) {
        updateEngineBadge('error', 0, message || `${pkg} 加载失败`);
      }
    },
    onInitError: (message) => {
      appState.engineReady = false;
      updateEngineBadge('error', 0, `引擎加载失败：${message}`);
      splash?.markError(message);
      renderToolbarState();
    },
  });
}

bootstrap();
