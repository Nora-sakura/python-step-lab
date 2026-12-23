import {
  CHAPTERS,
  URL_PRESETS,
  JOURNEY_STEPS,
  TCPIP_LAYERS,
  HTTP_SANDBOX_SCENARIOS,
} from './data/networkGuide.js';
import { TRACE_SCENARIOS, QUIZ_QUESTIONS } from './data/networkExtended.js';
import {
  escapeHtml,
  buildHomeOverviewHtml,
  buildAllChaptersHtml,
} from './components/networkChapters.js';

const STORAGE_KEY = 'pystep_network_mastered_v1';

function loadMastered() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const arr = raw ? JSON.parse(raw) : [];
    const validIds = new Set(CHAPTERS.map((c) => c.id));
    return new Set((Array.isArray(arr) ? arr : []).filter((id) => validIds.has(id)));
  } catch {
    return new Set();
  }
}

function saveMastered(set) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(Array.from(set)));
  } catch {
    // 隐私模式静默忽略
  }
}

function pseudoCipher(plain) {
  let h = 2166136261;
  const out = [];
  for (let i = 0; i < plain.length; i++) {
    h ^= plain.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
    out.push(((h >>> (i % 16)) & 0xff).toString(16).padStart(2, '0'));
  }
  return `TLS1.3_AEAD[${out.slice(0, 24).join(' ')} ...] · MAC:${(h >>> 0).toString(16).padStart(8, '0')}`;
}

const state = {
  mastered: loadMastered(),
  view: 'home', // 'home' | 'chapter'
  activeAct: CHAPTERS[0].group,
  activeChapterId: CHAPTERS[0].id,
  chapterStages: {}, // { chId: 'concept' | 'lab' | 'deep' | 'all' }
  searchQuery: '',
  toastTimer: null,
  // Lab 1: URL & 6 跳链路
  urlInput: URL_PRESETS[0].url,
  journeyIdx: 0,
  journeyTimer: null,
  // Lab 2: TCP/IP 封装拆包
  encapDir: 'send',
  encapLayerIdx: 0,
  // Lab 3: TCP 握手 / 重传 / 挥手
  tcpMode: 'handshake',
  tcpStep: 0,
  tcpTimer: null,
  // Lab 4: OS BIO vs epoll 并发对比
  ioConns: 3000,
  // Lab 5: HTTP 报文沙盒
  httpScenarioId: HTTP_SANDBOX_SCENARIOS[0].id,
  httpWithToken: false,
  httpWithEtag: true,
  // Lab 6: HTTPS vs 明文 MITM 攻防模拟
  mitmProtocol: 'http',
  mitmTamper: false,
  mitmUser: 'alice',
  mitmAmount: '100',
  // Lab 6-B: 网络隐私泄露透视镜 (DNS / WebRTC / IPv6 / SNI)
  leakDnsFixed: false,
  leakWebrtcFixed: false,
  leakIpv6Fixed: false,
  leakSniFixed: false,
  // Lab 7: 实时协议对比 (Polling / SSE / WebSocket)
  rtMode: 'sse',
  rtTimer: null,
  rtRunning: false,
  rtReqCount: 0,
  rtWastedCount: 0,
  rtLatencyLabel: '—',
  rtText: '',
  rtLogs: ['选择一种实时协议，点击「▶ 演示推送过程」直观对比请求开销与延迟差异。'],
  // Lab 8: CDN + Nginx 负载均衡
  cdnEnabled: true,
  app2Down: false,
  rrIndex: 0,
  cdnHits: 0,
  nginxHits: 0,
  backendHits: [0, 0, 0],
  archLogs: ['系统就绪：点击「发送请求」观察 CDN 缓存命中、Nginx 轮询分发与故障自动摘除。'],
  // Lab 9: Redis 缓存 + 令牌桶限流
  cacheEnabled: true,
  cacheWarm: false,
  bucketMax: 5,
  bucketTokens: 5,
  scaleCacheHits: 0,
  scaleDbHits: 0,
  scaleRateLimited: 0,
  scaleLogs: ['就绪：令牌桶满载（5/5 枚），每秒自动补充 1 枚。可试着连续狂点「发请求」或「突发 8 并发」测试限流！'],
  // Lab 10: 微服务熔断器状态机
  cbState: 'CLOSED', // 'CLOSED' | 'OPEN' | 'HALF_OPEN'
  cbFailStreak: 0,
  cbDownstreamDown: false,
  cbLogs: ['熔断器处于 🟢 CLOSED（闭合放行）：勾选“模拟下游支付服务卡死”并连发 3 次请求试试自动跳闸！'],
  // Lab 11: TraceID 瀑布图诊所
  traceScenarioId: TRACE_SCENARIOS[0].id,
  // Lab 12: 16 题综合自测
  quizAnswers: {},
};

// ===== Lab 1: URL 解析 + 6 跳链路 =====

function updateUrlLab() {
  const host = document.getElementById('lab-url-parts');
  if (!host) return;
  const raw = (state.urlInput || '').trim();
  try {
    const parsed = new URL(raw);
    const defaultPort = parsed.protocol === 'https:' ? '443 (默认省略)' : parsed.protocol === 'http:' ? '80 (默认省略)' : '—';
    const parts = [
      { label: '协议 Scheme', val: parsed.protocol.replace(':', '').toUpperCase(), hint: parsed.protocol === 'https:' ? '走 TLS 加密通道' : '普通明文协议' },
      { label: '主机域名 Host', val: parsed.hostname, hint: /^\d+\.\d+\.\d+\.\d+$/.test(parsed.hostname) ? '纯数字 IP，免 DNS 解析' : '需先经 DNS 查出 IP' },
      { label: '端口 Port', val: parsed.port || defaultPort, hint: '定位目标机器上具体服务程序' },
      { label: '资源路径 Path', val: parsed.pathname || '/', hint: '告诉服务器要哪份文件或接口' },
      { label: '查询参数 Query', val: parsed.search || '（无）', hint: '以 ? 开头、& 拼接筛选条件' },
      { label: '锚点 Hash', val: parsed.hash || '（无）', hint: '仅浏览器本地定位，不发给服务器' },
    ];
    host.innerHTML = parts
      .map(
        (p) => `
          <div class="url-part-box">
            <div class="url-part-label">${escapeHtml(p.label)}</div>
            <div class="url-part-val">${escapeHtml(p.val)}</div>
            <div class="url-part-hint">${escapeHtml(p.hint)}</div>
          </div>
        `
      )
      .join('');
  } catch {
    host.innerHTML = `<div class="net-info-card" style="grid-column:1/-1;border-color:rgba(251,113,133,0.4);background:var(--rose-50);color:#fecdd3;">请输入完整的 URL（以 <code>http://</code> 或 <code>https://</code> 开头）才能正确解析。</div>`;
  }
}

function updateJourneyLab() {
  const track = document.getElementById('lab-journey-track');
  const detail = document.getElementById('lab-journey-detail');
  if (!track || !detail) return;

  track.innerHTML = JOURNEY_STEPS.map((s, idx) => {
    const cls = idx === state.journeyIdx ? 'is-current' : idx < state.journeyIdx ? 'is-done' : '';
    return `
      <button type="button" class="journey-hop ${cls}" data-journey-hop="${idx}">
        <div class="journey-hop-num">STEP ${s.step}</div>
        <div class="journey-hop-name">${escapeHtml(s.node)}</div>
        <div class="journey-hop-time">${escapeHtml(s.time)}</div>
      </button>
    `;
  }).join('');

  const cur = JOURNEY_STEPS[state.journeyIdx];
  detail.innerHTML = `
    <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:6px;flex-wrap:wrap;">
      <strong style="font-size:14.5px;color:var(--blue-600);">第 ${cur.step} 步 · ${escapeHtml(cur.node)}</strong>
      <span class="badge badge--teal">${escapeHtml(cur.actor)} · ${escapeHtml(cur.time)}</span>
    </div>
    <p style="margin:0 0 6px;font-size:13.5px;color:var(--ink-1);">${escapeHtml(cur.summary)}</p>
    <p style="margin:0;font-size:12.5px;color:var(--ink-3);">💡 底层细节：${escapeHtml(cur.detail)}</p>
  `;

  track.querySelectorAll('[data-journey-hop]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopJourneyPlay();
      state.journeyIdx = Number(btn.getAttribute('data-journey-hop'));
      updateJourneyLab();
    });
  });

  const prevBtn = document.getElementById('btn-journey-prev');
  const nextBtn = document.getElementById('btn-journey-next');
  if (prevBtn) prevBtn.disabled = state.journeyIdx <= 0;
  if (nextBtn) nextBtn.disabled = state.journeyIdx >= JOURNEY_STEPS.length - 1;
}

function stopJourneyPlay() {
  if (state.journeyTimer) {
    clearInterval(state.journeyTimer);
    state.journeyTimer = null;
    const playBtn = document.getElementById('btn-journey-play');
    if (playBtn) playBtn.textContent = '▶ 自动演示';
  }
}

// ===== Lab 2: TCP/IP 封装拆包 =====

