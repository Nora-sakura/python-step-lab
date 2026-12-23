/**
 * 主线程 Python 运行调度器
 * 封装 Web Worker 生命周期、超时防卡死保护、停止重启以及单步轨迹执行
 */

export class PythonRunner {
  constructor({ onProgress, onReady, onInitError, onPackageStatus } = {}) {
    this.onProgress = onProgress || (() => {});
    this.onReady = onReady || (() => {});
    this.onInitError = onInitError || (() => {});
    this.onPackageStatus = onPackageStatus || (() => {});
    this.worker = null;
    this.isReady = false;
    this.version = '';
    this.activeMirror = '';
    this.mirrorOffset = 0;
    this.initAttempt = 0;
    this.maxAutoRetries = 4;
    this.initWatchdogTimer = null;
    this.loadedPackages = new Set();
    this.reqId = 0;
    this.pending = new Map();
    this._spawnWorker();
  }

  _clearInitWatchdog() {
    if (this.initWatchdogTimer) {
      clearTimeout(this.initWatchdogTimer);
      this.initWatchdogTimer = null;
    }
  }

  _handleInitFailure(reason, isTimeout = false) {
    this._clearInitWatchdog();
    this.isReady = false;

    if (this.initAttempt < this.maxAutoRetries) {
      this.initAttempt += 1;
      this.mirrorOffset = (this.mirrorOffset + 1) % 5;
      const tip = isTimeout
        ? `当前镜像响应超时，自动切换第 ${this.initAttempt + 1} 个备用节点重试...`
        : `引擎初始化受阻，正在切换备用节点重试 (${this.initAttempt}/${this.maxAutoRetries})...`;
      this.onProgress(15, tip);
      this._spawnWorker();
      return;
    }

    this.onInitError(reason || '引擎加载超时，请点击「重试」切换镜像节点');
  }

  _spawnWorker() {
    this._clearInitWatchdog();
    if (this.worker) {
      this.worker.terminate();
    }
    this.isReady = false;
    this.loadedPackages.clear();
    this.worker = new Worker(new URL('./pyodideWorker.js?v=4', import.meta.url));

    // 主线程硬性 55 秒看门狗：兼顾弱网首次下载 10MB WASM，同时防 Worker 死锁
    this.initWatchdogTimer = setTimeout(() => {
      if (!this.isReady) {
        this._handleInitFailure('Python 引擎启动超过 55 秒无响应', true);
      }
    }, 55000);

    this.worker.onmessage = (event) => {
      const data = event.data || {};
      if (data.type === 'progress') {
        this.onProgress(data.percent, data.message);
        return;
      }
      if (data.type === 'package_status') {
        if (data.state === 'ready' && data.pkg) {
          this.loadedPackages.add(data.pkg);
        }
        this.onPackageStatus(data);
        return;
      }
      if (data.type === 'ready') {
        this._clearInitWatchdog();
        this.isReady = true;
        this.initAttempt = 0;
        this.version = data.version || '3.12';
        this.activeMirror = data.mirror || '';
        this.onReady(this.version, this.activeMirror);
        return;
      }
      if (data.type === 'init_timeout') {
        this._handleInitFailure(data.message || '镜像下载超时', true);
        return;
      }
      if (data.type === 'init_error') {
        this._handleInitFailure(data.message || '引擎加载失败', false);
        return;
      }
      if (data.type === 'result') {
        const entry = this.pending.get(data.id);
        if (entry) {
          clearTimeout(entry.timer);
          this.pending.delete(data.id);
          entry.resolve(data.payload);
        }
      }
    };

    this.worker.onerror = (err) => {
      const msg = err?.message || 'Python Worker 发生异常';
      for (const [, entry] of this.pending) {
        clearTimeout(entry.timer);
        entry.resolve({
          status: 'error',
          stdout: '',
          variables: [],
          trace: [],
          meta: {},
          error: {
            type: 'WorkerError',
            message: msg,
            lineno: null,
            traceback: msg,
          },
        });
      }
      this.pending.clear();
      if (!this.isReady) {
        this._handleInitFailure(msg, false);
      }
    };

    this.worker.postMessage({ type: 'init', mirrorOffset: this.mirrorOffset });
  }

