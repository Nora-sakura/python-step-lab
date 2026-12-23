import {
  CHAPTERS,
  URL_PRESETS,
  DNS_RECORDS,
  COMMON_PORTS,
  TCP_VS_UDP,
  HTTP_METHODS,
  HTTP_STATUS_GROUPS,
  HTTP_SANDBOX_SCENARIOS,
  SECURITY_THREATS,
  MODERN_PROTOCOLS,
  LOAD_BALANCE_STRATEGIES,
  CACHE_PITFALLS,
  DEPLOYMENT_MODELS,
  CLI_COMMANDS,
  TROUBLESHOOTING_CASES,
} from '../data/networkGuide.js';
import {
  IO_MODEL_TABLE,
  SERIALIZATION_COMPARE,
  L4_VS_L7_TABLE,
  DB_NETWORK_TOPICS,
  TRACE_SCENARIOS,
  LEAK_CASES,
  NETWORK_PRIVACY_LEAKS,
  COMMON_FAQS,
  QUIZ_QUESTIONS,
} from '../data/networkExtended.js';

export function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const ACT_LIST = [
  { id: '第一篇 · 从电信号到可靠通道', short: '第一篇 · 通道基石', color: '#38bdf8' },
  { id: '第二篇 · 应用协议、安全与实时进化', short: '第二篇 · 协议与安全', color: '#fbbf24' },
  { id: '第三篇 · 高并发服务器与分布式系统', short: '第三篇 · 高并发架构', color: '#2dd4bf' },
  { id: '第四篇 · 云原生部署、监控与全链路实战', short: '第四篇 · 云原生与实战', color: '#34d399' },
];

const CHAPTER_KEYWORDS = {
  'ch-journey': 'url dns doh geodns cname aaaa mx txt 域名 解析 旅程',
  'ch-layers': 'arp mac ip ipv4 ipv6 cidr 子网掩码 nat 127.0.0.1 0.0.0.0 bgp ttl 端口',
  'ch-tcp-udp': 'tcp udp quic 三次握手 四次挥手 丢包 重传 time_wait 粘包 bbr 拥塞控制',
  'ch-kernel': 'socket 内核 epoll bio nio c10k fd 文件描述符 syn flood 零拷贝 sendfile',
  'ch-http': 'http rest get post put patch delete 200 304 401 403 404 502 缓存 etag cookie jwt oauth2 cors',
  'ch-security': 'https tls 1.3 ca 证书 加密 mitm 中间人 xss csrf sql 注入 ddos 泄露 dns泄露 webrtc泄露 ipv6泄露 sni ech 密钥 idor 越权',
  'ch-realtime': 'sse websocket ws webrtc stun turn grpc protobuf graphql webhook mqtt 实时 推送 打字机 序列化',
  'ch-server': 'nginx cdn 反向代理 正向代理 负载均衡 l4 l7 网关 灰度 轮询 静态 动态',
  'ch-scale': 'redis 缓存 穿透 击穿 雪崩 限流 令牌桶 429 消息队列 mq kafka 削峰 幂等',
  'ch-distributed': '数据库 连接池 主从复制 读写分离 分库分表 cap 熔断器 circuit breaker 超时 重试 退避',
  'ch-deploy': '防火墙 安全组 内网穿透 tunnel docker compose k8s kubernetes ingress serverless netlify cloudflare cicd',
  'ch-observe': '监控 可观测性 metrics p99 logs 日志 traceid 全链路追踪 瀑布图 慢sql',
  'ch-debug': 'ping nslookup curl tracert netstat f12 排错 python socket asyncio faq 常见问题 泄露 20题 自测',
};

const CHAPTER_LAB_TAGS = {
  'ch-journey': 'URL 解剖 & 6 跳模拟',
  'ch-layers': 'TCP/IP 套娃封包透视',
  'ch-tcp-udp': 'TCP 握手与重传模拟',
  'ch-kernel': 'BIO vs epoll 压测',
  'ch-http': '真实 HTTP 报文沙盒',
  'ch-security': 'MITM & DNS/WebRTC 透视',
  'ch-realtime': 'Polling / SSE / WS 对决',
  'ch-server': 'CDN + Nginx 负载均衡',
  'ch-scale': 'Redis + 429 限流压测',
  'ch-distributed': '微服务熔断器状态机',
  'ch-deploy': '云原生上线演进图解',
  'ch-observe': 'TraceID 瀑布图诊所',
  'ch-debug': '10 问 FAQ & 20 题验收',
};

export function buildChainMapHtml(masteredSet) {
  const nodesHtml = CHAPTERS.map((c, idx) => {
    const done = masteredSet.has(c.id);
    const arrow = idx < CHAPTERS.length - 1 ? '<span class="net-chain-arrow">→</span>' : '';
    return `
      <a href="#${c.id}" class="net-chain-node ${done ? 'is-done' : ''}" title="${escapeHtml(c.title)}">
        <span class="net-chain-node-num">${c.num}</span>
        <span>${escapeHtml(c.short)}</span>
        ${done ? '<span>✓</span>' : ''}
      </a>${arrow}
    `;
  }).join('');

  return `
    <div class="net-chain-map-head">
      <div style="font-size:13.5px;font-weight:800;color:var(--ink-1);">13 环因果知识链条</div>
      <span style="font-size:12px;color:var(--ink-3);">点击任意环节直接进入 · 绿标为已掌握</span>
    </div>
    <div class="net-chain-nodes">${nodesHtml}</div>
  `;
}

export function buildHomeOverviewHtml(masteredSet, rawQuery = '', activeAct = ACT_LIST[0].id) {
  const query = (rawQuery || '').trim().toLowerCase();
  const isSearching = Boolean(query);

  const actTabsHtml = !isSearching
    ? `
      <div class="net-act-tabs" role="tablist" aria-label="按篇章浏览">
        ${ACT_LIST.map((act) => {
          const cnt = CHAPTERS.filter((c) => c.group === act.id).length;
          const active = activeAct === act.id;
          return `
            <button type="button" role="tab" aria-selected="${active}" class="net-act-tab ${active ? 'is-active' : ''}" data-act-tab="${escapeHtml(act.id)}">
              <span>${escapeHtml(act.short)}</span>
              <span class="net-act-tab-count">${cnt}</span>
            </button>
          `;
        }).join('')}
        <button type="button" role="tab" aria-selected="${activeAct === 'all'}" class="net-act-tab ${activeAct === 'all' ? 'is-active' : ''}" data-act-tab="all">
          <span>全部</span>
          <span class="net-act-tab-count">${CHAPTERS.length}</span>
        </button>
      </div>
    `
    : '';

  let visibleChapters = CHAPTERS;
  if (isSearching) {
    visibleChapters = CHAPTERS.filter((ch) => {
      const hay = `${ch.num} ${ch.short} ${ch.title} ${ch.group} ${ch.chain?.solve || ''} ${CHAPTER_KEYWORDS[ch.id] || ''}`.toLowerCase();
      return hay.includes(query);
    });
  } else if (activeAct !== 'all') {
    visibleChapters = CHAPTERS.filter((ch) => ch.group === activeAct);
  }

  const groups = [];
  const byGroup = new Map();
  for (const ch of visibleChapters) {
    if (!byGroup.has(ch.group)) {
      const list = [];
      byGroup.set(ch.group, list);
      groups.push({ name: ch.group, items: list });
    }
    byGroup.get(ch.group).push(ch);
  }

  const actsHtml = groups.length
    ? groups
        .map((grp) => {
          const meta = ACT_LIST.find((a) => a.id === grp.name) || ACT_LIST[0];
          const doneInGrp = grp.items.filter((c) => masteredSet.has(c.id)).length;
          const rowsHtml = grp.items
            .map((c) => {
              const done = masteredSet.has(c.id);
              const labTag = CHAPTER_LAB_TAGS[c.id] || '原理详解';
              return `
                <a href="#${c.id}" class="net-dir-row ${done ? 'is-done' : ''}" data-open-chapter="${c.id}">
                  <span class="net-dir-num">${c.num}</span>
                  <div>
                    <div class="net-dir-title">${escapeHtml(c.title)}</div>
                    <div class="net-dir-sub">${escapeHtml(c.chain?.solve || '')}</div>
                  </div>
                  <div class="net-dir-meta">
                    ${done ? '<span style="color:var(--emerald-600);font-weight:700;">✓ 已掌握</span>' : `<span class="net-dir-lab-label">${escapeHtml(labTag)}</span>`}
                    <span class="net-dir-arrow" aria-hidden="true">→</span>
                  </div>
                </a>
              `;
            })
            .join('');

          return `
            <section>
              <div class="net-dir-act-head">
                <div class="net-dir-act-title">
                  <span class="net-act-dot" style="background:${meta.color};"></span>
                  <span>${escapeHtml(grp.name)}</span>
                </div>
                <span style="font-size:12px;color:var(--ink-4);font-family:var(--font-mono);font-variant-numeric:tabular-nums;">
                  ${doneInGrp} / ${grp.items.length}
                </span>
              </div>
              <div class="net-dir-list">${rowsHtml}</div>
            </section>
          `;
        })
        .join('')
    : `
      <div class="net-search-empty">
        <div style="font-size:15px;font-weight:800;color:var(--ink-1);margin-bottom:6px;">没有找到匹配「${escapeHtml(rawQuery)}」的章节</div>
        <div style="font-size:13.5px;color:var(--ink-3);margin-bottom:16px;">试试搜 DNS、WebRTC、泄露、Redis、429、Socket、Docker 或 FAQ</div>
        <button type="button" class="net-btn net-btn--primary" data-clear-search="1">清空筛选</button>
      </div>
    `;

  return `
    <section id="net-chain-map" class="net-chain-map">${buildChainMapHtml(masteredSet)}</section>
    ${actTabsHtml}
    <div class="net-dir-acts">${actsHtml}</div>
  `;
}

// ===== 单章三步渐进式头部与阶段切换组件 =====