function updateEncapLab() {
  const strip = document.getElementById('lab-encap-strip');
  const stack = document.getElementById('lab-encap-stack');
  const detail = document.getElementById('lab-encap-detail');
  if (!strip || !stack || !detail) return;

  const isSend = state.encapDir === 'send';
  const curIdx = state.encapLayerIdx;

  strip.innerHTML = `
    <span class="encap-chunk encap-chunk--link ${curIdx >= 3 ? '' : 'is-dim'}">[MAC 帧头]</span>
    <span class="encap-chunk encap-chunk--network ${curIdx >= 2 ? '' : 'is-dim'}">[IP 首部]</span>
    <span class="encap-chunk encap-chunk--transport ${curIdx >= 1 ? '' : 'is-dim'}">[TCP 首部]</span>
    <span class="encap-chunk encap-chunk--app">[HTTP 业务正文]</span>
    <span class="encap-chunk encap-chunk--link ${curIdx >= 3 ? '' : 'is-dim'}">[帧尾 CRC]</span>
  `;

  const displayOrder = isSend ? [0, 1, 2, 3] : [3, 2, 1, 0];
  stack.innerHTML = displayOrder
    .map((layerIdx, stepNo) => {
      const layer = TCPIP_LAYERS[layerIdx];
      const active = layerIdx === curIdx;
      const actionTag = isSend ? `装入第 ${stepNo + 1} 层` : `拆开第 ${stepNo + 1} 层`;
      return `
        <div class="encap-layer ${active ? 'is-active' : ''}" data-encap-idx="${layerIdx}">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;">
            <div>
              <span class="badge badge--${layer.color}">${escapeHtml(layer.headerLabel)}</span>
              <strong style="margin-left:8px;font-size:13.5px;">${escapeHtml(layer.name)}</strong>
            </div>
            <span style="font-size:11.5px;font-family:var(--font-mono);color:var(--ink-3);">${actionTag} · ${escapeHtml(layer.protocols)}</span>
          </div>
          <div style="margin-top:6px;font-size:12.5px;color:var(--ink-2);">${escapeHtml(layer.analogy)}</div>
        </div>
      `;
    })
    .join('');

  const cur = TCPIP_LAYERS[curIdx];
  detail.innerHTML = `
    <div style="font-size:13px;font-weight:700;color:var(--ink-1);margin-bottom:4px;">🔍 当前聚焦：${escapeHtml(cur.name)}</div>
    <div style="font-family:var(--font-mono);font-size:12px;padding:7px 10px;border-radius:7px;background:#0f172a;color:#93c5fd;margin-bottom:6px;">${escapeHtml(cur.headerFields)}</div>
    <p style="margin:0;font-size:13px;color:var(--ink-2);">${escapeHtml(cur.desc)}</p>
  `;

  stack.querySelectorAll('[data-encap-idx]').forEach((el) => {
    el.addEventListener('click', () => {
      state.encapLayerIdx = Number(el.getAttribute('data-encap-idx'));
      updateEncapLab();
    });
  });

  document.querySelectorAll('[data-encap-dir]').forEach((btn) => {
    btn.classList.toggle('net-btn--active', btn.getAttribute('data-encap-dir') === state.encapDir);
  });
}

// ===== Lab 3: TCP 握手 / 重传 / 挥手模拟器 =====

const TCP_SCENARIOS = {
  handshake: {
    initClient: 'CLOSED',
    initServer: 'LISTEN',
    intro: '点击「发下一个包」亲眼看客户端与服务器如何通过 3 次握手同步序号、确认双方收发正常。',
    steps: [
      { dir: 'c2s', label: 'SYN (seq=100)', arrow: '──────▶', cState: 'SYN_SENT', sState: 'SYN_RCVD', explain: '第 1 次握手：客户端发 SYN（初始序号 100），问服务器：“喂，听得到我吗？我想建连接。”' },
      { dir: 's2c', label: 'SYN + ACK (seq=500, ack=101)', arrow: '◀──────', cState: 'ESTABLISHED', sState: 'SYN_RCVD', explain: '第 2 次握手：服务器一口气回 SYN+ACK——“听到了（ack=101 表示期待你的第 101 字节）！你也听得到我吗（我的序号 500）？”' },
      { dir: 'c2s', label: 'ACK (seq=101, ack=501)', arrow: '──────▶', cState: 'ESTABLISHED', sState: 'ESTABLISHED', explain: '第 3 次握手：客户端回 ACK（ack=501）：“我也听到你了！”至此双方均进入 ESTABLISHED，正式开始传 HTTP 数据！' },
    ],
  },
  retransmit: {
    initClient: 'ESTABLISHED',
    initServer: 'ESTABLISHED',
    intro: '演示 TCP 如何在恶劣网络下保证「绝不丢包」：第 2 个数据包半路丢失时，触发超时自动重传！',
    steps: [
      { dir: 'c2s', label: 'DATA #1 (seq=101, 500B)', arrow: '──────▶', cState: 'SENDING', sState: 'RECEIVED #1', explain: '发送第 1 块数据（字节 101~600），顺利到达服务器。' },
      { dir: 's2c', label: 'ACK (ack=601)', arrow: '◀──────', cState: 'ACKED #1', sState: 'WAIT #2', explain: '服务器回复签收回执 ack=601：“前 600 字节收齐了，下一块请从 601 开始发！”' },
      { dir: 'lost', label: 'DATA #2 (seq=601, 500B) 💥 途中丢包！', arrow: '───✕   ', cState: 'WAIT ACK...', sState: 'WAIT #2', explain: '第 2 块数据经过拥堵路由器时被直接丢弃！服务器什么都没收到，客户端计时器开始倒计时……' },
      { dir: 'c2s', label: '🔁 超时重传 DATA #2 (seq=601, 500B)', arrow: '──────▶', cState: 'RETRANSMIT', sState: 'RECEIVED #2', explain: '重传计时器 RTO 到点未收到 ack=1101，客户端自动重新发送一模一样的 seq=601 数据包！' },
      { dir: 's2c', label: 'ACK (ack=1101) ✓ 数据完整无缺', arrow: '◀──────', cState: 'ESTABLISHED', sState: 'ESTABLISHED', explain: '重传成功到达，服务器回 ack=1101 确认签收！上层浏览器/Python 完全感知不到丢包，这就是 TCP 的可靠承诺。' },
    ],
  },
  teardown: {
    initClient: 'ESTABLISHED',
    initServer: 'ESTABLISHED',
    intro: '观察优雅断开连接的「四次挥手」，看懂为什么第 2 步和第 3 步必须拆成两个包！',
    steps: [
      { dir: 'c2s', label: 'FIN (seq=900)', arrow: '──────▶', cState: 'FIN_WAIT_1', sState: 'CLOSE_WAIT', explain: '第 1 次挥手：客户端数据发完了，发 FIN 通知服务器：“我这边没有新数据要发了。”' },
      { dir: 's2c', label: 'ACK (ack=901)', arrow: '◀──────', cState: 'FIN_WAIT_2', sState: 'CLOSE_WAIT', explain: '第 2 次挥手：服务器立刻回 ACK 确认收到，但此时服务器可能还有剩余响应数据正在发送，不能立刻关连接！' },
      { dir: 's2c', label: 'FIN (seq=1200)', arrow: '◀──────', cState: 'TIME_WAIT', sState: 'LAST_ACK', explain: '第 3 次挥手：服务器把最后一点数据也发完了，发 FIN 告诉客户端：“我也说完了，可以关门了！”' },
      { dir: 'c2s', label: 'ACK (ack=1201)', arrow: '──────▶', cState: 'TIME_WAIT → CLOSED', sState: 'CLOSED', explain: '第 4 次挥手：客户端回最后一个 ACK 并短暂等待 2MSL（防最后一个 ACK 丢失让服务器重发 FIN），随后双方安全关闭连接。' },
    ],
  },
};

function stopTcpPlay() {
  if (state.tcpTimer) {
    clearInterval(state.tcpTimer);
    state.tcpTimer = null;
    const btn = document.getElementById('btn-tcp-play');
    if (btn) btn.textContent = '▶ 自动播放';
  }
}

function updateTcpLab() {
  const sc = TCP_SCENARIOS[state.tcpMode];
  const arrowsEl = document.getElementById('tcp-arrows');
  const cEl = document.getElementById('tcp-client-state');
  const sEl = document.getElementById('tcp-server-state');
  const expEl = document.getElementById('tcp-explain');
  const stepBtn = document.getElementById('btn-tcp-step');
  if (!arrowsEl || !cEl || !sEl || !expEl) return;

  const shown = sc.steps.slice(0, state.tcpStep);
  const last = shown[shown.length - 1];
  cEl.textContent = last ? last.cState : sc.initClient;
  sEl.textContent = last ? last.sState : sc.initServer;

  if (!shown.length) {
    arrowsEl.innerHTML = `<div style="text-align:center;color:var(--ink-3);font-size:12.5px;padding:48px 10px;">点击上方「发下一个包 →」或「▶ 自动播放」启动模拟</div>`;
    expEl.innerHTML = `<p style="margin:0;font-size:13px;">${escapeHtml(sc.intro)}</p>`;
  } else {
    arrowsEl.innerHTML = shown
      .map((pkt, idx) => {
        const cls = pkt.dir === 'lost' ? 'tcp-packet--lost' : pkt.dir === 'c2s' ? 'tcp-packet--c2s' : 'tcp-packet--s2c';
        return `<div class="tcp-packet ${cls}"><span><strong>#${idx + 1}</strong> ${escapeHtml(pkt.label)}</span><span>${escapeHtml(pkt.arrow)}</span></div>`;
      })
      .join('');
    expEl.innerHTML = `<p style="margin:0;font-size:13px;"><strong>第 ${state.tcpStep} 步解析：</strong>${escapeHtml(last.explain)}</p>`;
  }

  if (stepBtn) stepBtn.disabled = state.tcpStep >= sc.steps.length;
  document.querySelectorAll('[data-tcp-mode]').forEach((btn) => {
    btn.classList.toggle('net-btn--active', btn.getAttribute('data-tcp-mode') === state.tcpMode);
  });
}

// ===== Lab 4 (NEW): BIO vs epoll 并发压测对比 =====

