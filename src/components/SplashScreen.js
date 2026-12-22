/**
 * 独立启动加载屏组件 (SplashScreen)
 * - 视觉一：真实磨砂玻璃铭牌 + 立体斜向渐变描边 Python 大字 + 周期扫光
 * - 视觉二：蓝金流光玻璃小球 + 磨砂进度光轨（60fps 平滑推进）
 * - 100% 就绪交互：进度到达 100% 时渐变浮现与 Python 字体同风格的玻璃态「开始使用」按钮
 * - 生命周期：真实绑定 Pyodide 初始化进度，含 1200ms 最短防闪屏、8s 弱网跳过兜底、500ms 丝滑退场并彻底卸载 DOM
 * - 开发/验收预览：URL 带 ?splash=preview 参数时自动演示 8% → 100% → 「开始使用」渐显，支持重播
 */

const MIN_DISPLAY_MS = 1200;
const SKIP_REVEAL_MS = 8000;
const EXIT_ANIMATION_MS = 540;
const WORKBENCH_SETTLE_MS = 860;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function isSplashPreviewMode() {
  try {
    const params = new URLSearchParams(window.location.search);
    return params.get('splash') === 'preview';
  } catch {
    return false;
  }
}

export class SplashScreen {
  constructor({ onSkip, onRetry } = {}) {
    this.onSkip = onSkip || (() => {});
    this.onRetry = onRetry || (() => {});
    this.previewMode = isSplashPreviewMode();

    this.rootEl = null;
    this.mountedAt = 0;
    this.previewStartTs = 0;
    this.unmounted = false;
    this.exiting = false;
    this.engineReady = false;
    this.hasError = false;
    this.enterVisible = false;

    this.targetProgress = 10;
    this.displayProgress = 6;
    this.statusText = this.previewMode
      ? '预览模式 · 正在加载演示进度...'
      : '正在唤醒 Python 引擎...';

    this.rafId = null;
    this.skipTimer = null;
    this.readyRevealTimer = null;
    this.lastFrameTs = 0;

    // DOM 引用
    this.elTrackFill = null;
    this.elBall = null;
    this.elStatusMsg = null;
    this.elStatusPct = null;
    this.elEnterWrap = null;
    this.elEnterBtn = null;
    this.elActions = null;
    this.elRetryBtn = null;

    this._onKeyDown = (e) => {
      if (this.unmounted || this.exiting) return;
      if (this.enterVisible && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.dismiss();
      }
    };
  }