function renderChapterHeader(chId, labLabel = '② 动手实验', deepLabel = '③ 速查与延伸') {
  const ch = CHAPTERS.find((c) => c.id === chId);
  return `
    <div class="net-chapter-head">
      <div class="net-chapter-kicker">CHAPTER ${ch.num} · ${escapeHtml(ch.group)}</div>
      <h2>${escapeHtml(ch.title)}</h2>
      <p class="net-chain-line">${escapeHtml(ch.chain?.from || '')}</p>
    </div>

    <div class="net-stage-nav" data-stage-nav="${chId}">
      <div class="net-stage-tabs" role="tablist">
        <button type="button" class="net-stage-tab is-active" data-set-stage="concept" data-ch-id="${chId}">① 核心直觉</button>
        <button type="button" class="net-stage-tab" data-set-stage="lab" data-ch-id="${chId}">${escapeHtml(labLabel)}</button>
        <button type="button" class="net-stage-tab" data-set-stage="deep" data-ch-id="${chId}">${escapeHtml(deepLabel)}</button>
      </div>
      <button type="button" class="net-stage-all-btn" data-set-stage="all" data-ch-id="${chId}">展开全文</button>
    </div>
  `;
}

function renderTakeaway(chId) {
  const ch = CHAPTERS.find((c) => c.id === chId);
  return `
    <div class="net-takeaway">
      <span class="net-takeaway-label">本章只记住这一件事</span>
      ${escapeHtml(ch?.chain?.solve || '')}
    </div>
  `;
}

function renderStageCta(chId, nextStage, promptText, btnText) {
  return `
    <div class="net-stage-cta">
      <div class="net-stage-cta-text">${promptText}</div>
      <button type="button" class="net-btn net-btn--primary" data-set-stage="${nextStage}" data-ch-id="${chId}">${escapeHtml(btnText)}</button>
    </div>
  `;
}

function renderCrossLinks(items) {
  if (!items || !items.length) return '';
  return `
    <div class="xref-bar">
      <span style="font-size:12px;font-weight:700;color:var(--ink-3);">相关章节串联：</span>
      ${items.map((it) => `<a href="#${it.id}" class="xref-pill">↗ ${escapeHtml(it.label)}</a>`).join('')}
    </div>
  `;
}

function renderChapterFooter(chId, masteredSet) {
  const done = masteredSet.has(chId);
  const idx = CHAPTERS.findIndex((c) => c.id === chId);
  const nextCh = idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
  const nextBtn = nextCh
    ? `<a href="#${nextCh.id}" class="net-btn">下一章：${nextCh.num} ${escapeHtml(nextCh.short)} →</a>`
    : `<button type="button" class="net-btn" data-go-home="1">返回首页目录总览 →</button>`;

  return `
    <div class="net-chapter-foot">
      <button type="button" class="net-master-btn ${done ? 'is-done' : ''}" data-master-toggle="${chId}">
        ${done ? '✓ 已掌握本章' : '标记为已掌握 ✓'}
      </button>
      ${nextBtn}
    </div>
  `;
}