function updateIoLab() {
  const n = state.ioConns;
  const lbl = document.getElementById('lbl-io-conns');
  const grid = document.getElementById('lab-io-grid');
  const exp = document.getElementById('lab-io-explain');
  if (!grid || !exp) return;
  if (lbl) lbl.textContent = `${n.toLocaleString()} 连接`;

  // 估算：传统多线程每线程 ~1MB 栈内存；epoll 单连接内核结构 ~4KB + 固定 4 个 Worker 线程
  const bioRamMb = Math.round(n * 1.05);
  const bioCpuPct = Math.min(100, Math.round((n / 3500) * 100));
  const bioCrashed = n > 3500;

  const epollRamMb = Math.max(12, Math.round(12 + n * 0.004));
  const epollCpuPct = Math.min(68, Math.max(4, Math.round(4 + (n / 20000) * 34)));

  grid.innerHTML = `
    <div class="io-card" style="border-color:${bioCrashed ? 'rgba(251,113,133,0.45)' : 'rgba(255,255,255,0.09)'};background:${bioCrashed ? 'var(--rose-50)' : 'var(--glass-tint)'};">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:14px;">🧵 传统多线程阻塞 (BIO)</strong>
        <span class="badge badge--${bioCrashed ? 'rose' : 'amber'}">${bioCrashed ? '💥 OOM / 线程雪崩' : '勉强运行'}</span>
      </div>
      <div style="font-size:12px;color:var(--ink-2);margin-top:4px;">需要开启线程数：<strong>${n.toLocaleString()}</strong> 条</div>
      <div class="io-meter-wrap">
        <div class="io-meter-head"><span>线程栈内存占用（约 1MB/线程）</span><strong>${bioRamMb >= 1024 ? `${(bioRamMb / 1024).toFixed(1)} GB` : `${bioRamMb} MB`}</strong></div>
        <div class="io-meter-track"><div class="io-meter-bar" style="width:${Math.min(100, Math.round((bioRamMb / 4096) * 100))}%;background:${bioCrashed ? '#fb7185' : '#fbbf24'};"></div></div>
      </div>
      <div class="io-meter-wrap">
        <div class="io-meter-head"><span>CPU 线程切换内耗</span><strong>${bioCpuPct}%</strong></div>
        <div class="io-meter-track"><div class="io-meter-bar" style="width:${bioCpuPct}%;background:${bioCrashed ? '#fb7185' : '#fbbf24'};"></div></div>
      </div>
    </div>

    <div class="io-card" style="border-color:rgba(52,211,153,0.38);background:var(--emerald-50);">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <strong style="font-size:14px;">⚡ epoll 事件循环（Nginx / Node / asyncio）</strong>
        <span class="badge badge--emerald">游刃有余</span>
      </div>
      <div style="font-size:12px;color:var(--ink-2);margin-top:4px;">仅需核心 Worker 线程：<strong>4</strong> 条（固定不涨！）</div>
      <div class="io-meter-wrap">
        <div class="io-meter-head"><span>连接内存占用（约 4KB/连接）</span><strong>${epollRamMb} MB</strong></div>
        <div class="io-meter-track"><div class="io-meter-bar" style="width:${Math.min(100, Math.round((epollRamMb / 4096) * 100) + 3)}%;background:#34d399;"></div></div>
      </div>
      <div class="io-meter-wrap">
        <div class="io-meter-head"><span>CPU 实际负载（仅处理活跃亮灯连接）</span><strong>${epollCpuPct}%</strong></div>
        <div class="io-meter-track"><div class="io-meter-bar" style="width:${epollCpuPct}%;background:#34d399;"></div></div>
      </div>
    </div>
  `;

  exp.innerHTML = bioCrashed
    ? `<p style="margin:0;font-size:13px;">🚨 <strong>突破 C10K 临界点！</strong>在 ${n.toLocaleString()} 并发下，传统 BIO 光线程栈就吃掉 <strong>${(bioRamMb / 1024).toFixed(1)} GB</strong> 内存，CPU 几乎全耗在来回切换线程上下文上彻底假死；而 <strong>epoll</strong> 仅占 <strong>${epollRamMb} MB</strong> 内存、CPU 负载才 ${epollCpuPct}%——这就是现代高并发服务器必选事件循环的根本原因！</p>`
    : `<p style="margin:0;font-size:13px;">当前并发量（${n.toLocaleString()}）较小，BIO 还能撑住；把上方滑块往右拖到 <strong>10,000+</strong>，亲眼见证两种架构的悬殊差距！</p>`;
}

// ===== Lab 5: HTTP 报文沙盒 =====

function runHttpSandbox() {
  const sc = HTTP_SANDBOX_SCENARIOS.find((x) => x.id === state.httpScenarioId) || HTTP_SANDBOX_SCENARIOS[0];
  const reqHeaders = [
    `${sc.method} ${sc.path} HTTP/1.1`,
    'Host: api.pystep.dev',
    'User-Agent: PyStep-Browser/1.0',
    'Accept: application/json',
  ];
  if (state.httpWithToken) reqHeaders.push('Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.demo-token');
  if (state.httpWithEtag && sc.useCache) reqHeaders.push('If-None-Match: "v2026-a9f3c"');
  if (sc.reqBody) reqHeaders.push('Content-Type: application/json');
  const reqWire = sc.reqBody ? `${reqHeaders.join('\n')}\n\n${sc.reqBody}` : reqHeaders.join('\n');

  const res = sc.run({ withToken: state.httpWithToken, withEtag: state.httpWithEtag });
  const resLines = [`HTTP/1.1 ${res.status} ${res.statusText}`];
  for (const [k, v] of Object.entries(res.headers)) resLines.push(`${k}: ${v}`);
  const resWire = `${resLines.join('\n')}\n\n${res.body}`;

  const reqPre = document.getElementById('http-req-wire');
  const resPre = document.getElementById('http-res-wire');
  const resTag = document.getElementById('http-res-tag');
  const expEl = document.getElementById('http-explain');

  if (reqPre) reqPre.textContent = reqWire;
  if (resPre) resPre.textContent = resWire;
  if (resTag) resTag.innerHTML = `<span class="badge badge--${res.tone}">${res.status} ${escapeHtml(res.statusText)} · ${escapeHtml(res.latency)}</span>`;
  if (expEl) expEl.innerHTML = `<p style="margin:0;font-size:13.5px;"><strong>报文解读：</strong>${escapeHtml(res.explain)}</p>`;

  document.querySelectorAll('[data-http-scenario]').forEach((btn) => {
    btn.classList.toggle('net-btn--active', btn.getAttribute('data-http-scenario') === state.httpScenarioId);
  });
}

// ===== Lab 6: HTTPS vs 明文 HTTP 中间人攻防模拟 =====

function updateMitmLab() {
  const stage = document.getElementById('lab-mitm-stage');
  const expEl = document.getElementById('lab-mitm-explain');
  if (!stage || !expEl) return;

  const user = (state.mitmUser || 'alice').trim() || 'alice';
  const amount = (state.mitmAmount || '100').trim() || '100';
  const isHttps = state.mitmProtocol === 'https';
  const tampered = state.mitmTamper;

  const clientPlain = `POST /api/transfer\n{"from":"${user}","to":"shop","amount":${amount}}`;
  const tamperedPlain = `POST /api/transfer\n{"from":"${user}","to":"hacker","amount":9999}`;
  const cipher = pseudoCipher(clientPlain);

  let hackerWire = '';
  let serverWire = '';
  const hackerCls = isHttps ? 'mitm-card--safe' : 'mitm-card--danger';
  const serverCls = !isHttps && tampered ? 'mitm-card--danger' : 'mitm-card--safe';
  let explain = '';

  if (!isHttps) {
    hackerWire = tampered ? `👀 窃听明文成功！\n已偷偷替换为：\n${tamperedPlain}` : `👀 窃听明文成功！（一览无余）\n${clientPlain}`;
    serverWire = tampered ? `⚠️ 银行服务器毫无察觉！\n已执行：向 hacker 转账 9999 元` : `✅ 收到明文请求：\n向 shop 转账 ${amount} 元（但路上已被偷看）`;
    explain = tampered
      ? '🚨 灾难发生！在明文 HTTP 下，中间人路由器不仅看到了全部明文，还直接把收款人和金额改成了向黑客转账 9999 元，服务器完全无法察觉报文被调包！立刻切到「🔒 加密 HTTPS」对比看看。'
      : '⚠️ 高危警告：明文 HTTP 在公共 Wi-Fi 上像透明塑料袋一样裸奔，路径、Cookie、密码和金额会被沿途设备原封不动抓包记录。试试勾选“模拟黑客篡改”或切到 HTTPS！';
  } else {
    hackerWire = tampered ? `😵 抓包全是密文乱码：\n${cipher}\n（黑客强行乱改了其中 2 个字节……）` : `😵 抓包全是无法破译的密文：\n${cipher}`;
    serverWire = tampered ? `🛡️ TLS 完整性校验失败 (BAD_RECORD_MAC)！\n已自动丢弃被篡改数据包并断开连接！` : `🔓 用共享会话密钥解密成功：\n向 shop 转账 ${amount} 元（全程零泄露）`;
    explain = tampered
      ? '🛡️ 完美防御！HTTPS 不只是“把文字变成乱码”，每个 TLS 数据块都附带 AEAD 完整性校验标签（MAC）。黑客哪怕只动了密文里的 1 个比特，服务器解密前就会立刻识破篡改并拒收！'
      : '✅ 安全通信！黑客只能看到无法破译的随机密文（TLS 1.3 AES-GCM），既偷看不到密码和转账金额，也不知道你具体访问了哪个路径参数。';
  }

  stage.innerHTML = `
    <div class="mitm-card">
      <div style="font-size:13px;font-weight:800;">📱 你的手机（客户端）</div>
      <div style="font-size:11.5px;color:var(--ink-3);">准备发出的原始转账请求：</div>
      <div class="mitm-wire">${escapeHtml(clientPlain)}</div>
    </div>
    <div class="mitm-card ${hackerCls}">
      <div style="font-size:13px;font-weight:800;">🕵️ 公共 Wi-Fi 中间人视角</div>
      <div style="font-size:11.5px;color:var(--ink-3);">${isHttps ? '只能抓到 TLS 1.3 加密密文' : '明文直接暴露在网络中！'}</div>
      <div class="mitm-wire">${escapeHtml(hackerWire)}</div>
    </div>
    <div class="mitm-card ${serverCls}">
      <div style="font-size:13px;font-weight:800;">🏦 银行服务器最终收到</div>
      <div style="font-size:11.5px;color:var(--ink-3);">${isHttps ? '解密 + 完整性签名校验' : '无校验直接照单全收'}</div>
      <div class="mitm-wire">${escapeHtml(serverWire)}</div>
    </div>
  `;
  expEl.innerHTML = `<p style="margin:0;font-size:13px;">${escapeHtml(explain)}</p>`;

  document.querySelectorAll('[data-mitm-proto]').forEach((btn) => {
    btn.classList.toggle('net-btn--active', btn.getAttribute('data-mitm-proto') === state.mitmProtocol);
  });
}