  mount(hostEl = document.getElementById('splash-screen-root')) {
    if (!hostEl || this.unmounted) return;
    this.rootEl = hostEl;
    this.mountedAt = performance.now();
    this.previewStartTs = this.mountedAt;
    // 确保工作台处于待浮现状态
    if (typeof document !== 'undefined' && document.body?.classList) {
      document.body.classList.add('splash-active');
      document.body.classList.remove('workbench-entering');
    }
    // 清除防首屏白屏的初始纯色底，确保退场淡出时丝滑透出底层三栏工作台
    hostEl.style.background = 'transparent';
    hostEl.style.pointerEvents = 'none';

    hostEl.innerHTML = `
      <div class="pystep-splash" role="status" aria-live="polite" aria-label="Python 工作台加载中">
        <div class="pystep-splash-orbs" aria-hidden="true">
          <div class="pystep-orb pystep-orb--blue"></div>
          <div class="pystep-orb pystep-orb--gold"></div>
          <div class="pystep-orb pystep-orb--cyan"></div>
        </div>

        ${
          this.previewMode
            ? `<div class="pystep-preview-pill">
                 <span>✨ 启动页预览模式 (?splash=preview)</span>
                 <button id="pystep-splash-replay" type="button" class="pystep-splash-btn" style="padding:3px 10px;font-size:11px;">↺ 重播</button>
               </div>`
            : ''
        }

        <div class="pystep-splash-stage">
          <!-- 核心视觉一：真实磨砂玻璃铭牌 + 玻璃化 Python 大字 -->
          <div class="pystep-glass-plaque">
            <div class="pystep-glass-word">
              <span class="pystep-word-base">Python</span>
              <span class="pystep-word-shimmer" aria-hidden="true">Python</span>
            </div>
            <p class="pystep-splash-subtitle">交互式零基础编程工作台</p>
          </div>

          <!-- 核心视觉二：底部流光玻璃小球与进度光轨 -->
          <div class="pystep-loader-wrap">
            <div class="pystep-track-shell" aria-hidden="true">
              <div class="pystep-track-groove">
                <div id="pystep-track-fill" class="pystep-track-fill"></div>
                <div id="pystep-loader-ball" class="pystep-loader-ball"></div>
              </div>
            </div>

            <div class="pystep-splash-status">
              <span class="pystep-status-dot" aria-hidden="true"></span>
              <span id="pystep-splash-msg">${escapeHtml(this.statusText)}</span>
              <span id="pystep-splash-pct" class="pystep-status-pct">6%</span>
            </div>

            <!-- 100% 时渐变浮现的玻璃态「开始使用」按钮（风格与 Python 字体统一） -->
            <div id="pystep-enter-wrap" class="pystep-enter-wrap">
              <button id="pystep-enter-btn" type="button" class="pystep-enter-btn">
                <span class="pystep-enter-label">开始使用</span>
                <span class="pystep-enter-arrow" aria-hidden="true">→</span>
              </button>
            </div>

            <div id="pystep-splash-actions" class="pystep-splash-actions">
              <button id="pystep-splash-retry" type="button" class="pystep-splash-btn pystep-splash-btn--primary" style="display:none;">
                ↻ 切换节点重试
              </button>
              <button id="pystep-splash-skip" type="button" class="pystep-splash-btn">
                跳过动画，后台加载引擎
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.elTrackFill = hostEl.querySelector('#pystep-track-fill');
    this.elBall = hostEl.querySelector('#pystep-loader-ball');
    this.elStatusMsg = hostEl.querySelector('#pystep-splash-msg');
    this.elStatusPct = hostEl.querySelector('#pystep-splash-pct');
    this.elEnterWrap = hostEl.querySelector('#pystep-enter-wrap');
    this.elEnterBtn = hostEl.querySelector('#pystep-enter-btn');
    this.elActions = hostEl.querySelector('#pystep-splash-actions');
    this.elRetryBtn = hostEl.querySelector('#pystep-splash-retry');

    this.elEnterBtn?.addEventListener('click', () => {
      this.previewMode = false;
      this.dismiss();
    });

    hostEl.querySelector('#pystep-splash-skip')?.addEventListener('click', () => {
      this.onSkip();
      this.dismiss();
    });

    this.elRetryBtn?.addEventListener('click', () => {
      this.hasError = false;
      this.targetProgress = 15;
      this.setStatus('正在切换备用镜像节点重试...');
      if (this.elRetryBtn) this.elRetryBtn.style.display = 'none';
      this.onRetry();
    });

    hostEl.querySelector('#pystep-splash-replay')?.addEventListener('click', () => {
      this.enterVisible = false;
      this.displayProgress = 6;
      this.previewStartTs = performance.now();
      this.elEnterWrap?.classList.remove('is-visible');
      this.setStatus('预览模式 · 正在加载演示进度...');
    });

    if (typeof window !== 'undefined' && typeof window.addEventListener === 'function') {
      window.addEventListener('keydown', this._onKeyDown);
    }

    // 弱网 8 秒兜底：淡入「跳过动画，后台加载引擎」按钮，绝不死锁用户
    if (!this.previewMode) {
      this.skipTimer = setTimeout(() => {
        if (!this.unmounted && !this.exiting && !this.engineReady) {
          this.elActions?.classList.add('is-visible');
        }
      }, SKIP_REVEAL_MS);
    }

    this.lastFrameTs = performance.now();
    this._renderFrame(this.lastFrameTs);
  }

  _revealEnterButton() {
    if (this.enterVisible || this.unmounted || this.exiting) return;
    this.enterVisible = true;
    if (this.skipTimer) {
      clearTimeout(this.skipTimer);
      this.skipTimer = null;
    }
    this.elActions?.classList.remove('is-visible');
    this.elEnterWrap?.classList.add('is-visible');
  }

  setStatus(text) {
    if (!text) return;
    this.statusText = text;
    if (this.elStatusMsg) {
      this.elStatusMsg.textContent = text;
    }
  }

  /**
   * 接入真实 Pyodide 加载进度（未就绪前最高平滑停在 90%）
   */
  setProgress(percent, message) {
    if (this.unmounted || this.exiting) return;
    if (this.previewMode) return;
    const numeric = Number(percent);
    if (Number.isFinite(numeric)) {
      const capped = this.engineReady ? 100 : Math.min(90, Math.max(this.targetProgress, numeric));
      this.targetProgress = capped;
    }
    if (message) {
      this.setStatus(message);
    }
  }

  /**
   * Pyodide 就绪通知：丝滑冲至 100%，并在满足最短展示保护后渐变浮现「开始使用」按钮
   */
  markReady(version, mirror) {
    if (this.unmounted || this.exiting) return;
    this.engineReady = true;
    this.hasError = false;
    if (this.previewMode) return;

    this.targetProgress = 100;
    const mirrorLabel = mirror ? `（${mirror}）` : '';
    this.setStatus(`Python ${version || '3.12'} 准备就绪${mirrorLabel}`);

    const elapsed = performance.now() - this.mountedAt;
    const remaining = Math.max(220, MIN_DISPLAY_MS - elapsed);

    if (this.readyRevealTimer) clearTimeout(this.readyRevealTimer);
    this.readyRevealTimer = setTimeout(() => {
      this.displayProgress = 100;
      this._revealEnterButton();
    }, remaining);
  }

  /**
   * 引擎启动报错：立刻显示切换节点重试 + 跳过进入工作台按钮
   */
  markError(message) {
    if (this.unmounted || this.exiting) return;
    if (this.previewMode) return;
    this.hasError = true;
    this.setStatus(message || '引擎加载受阻，可切换节点重试或跳过后台加载');
    if (this.elRetryBtn) this.elRetryBtn.style.display = 'inline-flex';
    this.elActions?.classList.add('is-visible');
  }

  /**
   * 执行 500ms 丝滑退场动画并在结束后彻底卸载 DOM（绝不遗留透明遮罩）
   */
  dismiss() {
    if (this.unmounted || this.exiting) return;
    this.exiting = true;

    if (this.skipTimer) {
      clearTimeout(this.skipTimer);
      this.skipTimer = null;
    }
    if (this.readyRevealTimer) {
      clearTimeout(this.readyRevealTimer);
      this.readyRevealTimer = null;
    }

    const overlay = this.rootEl?.querySelector('.pystep-splash');
    if (overlay) {
      overlay.classList.add('is-exiting');
    }

    // 同步触发工作台三栏微错峰渐入浮现（与启动屏退场交叉融合，零空档）
    if (typeof document !== 'undefined' && document.body?.classList) {
      document.body.classList.add('workbench-entering');
      // 下一帧移除 splash-active 以稳定触发 CSS 过渡
      requestAnimationFrame(() => {
        document.body?.classList.remove('splash-active');
      });
      setTimeout(() => {
        // 动画完全结束后清理临时过渡类，避免残留 transform/filter 影响字体清晰度
        document.body?.classList.remove('workbench-entering');
      }, WORKBENCH_SETTLE_MS);
    }

    setTimeout(() => {
      this.destroy();
    }, EXIT_ANIMATION_MS + 30);
  }

  destroy() {
    if (this.unmounted) return;
    this.unmounted = true;

    if (typeof document !== 'undefined' && document.body?.classList) {
      document.body.classList.remove('splash-active');
    }

    if (typeof window !== 'undefined' && typeof window.removeEventListener === 'function') {
      window.removeEventListener('keydown', this._onKeyDown);
    }
    if (this.rafId !== null) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
    if (this.skipTimer) {
      clearTimeout(this.skipTimer);
      this.skipTimer = null;
    }
    if (this.readyRevealTimer) {
      clearTimeout(this.readyRevealTimer);
      this.readyRevealTimer = null;
    }
    if (this.rootEl) {
      this.rootEl.innerHTML = '';
      this.rootEl.remove();
      this.rootEl = null;
    }
  }

  _renderFrame(now) {
    if (this.unmounted) return;
    const dt = Math.min(0.05, Math.max(0.004, (now - this.lastFrameTs) / 1000));
    this.lastFrameTs = now;

    // 预览模式下 2.6 秒平滑跑到 100%，随后渐变展示「开始使用」按钮
    if (this.previewMode) {
      const t = Math.min(1, Math.max(0, (now - this.previewStartTs) / 2600));
      const eased = 1 - Math.pow(1 - t, 3);
      this.displayProgress = 6 + eased * 94;
      if (t >= 1 && !this.enterVisible) {
        this.displayProgress = 100;
        this.setStatus('Python 3.12 准备就绪（预览模式）');
        this._revealEnterButton();
      }
    } else {
      if (!this.engineReady && !this.hasError && this.targetProgress < 90) {
        this.targetProgress = Math.min(90, this.targetProgress + dt * 2.4);
      }
      const easeSpeed = this.engineReady ? 10 : 4.2;
      this.displayProgress += (this.targetProgress - this.displayProgress) * Math.min(1, dt * easeSpeed);
      if (this.engineReady && this.displayProgress >= 99.5) {
        this.displayProgress = 100;
        if (now - this.mountedAt >= MIN_DISPLAY_MS) {
          this._revealEnterButton();
        }
      }
    }

    const pctStr = `${Math.max(2, Math.min(100, this.displayProgress)).toFixed(2)}%`;
    if (this.elTrackFill) {
      this.elTrackFill.style.width = pctStr;
    }
    if (this.elBall) {
      this.elBall.style.left = pctStr;
    }
    if (this.elStatusPct) {
      this.elStatusPct.textContent = `${Math.round(this.displayProgress)}%`;
    }

    this.rafId = requestAnimationFrame((ts) => this._renderFrame(ts));
  }
}