export function buildAllChaptersHtml(state) {
  const dnsRows = DNS_RECORDS.map(
    (r) => `<tr><td><span class="badge badge--${r.color}">${escapeHtml(r.type)}</span></td><td><strong>${escapeHtml(r.meaning)}</strong></td><td><code>${escapeHtml(r.example)}</code></td><td>${escapeHtml(r.usage)}</td></tr>`
  ).join('');

  const portsRows = COMMON_PORTS.map(
    (p) => `<tr><td><span class="badge badge--blue">${escapeHtml(p.port)}</span></td><td><strong>${escapeHtml(p.proto)}</strong></td><td>${escapeHtml(p.usage)}</td><td><span class="badge badge--teal">${escapeHtml(p.kind)}</span></td></tr>`
  ).join('');

  const tcpUdpRows = TCP_VS_UDP.map(
    (r) => `<tr><td><strong>${escapeHtml(r.dim)}</strong></td><td>${escapeHtml(r.tcp)}</td><td>${escapeHtml(r.udp)}</td></tr>`
  ).join('');

  const ioRows = IO_MODEL_TABLE.map(
    (r) => `<tr><td><span class="badge badge--${r.tone}">${escapeHtml(r.model)}</span></td><td>${escapeHtml(r.analogy)}</td><td>${escapeHtml(r.limit)}</td><td><code>${escapeHtml(r.examples)}</code></td></tr>`
  ).join('');

  const methodRows = HTTP_METHODS.map(
    (m) => `<tr><td><span class="badge badge--${m.color}">${escapeHtml(m.method)}</span></td><td><strong>${escapeHtml(m.meaning)}</strong></td><td>${escapeHtml(m.body)}</td><td>${escapeHtml(m.idempotent)}</td><td>${escapeHtml(m.example)}</td></tr>`
  ).join('');

  const statusCards = HTTP_STATUS_GROUPS.map(
    (g) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:10px;">
          <span class="badge badge--${g.tone}">${escapeHtml(g.code)}</span>
          <strong style="font-size:14.5px;">${escapeHtml(g.label)}</strong>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;font-size:13.5px;color:var(--ink-2);">
          ${g.items.map((it) => `<div><code style="font-weight:700;">${escapeHtml(it.num)}</code> ${escapeHtml(it.desc)}</div>`).join('')}
        </div>
      </div>
    `
  ).join('');

  const threatRows = SECURITY_THREATS.map(
    (t) => `<tr><td><strong>${escapeHtml(t.name)}</strong><div style="margin-top:4px;"><span class="badge badge--${t.tone}">${escapeHtml(t.badge)}</span></div></td><td>${escapeHtml(t.attack)}</td><td>${escapeHtml(t.defense)}</td></tr>`
  ).join('');

  const privacyLeakCards = NETWORK_PRIVACY_LEAKS.map(
    (l) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <strong style="font-size:14.2px;color:var(--ink-1);">${escapeHtml(l.name)}</strong>
          <span class="badge badge--${l.tone}">${escapeHtml(l.badge)}</span>
        </div>
        <p style="margin-bottom:8px;"><strong>原理：</strong>${escapeHtml(l.how)}</p>
        <p style="color:var(--emerald-600);margin-bottom:8px;"><strong>防护：</strong>${escapeHtml(l.fix)}</p>
        ${l.linkId && l.linkId !== 'ch-security' ? `<a href="#${l.linkId}" class="xref-pill">↗ ${escapeHtml(l.linkLabel)}</a>` : ''}
      </div>
    `
  ).join('');

  const leakCards = LEAK_CASES.map(
    (l) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <strong style="font-size:14.2px;color:var(--ink-1);">${escapeHtml(l.name)}</strong>
          <span class="badge badge--${l.tone}">${escapeHtml(l.badge)}</span>
        </div>
        <p style="margin-bottom:8px;"><strong>怎么泄的：</strong>${escapeHtml(l.how)}</p>
        <p style="color:var(--emerald-600);"><strong>怎么防：</strong>${escapeHtml(l.fix)}</p>
      </div>
    `
  ).join('');

  const modernProtoRows = MODERN_PROTOCOLS.map(
    (p) => `<tr><td><span class="badge badge--${p.tone}">${escapeHtml(p.name)}</span></td><td><strong>${escapeHtml(p.direction)}</strong></td><td>${escapeHtml(p.format)}</td><td>${escapeHtml(p.bestFor)}</td><td>${escapeHtml(p.note)}</td></tr>`
  ).join('');

  const serRows = SERIALIZATION_COMPARE.map(
    (s) => `<tr><td><span class="badge badge--${s.tone}">${escapeHtml(s.name)}</span></td><td>${escapeHtml(s.readable)}</td><td>${escapeHtml(s.size)}</td><td>${escapeHtml(s.speed)}</td><td>${escapeHtml(s.scene)}</td></tr>`
  ).join('');

  const l4l7Rows = L4_VS_L7_TABLE.map(
    (r) => `<tr><td><strong>${escapeHtml(r.dim)}</strong></td><td>${escapeHtml(r.l4)}</td><td>${escapeHtml(r.l7)}</td></tr>`
  ).join('');

  const lbCards = LOAD_BALANCE_STRATEGIES.map(
    (s) => `<div class="net-info-card"><h4>${escapeHtml(s.name)}</h4><p>${escapeHtml(s.desc)}</p></div>`
  ).join('');

  const cachePitfallCards = CACHE_PITFALLS.map(
    (c) => `
      <div class="net-info-card">
        <div style="margin-bottom:8px;"><span class="badge badge--${c.tone}">${escapeHtml(c.name)}</span></div>
        <p style="margin-bottom:8px;"><strong>现象：</strong>${escapeHtml(c.analogy)}</p>
        <p><strong>解法：</strong>${escapeHtml(c.fix)}</p>
      </div>
    `
  ).join('');

  const dbNetCards = DB_NETWORK_TOPICS.map(
    (d) => `<div class="net-info-card"><h4>${d.title}</h4><p>${d.body}</p></div>`
  ).join('');

  const deployCards = DEPLOYMENT_MODELS.map(
    (d) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
          <strong style="font-size:14.5px;">${escapeHtml(d.stage)}</strong>
          <span class="badge badge--${d.tone}">${escapeHtml(d.badge)}</span>
        </div>
        <p style="margin-bottom:8px;">${escapeHtml(d.what)}</p>
        <p style="font-size:13px;color:var(--emerald-600);margin-bottom:4px;">✓ 优点：${escapeHtml(d.pros)}</p>
        <p style="font-size:13px;color:var(--ink-3);">△ 局限：${escapeHtml(d.cons)}</p>
      </div>
    `
  ).join('');

  const cliRows = CLI_COMMANDS.map(
    (c) => `<tr><td><code>${escapeHtml(c.cmd)}</code></td><td><span class="badge badge--blue">${escapeHtml(c.layer)}</span></td><td>${escapeHtml(c.purpose)}</td><td>${escapeHtml(c.tip)}</td></tr>`
  ).join('');

  const debugRows = TROUBLESHOOTING_CASES.map(
    (c) => `<tr><td><code>${escapeHtml(c.symptom)}</code></td><td><span class="badge badge--amber">${escapeHtml(c.layer)}</span></td><td>${escapeHtml(c.cause)}</td><td>${escapeHtml(c.check)}</td></tr>`
  ).join('');

  const faqItems = COMMON_FAQS.map(
    (f, idx) => `
      <details class="net-faq-item" ${idx === 0 ? 'open' : ''}>
        <summary class="net-faq-q">Q${idx + 1}. ${escapeHtml(f.q)}</summary>
        <div class="net-faq-a">${escapeHtml(f.a)}</div>
      </details>
    `
  ).join('');

  return `
    <div id="net-reader-bar" class="net-reader-bar"></div>

    <!-- 第 01 章 -->
    <article id="ch-journey" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-journey', '② URL 与 6 跳实验', '③ DNS 记录与扩展')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🧭</span>
          <div>
            <strong>生活类比：</strong>打开网页就像给外地书店寄信买书——先查通讯录找到门牌地址（<strong>DNS</strong>），打通电话确认双方听得清（<strong>TCP + TLS</strong>），报出书名下单（<strong>HTTP 请求</strong>），书店把书打包寄回（<strong>HTTP 响应</strong>），你在桌前拆箱阅读（<strong>浏览器渲染</strong>）。
          </div>
        </div>
        ${renderTakeaway('ch-journey')}
        <p>很多初学者学网络发懵，是因为孤立地背名词。只要把它们串在「地址栏输入网址 → 回车 → 页面出现」这条时间线上，所有协议的位置瞬间一目了然。</p>
        ${renderStageCta('ch-journey', 'lab', '理解全貌后，亲手拆解一个网址并一步步看它走完 6 跳往返：', '进入动手实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-url-journey">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ①：URL 实时解剖器 & 6 跳访问链路模拟器</div>
            <span class="net-lab-tag">可输入任意网址</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              ${URL_PRESETS.map((p, i) => `<button type="button" class="net-btn" data-url-preset="${i}">${escapeHtml(p.label)}</button>`).join('')}
            </div>
            <input id="lab-url-input" class="net-input" type="text" value="${escapeHtml(state.urlInput)}" placeholder="输入任意 http:// 或 https:// 网址试试..." />
            <div id="lab-url-parts" class="url-parts"></div>

            <div style="margin-top:22px;padding-top:18px;border-top:1px dashed var(--border-strong);">
              <div class="net-controls" style="justify-content:space-between;">
                <strong style="font-size:13.8px;">按步推进，看请求如何完成 6 跳往返：</strong>
                <div style="display:flex;gap:6px;">
                  <button id="btn-journey-prev" type="button" class="net-btn">← 上一步</button>
                  <button id="btn-journey-next" type="button" class="net-btn net-btn--primary">下一步 →</button>
                  <button id="btn-journey-play" type="button" class="net-btn">▶ 自动演示</button>
                </div>
              </div>
              <div id="lab-journey-track" class="journey-track"></div>
              <div id="lab-journey-detail" class="journey-detail"></div>
            </div>
          </div>
        </div>
        ${renderStageCta('ch-journey', 'deep', '玩完链路模拟，接下来看看买域名后必配的 5 种 DNS 记录与加密 DNS：', '查看 DNS 速查与延伸 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <h3>买完域名后怎么绑定网站？5 种常见 DNS 记录速查</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>记录类型</th><th>含义</th><th>配置示例</th><th>什么时候用它</th></tr></thead>
            <tbody>${dnsRows}</tbody>
          </table>
        </div>
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>🌍 智能调度 GeoDNS（揭秘 CDN 怎么选最近机房）</h4>
            <p>同一个域名，上海用户查 DNS 返回上海边缘 IP，纽约用户返回美东 IP——DNS 是全球流量调度的第一道总开关。</p>
          </div>
          <div class="net-info-card">
            <h4>🛡️ DNS 劫持与加密 DNS（DoH / DoT）</h4>
            <p>传统 DNS 走明文 UDP 53 端口易被窥探或劫持；现代浏览器支持 <strong>DoH（DNS over HTTPS）</strong>，把域名查询本身也装进 HTTPS 加密隧道。</p>
          </div>
        </div>
        ${renderCrossLinks([
          { id: 'ch-security', label: '06 章：DNS 泄露原理与 DoH 防护实验' },
          { id: 'ch-server', label: '08 章：GeoDNS 如何把流量交给最近 CDN' },
          { id: 'ch-debug', label: '13 章：用 nslookup 排查 DNS 不生效' },
        ])}
      </div>

      ${renderChapterFooter('ch-journey', state.mastered)}
    </article>

    <!-- 第 02 章 -->
    <article id="ch-layers" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-layers', '② 套娃封包实验', '③ IP、子网与端口速查')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">📦</span>
          <div>
            <strong>生活类比：</strong>把目标服务器想象成一栋写字楼：<strong>MAC 地址</strong>是小区快递员身份证（仅局域网有效），<strong>IP 地址</strong>是全球唯一的街道门牌号，<strong>端口号 (Port)</strong> 是楼里的具体房间号（443 网页前台、3306 数据库室、22 运维室）。
          </div>
        </div>
        ${renderTakeaway('ch-layers')}
        <p>为什么网络必须分层？因为分层之后，换 Wi-Fi 为 5G 时，上层的 HTTP 与 Python 代码一行都不用改——发送时像套娃逐层加信封，到达后再逐层拆开。</p>
        ${renderStageCta('ch-layers', 'lab', '点开下面的「套娃信封透视器」，亲眼看数据包发出去和收回来怎么加头、拆包：', '进入套娃封包实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-encap">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ②：数据封装与拆包「套娃信封」透视</div>
            <span class="net-lab-tag">点击任意层查看首部</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              <button type="button" class="net-btn net-btn--active" data-encap-dir="send">📤 发送端（逐层加头）</button>
              <button type="button" class="net-btn" data-encap-dir="recv">📥 接收端（逐层拆包）</button>
            </div>
            <div id="lab-encap-strip" class="encap-packet-strip"></div>
            <div id="lab-encap-stack" class="encap-stack"></div>
            <div id="lab-encap-detail" class="net-info-card" style="margin-top:12px;"></div>
          </div>
        </div>
        ${renderStageCta('ch-layers', 'deep', '封包逻辑清楚了！接下来速查 ARP/BGP 路由、127.0.0.1 vs 0.0.0.0 避坑与常见端口号：', '查看 IP 与端口速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <h3>数据包怎么从家门口一路跳到全球机房？</h3>
        <div class="net-grid-3">
          <div class="net-info-card">
            <h4>📢 局域网喊话：ARP</h4>
            <p>电脑在局域网广播问“谁是网关 192.168.1.1？”换取路由器 MAC，之后缓存直通。</p>
          </div>
          <div class="net-info-card">
            <h4>🗺️ 全球总指挥：BGP</h4>
            <p>各大运营商靠 <strong>BGP</strong> 交换路由表，海底光缆断了也能自动绕道备用线路。</p>
          </div>
          <div class="net-info-card">
            <h4>⏳ 防死循环：TTL</h4>
            <p>IP 包每跳 1 台路由器 TTL 减 1，归零即丢弃；<code>tracert</code> 正是靠它揪出沿途每一跳。</p>
          </div>
        </div>

        <h3>开发必懂 4 个 IP 概念</h3>
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>🏠 <code>127.0.0.1</code> vs 🌍 <code>0.0.0.0</code></h4>
            <p><code>127.0.0.1</code> 只听本机内部回环；<code>0.0.0.0</code> 监听所有网卡。云服务器或 Docker 对外提供服务必须监听 <code>0.0.0.0</code>。</p>
          </div>
          <div class="net-info-card">
            <h4>📶 内网 IP 与 NAT 转换</h4>
            <p>家里设备共借路由器的 1 个公网 IP 出门（NAT）。第 07 章 WebRTC 与第 11 章内网穿透都在破解 NAT 限制。</p>
          </div>
          <div class="net-info-card">
            <h4>📐 一眼看懂 CIDR（如 <code>/24</code>）</h4>
            <p><code>192.168.1.0/24</code> 表示前 24 位固定，后 8 位可分 254 台设备；<code>0.0.0.0/0</code> 代表全世界所有 IPv4。</p>
          </div>
          <div class="net-info-card">
            <h4>🚀 IPv4 与 IPv6</h4>
            <p>IPv6 拥有 128 位海量地址，国内 5G 与宽带已普遍开启 IPv4 + IPv6 双栈。</p>
          </div>
        </div>

        <h3>高频端口号速查</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>端口号</th><th>默认协议 / 服务</th><th>实际用途与安全提醒</th><th>类别</th></tr></thead>
            <tbody>${portsRows}</tbody>
          </table>
        </div>
        ${renderCrossLinks([
          { id: 'ch-realtime', label: '07 章：WebRTC 音视频怎么穿透 NAT' },
          { id: 'ch-deploy', label: '11 章：安全组如何用 0.0.0.0/0 与端口管权限' },
        ])}
      </div>

      ${renderChapterFooter('ch-layers', state.mastered)}
    </article>

    <!-- 第 03 章 -->
    <article id="ch-tcp-udp" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-tcp-udp', '② TCP 握手与重传实验', '③ 拥塞、粘包与 UDP 对比')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">📞</span>
          <div>
            <strong>生活类比：</strong>底层公网随时会丢包乱序。<strong>TCP</strong> 像签了保价回执的顺丰（三次握手建链 + 编号防乱序 + 丢件自动重发 + 堵车自动降速）；<strong>UDP</strong> 像直接喊大喇叭（零握手延迟，声音瞬间到达）。
          </div>
        </div>
        ${renderTakeaway('ch-tcp-udp')}
        <p>TCP 靠三次握手确认“双方都能发、也都能收”，靠序号和 ACK 保证绝不丢包；而视频通话和竞技游戏宁愿丢一帧也不能等重传卡顿，所以选 UDP。</p>
        ${renderStageCta('ch-tcp-udp', 'lab', '亲自发包试试：观察三次握手、半路丢包超时重传和四次挥手的完整状态变化：', '进入 TCP 状态机实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-tcp">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ③：TCP 三次握手 / 丢包重传 / 四次挥手步进模拟器</div>
            <span class="net-lab-tag">观察 Seq / Ack 与状态机</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls" style="justify-content:space-between;">
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button type="button" class="net-btn net-btn--active" data-tcp-mode="handshake">🤝 三次握手</button>
                <button type="button" class="net-btn" data-tcp-mode="retransmit">📦 丢包与重传</button>
                <button type="button" class="net-btn" data-tcp-mode="teardown">👋 四次挥手</button>
              </div>
              <div style="display:flex;gap:6px;">
                <button id="btn-tcp-reset" type="button" class="net-btn">↺ 重置</button>
                <button id="btn-tcp-step" type="button" class="net-btn net-btn--primary">发下一个包 →</button>
                <button id="btn-tcp-play" type="button" class="net-btn">▶ 自动播放</button>
              </div>
            </div>

            <div class="tcp-stage">
              <div class="tcp-endpoint">
                <div class="tcp-endpoint-name">💻 客户端</div>
                <div id="tcp-client-state" class="tcp-endpoint-state">CLOSED</div>
              </div>
              <div id="tcp-arrows" class="tcp-arrows"></div>
              <div class="tcp-endpoint">
                <div class="tcp-endpoint-name">🖥️ 服务器</div>
                <div id="tcp-server-state" class="tcp-endpoint-state">LISTEN</div>
              </div>
            </div>
            <div id="tcp-explain" class="net-info-card" style="margin-top:12px;"></div>
          </div>
        </div>
        ${renderStageCta('ch-tcp-udp', 'deep', '握手和重传摸透了！继续看拥塞控制、粘包拆包、TIME_WAIT 坑与 TCP/UDP 选型表：', '查看深层机制与对比表 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>🚦 慢启动与 Google BBR</h4>
            <p>建链初期先 1→2→4→8 试探发包；现代服务器开启 <strong>BBR</strong> 实测真实带宽与延迟精准控速，弱网吞吐暴涨。</p>
          </div>
          <div class="net-info-card">
            <h4>💧 TCP 是字节水流（粘包/拆包）</h4>
            <p>连续 <code>send("Hi")</code> 和 <code>send("Bob")</code> 可能一次读到 <code>"HiBob"</code>，所以 HTTP 用 <code>\\r\\n\\r\\n</code> 与 <code>Content-Length</code> 划边界。</p>
          </div>
          <div class="net-info-card">
            <h4>⏱️ <code>TIME_WAIT</code> 与端口耗尽</h4>
            <p>主动关闭后需停留约 60 秒 <code>TIME_WAIT</code>，高频短连接会耗光临时端口——所以必须复用 <code>Keep-Alive</code> 长连接。</p>
          </div>
          <div class="net-info-card">
            <h4>⚡ HTTP/3 与 QUIC</h4>
            <p><strong>QUIC</strong> 在 UDP 上重建独立流重传并内置 TLS 1.3，消灭 TCP 队头阻塞，切 Wi-Fi/5G 不断连。</p>
          </div>
        </div>
        <h3>TCP vs UDP 工程选型对比</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>对比维度</th><th>TCP（可靠传输）</th><th>UDP（极速轻量）</th></tr></thead>
            <tbody>${tcpUdpRows}</tbody>
          </table>
        </div>
        ${renderCrossLinks([
          { id: 'ch-kernel', label: '04 章：TCP 队列如何引发 SYN Flood 与内核调优' },
          { id: 'ch-distributed', label: '10 章：数据库连接池为何要复用长连接' },
        ])}
      </div>

      ${renderChapterFooter('ch-tcp-udp', state.mastered)}
    </article>

    <!-- 第 04 章 -->
    <article id="ch-kernel" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-kernel', '② C10K 并发压测实验', '③ Socket、队列与 I/O 速查')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🔔</span>
          <div>
            <strong>生活类比：</strong><strong>Socket</strong> 是操作系统插在程序墙上的“电话插口”。早期服务器给每个来电配 1 名专属接线员（<strong>多线程 BIO</strong>），1 万人打进来瞬间破产；现代 Nginx / Node / FastAPI 给每桌装上<strong>呼叫铃（epoll）</strong>，1 名接线员只响应亮灯桌号，轻松扛住 10 万并发！
          </div>
        </div>
        ${renderTakeaway('ch-kernel')}
        <p>这一章是打通「底层 TCP 协议」与「上层高并发服务器」的隐形齿轮：理解了 <code>epoll</code>，你就彻底明白为什么单进程服务器也能扛住十万在线连接。</p>
        ${renderStageCta('ch-kernel', 'lab', '拉动下方并发连接数滑块到 15,000，亲眼对比传统多线程与 epoll 的内存和 CPU 差距：', '进入 C10K 并发压测实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-io">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ④：C10K 并发压测对比器（多线程阻塞 BIO vs epoll 事件驱动）</div>
            <span class="net-lab-tag">拖动滑块实时观察</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls" style="justify-content:space-between;">
              <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:240px;">
                <strong style="font-size:13.2px;white-space:nowrap;">同时在线连接数：</strong>
                <input id="rng-io-conns" type="range" min="100" max="20000" step="100" value="${state.ioConns}" style="flex:1;accent-color:var(--blue-600);" />
                <span id="lbl-io-conns" class="badge badge--blue" style="font-size:13px;">${state.ioConns} 连接</span>
              </div>
              <div style="display:flex;gap:6px;">
                <button type="button" class="net-btn" data-io-preset="200">200</button>
                <button type="button" class="net-btn" data-io-preset="3000">3,000</button>
                <button type="button" class="net-btn" data-io-preset="15000">15,000 (C10K+)</button>
              </div>
            </div>
            <div id="lab-io-grid" class="io-sim-grid"></div>
            <div id="lab-io-explain" class="net-info-card"></div>
          </div>
        </div>
        ${renderStageCta('ch-kernel', 'deep', '看懂差距后，收好 Socket 四步曲、SYN Flood 队列与零拷贝 sendfile 速查：', '查看内核原理速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-3">
          <div class="net-info-card">
            <h4>🔌 Socket 四步曲</h4>
            <p><code>bind()</code> 占端口 → <code>listen()</code> 开门 → <code>accept()</code> 接连接 → <code>recv()/send()</code> 读写字节。</p>
          </div>
          <div class="net-info-card">
            <h4>📥 SYN Flood 攻击</h4>
            <p>黑客狂发假 SYN 不回第 3 次 ACK 塞满内核半连接队列，靠开启 SYN Cookie 抵御。</p>
          </div>
          <div class="net-info-card">
            <h4>📂 文件描述符 <code>fd</code></h4>
            <p>每条连接占 1 个 <code>fd</code>，上线前调大 <code>ulimit -n 65535</code> 防报 <code>Too many open files</code>。</p>
          </div>
        </div>
        <h3>三大网络 I/O 模型演进</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>I/O 模型</th><th>生活类比</th><th>并发瓶颈</th><th>代表技术</th></tr></thead>
            <tbody>${ioRows}</tbody>
          </table>
        </div>
        <p><strong>扩展「零拷贝 sendfile」</strong>：Nginx 发静态文件或 Kafka 转发消息时，让内核直接从硬盘送进网卡缓冲，省掉两次多余内存拷贝，吞吐翻倍。</p>
        ${renderCrossLinks([
          { id: 'ch-server', label: '08 章：为什么 Nginx 和 Node.js 单进程这么能扛' },
          { id: 'ch-debug', label: '13 章：16 行 Python socket & asyncio 真机代码' },
        ])}
      </div>

      ${renderChapterFooter('ch-kernel', state.mastered)}
    </article>

    <!-- 第 05 章 -->
    <article id="ch-http" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-http', '② HTTP 报文沙盒', '③ 状态码、缓存与认证')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">📝</span>
          <div>
            <strong>生活类比：</strong>HTTP 就像餐厅标准点菜单：<strong>请求行</strong>写动作和菜名（<code>GET /menu</code>），<strong>Headers</strong> 写会员卡与缓存指纹（<code>Authorization</code> / <code>If-None-Match</code>），空一行后的 <strong>Body</strong> 装具体 JSON 数据；后厨回传盖上三位数字印章（<strong>状态码</strong>）。
          </div>
        </div>
        ${renderTakeaway('ch-http')}
        <p>HTTP 是浏览器与服务器沟通的通用语言。不需要死记格式——先在下面的沙盒里亲手发几个请求，一眼就能看懂真实报文。</p>
        ${renderStageCta('ch-http', 'lab', '切换不同接口、拨动 Token 和 ETag 开关，亲眼看服务器如何返回 200 / 304 / 401 / 502：', '进入 HTTP 报文沙盒 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-http">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑤：真实 HTTP 请求与响应报文沙盒</div>
            <span class="net-lab-tag">亲眼看懂原始协议报文</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              ${HTTP_SANDBOX_SCENARIOS.map((s) => `<button type="button" class="net-btn ${s.id === state.httpScenarioId ? 'net-btn--active' : ''}" data-http-scenario="${s.id}">${escapeHtml(s.label)}</button>`).join('')}
            </div>
            <div class="net-controls">
              <label class="net-toggle">
                <input id="chk-http-token" type="checkbox" ${state.httpWithToken ? 'checked' : ''} />
                携带 <code>Authorization: Bearer</code> Token
              </label>
              <label class="net-toggle">
                <input id="chk-http-etag" type="checkbox" ${state.httpWithEtag ? 'checked' : ''} />
                携带 <code>If-None-Match</code> 缓存指纹 (ETag)
              </label>
              <button id="btn-http-send" type="button" class="net-btn net-btn--primary">🚀 发送请求</button>
            </div>
            <div class="http-wire-grid">
              <div class="wire-box">
                <div class="wire-box-head"><span>📤 HTTP Request</span><span id="http-req-tag">HTTP/1.1</span></div>
                <pre id="http-req-wire"></pre>
              </div>
              <div class="wire-box">
                <div class="wire-box-head"><span>📥 HTTP Response</span><span id="http-res-tag">等待发送</span></div>
                <pre id="http-res-wire"></pre>
              </div>
            </div>
            <div id="http-explain" class="net-info-card" style="margin-top:12px;"></div>
          </div>
        </div>
        ${renderStageCta('ch-http', 'deep', '报文看懂了！接下来速查五大 REST 方法、状态码阵营、强/协商缓存与 JWT/OAuth2：', '查看 HTTP 速查手册 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <h3>五大常用 HTTP 方法</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>方法</th><th>语义</th><th>请求体</th><th>幂等性</th><th>常见场景</th></tr></thead>
            <tbody>${methodRows}</tbody>
          </table>
        </div>
        <h3>HTTP 状态码四大高频阵营</h3>
        <div class="net-grid-4">${statusCards}</div>
        <h3>缓存两步决策、Cookie / JWT 与 OAuth 2.0</h3>
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>⚡ 强缓存 → 协商缓存 (304)</h4>
            <p>① <code>Cache-Control: max-age</code> 没过期直接 0 网络请求秒读本地；② 过期后发 <code>If-None-Match</code> 问服务器，文件没变回 <code>304</code> 空包复用！</p>
          </div>
          <div class="net-info-card">
            <h4>🪪 Cookie 安全三属性 & JWT</h4>
            <p>Cookie 必加 <code>HttpOnly + Secure + SameSite</code>。<strong>JWT</strong> 的 Payload 只是 Base64 编码并非加密（切忌放密码），靠签名防篡改。</p>
          </div>
          <div class="net-info-card">
            <h4>🔑 第三方一键登录：OAuth 2.0</h4>
            <p>用 GitHub 登录 Netlify 时绝不交密码：先拿一次性 <code>code</code>，再由后端换取受限 <code>Access Token</code>。</p>
          </div>
          <div class="net-info-card">
            <h4>🚦 HTTP/1.1 → 2 → 3</h4>
            <p>HTTP/2 支持二进制帧多路复用；HTTP/3 改走 UDP/QUIC 彻底消灭队头阻塞。</p>
          </div>
        </div>
        ${renderCrossLinks([
          { id: 'ch-security', label: '06 章：HttpOnly 与 SameSite 防御 XSS/CSRF' },
          { id: 'ch-scale', label: '09 章：HTTP 幂等性延伸到防重复扣款' },
        ])}
      </div>

      ${renderChapterFooter('ch-http', state.mastered)}
    </article>

    <!-- 第 06 章 -->
    <article id="ch-security" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-security', '② 攻防 & 泄露透视实验 (2)', '③ 12 类泄露与攻防速查')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🔐</span>
          <div>
            <strong>生活类比：</strong>明文 HTTP 像用透明塑料袋寄密码，谁都能看还能调包；<strong>HTTPS (TLS 1.3)</strong> 先查 CA 营业执照，1 次往返协商临时钥匙，再用带防拆封条的钢箱密传。同时，哪怕开了代理，DNS、WebRTC 和 IPv6 旁路也像没锁死的后窗，一不留神就会悄悄泄密。
          </div>
        </div>
        ${renderTakeaway('ch-security')}
        <p>安全的核心是「防窃听、防篡改、防旁路泄露」。先亲手在下面两个实验室里扮演黑客和审计员，所有概念一秒入脑。</p>
        ${renderStageCta('ch-security', 'lab', '亲手试一试：在公共 Wi-Fi 篡改明文转账，并用「隐私透视镜」逐一封堵 DNS / WebRTC / IPv6 泄露：', '进入安全与泄露实验室 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-mitm">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑥-A：咖啡馆公共 Wi-Fi 中间人攻击（HTTP vs HTTPS）</div>
            <span class="net-lab-tag">黑客视角抓包对比</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              <button type="button" class="net-btn net-btn--active" data-mitm-proto="http">🔓 明文 HTTP</button>
              <button type="button" class="net-btn" data-mitm-proto="https">🔒 加密 HTTPS (TLS 1.3)</button>
              <label class="net-toggle">
                <input id="chk-mitm-tamper" type="checkbox" />
                🕵️ 模拟黑客中途篡改金额 (100 → 9999)
              </label>
            </div>
            <div class="net-controls">
              <span style="font-size:12.5px;color:var(--ink-2);font-weight:600;">转账人：</span>
              <input id="inp-mitm-user" class="net-input" style="width:130px;min-height:36px;padding:6px 10px;" value="${escapeHtml(state.mitmUser)}" />
              <span style="font-size:12.5px;color:var(--ink-2);font-weight:600;">金额：</span>
              <input id="inp-mitm-amount" class="net-input" style="width:100px;min-height:36px;padding:6px 10px;" value="${escapeHtml(state.mitmAmount)}" />
            </div>
            <div id="lab-mitm-stage" class="mitm-stage"></div>
            <div id="lab-mitm-explain" class="net-info-card"></div>
          </div>
        </div>

        <div class="net-lab" id="lab-privacy-leak">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑥-B：网络隐私泄露透视镜（DNS / WebRTC / IPv6 / SNI）</div>
            <span id="leak-score-pill" class="net-lab-tag">防护评分 0 / 4</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              <label class="net-toggle"><input id="chk-leak-dns" type="checkbox" /> 🌐 加密 DNS (DoH / 远程解析)</label>
              <label class="net-toggle"><input id="chk-leak-webrtc" type="checkbox" /> 📹 限制 WebRTC 非代理 UDP + mDNS</label>
              <label class="net-toggle"><input id="chk-leak-ipv6" type="checkbox" /> 📡 隧道同步接管 IPv6</label>
              <label class="net-toggle"><input id="chk-leak-sni" type="checkbox" /> 🔒 TLS ECH + Referrer-Policy</label>
            </div>
            <div id="lab-leak-audit" class="leak-audit-list"></div>
            <div id="lab-leak-summary" class="net-info-card" style="margin-top:12px;"></div>
          </div>
        </div>
        ${renderStageCta('ch-security', 'deep', '两个实验都体验完了！下面按需展开查阅 5 大 Web 攻防与 12 类泄露完整清单：', '查看安全与泄露清单 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>⚡ TLS 1.3 的 1-RTT 与前向保密</h4>
            <p>砍掉老旧算法，只需 <strong>1 次往返</strong>即可完成加密握手，且即使将来私钥泄露，过去密文依然解不开。</p>
          </div>
          <div class="net-info-card">
            <h4>🧂 密码存储铁律：Argon2 / bcrypt</h4>
            <p>数据库绝不存明文密码、别裸用 MD5；用每用户独立随机盐 + 抗暴力慢哈希，连程序员自己也还原不出原密码。</p>
          </div>
        </div>

        <div class="net-faq-list">
          <details class="net-faq-item" open>
            <summary class="net-faq-q">🕵️ 网络协议与隐私泄露 6 大类型（DNS / WebRTC / IPv6 / SNI / 指纹 / ARP）</summary>
            <div class="net-faq-a">
              <div class="net-grid-2" style="margin:6px 0 0;">${privacyLeakCards}</div>
            </div>
          </details>
          <details class="net-faq-item">
            <summary class="net-faq-q">🚨 应用层数据、密钥与连接泄露 6 大重灾区（Git 密钥 / IDOR / 堆栈 / 端口 / 连接泄露）</summary>
            <div class="net-faq-a">
              <div class="net-grid-2" style="margin:6px 0 0;">${leakCards}</div>
            </div>
          </details>
          <details class="net-faq-item">
            <summary class="net-faq-q">🛡️ 常见 5 大 Web 攻击手段与标准防御速查表（MITM / SQLi / XSS / CSRF / DDoS）</summary>
            <div class="net-faq-a">
              <div class="net-table-wrap" style="margin:6px 0 0;">
                <table class="net-table">
                  <thead><tr><th>攻击类型</th><th>怎么下手的</th><th>标准工程防御</th></tr></thead>
                  <tbody>${threatRows}</tbody>
                </table>
              </div>
            </div>
          </details>
        </div>

        ${renderCrossLinks([
          { id: 'ch-kernel', label: '04 章：连接泄露如何触发 Too many open files' },
          { id: 'ch-deploy', label: '11 章：Let’s Encrypt 自动续签证书与安全组' },
        ])}
      </div>

      ${renderChapterFooter('ch-security', state.mastered)}
    </article>

    <!-- 第 07 章 -->
    <article id="ch-realtime" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-realtime', '② 实时推送协议对决', '③ 7 大协议与 WebRTC 速查')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">⚡</span>
          <div>
            <strong>生活类比：</strong>短轮询像每隔 1 秒追问“好了没？”；<strong>SSE</strong> 像单向广播（ChatGPT 逐字吐答案）；<strong>WebSocket</strong> 像双向对讲电话（聊天室秒推）；<strong>WebRTC</strong> 让两台手机绕过中心服务器直接点对点视频连麦；<strong>Webhook</strong> 是留号码让对方办妥后主动回拨。
          </div>
        </div>
        ${renderTakeaway('ch-realtime')}
        <p>传统 HTTP 只能“你问一句、它答一句”。到了 AI 流式对话、多人聊天室和高速微服务调用，就需要为不同场景挑最合脚的现代协议。</p>
        ${renderStageCta('ch-realtime', 'lab', '一键对比短轮询、SSE 打字机和 WebSocket，亲眼看清请求数与空跑浪费的巨大差别：', '进入实时推送对决实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-realtime">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑦：实时推送协议对决（Polling vs SSE vs WebSocket）</div>
            <span class="net-lab-tag">直观对比请求数与延迟</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls" style="justify-content:space-between;">
              <div style="display:flex;flex-wrap:wrap;gap:6px;">
                <button type="button" class="net-btn" data-rt-mode="polling">🔁 短轮询</button>
                <button type="button" class="net-btn net-btn--active" data-rt-mode="sse">🤖 SSE (AI 打字机)</button>
                <button type="button" class="net-btn" data-rt-mode="ws">💬 WebSocket</button>
              </div>
              <div style="display:flex;gap:6px;">
                <button id="btn-rt-start" type="button" class="net-btn net-btn--primary">▶ 演示推送</button>
                <button id="btn-rt-reset" type="button" class="net-btn">↺ 重置</button>
              </div>
            </div>

            <div class="rt-metrics">
              <div class="rt-metric-box"><div class="rt-metric-label">累计请求数</div><div id="rt-stat-reqs" class="rt-metric-val">0</div></div>
              <div class="rt-metric-box"><div class="rt-metric-label">空响应浪费</div><div id="rt-stat-waste" class="rt-metric-val" style="color:var(--rose-600);">0</div></div>
              <div class="rt-metric-box"><div class="rt-metric-label">典型到达延迟</div><div id="rt-stat-lat" class="rt-metric-val" style="color:var(--emerald-600);">—</div></div>
            </div>

            <div class="rt-ai-preview">
              <span style="font-size:11.5px;font-weight:700;color:var(--blue-600);display:block;margin-bottom:4px;">🖥️ 用户界面实时收到的数据：</span>
              <span id="rt-output-text" style="font-weight:600;">点击上方「▶ 演示推送」查看效果……</span>
            </div>

            <div id="rt-log-box" class="rt-stream-box" style="margin-top:12px;"></div>
            <div id="rt-explain" class="net-info-card"></div>
          </div>
        </div>
        ${renderStageCta('ch-realtime', 'deep', '接下来看 7 大现代协议选型全景表、WebRTC NAT 穿透原理以及 JSON vs Protobuf：', '查看协议全景速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <h3>7 大现代通信协议选型全景表</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>协议 / 风格</th><th>方向</th><th>格式</th><th>最擅长场景</th><th>选型点评</th></tr></thead>
            <tbody>${modernProtoRows}</tbody>
          </table>
        </div>
        <div class="net-info-card" style="margin-bottom:16px;">
          <h4>📹 WebRTC 音视频怎么穿透家里 NAT？（STUN / TURN）</h4>
          <p>先问公网 <strong>STUN</strong> 服务器“我在外网看起来是什么 IP:端口？”，再尝试 UDP 打洞点对点直连（P2P 省下 90% 服务器带宽）；实在穿不过才兜底走 <strong>TURN</strong> 中转。</p>
        </div>
        <h3>数据序列化格式对比</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>格式</th><th>可读性</th><th>体积</th><th>速度</th><th>适用场景</th></tr></thead>
            <tbody>${serRows}</tbody>
          </table>
        </div>
        ${renderCrossLinks([
          { id: 'ch-layers', label: '02 章：回看 NAT 地址转换原理' },
          { id: 'ch-security', label: '06 章：WebRTC STUN 引发 IP 泄露与防护' },
        ])}
      </div>

      ${renderChapterFooter('ch-realtime', state.mastered)}
    </article>

    <!-- 第 08 章 -->
    <article id="ch-server" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-server', '② CDN + Nginx 模拟', '③ 代理与负载均衡速查')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🏪</span>
          <div>
            <strong>生活类比：</strong><strong>CDN</strong> 是你家楼下连锁前置仓（直接拿现货），<strong>L4 负载均衡</strong>是园区大门保安（极速分车道），<strong>Nginx / API 网关（L7）</strong>是大堂迎宾（按点菜单把流量匀给后端并踢掉宕机厨师），<strong>Python/Node 后端</strong>则是后厨现炒现做的厨师。
          </div>
        </div>
        ${renderTakeaway('ch-server')}
        <p>服务器不是神秘黑盒，它就是一台 24 小时监听端口的电脑。面对全球流量，只需把「前置缓存 CDN + 迎宾分流 Nginx + 多台后端副本」串起来。</p>
        ${renderStageCta('ch-server', 'lab', '亲自发静态和 API 请求，并把 App-2 手动拉闸宕机，看 Nginx 如何秒级自动摘除故障节点：', '进入 CDN & Nginx 模拟器 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-server">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑧：CDN 缓存 + Nginx 反向代理 & 故障自动摘除模拟器</div>
            <span class="net-lab-tag">亲手压测流量分发</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              <button id="btn-arch-static" type="button" class="net-btn net-btn--primary">📄 发静态请求</button>
              <button id="btn-arch-api" type="button" class="net-btn net-btn--primary">⚙️ 发 API 请求</button>
              <button id="btn-arch-burst" type="button" class="net-btn">⚡ 并发发 6 个</button>
              <button id="btn-arch-reset" type="button" class="net-btn">↺ 清零</button>
            </div>
            <div class="net-controls">
              <label class="net-toggle"><input id="chk-arch-cdn" type="checkbox" ${state.cdnEnabled ? 'checked' : ''} /> 开启 CDN 边缘缓存</label>
              <label class="net-toggle"><input id="chk-arch-down" type="checkbox" ${state.app2Down ? 'checked' : ''} /> 💥 模拟 App-2 宕机</label>
            </div>
            <div class="arch-grid">
              <div id="arch-node-cdn" class="arch-node">
                <div><div style="font-size:13.5px;font-weight:800;">🌍 CDN 边缘节点</div><div style="font-size:12px;color:var(--ink-3);margin-top:4px;">就近 12ms 秒回静态资源</div></div>
                <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">命中：<strong id="stat-cdn-hits" style="color:var(--emerald-600);">0</strong> 次</div>
              </div>
              <div id="arch-node-nginx" class="arch-node">
                <div><div style="font-size:13.5px;font-weight:800;">🛡️ Nginx 反向代理</div><div style="font-size:12px;color:var(--ink-3);margin-top:4px;">HTTPS 卸载 + 轮询 + 摘除故障</div></div>
                <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">转发：<strong id="stat-nginx-hits" style="color:var(--blue-600);">0</strong> 次</div>
              </div>
              <div class="arch-backends">
                <div id="arch-app-0" class="arch-backend-row"><span><strong>🐍 App-1</strong> :8001</span><span><span class="badge badge--emerald">健康</span> <strong id="stat-app-0" style="font-family:var(--font-mono);margin-left:6px;">0</strong></span></div>
                <div id="arch-app-1" class="arch-backend-row"><span><strong>🐍 App-2</strong> :8002</span><span id="badge-app-1"><span class="badge badge--emerald">健康</span> <strong id="stat-app-1" style="font-family:var(--font-mono);margin-left:6px;">0</strong></span></div>
                <div id="arch-app-2" class="arch-backend-row"><span><strong>🐍 App-3</strong> :8003</span><span><span class="badge badge--emerald">健康</span> <strong id="stat-app-2" style="font-family:var(--font-mono);margin-left:6px;">0</strong></span></div>
              </div>
            </div>
            <div id="arch-log" class="arch-log"></div>
          </div>
        </div>
        ${renderStageCta('ch-server', 'deep', '再看清正向 vs 反向代理、L4 vs L7 负载均衡以及 4 种经典分发策略：', '查看架构对比速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>🕶️ 正向代理（替客户端跑腿）</h4>
            <p>站在用户这边出门办事，目标服务器只看得到代理 IP（如公司统一出口代理、抓包代理）。</p>
          </div>
          <div class="net-info-card">
            <h4>🛡️ 反向代理 & API 网关（替集群迎客）</h4>
            <p>站在机房门口统一接待，顺带做 HTTPS 卸载、鉴权、限流与 5% 灰度发布切流。</p>
          </div>
        </div>
        <h3>四层负载均衡 (L4) vs 七层负载均衡 (L7)</h3>
        <div class="net-table-wrap">
          <table class="net-table">
            <thead><tr><th>维度</th><th>四层 L4 (TCP/UDP)</th><th>七层 L7 (HTTP/Nginx)</th></tr></thead>
            <tbody>${l4l7Rows}</tbody>
          </table>
        </div>
        <h3>4 种常见负载均衡分发策略</h3>
        <div class="net-grid-2">${lbCards}</div>
        ${renderCrossLinks([
          { id: 'ch-kernel', label: '04 章：Nginx 为何单进程能扛数万并发' },
          { id: 'ch-deploy', label: '11 章：K8s Ingress 自动化反向代理' },
        ])}
      </div>

      ${renderChapterFooter('ch-server', state.mastered)}
    </article>

    <!-- 第 09 章 -->
    <article id="ch-scale" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-scale', '② Redis & 429 限流实验', '③ 缓存三坑与 MQ 幂等')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🏗️</span>
          <div>
            <strong>生活类比：</strong>应用加到 10 台后，数据库先顶不住了！于是在数据库前架三道防线：<strong>Redis 缓存</strong>（热销榜贴玻璃上 3ms 秒看）、<strong>令牌桶限流</strong>（超员亮灯回 <code>429</code> 保场内不踩踏）、<strong>消息队列 MQ</strong>（先打点餐小票，后厨按节奏慢慢炒菜）。
          </div>
        </div>
        ${renderTakeaway('ch-scale')}
        <p>这三板斧解决的是 99% 高并发系统的核心矛盾：怎么把 10 倍瞬时流量，温柔地挡在脆弱的硬盘数据库门外。</p>
        ${renderStageCta('ch-scale', 'lab', '点一下「模拟突发 8 并发流量」，亲眼看 Redis 3ms 极速命中与令牌桶耗尽触发 429 保命：', '进入 Redis & 限流实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-scale">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑨：Redis 缓存命中 + 令牌桶限流（429 防雪崩）实时压测</div>
            <span class="net-lab-tag">每秒回血 1 枚令牌</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              <button id="btn-scale-one" type="button" class="net-btn net-btn--primary">🔎 查 1 次热点商品</button>
              <button id="btn-scale-burst" type="button" class="net-btn">🌊 突发 8 并发</button>
              <button id="btn-scale-evict" type="button" class="net-btn">🗑️ 清空缓存</button>
              <button id="btn-scale-reset" type="button" class="net-btn">↺ 重置</button>
            </div>
            <div class="net-controls">
              <label class="net-toggle"><input id="chk-scale-cache" type="checkbox" ${state.cacheEnabled ? 'checked' : ''} /> 开启 Redis 内存缓存 (3ms vs 85ms)</label>
            </div>
            <div class="scale-grid">
              <div id="scale-node-limiter" class="arch-node">
                <div><div style="font-size:13.5px;font-weight:800;">🚦 令牌桶限流网关</div><div id="scale-bucket-dots" class="bucket-tokens"></div></div>
                <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">限流 429：<strong id="stat-scale-429" style="color:var(--rose-600);">0</strong> 次</div>
              </div>
              <div id="scale-node-redis" class="arch-node">
                <div><div style="font-size:13.5px;font-weight:800;">⚡ Redis 内存缓存</div><div id="stat-redis-status" style="font-size:12px;color:var(--ink-3);margin-top:4px;">当前为空</div></div>
                <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">命中(3ms)：<strong id="stat-scale-cache" style="color:var(--emerald-600);">0</strong> 次</div>
              </div>
              <div id="scale-node-db" class="arch-node">
                <div><div style="font-size:13.5px;font-weight:800;">🗄️ 底层 SQL 数据库</div><div style="font-size:12px;color:var(--ink-3);margin-top:4px;">硬盘 I/O 耗时 ~85ms</div></div>
                <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">查库(85ms)：<strong id="stat-scale-db" style="color:var(--amber-600);">0</strong> 次</div>
              </div>
            </div>
            <div id="scale-log" class="arch-log"></div>
          </div>
        </div>
        ${renderStageCta('ch-scale', 'deep', '压测完后，记牢缓存三大经典坑（穿透/击穿/雪崩）与 MQ 幂等防重复扣款：', '查看缓存三坑与 MQ 速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <h3>用缓存必踩的三个经典大坑</h3>
        <div class="net-grid-3">${cachePitfallCards}</div>
        <h3>缓存一致性 & MQ 幂等性</h3>
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>🔄 Cache-Aside 标准更新顺序</h4>
            <p>改数据时<strong>先更新数据库 → 再删除旧缓存</strong>，防止并发写把脏数据留在 Redis 里。</p>
          </div>
          <div class="net-info-card">
            <h4>🔁 MQ 至少一次投递 & 幂等键</h4>
            <p>网络抖动可能导致同一扣款消息投递两次：给订单加唯一 <code>Idempotency-Key</code> 唯一索引，重复收到直接跳过！</p>
          </div>
        </div>
        ${renderCrossLinks([
          { id: 'ch-http', label: '05 章：回顾 HTTP 幂等性' },
          { id: 'ch-distributed', label: '10 章：底层数据库主从复制与分片' },
        ])}
      </div>

      ${renderChapterFooter('ch-scale', state.mastered)}
    </article>

    <!-- 第 10 章 -->
    <article id="ch-distributed" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-distributed', '② 熔断器状态机实验', '③ 连接池、主从与 CAP')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">⚡</span>
          <div>
            <strong>生活类比：</strong>分布式系统里网络随时会变慢或断线。为了不让一个小服务卡死把整栋楼拖垮，工程师装上了跟家里空气开关一模一样的<strong>熔断器（Circuit Breaker）</strong>：连续短路立刻跳闸隔离，主业务先走兜底保命，冷却后再放 1 个探测包小心试探通电！
          </div>
        </div>
        ${renderTakeaway('ch-distributed')}
        <p>这一章把你学过的 SQLite/SQL 带进真实分布式世界：数据库靠连接池与主从复制扩容，微服务靠熔断器与退避重试保命。</p>
        ${renderStageCta('ch-distributed', 'lab', '模拟下游支付服务突然卡死，连发 3 次请求看熔断器如何自动跳闸再半开恢复：', '进入熔断器状态机实验 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-cb">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑩：微服务熔断器（Circuit Breaker）状态机模拟器</div>
            <span class="net-lab-tag">连续失败 3 次自动跳闸</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              <button id="btn-cb-call" type="button" class="net-btn net-btn--primary">📞 发起远程调用</button>
              <button id="btn-cb-cool" type="button" class="net-btn">⏳ 快进冷却（半开）</button>
              <button id="btn-cb-reset" type="button" class="net-btn">↺ 重置</button>
            </div>
            <div class="net-controls">
              <label class="net-toggle"><input id="chk-cb-down" type="checkbox" ${state.cbDownstreamDown ? 'checked' : ''} /> 💥 模拟下游支付服务卡死超时</label>
            </div>
            <div class="cb-states">
              <div id="cb-card-closed" class="cb-state-card cb-state-card--closed"><div style="font-size:13.5px;font-weight:800;color:var(--emerald-600);">🟢 CLOSED</div><div style="font-size:12px;color:var(--ink-2);margin-top:4px;">正常放行，失败 3 次跳闸</div></div>
              <div id="cb-card-open" class="cb-state-card cb-state-card--open"><div style="font-size:13.5px;font-weight:800;color:var(--rose-600);">🔴 OPEN</div><div style="font-size:12px;color:var(--ink-2);margin-top:4px;">1ms 快速降级保命</div></div>
              <div id="cb-card-half" class="cb-state-card cb-state-card--half"><div style="font-size:13.5px;font-weight:800;color:var(--amber-600);">🟡 HALF-OPEN</div><div style="font-size:12px;color:var(--ink-2);margin-top:4px;">放 1 个探测包试探恢复</div></div>
            </div>
            <div id="cb-log" class="arch-log"></div>
          </div>
        </div>
        ${renderStageCta('ch-distributed', 'deep', '接着看数据库连接池、主从复制延迟坑、CAP 定理与指数退避重试：', '查看数据库与分布式速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-2">${dbNetCards}</div>
        <div class="net-info-card">
          <h4>⏱️ 超时 + 指数退避重试（Exponential Backoff + Jitter）</h4>
          <p>远程调用必设超时；失败重试切忌立刻狂重（会引发重试风暴），应按 <code>100ms → 200ms → 400ms + 随机抖动</code> 最多重试 2–3 次。</p>
        </div>
        ${renderCrossLinks([
          { id: 'ch-observe', label: '12 章：在瀑布图里亲眼看“重试风暴”现场' },
          { id: 'ch-tcp-udp', label: '03 章：TCP RTO 重传也是同样退避哲学' },
        ])}
      </div>

      ${renderChapterFooter('ch-distributed', state.mastered)}
    </article>

    <!-- 第 11 章 -->
    <article id="ch-deploy" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-deploy', '② 4 阶段上线路线', '③ Docker、K8s 与安全组')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🚢</span>
          <div>
            <strong>生活类比：</strong>上线部署就像把家里厨房搬成全城门店——<strong>安全组防火墙</strong>是只开大门锁死金库的安保，<strong>Docker</strong> 是把全套厨房打进标准集装箱，<strong>Kubernetes (K8s)</strong> 是自动调度集装箱的船长，而 <strong>Netlify / Cloudflare</strong> 是自带安保冷链的超级商场。
          </div>
        </div>
        ${renderTakeaway('ch-deploy')}
        <p>理解了这四个演进阶段，你就彻底明白为什么纯前端可以直接 0 元上 Cloudflare / GitHub Pages，而带数据库的重后端需要云服务器或容器。</p>
        ${renderStageCta('ch-deploy', 'lab', '看看从本机 localhost 到云服务器、Docker 再到 Serverless 的 4 个演进阶段对比：', '查看 4 阶段演进路线 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-grid-2">${deployCards}</div>
        ${renderStageCta('ch-deploy', 'deep', '再深入看看 Docker 端口映射、K8s Service/Ingress、安全组铁律与内网穿透原理：', '查看云原生组网详解 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-2">
          <div class="net-info-card">
            <h4>🐳 Docker 网桥与 <code>-p 8080:8000</code></h4>
            <p>借用 Linux NAT 把宿主机端口映射到容器内；在 <code>docker-compose</code> 里直接用服务名（如 <code>redis:6379</code>）当内置 DNS 互连。</p>
          </div>
          <div class="net-info-card">
            <h4>☸️ K8s Service 与 Ingress</h4>
            <p><strong>Service</strong> 给随时重建的容器提供固定虚拟 IP（L4 负载均衡），<strong>Ingress</strong> 则是自动化的 Nginx L7 反向代理。</p>
          </div>
          <div class="net-info-card">
            <h4>🧱 防火墙铁律 + 🚇 内网穿透</h4>
            <p>公网安全组只开 <code>80/443</code> 与受限 <code>22</code>，严禁暴露 <code>3306/6379</code>；Cloudflare Tunnel 由本机主动向外连打通加密隧道穿透 NAT。</p>
          </div>
          <div class="net-info-card">
            <h4>📜 Let's Encrypt & ⚙️ CI/CD</h4>
            <p><code>git push</code> 触发自动构建与灰度发布，Let's Encrypt 免费每 90 天自动续签 HTTPS 证书。</p>
          </div>
        </div>
        ${renderCrossLinks([
          { id: 'ch-layers', label: '02 章：容器内为何必须监听 0.0.0.0' },
          { id: 'ch-server', label: '08 章：K8s Ingress 底层就是 Nginx L7' },
        ])}
      </div>

      ${renderChapterFooter('ch-deploy', state.mastered)}
    </article>

    <!-- 第 12 章 -->
    <article id="ch-observe" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-observe', '② TraceID 瀑布图诊所', '③ 监控三支柱速查')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🩻</span>
          <div>
            <strong>生活类比：</strong>系统上云后就像黑盒里飞行的客机。<strong>指标 Metrics</strong> 是驾驶舱速度油量表，<strong>日志 Logs</strong> 是报错黑匣子，<strong>全链路追踪 TraceID</strong> 则是给每个请求贴一张快递条码，沿途经过 CDN → Nginx → App → Redis → SQL 全部扫码打卡，一眼揪出卡在哪一环！
          </div>
        </div>
        ${renderTakeaway('ch-observe')}
        <p>一根 <code>TraceID</code> 把前 11 章所有网络节点全部串在一张时间轴瀑布图里——这是资深工程师排查线上疑难杂症的终极 X 光眼。</p>
        ${renderStageCta('ch-observe', 'lab', '打开下面的「TraceID 瀑布图诊所」，一键切换 3 个真实线上故障现场秒级定责：', '进入 TraceID 诊所 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-trace">
          <div class="net-lab-head">
            <div class="net-lab-title">🧪 交互实验室 ⑪：全链路 TraceID 瀑布图诊所（3 大真实故障秒级定责）</div>
            <span id="trace-id-pill" class="net-lab-tag">TraceID</span>
          </div>
          <div class="net-lab-body">
            <div class="net-controls">
              ${TRACE_SCENARIOS.map((s) => `<button type="button" class="net-btn ${s.id === state.traceScenarioId ? 'net-btn--active' : ''}" data-trace-sc="${s.id}">${escapeHtml(s.label)}</button>`).join('')}
            </div>
            <div id="lab-trace-waterfall" class="trace-waterfall"></div>
            <div id="lab-trace-verdict" class="net-info-card" style="border-left:3px solid var(--rose-600);"></div>
          </div>
        </div>
        ${renderStageCta('ch-observe', 'deep', '看看为什么资深工程师死盯 P99 而不是平均延迟，以及可观测性三支柱速查：', '查看监控三支柱速查 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <div class="net-grid-3">
          <div class="net-info-card">
            <h4>📊 为什么死盯 P99？</h4>
            <p>99 个请求 20ms、1 个卡 10 秒，平均才 120ms 很唬人；<strong>P99 = 10s</strong> 直接揭露最痛苦 1% 用户的体验。</p>
          </div>
          <div class="net-info-card">
            <h4>🧾 结构化 JSON 日志</h4>
            <p>统一附带 <code>trace_id / user_id / latency_ms</code>，百万行日志里 1 秒滤出完整报错链。</p>
          </div>
          <div class="net-info-card">
            <h4>🧬 OpenTelemetry 透传</h4>
            <p>网关生成 <code>traceparent</code> 头一路向下透传，串起每次 RPC、SQL 与 MQ。</p>
          </div>
        </div>
        ${renderCrossLinks([
          { id: 'ch-distributed', label: '10 章：场景 B 重试风暴用熔断器化解' },
          { id: 'ch-http', label: '05 章：场景 C CDN 回源源于缓存头误配' },
        ])}
      </div>

      ${renderChapterFooter('ch-observe', state.mastered)}
    </article>

    <!-- 第 13 章 -->
    <article id="ch-debug" class="net-chapter" data-active-stage="concept">
      ${renderChapterHeader('ch-debug', '② 20 题全链路验收', '③ 排错命令、FAQ 与代码')}

      <div class="net-stage" data-stage="concept">
        <div class="net-analogy">
          <span class="net-analogy-icon">🛠️</span>
          <div>
            <strong>收官闭环：</strong>你已经走完了从 DNS 域名、IP 路由、TCP/epoll、HTTP/TLS 与泄露防护、高并发架构到云原生监控的完整 13 环！本章为你准备了 <strong>20 道真实工程情景自测题</strong>、<strong>6 大排错命令</strong>、<strong>10 问高频 FAQ</strong> 以及 <strong>3 段可一键复制运行的 Python 真机服务器代码</strong>。
          </div>
        </div>
        ${renderTakeaway('ch-debug')}
        ${renderStageCta('ch-debug', 'lab', '先做一遍 20 道全链路实战情景题，看看自己真正吸收了多少（即时判题 + 白话解析）：', '开始 20 题实战验收 →')}
      </div>

      <div class="net-stage" data-stage="lab">
        <div class="net-lab" id="lab-quiz">
          <div class="net-lab-head">
            <div class="net-lab-title">🎯 实战检验：${QUIZ_QUESTIONS.length} 道覆盖全 13 章知识链与泄露防护的情景自测题</div>
            <span id="quiz-score-pill" class="net-lab-tag">已答 0 / ${QUIZ_QUESTIONS.length}</span>
          </div>
          <div class="net-lab-body">
            <div id="quiz-container"></div>
            <div class="net-controls" style="margin-top:12px;margin-bottom:0;justify-content:space-between;">
              <span id="quiz-summary" style="font-size:13.2px;font-weight:650;color:var(--ink-2);">点击选项即时查看判定与大白话解析。</span>
              <button id="btn-quiz-reset" type="button" class="net-btn">↺ 重做全部自测题</button>
            </div>
          </div>
        </div>
        ${renderStageCta('ch-debug', 'deep', '做完自测，随时翻阅下面的桌面排错命令、10 问高频 FAQ 与 3 段 Python 真机代码：', '查看排错工具箱与代码 →')}
      </div>

      <div class="net-stage" data-stage="deep">
        <h3>💡 开发与上线高频常见问题（FAQ · 10 问 10 答，点击展开）</h3>
        <div class="net-faq-list">${faqItems}</div>

        <h3>🛠️ 6 大桌面排错命令 & 高频报错定位表</h3>
        <div class="net-faq-list">
          <details class="net-faq-item">
            <summary class="net-faq-q">⌨️ 展开：6 大网络排错命令行速查（ping / nslookup / curl / tracert / netstat / F12）</summary>
            <div class="net-faq-a">
              <div class="net-table-wrap" style="margin:6px 0 0;">
                <table class="net-table">
                  <thead><tr><th>命令 / 工具</th><th>排查层级</th><th>能告诉你什么</th><th>提示</th></tr></thead>
                  <tbody>${cliRows}</tbody>
                </table>
              </div>
            </div>
          </details>
          <details class="net-faq-item">
            <summary class="net-faq-q">🚨 展开：高频网络故障 10 秒定位速查表（NXDOMAIN / REFUSED / 401 vs 403 / CORS / 502）</summary>
            <div class="net-faq-a">
              <div class="net-table-wrap" style="margin:6px 0 0;">
                <table class="net-table">
                  <thead><tr><th>报错现象</th><th>出事层级</th><th>大白话原因</th><th>第一时间怎么查</th></tr></thead>
                  <tbody>${debugRows}</tbody>
                </table>
              </div>
            </div>
          </details>
        </div>

        <h3>🐍 和前面 Python 打通：3 段不到 20 行的真机服务器代码</h3>
        <div class="net-grid-2">
          <div class="code-card">
            <div class="code-card-head">
              <span>① TCP Socket 底层手写 HTTP</span>
              <button type="button" class="code-copy-btn" data-copy-code="1">复制代码</button>
            </div>
            <pre class="code-block"><code>import socket

s = socket.socket()
s.bind(("127.0.0.1", 8080))   # 占领 8080 端口
s.listen(5)                    # 开启内核全连接队列

conn, addr = s.accept()        # 取出三次握手完成的连接
req = conn.recv(1024).decode() # 读取原始 HTTP 字节流
body = "Hello from TCP Socket!"
resp = (
    "HTTP/1.1 200 OK\\r\\n"
    "Content-Type: text/plain; charset=utf-8\\r\\n"
    f"Content-Length: {len(body.encode())}\\r\\n\\r\\n"
    + body
)
conn.sendall(resp.encode())    # 发回完整 HTTP 响应
conn.close()</code></pre>
          </div>
          <div class="code-card">
            <div class="code-card-head">
              <span>② http.server + SSE AI 流式推送</span>
              <button type="button" class="code-copy-btn" data-copy-code="1">复制代码</button>
            </div>
            <pre class="code-block"><code>from http.server import HTTPServer, BaseHTTPRequestHandler
import json, time

class MiniAPI(BaseHTTPRequestHandler):
    def do_GET(self):
        if self.path == "/stream":  # SSE 流式接口
            self.send_response(200)
            self.send_header("Content-Type", "text/event-stream")
            self.end_headers()
            for word in ["你好，", "这是 ", "SSE 流式响应！"]:
                self.wfile.write(f"data: {word}\\n\\n".encode())
                self.wfile.flush()
                time.sleep(0.4)
            return
        payload = json.dumps({"ok": True, "path": self.path}).encode()
        self.send_response(200)
        self.send_header("Content-Type", "application/json")
        self.end_headers()
        self.wfile.write(payload)

HTTPServer(("127.0.0.1", 8000), MiniAPI).serve_forever()</code></pre>
          </div>
        </div>

        <div class="code-card">
          <div class="code-card-head">
            <span>③ 现代异步 asyncio 事件循环高并发服务器（对应 04 章 epoll）</span>
            <button type="button" class="code-copy-btn" data-copy-code="1">复制代码</button>
          </div>
          <pre class="code-block"><code>import asyncio

async def handle_client(reader, writer):
    data = await reader.readline()  # 等待数据时立刻让出 CPU 接待其他用户！
    writer.write(b"HTTP/1.1 200 OK\\r\\nContent-Length: 12\\r\\n\\r\\nHello Async!")
    await writer.drain()
    writer.close()

async def main():
    # 底层自动调用操作系统 epoll / IOCP，单线程轻松同时服务上万连接
    server = await asyncio.start_server(handle_client, "0.0.0.0", 8081)
    async with server:
        await server.serve_forever()

asyncio.run(main())</code></pre>
        </div>
      </div>

      ${renderChapterFooter('ch-debug', state.mastered)}
    </article>
  `;
}