// ===== Lab 6-B: 网络隐私泄露透视镜 (DNS / WebRTC / IPv6 / SNI) =====

function updatePrivacyLeakLab() {
  const listEl = document.getElementById('lab-leak-audit');
  const sumEl = document.getElementById('lab-leak-summary');
  const pillEl = document.getElementById('leak-score-pill');
  if (!listEl || !sumEl) return;

  const checks = [
    {
      title: '🌐 DNS 域名解析通道',
      fixed: state.leakDnsFixed,
      exposedVal: '明文 UDP:53 直发本地运营商 DNS → 完整记录你访问了 example-bank.com',
      safeVal: '经 DoH / 远程隧道加密解析 → 本地路由器与运营商完全看不到查询域名',
    },
    {
      title: '📹 WebRTC (STUN/ICE)',
      fixed: state.leakWebrtcFixed,
      exposedVal: 'UDP 绕过 HTTP 代理直连 STUN → 网页 JS 套出真实 IP 203.0.113.42 & 内网 192.168.1.8',
      safeVal: '已禁用非代理 UDP 并启用 mDNS (.local) → 网页无法探测真实出口与局域网 IP',
    },
    {
      title: '📡 IPv6 双栈路由出口',
      fixed: state.leakIpv6Fixed,
      exposedVal: '仅接管 IPv4，目标站有 AAAA 记录 → 系统走 IPv6 2408:8207::9a 直接裸连出门',
      safeVal: 'IPv4 + IPv6 双栈全部由隧道统一接管 → 杜绝双栈旁路泄露',
    },
    {
      title: '🔒 TLS 握手 SNI & Referer',
      fixed: state.leakSniFixed,
      exposedVal: 'ClientHello 明文 SNI: secret-app.dev + 跨站暴露完整 Referer URL 参数',
      safeVal: '已启用 ECH 加密 ClientHello + 严格 Referrer-Policy → 域名与来源路径全面隐藏',
    },
  ];

  const score = checks.filter((c) => c.fixed).length;
  if (pillEl) pillEl.textContent = `防护评分 ${score} / 4`;

  listEl.innerHTML = checks
    .map(
      (c) => `
        <div class="leak-row ${c.fixed ? 'leak-row--safe' : 'leak-row--exposed'}">
          <strong>${escapeHtml(c.title)}</strong>
          <div class="leak-row-val">${escapeHtml(c.fixed ? c.safeVal : c.exposedVal)}</div>
          <div style="text-align:right;">
            <span class="badge badge--${c.fixed ? 'emerald' : 'rose'}">${c.fixed ? '🛡️ 已防护' : '🚨 泄露中'}</span>
          </div>
        </div>
      `
    )
    .join('');

  if (score === 0) {
    sumEl.innerHTML = `<p style="margin:0;font-size:13px;">🚨 <strong>当前 4 条旁路全部处于泄露状态！</strong>即使你以为网页正文已经加密或走了代理，运营商和目标网站依然能通过 DNS、WebRTC UDP、IPv6 与 SNI 拼出你的真实身份。逐个勾选上方防护开关，看看每一条漏洞是怎么被封死的！</p>`;
  } else if (score < 4) {
    sumEl.innerHTML = `<p style="margin:0;font-size:13px;">⚠️ <strong>已封堵 ${score}/4 条泄露通道</strong>：安全遵循「木桶效应」——只要还有 1 条旁路未封（比如开了代理却漏了 WebRTC 或 IPv6），真实出口 IP 依然可能被一眼定位！继续勾完剩下的开关试试。</p>`;
  } else {
    sumEl.innerHTML = `<p style="margin:0;font-size:13px;">✅ <strong>4/4 全面防护达成！</strong>从 DNS 查域名、UDP/WebRTC 探测、IPv6 双栈路由到 TLS 握手 SNI 全部闭环——这就是专业网络隐私审计检查的核心四件套！</p>`;
  }
}

// ===== Lab 7: 实时推送协议对比 =====

function stopRealtimeDemo() {
  if (state.rtTimer) {
    clearInterval(state.rtTimer);
    state.rtTimer = null;
  }
  state.rtRunning = false;
  const startBtn = document.getElementById('btn-rt-start');
  if (startBtn) startBtn.textContent = '▶ 演示推送过程';
}

function updateRealtimeUi() {
  const reqEl = document.getElementById('rt-stat-reqs');
  const wasteEl = document.getElementById('rt-stat-waste');
  const latEl = document.getElementById('rt-stat-lat');
  const outEl = document.getElementById('rt-output-text');
  const logEl = document.getElementById('rt-log-box');
  const expEl = document.getElementById('rt-explain');

  if (reqEl) reqEl.textContent = String(state.rtReqCount);
  if (wasteEl) wasteEl.textContent = String(state.rtWastedCount);
  if (latEl) latEl.textContent = state.rtLatencyLabel;
  if (outEl) outEl.textContent = state.rtText || '点击上方「▶ 演示推送过程」查看效果……';
  if (logEl) {
    logEl.innerHTML = state.rtLogs.slice(-10).map((l) => `<div>${escapeHtml(l)}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
  if (expEl) {
    const notes = {
      polling: '🔁 <strong>短轮询（Polling）</strong>：客户端每隔固定时间就发一次完整 HTTP 请求问“有新消息吗？”。大部分请求都是白跑一趟（空响应浪费 CPU 和带宽），延迟也受限于轮询间隔。',
      sse: '🤖 <strong>SSE（Server-Sent Events）</strong>：只需发 1 次 HTTP GET，服务器保持连接不关，像拧开水龙头一样源源不断往浏览器吐 <code>data: ...</code> 文本块！零空查浪费，正是 ChatGPT/大模型打字机流式输出的标配。',
      ws: '💬 <strong>WebSocket</strong>：先发 1 次带 <code>Upgrade: websocket</code> 的 HTTP 握手（返回 <code>101</code>），立刻升级成双向全双工通道——客户端和服务器可以同时互相发帧，延迟低至几毫秒，最适合聊天室与联机对战！',
    };
    expEl.innerHTML = `<p style="margin:0;font-size:13px;">${notes[state.rtMode]}</p>`;
  }

  document.querySelectorAll('[data-rt-mode]').forEach((btn) => {
    btn.classList.toggle('net-btn--active', btn.getAttribute('data-rt-mode') === state.rtMode);
  });
}

function startRealtimeDemo() {
  stopRealtimeDemo();
  state.rtReqCount = 0;
  state.rtWastedCount = 0;
  state.rtText = '';
  state.rtLogs = [];
  state.rtRunning = true;

  const startBtn = document.getElementById('btn-rt-start');
  if (startBtn) startBtn.textContent = '⏸ 停止演示';

  const mode = state.rtMode;
  let tick = 0;

  if (mode === 'polling') {
    state.rtLatencyLabel = '~800 ms';
    const frames = [
      { empty: true, log: 'GET /poll → 200 OK {"new": null} （空跑浪费！）' },
      { empty: true, log: 'GET /poll → 200 OK {"new": null} （空跑浪费！）' },
      { empty: false, chunk: '【通知】订单已接单 → ', log: 'GET /poll → 200 OK {"new": "订单已接单"}' },
      { empty: true, log: 'GET /poll → 200 OK {"new": null} （空跑浪费！）' },
      { empty: true, log: 'GET /poll → 200 OK {"new": null} （空跑浪费！）' },
      { empty: false, chunk: '骑手已取餐送达！', log: 'GET /poll → 200 OK {"new": "骑手已取餐送达！"}' },
    ];
    state.rtTimer = setInterval(() => {
      if (tick >= frames.length) { stopRealtimeDemo(); return; }
      const f = frames[tick++];
      state.rtReqCount += 1;
      if (f.empty) state.rtWastedCount += 1;
      else state.rtText += f.chunk;
      state.rtLogs.push(`[#${tick}] ${f.log}`);
      updateRealtimeUi();
    }, 520);
  } else if (mode === 'sse') {
    state.rtLatencyLabel = '~25 ms';
    state.rtReqCount = 1;
    state.rtLogs.push('[连接] GET /ai/chat → 200 OK (Content-Type: text/event-stream，长连接已打开)');
    updateRealtimeUi();
    const tokens = ['你好！', 'SSE 只建立 ', '1 条 HTTP 连接，', '服务器算完一个字', '就立刻推送一个字，', '零空查浪费！✨'];
    state.rtTimer = setInterval(() => {
      if (tick >= tokens.length) {
        state.rtLogs.push('[结束] data: [DONE]（流式推送完毕）');
        updateRealtimeUi();
        stopRealtimeDemo();
        return;
      }
      const tk = tokens[tick++];
      state.rtText += tk;
      state.rtLogs.push(`[推送 #${tick}] data: ${tk}`);
      updateRealtimeUi();
    }, 420);
  } else {
    state.rtLatencyLabel = '~8 ms';
    state.rtReqCount = 1;
    state.rtLogs.push('[握手] GET /ws → 101 Switching Protocols（双向全双工通道已建立）');
    updateRealtimeUi();
    const events = [
      { txt: '[我] 准备开黑了吗？  ', log: '📤 Client → Server FRAME: "准备开黑了吗？"' },
      { txt: '[队友A] 秒到！坐标(12, 8)  ', log: '📥 Server → Client FRAME: "队友A: 秒到！坐标(12, 8)"' },
      { txt: '[我] 冲！  ', log: '📤 Client → Server FRAME: "冲！"' },
      { txt: '[系统] 全员就绪，延迟 8ms！', log: '📥 Server → Client FRAME: "全员就绪，延迟 8ms！"' },
    ];
    state.rtTimer = setInterval(() => {
      if (tick >= events.length) { stopRealtimeDemo(); return; }
      const ev = events[tick++];
      state.rtText += ev.txt;
      state.rtLogs.push(ev.log);
      updateRealtimeUi();
    }, 550);
  }
}