  /**
   * 手动切换下一个镜像节点并重新初始化引擎
   */
  retryInit() {
    for (const [, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.resolve({
        status: 'aborted',
        stdout: '',
        variables: [],
        trace: [],
        meta: {},
        error: null,
      });
    }
    this.pending.clear();
    this.initAttempt = 0;
    this.mirrorOffset = (this.mirrorOffset + 1) % 5;
    this.onProgress(12, '正在切换备用镜像节点重新启动 Python 引擎...');
    this._spawnWorker();
  }

  /**
   * 同步/重置 /workspace 虚拟文件沙盒中的预置文件
   * @param {Record<string, string>} presetFiles
   */
  syncFiles(presetFiles = {}) {
    if (!this.isReady) {
      return Promise.resolve({ status: 'not_ready', files: [] });
    }
    const id = ++this.reqId;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        resolve({ status: 'timeout', files: [] });
      }, 5000);
      this.pending.set(id, { resolve, timer });
      this.worker.postMessage({
        id,
        type: 'sync_files',
        presetFiles: presetFiles || {},
      });
    });
  }

  /**
   * 按需预加载 Pyodide 可选模块（如 sqlite3）
   * @param {string} pkg
   */
  ensurePackage(pkg) {
    if (!this.isReady) {
      return Promise.resolve({ status: 'not_ready', pkg });
    }
    if (this.loadedPackages.has(pkg)) {
      return Promise.resolve({ status: 'ok', pkg });
    }
    const id = ++this.reqId;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        resolve({ status: 'timeout', pkg });
      }, 25000);
      this.pending.set(id, { resolve, timer });
      this.worker.postMessage({ id, type: 'ensure_package', pkg });
    });
  }

  /**
   * 执行 Python 代码
   * @param {string} code
   * @param {{ inputs?: string[], enableTrace?: boolean, presetFiles?: Record<string,string>|null, presetNames?: string[], timeoutMs?: number }} options
   */
  execute(code, { inputs = [], enableTrace = false, presetFiles = null, presetNames = [], timeoutMs = 10000 } = {}) {
    const needsSqliteFetch = /\bsqlite3\b/.test(code || '') && !this.loadedPackages.has('sqlite3');
    const effectiveTimeout = needsSqliteFetch ? Math.max(timeoutMs, 25000) : timeoutMs;
    if (!this.isReady) {
      return Promise.resolve({
        status: 'error',
        stdout: '',
        printStdout: '',
        variables: [],
        trace: [],
        traceTruncated: false,
        files: [],
        meta: {},
        error: {
          type: 'RuntimeNotReadyError',
          message: 'Python 引擎还在准备中，请等待顶部状态条变绿后再运行。',
          lineno: null,
          traceback: '',
        },
      });
    }

    const id = ++this.reqId;
    return new Promise((resolve) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        this.onProgress(20, '检测到代码长时间未响应，正在重置 Python 引擎...');
        this._spawnWorker();
        resolve({
          status: 'error',
          stdout: '',
          printStdout: '',
          variables: [],
          trace: [],
          traceTruncated: false,
          files: [],
          meta: {},
          error: {
            type: 'InfiniteLoopError',
            message: '代码运行超过超时上限仍未结束，已自动停止并重启环境。请检查是否写出了死循环。',
            lineno: null,
            traceback: `TimeoutError: Execution exceeded ${Math.round(effectiveTimeout / 1000)} seconds.`,
          },
        });
      }, effectiveTimeout);

      this.pending.set(id, { resolve, timer });
      this.worker.postMessage({
        id,
        type: 'execute',
        code,
        inputs,
        enableTrace,
        presetFiles,
        presetNames,
      });
    });
  }

  /**
   * 强行中止当前执行并重启 Worker
   */
  stopAndRestart() {
    for (const [, entry] of this.pending) {
      clearTimeout(entry.timer);
      entry.resolve({
        status: 'aborted',
        stdout: '',
        variables: [],
        trace: [],
        meta: {},
        error: null,
      });
    }
    this.pending.clear();
    this.onProgress(15, '已停止运行，正在重新准备 Python 引擎...');
    this._spawnWorker();
  }
}