// ===== Lab 8: CDN + Nginx 负载均衡 =====

function flashNode(elId) {
  const el = document.getElementById(elId);
  if (!el) return;
  el.classList.add('is-hit');
  setTimeout(() => el.classList.remove('is-hit'), 420);
}

function updateArchStats() {
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
  setTxt('stat-cdn-hits', state.cdnHits);
  setTxt('stat-nginx-hits', state.nginxHits);
  setTxt('stat-app-0', state.backendHits[0]);
  setTxt('stat-app-1', state.backendHits[1]);
  setTxt('stat-app-2', state.backendHits[2]);

  const app1Row = document.getElementById('arch-app-1');
  const app1Badge = document.getElementById('badge-app-1');
  if (app1Row && app1Badge) {
    app1Row.classList.toggle('is-down', state.app2Down);
    app1Badge.innerHTML = state.app2Down
      ? `<span class="badge badge--rose">已宕机(摘除)</span> <strong id="stat-app-1" style="font-family:var(--font-mono);margin-left:6px;">${state.backendHits[1]}</strong>`
      : `<span class="badge badge--emerald">健康</span> <strong id="stat-app-1" style="font-family:var(--font-mono);margin-left:6px;">${state.backendHits[1]}</strong>`;
  }

  const logEl = document.getElementById('arch-log');
  if (logEl) {
    logEl.innerHTML = state.archLogs.slice(-8).map((ln) => `<div>${escapeHtml(ln)}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
}

function sendArchRequest(kind) {
  const ts = new Date().toTimeString().slice(0, 8);
  if (kind === 'static' && state.cdnEnabled) {
    state.cdnHits += 1;
    state.archLogs.push(`[${ts}] GET /app.css → 🌍 CDN 边缘缓存命中！12ms 直接返回（未打扰源站）`);
    flashNode('arch-node-cdn');
    updateArchStats();
    return;
  }

  state.nginxHits += 1;
  flashNode('arch-node-nginx');

  const healthy = state.app2Down ? [0, 2] : [0, 1, 2];
  const picked = healthy[state.rrIndex % healthy.length];
  state.rrIndex += 1;
  state.backendHits[picked] += 1;
  flashNode(`arch-app-${picked}`);

  const pathLabel = kind === 'static' ? 'GET /app.css (CDN 关闭直连源站)' : 'GET /api/orders';
  const failNote = state.app2Down ? ' [已自动跳过宕机的 App-2]' : '';
  state.archLogs.push(`[${ts}] ${pathLabel} → 🛡️ Nginx 轮询转发 → 🐍 App-${picked + 1} (:800${picked + 1}) · 46ms 200 OK${failNote}`);
  updateArchStats();
}

// ===== Lab 9: Redis 缓存 + 令牌桶限流 =====

function updateScaleUi() {
  const dotsEl = document.getElementById('scale-bucket-dots');
  if (dotsEl) {
    let html = '';
    for (let i = 0; i < state.bucketMax; i++) {
      html += `<span class="token-dot ${i < state.bucketTokens ? '' : 'is-empty'}" title="令牌 ${i + 1}"></span>`;
    }
    html += `<span style="font-family:var(--font-mono);font-size:11.5px;color:var(--ink-2);margin-left:4px;">${state.bucketTokens}/${state.bucketMax}</span>`;
    dotsEl.innerHTML = html;
  }

  const setTxt = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = String(v); };
  setTxt('stat-scale-429', state.scaleRateLimited);
  setTxt('stat-scale-cache', state.scaleCacheHits);
  setTxt('stat-scale-db', state.scaleDbHits);

  const redisStatus = document.getElementById('stat-redis-status');
  if (redisStatus) {
    if (!state.cacheEnabled) redisStatus.textContent = '已手动关闭缓存：所有放行流量将直击底层 SQL 数据库！';
    else if (state.cacheWarm) redisStatus.textContent = '🔥 热数据已在内存就绪（key: item:1001 · TTL 60s）';
    else redisStatus.textContent = '当前缓存为空（下一次查询会穿透查库并自动回填 Redis）';
  }

  const logEl = document.getElementById('scale-log');
  if (logEl) {
    logEl.innerHTML = state.scaleLogs.slice(-8).map((ln) => `<div>${escapeHtml(ln)}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
}

function sendScaleRequest() {
  const ts = new Date().toTimeString().slice(0, 8);
  if (state.bucketTokens <= 0) {
    state.scaleRateLimited += 1;
    state.scaleLogs.push(`[${ts}] 🚫 429 Too Many Requests！令牌桶已空，网关直接限流保护数据库（1 秒后补充令牌）`);
    flashNode('scale-node-limiter');
    updateScaleUi();
    return;
  }

  state.bucketTokens -= 1;
  flashNode('scale-node-limiter');

  if (state.cacheEnabled && state.cacheWarm) {
    state.scaleCacheHits += 1;
    state.scaleLogs.push(`[${ts}] ⚡ GET /item/1001 → Redis 内存命中！仅耗时 3ms 返回（数据库 0 压力）`);
    flashNode('scale-node-redis');
    updateScaleUi();
    return;
  }

  state.scaleDbHits += 1;
  flashNode('scale-node-db');
  if (state.cacheEnabled) {
    state.cacheWarm = true;
    state.scaleLogs.push(`[${ts}] 🗄️ GET /item/1001 → 缓存未命中，查 SQL 耗时 85ms → 已顺手回填 Redis 缓存！`);
  } else {
    state.scaleLogs.push(`[${ts}] 🗄️ GET /item/1001 → 缓存关闭，直击 SQL 硬盘查询耗时 85ms！`);
  }
  updateScaleUi();
}

// ===== Lab 10 (NEW): 微服务熔断器状态机 =====

function updateCbUi() {
  document.getElementById('cb-card-closed')?.classList.toggle('is-active', state.cbState === 'CLOSED');
  document.getElementById('cb-card-open')?.classList.toggle('is-active', state.cbState === 'OPEN');
  document.getElementById('cb-card-half')?.classList.toggle('is-active', state.cbState === 'HALF_OPEN');

  const logEl = document.getElementById('cb-log');
  if (logEl) {
    logEl.innerHTML = state.cbLogs.slice(-8).map((ln) => `<div>${escapeHtml(ln)}</div>`).join('');
    logEl.scrollTop = logEl.scrollHeight;
  }
}

function triggerCbCall() {
  const ts = new Date().toTimeString().slice(0, 8);
  if (state.cbState === 'OPEN') {
    state.cbLogs.push(`[${ts}] 🔴 熔断器 OPEN：直接 1ms 快速降级返回“支付通道维护中”，零线程阻塞！（点「快进冷却」可试探恢复）`);
    updateCbUi();
    return;
  }

  if (state.cbState === 'HALF_OPEN') {
    if (state.cbDownstreamDown) {
      state.cbState = 'OPEN';
      state.cbLogs.push(`[${ts}] 💥 半开探测包仍然超时！熔断器立刻跳回 🔴 OPEN 继续保护上游系统！`);
    } else {
      state.cbState = 'CLOSED';
      state.cbFailStreak = 0;
      state.cbLogs.push(`[${ts}] ✅ 半开探测包成功 (32ms)！下游已恢复，熔断器切回 🟢 CLOSED 全面恢复放行！`);
    }
    updateCbUi();
    return;
  }

  // CLOSED 状态
  if (!state.cbDownstreamDown) {
    state.cbFailStreak = 0;
    state.cbLogs.push(`[${ts}] 🟢 调用支付服务成功 · 28ms 200 OK（连续失败清零）`);
  } else {
    state.cbFailStreak += 1;
    if (state.cbFailStreak >= 3) {
      state.cbState = 'OPEN';
      state.cbLogs.push(`[${ts}] 🚨 支付服务第 3 次连续超时（800ms）！达到阈值，熔断器自动跳闸 → 🔴 OPEN！`);
    } else {
      state.cbLogs.push(`[${ts}] ⚠️ 支付服务调用超时（800ms）！当前连续失败 ${state.cbFailStreak}/3 次`);
    }
  }
  updateCbUi();
}

// ===== Lab 11 (NEW): 全链路 TraceID 瀑布图诊所 =====

function updateTraceLab() {
  const sc = TRACE_SCENARIOS.find((x) => x.id === state.traceScenarioId) || TRACE_SCENARIOS[0];
  const wf = document.getElementById('lab-trace-waterfall');
  const vd = document.getElementById('lab-trace-verdict');
  const pill = document.getElementById('trace-id-pill');
  if (!wf || !vd) return;

  if (pill) pill.textContent = `TraceID: ${sc.traceId} · 总耗时 ${sc.totalMs}ms`;

  wf.innerHTML = sc.spans
    .map((sp) => {
      const leftPct = ((sp.start / sc.totalMs) * 100).toFixed(1);
      const widthPct = Math.max(1.5, (sp.dur / sc.totalMs) * 100).toFixed(1);
      return `
        <div class="trace-row">
          <div class="trace-label" title="${escapeHtml(sp.name)}">
            <span style="color:var(--ink-3);font-family:var(--font-mono);font-size:11px;">[${escapeHtml(sp.service)}]</span> ${escapeHtml(sp.name)}
          </div>
          <div class="trace-bar-track">
            <div class="trace-bar" style="left:${leftPct}%;width:${widthPct}%;background:${sp.color};"></div>
          </div>
          <div class="trace-tag">${escapeHtml(sp.tag)}</div>
        </div>
      `;
    })
    .join('');

  vd.innerHTML = `<p style="margin:0;font-size:13.2px;"><strong>🔎 诊断结论：</strong>${escapeHtml(sc.verdict)}</p>`;

  document.querySelectorAll('[data-trace-sc]').forEach((btn) => {
    btn.classList.toggle('net-btn--active', btn.getAttribute('data-trace-sc') === state.traceScenarioId);
  });
}

// ===== Lab 12: 16 道全链路自测题 =====

function renderQuiz() {
  const container = document.getElementById('quiz-container');
  const pill = document.getElementById('quiz-score-pill');
  const summary = document.getElementById('quiz-summary');
  if (!container) return;

  container.innerHTML = QUIZ_QUESTIONS.map((q, qIdx) => {
    const chosen = state.quizAnswers[q.id];
    const answered = chosen !== undefined;
    const isRight = chosen === q.answer;

    const optsHtml = q.options
      .map((opt, oIdx) => {
        let cls = '';
        if (answered) {
          if (oIdx === q.answer) cls = 'is-correct';
          else if (oIdx === chosen) cls = 'is-wrong';
        }
        const prefix = String.fromCharCode(65 + oIdx);
        return `<button type="button" class="quiz-opt ${cls}" data-quiz-q="${q.id}" data-quiz-opt="${oIdx}"><strong>${prefix}.</strong> ${escapeHtml(opt)}</button>`;
      })
      .join('');

    const expHtml = answered
      ? `<div class="quiz-explain"><strong style="color:${isRight ? 'var(--emerald-600)' : 'var(--rose-600)'};">${isRight ? '✓ 回答正确！' : `✕ 正确答案是 ${String.fromCharCode(65 + q.answer)}。`}</strong> ${escapeHtml(q.explanation)}</div>`
      : '';

    return `<div class="quiz-card"><div class="quiz-q">${qIdx + 1}. ${escapeHtml(q.question)}</div><div class="quiz-options">${optsHtml}</div>${expHtml}</div>`;
  }).join('');

  container.querySelectorAll('[data-quiz-q]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.quizAnswers[btn.getAttribute('data-quiz-q')] = Number(btn.getAttribute('data-quiz-opt'));
      renderQuiz();
    });
  });

  const answeredCount = Object.keys(state.quizAnswers).length;
  const correctCount = QUIZ_QUESTIONS.filter((q) => state.quizAnswers[q.id] === q.answer).length;
  if (pill) pill.textContent = `已答 ${answeredCount} / ${QUIZ_QUESTIONS.length} · 答对 ${correctCount}`;
  if (summary) {
    if (answeredCount === 0) summary.textContent = '点击选项即时查看判定与大白话解析。';
    else if (answeredCount < QUIZ_QUESTIONS.length) summary.textContent = `当前进度 ${answeredCount}/${QUIZ_QUESTIONS.length}，已答对 ${correctCount} 题，继续加油！`;
    else {
      const rate = Math.round((correctCount / QUIZ_QUESTIONS.length) * 100);
      summary.textContent =
        rate >= 75
          ? `🎉 全部通关！得分 ${correctCount}/${QUIZ_QUESTIONS.length}（${rate}%），你已经真正贯通从底层网线到云原生监控的完整网络知识链！`
          : `已完成全部 ${QUIZ_QUESTIONS.length} 题（答对 ${correctCount} 题），建议结合红框解析回看对应章节后重做。`;
    }
  }
}

function showToast(msg) {
  const el = document.getElementById('net-toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('is-visible');
  if (state.toastTimer) clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => {
    el.classList.remove('is-visible');
  }, 2400);
}

function toggleChapterMastery(chId) {
  const ch = CHAPTERS.find((c) => c.id === chId);
  if (!ch) return;
  let nowDone = false;
  if (state.mastered.has(chId)) {
    state.mastered.delete(chId);
  } else {
    state.mastered.add(chId);
    nowDone = true;
  }
  saveMastered(state.mastered);
  renderHomeOverview();
  renderTocAndProgress();
  const count = CHAPTERS.filter((c) => state.mastered.has(c.id)).length;
  showToast(
    nowDone
      ? `✓ 已点亮第 ${ch.num} 章（当前进度 ${count}/${CHAPTERS.length}）`
      : `已取消第 ${ch.num} 章掌握标记（${count}/${CHAPTERS.length}）`
  );
}

// ===== 首页总览（仅目录与链条） vs 单章沉浸阅读切换 =====

const CHAPTER_ID_SET = new Set(CHAPTERS.map((c) => c.id));

function stopAllLabTimers() {
  stopJourneyPlay();
  stopTcpPlay();
  stopRealtimeDemo();
}

function updateScrollBar() {
  const scrollBar = document.getElementById('net-scroll-bar');
  if (!scrollBar) return;
  const doc = document.documentElement;
  const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
  const pct = Math.min(100, Math.max(0, (window.scrollY / maxScroll) * 100));
  scrollBar.style.width = `${pct.toFixed(1)}%`;
}

function renderReaderBar() {
  const bar = document.getElementById('net-reader-bar');
  if (!bar) return;
  const idx = CHAPTERS.findIndex((c) => c.id === state.activeChapterId);
  const cur = CHAPTERS[idx] || CHAPTERS[0];
  const prevCh = idx > 0 ? CHAPTERS[idx - 1] : null;
  const nextCh = idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;

  bar.innerHTML = `
    <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
      <a href="#" data-go-home="1" style="color:var(--ink-2);font-weight:650;">目录总览</a>
      <span style="color:var(--ink-4);">/</span>
      <span style="font-family:var(--font-mono);color:var(--ink-3);font-variant-numeric:tabular-nums;">CH ${cur.num} of ${CHAPTERS.length}</span>
    </div>
    <div style="display:flex;align-items:center;gap:16px;">
      ${prevCh ? `<a href="#${prevCh.id}" class="net-btn-link">← ${prevCh.num} ${escapeHtml(prevCh.short)}</a>` : '<span style="color:var(--ink-4);font-size:12.5px;">首章</span>'}
      ${nextCh ? `<a href="#${nextCh.id}" class="net-btn-link">${nextCh.num} ${escapeHtml(nextCh.short)} →</a>` : '<span style="color:var(--ink-4);font-size:12.5px;">末章</span>'}
    </div>
  `;
}

function setChapterStage(chId, stage, { scrollTop = true } = {}) {
  const art = document.getElementById(chId);
  if (!art) return;
  const valid = new Set(['concept', 'lab', 'deep', 'all']);
  const nextStage = valid.has(stage) ? stage : 'concept';
  state.chapterStages[chId] = nextStage;
  art.setAttribute('data-active-stage', nextStage);

  const nav = art.querySelector(`[data-stage-nav="${chId}"]`);
  if (nav) {
    nav.querySelectorAll('[data-set-stage]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.getAttribute('data-set-stage') === nextStage);
    });
  }
  if (scrollTop) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  requestAnimationFrame(updateScrollBar);
}

function renderHomeOverview() {
  const homeEl = document.getElementById('net-home-view');
  if (homeEl) {
    homeEl.innerHTML = buildHomeOverviewHtml(state.mastered, state.searchQuery, state.activeAct);
  }
}

function applyViewState({ scrollTargetId = null, syncHash = true } = {}) {
  const isChapter = state.view === 'chapter' && CHAPTER_ID_SET.has(state.activeChapterId);
  document.body.classList.toggle('is-chapter-view', isChapter);

  document.querySelectorAll('.net-chapter').forEach((art) => {
    art.classList.toggle('is-open', isChapter && art.id === state.activeChapterId);
  });

  if (syncHash) {
    const desiredHash = isChapter ? `#${state.activeChapterId}` : '';
    if (window.location.hash !== desiredHash) {
      if (desiredHash) window.history.pushState(null, '', desiredHash);
      else window.history.pushState(null, '', window.location.pathname + window.location.search);
    }
  }

  renderHomeOverview();
  renderTocAndProgress();
  if (isChapter) renderReaderBar();

  if (scrollTargetId) {
    requestAnimationFrame(() => {
      const target = document.getElementById(scrollTargetId);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
      updateScrollBar();
    });
  } else {
    window.scrollTo({ top: 0, behavior: 'instant' });
    requestAnimationFrame(updateScrollBar);
  }
}

function openHome(syncHash = true) {
  stopAllLabTimers();
  state.view = 'home';
  applyViewState({ syncHash });
}

function openChapter(chId, { scrollTargetId = null, syncHash = true, stage = null } = {}) {
  if (!CHAPTER_ID_SET.has(chId)) return;
  if (state.activeChapterId !== chId) stopAllLabTimers();
  state.view = 'chapter';
  state.activeChapterId = chId;
  const desiredStage = stage || state.chapterStages[chId] || 'concept';
  setChapterStage(chId, desiredStage, { scrollTop: false });
  applyViewState({ scrollTargetId, syncHash });
}

function syncFromLocationHash() {
  const rawHash = (window.location.hash || '').replace(/^#/, '');
  if (CHAPTER_ID_SET.has(rawHash)) {
    openChapter(rawHash, { syncHash: false });
  } else if (rawHash === 'lab-quiz') {
    openChapter('ch-debug', { scrollTargetId: 'lab-quiz', syncHash: false, stage: 'lab' });
  } else {
    openHome(false);
  }
}

// ===== 分组目录、进度同步与滚动条 =====

function renderTocAndProgress() {
  const tocEl = document.getElementById('net-toc-list');
  const labelEl = document.getElementById('net-progress-label');
  const fillEl = document.getElementById('net-progress-fill');

  const doneCount = CHAPTERS.filter((c) => state.mastered.has(c.id)).length;
  const pct = Math.round((doneCount / CHAPTERS.length) * 100);
  if (labelEl) labelEl.textContent = `已掌握 ${doneCount} / ${CHAPTERS.length} 章`;
  if (fillEl) fillEl.style.width = `${pct}%`;

  if (tocEl) {
    let lastGroup = '';
    const parts = [];
    for (const c of CHAPTERS) {
      if (c.group && c.group !== lastGroup) {
        lastGroup = c.group;
        parts.push(`<div class="net-toc-group">${escapeHtml(c.group)}</div>`);
      }
      const active = state.view === 'chapter' && c.id === state.activeChapterId;
      const done = state.mastered.has(c.id);
      parts.push(`
        <a href="#${c.id}" class="net-toc-item ${active ? 'is-active' : ''}">
          <span class="net-toc-num">${c.num}</span>
          <span>${escapeHtml(c.short)}</span>
          ${done ? '<span class="net-toc-check">✓</span>' : ''}
        </a>
      `);
    }
    tocEl.innerHTML = parts.join('');
  }

  document.querySelectorAll('[data-master-toggle]').forEach((btn) => {
    const chId = btn.getAttribute('data-master-toggle');
    const done = state.mastered.has(chId);
    btn.classList.toggle('is-done', done);
    btn.textContent = done ? '✓ 已掌握本章' : '标记为已掌握 ✓';
  });
}

function setupScrollProgress() {
  window.addEventListener('scroll', updateScrollBar, { passive: true });
  updateScrollBar();

  // 极轻微液态玻璃光泽随指针流动（低发光，仅作用于核心玻璃透镜）
  document.addEventListener(
    'pointermove',
    (e) => {
      const target = e.target?.closest?.('.net-chain-map, .net-lab, .net-analogy, .net-takeaway');
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty('--mx', `${Math.round(e.clientX - rect.left)}px`);
      target.style.setProperty('--my', `${Math.round(e.clientY - rect.top)}px`);
    },
    { passive: true }
  );
}

// ===== 统一绑定全部交互事件 =====

function bindAllEvents() {
  // 全局委托：返回首页 / 篇章筛选 / 章节阶段切换 / 清除搜索 / 复制代码 / 章节切换
  document.addEventListener('click', (e) => {
    const actBtn = e.target.closest('[data-act-tab]');
    if (actBtn) {
      e.preventDefault();
      state.activeAct = actBtn.getAttribute('data-act-tab') || 'all';
      renderHomeOverview();
      return;
    }
    const stageBtn = e.target.closest('[data-set-stage]');
    if (stageBtn) {
      e.preventDefault();
      const chId = stageBtn.getAttribute('data-ch-id') || state.activeChapterId;
      const st = stageBtn.getAttribute('data-set-stage');
      setChapterStage(chId, st, { scrollTop: true });
      return;
    }
    const clearBtn = e.target.closest('[data-clear-search]');
    if (clearBtn) {
      e.preventDefault();
      state.searchQuery = '';
      const searchInput = document.getElementById('net-search-input');
      if (searchInput) searchInput.value = '';
      renderHomeOverview();
      showToast('已清空筛选，展示全部 13 章');
      return;
    }
    const copyBtn = e.target.closest('[data-copy-code]');
    if (copyBtn) {
      e.preventDefault();
      const card = copyBtn.closest('.code-card');
      const codeText = card?.querySelector('pre code')?.textContent || '';
      if (codeText) {
        let finished = false;
        const doneCopy = () => {
          if (finished) return;
          finished = true;
          copyBtn.classList.add('is-copied');
          copyBtn.textContent = '已复制 ✓';
          showToast('✓ Python 示例代码已复制到剪贴板');
          setTimeout(() => {
            copyBtn.classList.remove('is-copied');
            copyBtn.textContent = '复制代码';
          }, 1800);
        };
        const fallbackCopy = () => {
          try {
            const ta = document.createElement('textarea');
            ta.value = codeText;
            ta.setAttribute('readonly', '');
            ta.style.position = 'fixed';
            ta.style.opacity = '0';
            ta.style.pointerEvents = 'none';
            document.body.appendChild(ta);
            ta.select();
            document.execCommand('copy');
            document.body.removeChild(ta);
          } catch {
            // 忽略无剪贴板权限环境
          }
          doneCopy();
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          const guard = setTimeout(fallbackCopy, 250);
          navigator.clipboard
            .writeText(codeText)
            .then(() => {
              clearTimeout(guard);
              doneCopy();
            })
            .catch(() => {
              clearTimeout(guard);
              fallbackCopy();
            });
        } else {
          fallbackCopy();
        }
      }
      return;
    }
    const homeBtn = e.target.closest('[data-go-home]');
    if (homeBtn) {
      e.preventDefault();
      openHome(true);
      return;
    }
    const quizShortcut = e.target.closest('[data-open-quiz]');
    if (quizShortcut) {
      e.preventDefault();
      openChapter('ch-debug', { scrollTargetId: 'lab-quiz', syncHash: true, stage: 'lab' });
      return;
    }
    const chLink = e.target.closest('a[href^="#ch-"], [data-open-chapter]');
    if (chLink) {
      const chId = chLink.getAttribute('data-open-chapter') || (chLink.getAttribute('href') || '').replace(/^#/, '');
      if (CHAPTER_ID_SET.has(chId)) {
        e.preventDefault();
        openChapter(chId, { syncHash: true });
      }
    }
  });

  // 首页实时关键词筛选
  const searchInput = document.getElementById('net-search-input');
  searchInput?.addEventListener('input', (e) => {
    state.searchQuery = e.target.value;
    renderHomeOverview();
  });

  // 全局专业键盘控制：/ 或 Ctrl+K 聚焦检索，Esc 返回首页/清检索，←/→ 切章，M 打卡
  document.addEventListener('keydown', (e) => {
    const activeEl = document.activeElement;
    const tag = (activeEl?.tagName || '').toLowerCase();
    const inputType = tag === 'input' ? (activeEl.getAttribute('type') || 'text').toLowerCase() : '';
    const isTyping =
      tag === 'textarea' ||
      activeEl?.isContentEditable ||
      (tag === 'input' && !['checkbox', 'radio', 'range', 'button'].includes(inputType));

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (state.view !== 'home') openHome(true);
      const input = document.getElementById('net-search-input');
      input?.focus();
      input?.select();
      return;
    }

    if (e.key === 'Escape') {
      if (isTyping && document.activeElement?.id === 'net-search-input') {
        if (state.searchQuery) {
          state.searchQuery = '';
          document.activeElement.value = '';
          renderHomeOverview();
        }
        document.activeElement.blur();
        return;
      }
      if (state.view === 'chapter') {
        e.preventDefault();
        openHome(true);
        showToast('已按 Esc 返回目录与知识链总览');
      }
      return;
    }

    if (isTyping || e.ctrlKey || e.metaKey || e.altKey) return;

    if (e.key === '/') {
      e.preventDefault();
      if (state.view !== 'home') openHome(true);
      document.getElementById('net-search-input')?.focus();
      return;
    }

    if (state.view === 'chapter') {
      const idx = CHAPTERS.findIndex((c) => c.id === state.activeChapterId);
      if (e.key === 'ArrowRight' || e.key === ']') {
        if (idx >= 0 && idx < CHAPTERS.length - 1) {
          e.preventDefault();
          const next = CHAPTERS[idx + 1];
          openChapter(next.id, { syncHash: true });
          showToast(`→ 已切换至第 ${next.num} 章：${next.short}`);
        }
      } else if (e.key === 'ArrowLeft' || e.key === '[') {
        if (idx > 0) {
          e.preventDefault();
          const prev = CHAPTERS[idx - 1];
          openChapter(prev.id, { syncHash: true });
          showToast(`← 已切换至第 ${prev.num} 章：${prev.short}`);
        }
      } else if (e.key.toLowerCase() === 'm') {
        e.preventDefault();
        toggleChapterMastery(state.activeChapterId);
      } else if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault();
        const map = { '1': 'concept', '2': 'lab', '3': 'deep' };
        const names = { '1': '① 核心直觉', '2': '② 动手实验', '3': '③ 速查与延伸' };
        setChapterStage(state.activeChapterId, map[e.key], { scrollTop: true });
        showToast(`已切换至 ${names[e.key]}`);
      }
    }
  });

  window.addEventListener('hashchange', syncFromLocationHash);
  window.addEventListener('popstate', syncFromLocationHash);

  document.querySelectorAll('[data-master-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      toggleChapterMastery(btn.getAttribute('data-master-toggle'));
    });
  });

  // Lab 1
  const urlInput = document.getElementById('lab-url-input');
  urlInput?.addEventListener('input', (e) => { state.urlInput = e.target.value; updateUrlLab(); });
  document.querySelectorAll('[data-url-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.urlInput = URL_PRESETS[Number(btn.getAttribute('data-url-preset'))].url;
      if (urlInput) urlInput.value = state.urlInput;
      updateUrlLab();
    });
  });
  document.getElementById('btn-journey-prev')?.addEventListener('click', () => { stopJourneyPlay(); state.journeyIdx = Math.max(0, state.journeyIdx - 1); updateJourneyLab(); });
  document.getElementById('btn-journey-next')?.addEventListener('click', () => { stopJourneyPlay(); state.journeyIdx = Math.min(JOURNEY_STEPS.length - 1, state.journeyIdx + 1); updateJourneyLab(); });
  document.getElementById('btn-journey-play')?.addEventListener('click', () => {
    if (state.journeyTimer) { stopJourneyPlay(); return; }
    if (state.journeyIdx >= JOURNEY_STEPS.length - 1) state.journeyIdx = 0;
    updateJourneyLab();
    const playBtn = document.getElementById('btn-journey-play');
    if (playBtn) playBtn.textContent = '⏸ 暂停';
    state.journeyTimer = setInterval(() => {
      if (state.journeyIdx >= JOURNEY_STEPS.length - 1) { stopJourneyPlay(); return; }
      state.journeyIdx += 1;
      updateJourneyLab();
    }, 1100);
  });

  // Lab 2
  document.querySelectorAll('[data-encap-dir]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.encapDir = btn.getAttribute('data-encap-dir');
      state.encapLayerIdx = state.encapDir === 'send' ? 0 : 3;
      updateEncapLab();
    });
  });

  // Lab 3
  document.querySelectorAll('[data-tcp-mode]').forEach((btn) => {
    btn.addEventListener('click', () => { stopTcpPlay(); state.tcpMode = btn.getAttribute('data-tcp-mode'); state.tcpStep = 0; updateTcpLab(); });
  });
  document.getElementById('btn-tcp-reset')?.addEventListener('click', () => { stopTcpPlay(); state.tcpStep = 0; updateTcpLab(); });
  document.getElementById('btn-tcp-step')?.addEventListener('click', () => {
    stopTcpPlay();
    if (state.tcpStep < TCP_SCENARIOS[state.tcpMode].steps.length) { state.tcpStep += 1; updateTcpLab(); }
  });
  document.getElementById('btn-tcp-play')?.addEventListener('click', () => {
    if (state.tcpTimer) { stopTcpPlay(); return; }
    const maxSteps = TCP_SCENARIOS[state.tcpMode].steps.length;
    if (state.tcpStep >= maxSteps) state.tcpStep = 0;
    updateTcpLab();
    const btn = document.getElementById('btn-tcp-play');
    if (btn) btn.textContent = '⏸ 暂停';
    state.tcpTimer = setInterval(() => {
      if (state.tcpStep >= maxSteps) { stopTcpPlay(); return; }
      state.tcpStep += 1;
      updateTcpLab();
    }, 950);
  });

  // Lab 4: BIO vs epoll
  const ioRange = document.getElementById('rng-io-conns');
  ioRange?.addEventListener('input', (e) => { state.ioConns = Number(e.target.value); updateIoLab(); });
  document.querySelectorAll('[data-io-preset]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.ioConns = Number(btn.getAttribute('data-io-preset'));
      if (ioRange) ioRange.value = String(state.ioConns);
      updateIoLab();
    });
  });

  // Lab 5: HTTP 沙盒
  document.querySelectorAll('[data-http-scenario]').forEach((btn) => {
    btn.addEventListener('click', () => { state.httpScenarioId = btn.getAttribute('data-http-scenario'); runHttpSandbox(); });
  });
  document.getElementById('chk-http-token')?.addEventListener('change', (e) => { state.httpWithToken = Boolean(e.target.checked); runHttpSandbox(); });
  document.getElementById('chk-http-etag')?.addEventListener('change', (e) => { state.httpWithEtag = Boolean(e.target.checked); runHttpSandbox(); });
  document.getElementById('btn-http-send')?.addEventListener('click', () => runHttpSandbox());

  // Lab 6: MITM
  document.querySelectorAll('[data-mitm-proto]').forEach((btn) => {
    btn.addEventListener('click', () => { state.mitmProtocol = btn.getAttribute('data-mitm-proto'); updateMitmLab(); });
  });
  document.getElementById('chk-mitm-tamper')?.addEventListener('change', (e) => { state.mitmTamper = Boolean(e.target.checked); updateMitmLab(); });
  document.getElementById('inp-mitm-user')?.addEventListener('input', (e) => { state.mitmUser = e.target.value; updateMitmLab(); });
  document.getElementById('inp-mitm-amount')?.addEventListener('input', (e) => { state.mitmAmount = e.target.value; updateMitmLab(); });

  // Lab 6-B: 网络隐私泄露透视镜
  const onLeakToggle = () => {
    updatePrivacyLeakLab();
    const score = [state.leakDnsFixed, state.leakWebrtcFixed, state.leakIpv6Fixed, state.leakSniFixed].filter(Boolean).length;
    if (score === 4) showToast('🛡️ 4/4 全部网络隐私旁路已封堵！');
  };
  document.getElementById('chk-leak-dns')?.addEventListener('change', (e) => { state.leakDnsFixed = Boolean(e.target.checked); onLeakToggle(); });
  document.getElementById('chk-leak-webrtc')?.addEventListener('change', (e) => { state.leakWebrtcFixed = Boolean(e.target.checked); onLeakToggle(); });
  document.getElementById('chk-leak-ipv6')?.addEventListener('change', (e) => { state.leakIpv6Fixed = Boolean(e.target.checked); onLeakToggle(); });
  document.getElementById('chk-leak-sni')?.addEventListener('change', (e) => { state.leakSniFixed = Boolean(e.target.checked); onLeakToggle(); });

  // Lab 7: Realtime
  document.querySelectorAll('[data-rt-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      stopRealtimeDemo();
      state.rtMode = btn.getAttribute('data-rt-mode');
      state.rtReqCount = 0; state.rtWastedCount = 0; state.rtLatencyLabel = '—'; state.rtText = '';
      state.rtLogs = ['已切换协议模式，点击「▶ 演示推送过程」运行模拟。'];
      updateRealtimeUi();
    });
  });
  document.getElementById('btn-rt-start')?.addEventListener('click', () => { if (state.rtRunning) stopRealtimeDemo(); else startRealtimeDemo(); });
  document.getElementById('btn-rt-reset')?.addEventListener('click', () => {
    stopRealtimeDemo();
    state.rtReqCount = 0; state.rtWastedCount = 0; state.rtLatencyLabel = '—'; state.rtText = '';
    state.rtLogs = ['已重置：点击「▶ 演示推送过程」重新观察。'];
    updateRealtimeUi();
  });

  // Lab 8: CDN + Nginx
  document.getElementById('btn-arch-static')?.addEventListener('click', () => sendArchRequest('static'));
  document.getElementById('btn-arch-api')?.addEventListener('click', () => sendArchRequest('api'));
  document.getElementById('btn-arch-burst')?.addEventListener('click', () => { for (let i = 0; i < 6; i++) setTimeout(() => sendArchRequest('api'), i * 150); });
  document.getElementById('btn-arch-reset')?.addEventListener('click', () => {
    state.cdnHits = 0; state.nginxHits = 0; state.backendHits = [0, 0, 0]; state.rrIndex = 0;
    state.archLogs = ['统计已清零：可重新发送静态或动态请求观察流量分发。'];
    updateArchStats();
  });
  document.getElementById('chk-arch-cdn')?.addEventListener('change', (e) => {
    state.cdnEnabled = Boolean(e.target.checked);
    state.archLogs.push(state.cdnEnabled ? '⚙️ 已开启 CDN 边缘缓存' : '⚙️ 已关闭 CDN 边缘缓存（静态资源将直达源站 Nginx）');
    updateArchStats();
  });
  document.getElementById('chk-arch-down')?.addEventListener('change', (e) => {
    state.app2Down = Boolean(e.target.checked);
    state.archLogs.push(state.app2Down ? '💥 App-2 (:8002) 心跳超时！Nginx 已自动摘除' : '✅ App-2 (:8002) 恢复健康！已重新加入负载均衡池');
    updateArchStats();
  });

  // Lab 9: Redis + 令牌桶
  document.getElementById('btn-scale-one')?.addEventListener('click', () => sendScaleRequest());
  document.getElementById('btn-scale-burst')?.addEventListener('click', () => { for (let i = 0; i < 8; i++) setTimeout(() => sendScaleRequest(), i * 90); });
  document.getElementById('btn-scale-evict')?.addEventListener('click', () => {
    state.cacheWarm = false;
    state.scaleLogs.push('🗑️ 已手动清空 Redis 缓存：下一次放行请求将会穿透查库并回填缓存');
    updateScaleUi();
  });
  document.getElementById('btn-scale-reset')?.addEventListener('click', () => {
    state.cacheWarm = false; state.bucketTokens = state.bucketMax;
    state.scaleCacheHits = 0; state.scaleDbHits = 0; state.scaleRateLimited = 0;
    state.scaleLogs = ['统计已清零，令牌桶已重新注满（5/5 枚）。'];
    updateScaleUi();
  });
  document.getElementById('chk-scale-cache')?.addEventListener('change', (e) => {
    state.cacheEnabled = Boolean(e.target.checked);
    state.scaleLogs.push(state.cacheEnabled ? '⚡ 已开启 Redis 内存缓存' : '⚠️ 已关闭 Redis 缓存：后续放行请求将直接落到底层 SQL 数据库');
    updateScaleUi();
  });
  setInterval(() => {
    if (state.bucketTokens < state.bucketMax) { state.bucketTokens += 1; updateScaleUi(); }
  }, 1000);

  // Lab 10: 微服务熔断器
  document.getElementById('btn-cb-call')?.addEventListener('click', () => triggerCbCall());
  document.getElementById('btn-cb-cool')?.addEventListener('click', () => {
    if (state.cbState === 'OPEN') {
      state.cbState = 'HALF_OPEN';
      state.cbLogs.push('⏳ 冷却计时到期！熔断器进入 🟡 HALF-OPEN：下次调用将作为探测包测试下游是否恢复！');
    } else {
      state.cbLogs.push('ℹ️ 当前熔断器未处于 OPEN 跳闸状态，无需冷却。');
    }
    updateCbUi();
  });
  document.getElementById('btn-cb-reset')?.addEventListener('click', () => {
    state.cbState = 'CLOSED'; state.cbFailStreak = 0;
    state.cbLogs = ['熔断器已重置为 🟢 CLOSED 状态。'];
    updateCbUi();
  });
  document.getElementById('chk-cb-down')?.addEventListener('change', (e) => {
    state.cbDownstreamDown = Boolean(e.target.checked);
    state.cbLogs.push(state.cbDownstreamDown ? '💥 下游支付服务发生严重故障（请求开始超时）！' : '✅ 下游支付服务已修复恢复正常响应！');
    updateCbUi();
  });

  // Lab 11: TraceID 瀑布图诊所
  document.querySelectorAll('[data-trace-sc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.traceScenarioId = btn.getAttribute('data-trace-sc');
      updateTraceLab();
    });
  });

  // Lab 12: 重置自测题
  document.getElementById('btn-quiz-reset')?.addEventListener('click', () => { state.quizAnswers = {}; renderQuiz(); });
}

function bootstrap() {
  const contentEl = document.getElementById('net-content');
  if (!contentEl) return;
  contentEl.innerHTML = buildAllChaptersHtml(state);

  updateUrlLab();
  updateJourneyLab();
  updateEncapLab();
  updateTcpLab();
  updateIoLab();
  runHttpSandbox();
  updateMitmLab();
  updatePrivacyLeakLab();
  updateRealtimeUi();
  updateArchStats();
  updateScaleUi();
  updateCbUi();
  updateTraceLab();
  renderQuiz();
  bindAllEvents();
  setupScrollProgress();
  syncFromLocationHash();
}

bootstrap();
