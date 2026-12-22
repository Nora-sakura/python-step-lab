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
      <div>
        <div style="display:flex;align-items:center;gap:7px;font-size:14.5px;font-weight:800;color:var(--ink-1);">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="var(--blue-600)" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path></svg>
          <span>全篇 13 环知识因果链条</span>
          <span class="badge badge--blue" style="margin-left:4px;">点击直达 · 绿标已掌握</span>
        </div>
        <div style="font-size:12.4px;color:var(--ink-3);margin-top:4px;text-wrap:pretty;">
          每一章解决一个工程瓶颈，并自然引出下一环挑战——从网线信号一路串通到云原生全链路监控。
        </div>
      </div>
    </div>
    <div class="net-chain-nodes">${nodesHtml}</div>
  `;
}

function renderChainBridge(chId) {
  const ch = CHAPTERS.find((c) => c.id === chId);
  if (!ch || !ch.chain) return '';
  const nextCh = CHAPTERS.find((c) => c.id === ch.chain.nextId);
  const nextLink = nextCh
    ? `<a href="#${nextCh.id}" style="color:var(--blue-600);font-weight:700;text-decoration:underline;">→ 跳转 ${nextCh.num} 章</a>`
    : '';
  return `
    <div class="net-chain-bridge">
      <div class="net-chain-bridge-col">
        <div class="net-chain-bridge-label">⬅️ 为什么引出本章</div>
        <div style="color:var(--ink-2);">${escapeHtml(ch.chain.from)}</div>
      </div>
      <div class="net-chain-bridge-col">
        <div class="net-chain-bridge-label">🎯 本章核心突破</div>
        <div style="color:var(--ink-1);font-weight:600;">${escapeHtml(ch.chain.solve)}</div>
      </div>
      <div class="net-chain-bridge-col">
        <div class="net-chain-bridge-label">➡️ 留下的新问题</div>
        <div style="color:var(--ink-2);">${escapeHtml(ch.chain.next)} ${nextLink}</div>
      </div>
    </div>
  `;
}

function renderCrossLinks(items) {
  if (!items || !items.length) return '';
  return `
    <div class="xref-bar">
      <span style="font-size:11.5px;font-weight:700;color:var(--ink-3);">🧭 知识串联：</span>
      ${items
        .map((it) => `<a href="#${it.id}" class="xref-pill">↗ ${escapeHtml(it.label)}</a>`)
        .join('')}
    </div>
  `;
}

function renderChapterFooter(chId, masteredSet) {
  const done = masteredSet.has(chId);
  const idx = CHAPTERS.findIndex((c) => c.id === chId);
  const nextCh = idx >= 0 && idx < CHAPTERS.length - 1 ? CHAPTERS[idx + 1] : null;
  const nextBtn = nextCh
    ? `<a href="#${nextCh.id}" class="net-btn">下一环：${nextCh.num} ${escapeHtml(nextCh.short)} →</a>`
    : '';

  return `
    <div class="net-chapter-foot">
      <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <button type="button" class="net-master-btn ${done ? 'is-done' : ''}" data-master-toggle="${chId}">
          ${done ? '✓ 已掌握本章' : '标记为已掌握 ✓'}
        </button>
        <span style="font-size:12px;color:var(--ink-3);">
          ${done ? '已点亮上方知识链条节点！' : '读完实验后打卡点亮知识链条'}
        </span>
      </div>
      ${nextBtn}
    </div>
  `;
}

const ACT_COLORS = ['#1b4dff', '#b84f18', '#0a7e76', '#0a8a5f'];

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
  'ch-journey': 'URL 解剖 & 6 跳链路模拟',
  'ch-layers': 'TCP/IP 套娃封包透视',
  'ch-tcp-udp': '握手 / 丢包重传 / 挥手模拟',
  'ch-kernel': 'C10K：BIO vs epoll 压测',
  'ch-http': '真实 HTTP 报文沙盒',
  'ch-security': 'MITM 攻防 + DNS/WebRTC 泄露透视',
  'ch-realtime': 'Polling / SSE / WS 对决',
  'ch-server': 'CDN + Nginx 负载均衡模拟',
  'ch-scale': 'Redis + 429 令牌桶压测',
  'ch-distributed': '微服务熔断器状态机',
  'ch-deploy': '4 阶段上线 & K8s 组网图解',
  'ch-observe': 'TraceID 火焰瀑布图诊所',
  'ch-debug': '排错命令 + 10 问 FAQ + 20 题验收',
};

export function buildHomeOverviewHtml(masteredSet, rawQuery = '') {
  const query = (rawQuery || '').trim().toLowerCase();
  const filteredChapters = query
    ? CHAPTERS.filter((ch) => {
        const hay = `${ch.num} ${ch.short} ${ch.title} ${ch.group} ${ch.chain?.solve || ''} ${ch.chain?.from || ''} ${CHAPTER_KEYWORDS[ch.id] || ''}`.toLowerCase();
        return hay.includes(query);
      })
    : CHAPTERS;

  const groups = [];
  const byGroup = new Map();
  for (const ch of filteredChapters) {
    if (!byGroup.has(ch.group)) {
      const list = [];
      byGroup.set(ch.group, list);
      groups.push({ name: ch.group, items: list });
    }
    byGroup.get(ch.group).push(ch);
  }

  const actsHtml = groups.length
    ? groups
        .map((grp, gIdx) => {
          const doneInGrp = grp.items.filter((c) => masteredSet.has(c.id)).length;
          const dotColor = ACT_COLORS[gIdx % ACT_COLORS.length];
          const cardsHtml = grp.items
            .map((c) => {
              const done = masteredSet.has(c.id);
              const labTag = CHAPTER_LAB_TAGS[c.id] || '核心原理详解';
              return `
                <a href="#${c.id}" class="net-dir-card ${done ? 'is-done' : ''}" data-open-chapter="${c.id}">
                  <div>
                    <div class="net-dir-card-top">
                      <span class="net-dir-num">CH ${c.num}</span>
                      ${done ? '<span class="badge badge--emerald">✓ 已掌握</span>' : `<span class="net-dir-lab-pill">${escapeHtml(labTag)}</span>`}
                    </div>
                    <div class="net-dir-card-title" style="margin-top:9px;">${escapeHtml(c.title)}</div>
                    <div class="net-dir-card-desc" style="margin-top:6px;">${escapeHtml(c.chain?.solve || '')}</div>
                  </div>
                  <div class="net-dir-card-foot">
                    <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${done ? escapeHtml(labTag) : escapeHtml(c.chain?.from || '')}</span>
                    <span class="net-dir-enter">进入学习 →</span>
                  </div>
                </a>
              `;
            })
            .join('');

          return `
            <section class="net-dir-act">
              <div class="net-dir-act-head">
                <div class="net-dir-act-title">
                  <span class="net-act-dot" style="background:${dotColor};"></span>
                  <span>${escapeHtml(grp.name)}</span>
                </div>
                <span class="badge badge--${doneInGrp === grp.items.length ? 'emerald' : 'blue'}">
                  进度 ${doneInGrp} / ${grp.items.length}
                </span>
              </div>
              <div class="net-dir-grid">${cardsHtml}</div>
            </section>
          `;
        })
        .join('')
    : `
      <div class="net-search-empty">
        <div style="font-size:15px;font-weight:800;color:var(--ink-1);margin-bottom:6px;">没有找到匹配「${escapeHtml(rawQuery)}」的章节</div>
        <div style="font-size:13px;color:var(--ink-3);margin-bottom:14px;">试试搜索常见关键词：DNS、WebRTC、泄露、Redis、429、Socket、Docker 或 FAQ</div>
        <button type="button" class="net-btn net-btn--primary" data-clear-search="1">清空筛选，显示全部 13 章</button>
      </div>
    `;

  return `
    <section id="net-chain-map" class="net-chain-map">${buildChainMapHtml(masteredSet)}</section>
    <div class="net-dir-acts">${actsHtml}</div>
  `;
}

export function buildAllChaptersHtml(state) {
  const dnsRows = DNS_RECORDS.map(
    (r) => `
      <tr>
        <td><span class="badge badge--${r.color}">${escapeHtml(r.type)}</span></td>
        <td><strong>${escapeHtml(r.meaning)}</strong></td>
        <td><code>${escapeHtml(r.example)}</code></td>
        <td>${escapeHtml(r.usage)}</td>
      </tr>
    `
  ).join('');

  const portsRows = COMMON_PORTS.map(
    (p) => `
      <tr>
        <td><span class="badge badge--blue">${escapeHtml(p.port)}</span></td>
        <td><strong>${escapeHtml(p.proto)}</strong></td>
        <td>${escapeHtml(p.usage)}</td>
        <td><span class="badge badge--teal">${escapeHtml(p.kind)}</span></td>
      </tr>
    `
  ).join('');

  const tcpUdpRows = TCP_VS_UDP.map(
    (r) => `
      <tr>
        <td><strong>${escapeHtml(r.dim)}</strong></td>
        <td>${escapeHtml(r.tcp)}</td>
        <td>${escapeHtml(r.udp)}</td>
      </tr>
    `
  ).join('');

  const ioRows = IO_MODEL_TABLE.map(
    (r) => `
      <tr>
        <td><span class="badge badge--${r.tone}">${escapeHtml(r.model)}</span></td>
        <td>${escapeHtml(r.analogy)}</td>
        <td>${escapeHtml(r.limit)}</td>
        <td><code>${escapeHtml(r.examples)}</code></td>
      </tr>
    `
  ).join('');

  const methodRows = HTTP_METHODS.map(
    (m) => `
      <tr>
        <td><span class="badge badge--${m.color}">${escapeHtml(m.method)}</span></td>
        <td><strong>${escapeHtml(m.meaning)}</strong></td>
        <td>${escapeHtml(m.body)}</td>
        <td>${escapeHtml(m.idempotent)}</td>
        <td>${escapeHtml(m.example)}</td>
      </tr>
    `
  ).join('');

  const statusCards = HTTP_STATUS_GROUPS.map(
    (g) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
          <span class="badge badge--${g.tone}">${escapeHtml(g.code)}</span>
          <strong style="font-size:14px;">${escapeHtml(g.label)}</strong>
        </div>
        <div style="display:flex;flex-direction:column;gap:6px;font-size:12.8px;color:var(--ink-2);">
          ${g.items
            .map((it) => `<div><code style="font-weight:700;">${escapeHtml(it.num)}</code> ${escapeHtml(it.desc)}</div>`)
            .join('')}
        </div>
      </div>
    `
  ).join('');

  const threatRows = SECURITY_THREATS.map(
    (t) => `
      <tr>
        <td><strong>${escapeHtml(t.name)}</strong><div style="margin-top:4px;"><span class="badge badge--${t.tone}">${escapeHtml(t.badge)}</span></div></td>
        <td>${escapeHtml(t.attack)}</td>
        <td>${escapeHtml(t.defense)}</td>
      </tr>
    `
  ).join('');

  const leakCards = LEAK_CASES.map(
    (l) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <strong style="font-size:13.8px;color:var(--ink-1);">🚨 ${escapeHtml(l.name)}</strong>
          <span class="badge badge--${l.tone}">${escapeHtml(l.badge)}</span>
        </div>
        <p style="margin-bottom:6px;"><strong>怎么泄的：</strong>${escapeHtml(l.how)}</p>
        <p style="color:var(--emerald-600);"><strong>🛡️ 怎么防：</strong>${escapeHtml(l.fix)}</p>
      </div>
    `
  ).join('');

  const privacyLeakCards = NETWORK_PRIVACY_LEAKS.map(
    (l) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <strong style="font-size:13.8px;color:var(--ink-1);">🕵️ ${escapeHtml(l.name)}</strong>
          <span class="badge badge--${l.tone}">${escapeHtml(l.badge)}</span>
        </div>
        <p style="margin-bottom:6px;"><strong>泄露原理：</strong>${escapeHtml(l.how)}</p>
        <p style="color:var(--emerald-600);margin-bottom:6px;"><strong>🛡️ 防护措施：</strong>${escapeHtml(l.fix)}</p>
        ${l.linkId && l.linkId !== 'ch-security' ? `<a href="#${l.linkId}" class="xref-pill">↗ ${escapeHtml(l.linkLabel)}</a>` : ''}
      </div>
    `
  ).join('');

  const faqItems = COMMON_FAQS.map(
    (f, idx) => `
      <details class="net-faq-item" ${idx < 2 ? 'open' : ''}>
        <summary class="net-faq-q">Q${idx + 1}. ${escapeHtml(f.q)}</summary>
        <div class="net-faq-a">${escapeHtml(f.a)}</div>
      </details>
    `
  ).join('');

  const modernProtoRows = MODERN_PROTOCOLS.map(
    (p) => `
      <tr>
        <td><span class="badge badge--${p.tone}">${escapeHtml(p.name)}</span></td>
        <td><strong>${escapeHtml(p.direction)}</strong></td>
        <td>${escapeHtml(p.format)}</td>
        <td>${escapeHtml(p.bestFor)}</td>
        <td>${escapeHtml(p.note)}</td>
      </tr>
    `
  ).join('');

  const serRows = SERIALIZATION_COMPARE.map(
    (s) => `
      <tr>
        <td><span class="badge badge--${s.tone}">${escapeHtml(s.name)}</span></td>
        <td>${escapeHtml(s.readable)}</td>
        <td>${escapeHtml(s.size)}</td>
        <td>${escapeHtml(s.speed)}</td>
        <td>${escapeHtml(s.scene)}</td>
      </tr>
    `
  ).join('');

  const l4l7Rows = L4_VS_L7_TABLE.map(
    (r) => `
      <tr>
        <td><strong>${escapeHtml(r.dim)}</strong></td>
        <td>${escapeHtml(r.l4)}</td>
        <td>${escapeHtml(r.l7)}</td>
      </tr>
    `
  ).join('');

  const lbCards = LOAD_BALANCE_STRATEGIES.map(
    (s) => `
      <div class="net-info-card">
        <h4>⚖️ ${escapeHtml(s.name)}</h4>
        <p>${escapeHtml(s.desc)}</p>
      </div>
    `
  ).join('');

  const cachePitfallCards = CACHE_PITFALLS.map(
    (c) => `
      <div class="net-info-card">
        <div style="margin-bottom:6px;"><span class="badge badge--${c.tone}">${escapeHtml(c.name)}</span></div>
        <p style="margin-bottom:6px;"><strong>怎么发生的：</strong>${escapeHtml(c.analogy)}</p>
        <p><strong>怎么防：</strong>${escapeHtml(c.fix)}</p>
      </div>
    `
  ).join('');

  const dbNetCards = DB_NETWORK_TOPICS.map(
    (d) => `
      <div class="net-info-card">
        <h4>${d.title}</h4>
        <p>${d.body}</p>
      </div>
    `
  ).join('');

  const deployCards = DEPLOYMENT_MODELS.map(
    (d) => `
      <div class="net-info-card">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px;flex-wrap:wrap;">
          <strong style="font-size:14px;">${escapeHtml(d.stage)}</strong>
          <span class="badge badge--${d.tone}">${escapeHtml(d.badge)}</span>
        </div>
        <p style="margin-bottom:6px;">${escapeHtml(d.what)}</p>
        <p style="font-size:12.5px;color:var(--emerald-600);margin-bottom:4px;">✓ 优点：${escapeHtml(d.pros)}</p>
        <p style="font-size:12.5px;color:var(--ink-3);">△ 局限：${escapeHtml(d.cons)}</p>
      </div>
    `
  ).join('');

  const cliRows = CLI_COMMANDS.map(
    (c) => `
      <tr>
        <td><code>${escapeHtml(c.cmd)}</code></td>
        <td><span class="badge badge--blue">${escapeHtml(c.layer)}</span></td>
        <td>${escapeHtml(c.purpose)}</td>
        <td>${escapeHtml(c.tip)}</td>
      </tr>
    `
  ).join('');

  const debugRows = TROUBLESHOOTING_CASES.map(
    (c) => `
      <tr>
        <td><code>${escapeHtml(c.symptom)}</code></td>
        <td><span class="badge badge--amber">${escapeHtml(c.layer)}</span></td>
        <td>${escapeHtml(c.cause)}</td>
        <td>${escapeHtml(c.check)}</td>
      </tr>
    `
  ).join('');

  return `
    <!-- 单章沉浸阅读顶栏 -->
    <div id="net-reader-bar" class="net-reader-bar"></div>

    <!-- 第 01 章 -->
    <article id="ch-journey" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 01 · 第一篇 · 起点与寻路</div>
          <h2>一次网页访问的完整旅程与 DNS 域名系统</h2>
        </div>
      </div>
      ${renderChainBridge('ch-journey')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🧭</span>
        <div>
          <strong>生活类比：</strong>打开一个网页，就像你要给外地一家书店寄信买书——先查通讯录找到书店的门牌地址（<strong>DNS</strong>），打通电话确认双方听得清（<strong>TCP + TLS</strong>），报出书名下单（<strong>HTTP 请求</strong>），书店把书打包寄回（<strong>HTTP 响应</strong>），你在桌前拆箱阅读（<strong>浏览器渲染</strong>）。
        </div>
      </div>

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

          <div style="margin-top:20px;padding-top:16px;border-top:1px dashed var(--border-strong);">
            <div class="net-controls" style="justify-content:space-between;">
              <strong style="font-size:13.5px;">点击任意站点或按步推进，看请求如何完成 6 跳往返：</strong>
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

      <h3>买完域名后怎么绑定网站？看懂 5 种常见 DNS 记录</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>记录类型</th><th>含义</th><th>配置示例</th><th>什么时候用它</th></tr>
          </thead>
          <tbody>${dnsRows}</tbody>
        </table>
      </div>

      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>🌍 智能调度 GeoDNS（顺带揭秘 CDN 怎么选最近机房）</h4>
          <p>同一个域名，上海用户查 DNS 会返回上海边缘机房 IP，纽约用户查会返回美东机房 IP！DNS 不只是静态电话簿，它还是全球流量调度的第一道总开关。</p>
        </div>
        <div class="net-info-card">
          <h4>🛡️ DNS 劫持与加密 DNS（DoH / DoT）</h4>
          <p>传统 DNS 走明文 UDP 53 端口，公共 Wi-Fi 或不良运营商可能偷偷篡改结果把你导去广告页。现代浏览器支持 <strong>DoH（DNS over HTTPS）</strong>，把查域名本身也装进 HTTPS 加密隧道里！</p>
        </div>
      </div>

      ${renderCrossLinks([
        { id: 'ch-security', label: '06 章：DNS 泄露（DNS Leak）原理与 DoH 防护实验' },
        { id: 'ch-server', label: '08 章：GeoDNS 如何把流量交给最近的 CDN 节点' },
        { id: 'ch-debug', label: '13 章：用 nslookup 排查 DNS 不生效' },
      ])}
      ${renderChapterFooter('ch-journey', state.mastered)}
    </article>

    <!-- 第 02 章 -->
    <article id="ch-layers" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 02 · 第一篇 · 寻址与路由</div>
          <h2>局域网 ARP、网络分层、IP 路由与端口号</h2>
        </div>
      </div>
      ${renderChainBridge('ch-layers')}

      <div class="net-analogy">
        <span class="net-analogy-icon">📦</span>
        <div>
          <strong>生活类比：</strong>把目标服务器想象成一栋写字楼：<strong>MAC 地址</strong>是小区快递员的身份证（只在当前局域网内有效），<strong>IP 地址</strong>是全球唯一的街道门牌号，<strong>端口号 (Port)</strong> 是写字楼里的具体房间号（443 网页前台、3306 数据库室、22 运维室）。
        </div>
      </div>

      <div class="net-lab" id="lab-encap">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ②：数据封装与拆包「套娃信封」透视</div>
          <span class="net-lab-tag">点击任意层查看首部</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            <button type="button" class="net-btn net-btn--active" data-encap-dir="send">📤 发送端（从上往下逐层加头）</button>
            <button type="button" class="net-btn" data-encap-dir="recv">📥 接收端（从下往上逐层拆包）</button>
          </div>
          <div id="lab-encap-strip" class="encap-packet-strip"></div>
          <div id="lab-encap-stack" class="encap-stack"></div>
          <div id="lab-encap-detail" class="net-info-card" style="margin-top:12px;background:#fff;"></div>
        </div>
      </div>

      <h3>从家里路由器到太平洋海底光缆：数据包是怎么找路的？</h3>
      <div class="net-grid-3">
        <div class="net-info-card">
          <h4>📢 局域网喊话：ARP 协议</h4>
          <p>你电脑只知道网关 IP 是 <code>192.168.1.1</code>，但发以太网帧必须填路由器硬件 MAC。于是电脑在局域网广播大喊“谁是 192.168.1.1？”，路由器回个 MAC，之后双方缓存起来直接通车！</p>
        </div>
        <div class="net-info-card">
          <h4>🗺️ 互联网总指挥：路由表与 BGP</h4>
          <p>数据包出家门后要跳 10–20 台路由器。大型运营商之间通过 <strong>BGP（边界网关协议）</strong> 实时交换全球路由表——哪条海底光缆断了，BGP 会自动让流量绕道备用线路！</p>
        </div>
        <div class="net-info-card">
          <h4>⏳ 防死循环寿元：TTL 跳数</h4>
          <p>IP 包头里有个 <code>TTL</code>（通常 64）。每经过 1 台路由器就减 1，减到 0 直接丢弃防网络死循环。第 13 章的 <code>tracert</code> 追踪路由命令，正是利用故意把 TTL 设为 1、2、3 逼沿途路由器现身！</p>
        </div>
      </div>

      <h3>开发必懂的 4 个 IP 概念（避开 90% 的连不上坑）</h3>
      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>🏠 <code>127.0.0.1</code> vs 🌍 <code>0.0.0.0</code>（经典踩坑！）</h4>
          <p><code>127.0.0.1</code>（<code>localhost</code>）只听“自己电脑内部”的回环流量；<code>0.0.0.0</code> 代表“监听本机所有网卡”。在云服务器或 Docker 容器内对外提供服务时，必须监听 <code>0.0.0.0</code>！</p>
        </div>
        <div class="net-info-card">
          <h4>📶 内网 IP 与 NAT 地址转换</h4>
          <p>家里路由器给手机、电脑分私有内网 IP（<code>192.168.x.x</code>），上网时统一借用路由器的 1 个公网 IP 出门（NAT）。这也是为什么外面人不能直接连你家里电脑——第 07 章 WebRTC 和第 11 章内网穿透都在专门破解这个限制！</p>
        </div>
        <div class="net-info-card">
          <h4>📐 一眼看懂 CIDR 子网掩码（如 <code>192.168.1.0/24</code>）</h4>
          <p>IPv4 共 32 位，<code>/24</code> 表示前 24 位固定为小区号，后 8 位可分给 254 台设备；常见防火墙规则 <code>0.0.0.0/0</code> 就代表“全世界所有 IPv4 地址”！</p>
        </div>
        <div class="net-info-card">
          <h4>🚀 IPv4 枯竭与 IPv6</h4>
          <p>IPv6 把地址扩到 128 位，号称能给地球每粒沙子分独立公网 IP，逐步减少多层 NAT 带来的联机与穿透烦恼。</p>
        </div>
      </div>

      <h3>高频端口号速查</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>端口号</th><th>默认协议 / 服务</th><th>实际用途与安全提醒</th><th>类别</th></tr>
          </thead>
          <tbody>${portsRows}</tbody>
        </table>
      </div>

      ${renderCrossLinks([
        { id: 'ch-realtime', label: '07 章：WebRTC 音视频怎么穿透 NAT 路由器' },
        { id: 'ch-deploy', label: '11 章：云服务器安全组如何用 0.0.0.0/0 与端口号管访问' },
        { id: 'ch-debug', label: '13 章：用 tracert 亲眼看 TTL 逐跳路由' },
      ])}
      ${renderChapterFooter('ch-layers', state.mastered)}
    </article>

    <!-- 第 03 章 -->
    <article id="ch-tcp-udp" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 03 · 第一篇 · 传输层通道</div>
          <h2>传输层核心：TCP 三次握手、拥塞控制与 UDP / QUIC</h2>
        </div>
      </div>
      ${renderChainBridge('ch-tcp-udp')}

      <div class="net-analogy">
        <span class="net-analogy-icon">📞</span>
        <div>
          <strong>生活类比：</strong>底层 IP 网络只管发包、随时可能丢件或后发先至。<strong>TCP</strong> 像签了保价回执的顺丰（三次握手建链 + 编号防乱序 + 丢包自动重传 + 堵车自动降速）；<strong>UDP</strong> 像直接喊大喇叭（零握手延迟，声音瞬间到达）。
        </div>
      </div>

      <div class="net-lab" id="lab-tcp">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ③：TCP 三次握手 / 丢包重传 / 四次挥手步进模拟器</div>
          <span class="net-lab-tag">观察 Seq / Ack 与状态机</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls" style="justify-content:space-between;">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" class="net-btn net-btn--active" data-tcp-mode="handshake">🤝 三次握手（建链）</button>
              <button type="button" class="net-btn" data-tcp-mode="retransmit">📦 模拟丢包与超时重传</button>
              <button type="button" class="net-btn" data-tcp-mode="teardown">👋 四次挥手（断开）</button>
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
          <div id="tcp-explain" class="net-info-card" style="margin-top:12px;background:#fff;"></div>
        </div>
      </div>

      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>🚦 慢启动与 Google BBR 拥塞控制</h4>
          <p>TCP 刚建链会先试探着发 1、2、4、8 个包（慢启动），传统算法一遇丢包就“速度砍半”；现代 Linux 服务器广泛开启 <strong>BBR</strong> 算法，通过实测真实带宽与延迟精准控速，弱网下吞吐暴涨！</p>
        </div>
        <div class="net-info-card">
          <h4>💧 TCP 是“字节水流”不是“独立信封”（粘包 / 拆包）</h4>
          <p>连续 <code>send("Hi")</code> 和 <code>send("Bob")</code>，接收端可能一次 <code>recv()</code> 读到 <code>"HiBob"</code>！所以上层 HTTP 才用 <code>\\r\\n\\r\\n</code> 与 <code>Content-Length</code> 划定每条消息的边界。</p>
        </div>
        <div class="net-info-card">
          <h4>⏱️ 高并发踩坑：<code>TIME_WAIT</code> 状态与短连接耗尽端口</h4>
          <p>四次挥手后主动关闭方会停留约 60 秒 <code>TIME_WAIT</code>（防旧包串味）。如果每秒新建几千条短连接且不复用，本机 65535 个临时端口很快会被耗光——这就是为什么 HTTP/1.1 默认开启 <code>Keep-Alive</code> 长连接复用！</p>
        </div>
        <div class="net-info-card">
          <h4>⚡ 集大成者：为什么 HTTP/3 在 UDP 上重写了 QUIC？</h4>
          <p>TCP 在操作系统内核里升级太慢，且丢 1 个包会卡住整条连接所有流（队头阻塞）。<strong>QUIC</strong> 直接在 UDP 上用应用层实现了独立流重传 + 集成 TLS 1.3，连手机切 5G/Wi-Fi 换 IP 都不断连！</p>
        </div>
      </div>

      <h3>TCP vs UDP：工程选型一张表看透</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>对比维度</th><th>TCP（可靠传输）</th><th>UDP（极速轻量）</th></tr>
          </thead>
          <tbody>${tcpUdpRows}</tbody>
        </table>
      </div>

      ${renderCrossLinks([
        { id: 'ch-kernel', label: '04 章：TCP 握手队列如何引发 SYN Flood 与内核调优' },
        { id: 'ch-distributed', label: '10 章：数据库连接池为何要复用 TCP 长连接' },
      ])}
      ${renderChapterFooter('ch-tcp-udp', state.mastered)}
    </article>

    <!-- 第 04 章 (全新新增：OS 内核与高并发 I/O 模型) -->
    <article id="ch-kernel" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 04 · 第一篇 · 承上启下的内核齿轮</div>
          <h2>操作系统内核视角：Socket、连接队列与 epoll 高并发模型</h2>
        </div>
      </div>
      ${renderChainBridge('ch-kernel')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🔔</span>
        <div>
          <strong>生活类比：</strong>TCP 协议把数据送到了操作系统内核，但你写的 Python / Node 程序怎么把数据接过来？<strong>Socket</strong> 就是内核插在程序墙上的“电话插口”。早期服务器给每个来电配 1 名专属接线员（<strong>多线程阻塞 BIO</strong>），一万人同时打进来工资发不起（内存爆了）；现代 Nginx 和 FastAPI 则给每条线路装一个<strong>亮灯呼叫铃（epoll）</strong>，1 名接线员只接真正开口说话的线路，轻松扛住 10 万并发！
        </div>
      </div>

      <div class="net-grid-3">
        <div class="net-info-card">
          <h4>🔌 什么是 Socket（套接字）？</h4>
          <p>操作系统对外屏蔽了复杂的网卡驱动与 TCP 状态机，只给程序员暴露 4 个极简动作：<code>bind()</code> 占端口 → <code>listen()</code> 开门迎客 → <code>accept()</code> 接连接 → <code>recv()/send()</code> 读写字节！</p>
        </div>
        <div class="net-info-card">
          <h4>📥 半连接队列与 SYN Flood 攻击</h4>
          <p>内核里有两个队列：收到第 1 次 SYN 进「半连接队列」，三次握手完成进「全连接队列」等程序 <code>accept()</code>。黑客狂发假 SYN 不回第 3 次 ACK 塞满队列，就是著名的 <strong>SYN Flood 攻击</strong>（靠 SYN Cookie 防御）。</p>
        </div>
        <div class="net-info-card">
          <h4>📂 一切皆文件：<code>fd</code> 与 <code>Too many open files</code></h4>
          <p>在 Linux 里，每建立 1 条 TCP Socket 连接就会消耗 1 个文件描述符（<code>fd</code>）。默认上限常只有 1024，高并发上线前运维第一件事就是调大 <code>ulimit -n 65535</code>！</p>
        </div>
      </div>

      <div class="net-lab" id="lab-io">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ④：C10K 并发压测对比器（多线程阻塞 BIO vs epoll 事件驱动）</div>
          <span class="net-lab-tag">拖动并发连接数滑块实时观察</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls" style="justify-content:space-between;">
            <div style="display:flex;align-items:center;gap:12px;flex:1;min-width:240px;">
              <strong style="font-size:13px;white-space:nowrap;">当前同时在线连接数：</strong>
              <input id="rng-io-conns" type="range" min="100" max="20000" step="100" value="${state.ioConns}" style="flex:1;accent-color:var(--blue-600);" />
              <span id="lbl-io-conns" class="badge badge--blue" style="font-size:13px;">${state.ioConns} 连接</span>
            </div>
            <div style="display:flex;gap:6px;">
              <button type="button" class="net-btn" data-io-preset="200">200 (小站)</button>
              <button type="button" class="net-btn" data-io-preset="3000">3,000 (中型)</button>
              <button type="button" class="net-btn" data-io-preset="15000">15,000 (C10K+)</button>
            </div>
          </div>

          <div id="lab-io-grid" class="io-sim-grid"></div>
          <div id="lab-io-explain" class="net-info-card" style="background:#fff;"></div>
        </div>
      </div>

      <h3>三大网络 I/O 模型演进对比（顺带看懂零拷贝 <code>sendfile</code>）</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>I/O 模型</th><th>生活类比</th><th>并发瓶颈</th><th>代表技术</th></tr>
          </thead>
          <tbody>${ioRows}</tbody>
        </table>
      </div>
      <p style="font-size:13.5px;">
        💡 <strong>顺带扩展「零拷贝（Zero-Copy）」</strong>：Nginx 发送静态图片或 Kafka 转发消息时，调用操作系统 <code>sendfile()</code> 直接让内核把硬盘数据送进网卡缓冲区，压根不往用户程序内存里多抄两遍，吞吐量直接翻倍！
      </p>

      ${renderCrossLinks([
        { id: 'ch-server', label: '08 章：为什么 Nginx 和 Node.js 单进程这么能扛' },
        { id: 'ch-debug', label: '13 章：亲手看 16 行 Python socket.bind/listen/accept 真机代码' },
      ])}
      ${renderChapterFooter('ch-kernel', state.mastered)}
    </article>

    <!-- 第 05 章 (原第 04 章深度扩充) -->
    <article id="ch-http" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 05 · 第二篇 · 应用层通用语言</div>
          <h2>Web 通用语言：HTTP 报文、缓存决策、CORS 与身份认证</h2>
        </div>
      </div>
      ${renderChainBridge('ch-http')}

      <div class="net-analogy">
        <span class="net-analogy-icon">📝</span>
        <div>
          <strong>生活类比：</strong>HTTP 就像餐厅标准点菜单：<strong>请求行</strong>写动作和菜名（<code>GET /menu</code>），<strong>Headers</strong>写会员卡与缓存指纹（<code>Authorization</code> / <code>If-None-Match</code>），空一行后的<strong>Body</strong>装具体提交的 JSON 数据；后厨回传盖上三位数字印章（<strong>状态码</strong>）。
        </div>
      </div>

      <h3>五大常用 HTTP 方法（RESTful API 规范）</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>方法</th><th>语义</th><th>请求体 Body</th><th>幂等性</th><th>常见场景</th></tr>
          </thead>
          <tbody>${methodRows}</tbody>
        </table>
      </div>

      <div class="net-lab" id="lab-http">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑤：真实 HTTP 请求与响应报文沙盒</div>
          <span class="net-lab-tag">亲眼看懂原始协议报文</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            ${HTTP_SANDBOX_SCENARIOS.map(
              (s) =>
                `<button type="button" class="net-btn ${s.id === state.httpScenarioId ? 'net-btn--active' : ''}" data-http-scenario="${s.id}">${escapeHtml(s.label)}</button>`
            ).join('')}
          </div>
          <div class="net-controls">
            <label class="net-toggle">
              <input id="chk-http-token" type="checkbox" ${state.httpWithToken ? 'checked' : ''} />
              携带 <code>Authorization: Bearer</code> 登录 Token
            </label>
            <label class="net-toggle">
              <input id="chk-http-etag" type="checkbox" ${state.httpWithEtag ? 'checked' : ''} />
              携带 <code>If-None-Match</code> 缓存指纹 (ETag)
            </label>
            <button id="btn-http-send" type="button" class="net-btn net-btn--primary">🚀 发送 HTTP 请求</button>
          </div>
          <div class="http-wire-grid">
            <div class="wire-box">
              <div class="wire-box-head">
                <span>📤 客户端发出的 HTTP Request</span>
                <span id="http-req-tag">HTTP/1.1</span>
              </div>
              <pre id="http-req-wire"></pre>
            </div>
            <div class="wire-box">
              <div class="wire-box-head">
                <span>📥 服务器返回的 HTTP Response</span>
                <span id="http-res-tag">等待发送</span>
              </div>
              <pre id="http-res-wire"></pre>
            </div>
          </div>
          <div id="http-explain" class="net-info-card" style="margin-top:12px;background:#fff;"></div>
        </div>
      </div>

      <h3>HTTP 状态码四大高频阵营</h3>
      <div class="net-grid-4">${statusCards}</div>

      <h3>浏览器缓存两步决策、JWT 结构与 OAuth 2.0 第三方登录</h3>
      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>⚡ 浏览器缓存完整决策树（强缓存 → 协商缓存）</h4>
          <p>① 先看<strong>强缓存</strong>（<code>Cache-Control: max-age=3600</code>）：没过期直接读本地内存/硬盘，<strong>0 网络请求</strong>！<br/>② 过期了就走<strong>协商缓存</strong>：带上 <code>If-None-Match (ETag)</code> 问服务器“文件变了吗？”——没变就回 <code>304</code> 空包秒用旧文件，变了才回 <code>200</code> 下新文件！</p>
        </div>
        <div class="net-info-card">
          <h4>🪪 Cookie 安全三属性 & JWT 三段式结构</h4>
          <p>安全 Cookie 务必加 <code>HttpOnly</code>（防 JS 偷）、<code>Secure</code>（仅 HTTPS 发）、<code>SameSite=Lax</code>（防 CSRF）。而 <strong>JWT</strong> 由 <code>Header.Payload.Signature</code> 三段组成：注意 <strong>Payload 只是 Base64 编码并非加密</strong>（人人可解码看，绝不能放密码！），靠第三段签名防篡改！</p>
        </div>
        <div class="net-info-card">
          <h4>🔑 微信 / GitHub 一键登录背后：OAuth 2.0</h4>
          <p>你用 GitHub 登录 Netlify 时，绝没有把 GitHub 密码告诉 Netlify！OAuth 2.0 让你在 GitHub 官网授权后，返回一个一次性<strong>授权码 (code)</strong>，Netlify 后端拿它秘密向 GitHub 换取受限 <code>Access Token</code>，实现安全委托授权。</p>
        </div>
        <div class="net-info-card">
          <h4>🚦 HTTP/1.1 → HTTP/2 → HTTP/3 (QUIC)</h4>
          <p><strong>HTTP/1.1</strong> 靠文本行排队传输；<strong>HTTP/2</strong> 改用二进制帧多路复用 + 首部压缩（HPACK）；<strong>HTTP/3</strong> 直接基于 UDP/QUIC 彻底消灭队头阻塞，弱网体验质的飞跃。</p>
        </div>
      </div>

      ${renderCrossLinks([
        { id: 'ch-security', label: '06 章：HttpOnly 与 SameSite 如何防御 XSS 和 CSRF' },
        { id: 'ch-scale', label: '09 章：HTTP 幂等性如何延伸到分布式防重复扣款' },
      ])}
      ${renderChapterFooter('ch-http', state.mastered)}
    </article>

    <!-- 第 06 章 -->
    <article id="ch-security" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 06 · 第二篇 · 加密通信与安全攻防</div>
          <h2>深入 HTTPS、TLS 1.3 加密与全栈 Web 安全攻防</h2>
        </div>
      </div>
      ${renderChainBridge('ch-security')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🔐</span>
        <div>
          <strong>生活类比：</strong>明文 HTTP 像用透明塑料袋寄密码，谁都能看还能调包。<strong>HTTPS (TLS 1.3)</strong> 先查公证处颁发的营业执照（<strong>CA 数字证书</strong>），再用非对称算法 1 次往返协商好临时钥匙，随后全部数据装进焊死的钢箱并贴防拆封条（<strong>AES-GCM 加密 + MAC 完整性校验</strong>）。
        </div>
      </div>

      <div class="net-lab" id="lab-mitm">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑥：咖啡馆公共 Wi-Fi 中间人攻击（HTTP vs HTTPS 对比）</div>
          <span class="net-lab-tag">亲眼看黑客视角抓包</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            <button type="button" class="net-btn net-btn--active" data-mitm-proto="http">🔓 明文 HTTP（裸奔模式）</button>
            <button type="button" class="net-btn" data-mitm-proto="https">🔒 加密 HTTPS (TLS 1.3)</button>
            <label class="net-toggle">
              <input id="chk-mitm-tamper" type="checkbox" />
              🕵️ 模拟黑客中途篡改转账金额（100 → 9999）
            </label>
          </div>
          <div class="net-controls">
            <span style="font-size:12.5px;color:var(--ink-2);font-weight:600;">转账人：</span>
            <input id="inp-mitm-user" class="net-input" style="width:140px;padding:6px 10px;" value="${escapeHtml(state.mitmUser)}" />
            <span style="font-size:12.5px;color:var(--ink-2);font-weight:600;">金额（元）：</span>
            <input id="inp-mitm-amount" class="net-input" style="width:110px;padding:6px 10px;" value="${escapeHtml(state.mitmAmount)}" />
          </div>

          <div id="lab-mitm-stage" class="mitm-stage"></div>
          <div id="lab-mitm-explain" class="net-info-card" style="background:#fff;"></div>
        </div>
      </div>

      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>⚡ TLS 1.3 为什么比 TLS 1.2 更快更安全？</h4>
          <p>TLS 1.2 握手需要 2 个网络往返（2-RTT），而 <strong>TLS 1.3</strong> 砍掉所有老旧不安全算法，把密钥交换参数直接塞进首包，只需 <strong>1-RTT</strong> 即可加密通话，且天生具备「前向保密」（即使将来服务器私钥泄露，过去截获的密文依然解不开）！</p>
        </div>
        <div class="net-info-card">
          <h4>🧂 数据库存密码铁律：绝不存明文，也别裸用 MD5</h4>
          <p>哪怕用了 HTTPS，如果服务器数据库被脱库，明文密码会全军覆没。标准做法是给每个用户生成随机盐（Salt），用专门故意算得慢的抗暴力算法 <strong>Argon2 / bcrypt</strong> 存不可逆哈希——连程序员自己也看不出用户原密码！</p>
        </div>
      </div>

      <h3>网站上线后最常遇见的 5 大安全威胁与防身术</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>攻击类型</th><th>黑客是怎么下手的（大白话）</th><th>标准工程防御方案</th></tr>
          </thead>
          <tbody>${threatRows}</tbody>
        </table>
      </div>

      <h3>🕵️ 网络协议与隐私泄露全景（DNS 泄露 / WebRTC 泄露 / IPv6 / SNI）</h3>
      <p>哪怕你装了代理或全站开了 HTTPS，如果底层协议存在“旁路绕道”，真实 IP 或访问过的域名依然会悄悄漏出去。先在下面的透视镜里亲手逐项开关防护，再看 6 大网络泄露的底层原理：</p>

      <div class="net-lab" id="lab-privacy-leak">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑥-B：网络隐私泄露透视镜（DNS / WebRTC / IPv6 / TLS SNI 实时演练）</div>
          <span id="leak-score-pill" class="net-lab-tag">防护评分 0 / 4</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            <label class="net-toggle">
              <input id="chk-leak-dns" type="checkbox" />
              🌐 开启加密 DNS（DoH / 隧道远程解析）
            </label>
            <label class="net-toggle">
              <input id="chk-leak-webrtc" type="checkbox" />
              📹 限制 WebRTC 非代理 UDP + mDNS
            </label>
            <label class="net-toggle">
              <input id="chk-leak-ipv6" type="checkbox" />
              📡 隧道同步接管 IPv6（防双栈绕行）
            </label>
            <label class="net-toggle">
              <input id="chk-leak-sni" type="checkbox" />
              🔒 启用 TLS ECH + 严格 Referrer-Policy
            </label>
          </div>
          <div id="lab-leak-audit" class="leak-audit-list"></div>
          <div id="lab-leak-summary" class="net-info-card" style="background:#fff;margin-top:10px;"></div>
        </div>
      </div>

      <div class="net-grid-2">${privacyLeakCards}</div>

      <h3>🚨 应用层数据、密钥与连接「泄露」全清单（线上事故最高发重灾区）</h3>
      <p>除了底层网络隐私泄露，开发和部署中还有 6 类直接导致经济损失或服务器崩溃的高频泄露：</p>
      <div class="net-grid-2">${leakCards}</div>

      ${renderCrossLinks([
        { id: 'ch-kernel', label: '04 章：连接与文件描述符 fd 泄露如何触发 Too many open files' },
        { id: 'ch-deploy', label: '11 章：Let’s Encrypt 证书与安全组如何防端口裸奔泄露' },
        { id: 'ch-scale', label: '09 章：网关限流 429 如何辅助抵御暴力刷接口与 CC 攻击' },
      ])}
      ${renderChapterFooter('ch-security', state.mastered)}
    </article>

    <!-- 第 07 章 -->
    <article id="ch-realtime" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 07 · 第二篇 · 实时与现代通信协议</div>
          <h2>实时通信、音视频与现代 API 协议全景（SSE / WS / WebRTC / gRPC）</h2>
        </div>
      </div>
      ${renderChainBridge('ch-realtime')}

      <div class="net-analogy">
        <span class="net-analogy-icon">⚡</span>
        <div>
          <strong>生活类比：</strong>短轮询像每隔 1 秒追问“好了没？”；<strong>SSE</strong> 像单向广播（ChatGPT 打字机逐字吐词）；<strong>WebSocket</strong> 像双向对讲电话（聊天室秒推）；<strong>WebRTC</strong> 像让两台手机绕过中心服务器直接点对点视频连麦；<strong>Webhook</strong> 则是留下电话“办妥了给我回拨”。
        </div>
      </div>

      <div class="net-lab" id="lab-realtime">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑦：实时推送协议对决（短轮询 vs SSE 打字机 vs WebSocket 双向）</div>
          <span class="net-lab-tag">直观对比请求数与浪费</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls" style="justify-content:space-between;">
            <div style="display:flex;flex-wrap:wrap;gap:6px;">
              <button type="button" class="net-btn" data-rt-mode="polling">🔁 传统短轮询 (Polling)</button>
              <button type="button" class="net-btn net-btn--active" data-rt-mode="sse">🤖 SSE 单向流式（AI 打字机）</button>
              <button type="button" class="net-btn" data-rt-mode="ws">💬 WebSocket 双向长连接</button>
            </div>
            <div style="display:flex;gap:6px;">
              <button id="btn-rt-start" type="button" class="net-btn net-btn--primary">▶ 演示推送过程</button>
              <button id="btn-rt-reset" type="button" class="net-btn">↺ 重置</button>
            </div>
          </div>

          <div class="rt-metrics">
            <div class="rt-metric-box">
              <div class="rt-metric-label">累计发起 HTTP/连接请求数</div>
              <div id="rt-stat-reqs" class="rt-metric-val">0</div>
            </div>
            <div class="rt-metric-box">
              <div class="rt-metric-label">白跑一趟（空响应浪费）</div>
              <div id="rt-stat-waste" class="rt-metric-val" style="color:var(--rose-600);">0</div>
            </div>
            <div class="rt-metric-box">
              <div class="rt-metric-label">典型到达延迟</div>
              <div id="rt-stat-lat" class="rt-metric-val" style="color:var(--emerald-600);">—</div>
            </div>
          </div>

          <div class="rt-ai-preview">
            <span style="font-size:11.5px;font-weight:700;color:var(--blue-600);display:block;margin-bottom:4px;">🖥️ 用户界面实时收到的数据：</span>
            <span id="rt-output-text" style="font-weight:600;">点击上方「▶ 演示推送过程」查看效果……</span>
          </div>

          <div id="rt-log-box" class="rt-stream-box" style="margin-top:12px;"></div>
          <div id="rt-explain" class="net-info-card" style="background:#fff;"></div>
        </div>
      </div>

      <h3>现代软件工程 7 大主流通信协议选型全景表</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>协议 / 风格</th><th>通信方向</th><th>数据格式</th><th>最擅长的真实场景</th><th>选型点评</th></tr>
          </thead>
          <tbody>${modernProtoRows}</tbody>
        </table>
      </div>

      <h3>顺藤摸瓜扩展：音视频 WebRTC 穿透 NAT & 数据序列化对比</h3>
      <div class="net-info-card" style="margin-bottom:14px;">
        <h4>📹 视频会议 / 语音连麦怎么绕开昂贵中转带宽？（WebRTC + STUN / TURN）</h4>
        <p>两台手机各自躲在家里路由器 NAT 后面（回想第 02 章），原本互相找不到对方。<strong>WebRTC</strong> 先让双方问一下公网 <strong>STUN</strong> 服务器“我在外网看起来是什么 IP:端口？”，然后尝试直接 UDP 打洞点对点直连（P2P，省下服务器 90% 流量费！）；只有极少数对称 NAT 打洞失败时，才兜底走 <strong>TURN</strong> 中转服务器！</p>
      </div>

      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>序列化格式</th><th>人类可读性</th><th>网络体积</th><th>解析速度</th><th>适用场景</th></tr>
          </thead>
          <tbody>${serRows}</tbody>
        </table>
      </div>

      ${renderCrossLinks([
        { id: 'ch-layers', label: '02 章：回看 NAT 路由转换如何影响 P2P 直连' },
        { id: 'ch-security', label: '06 章：WebRTC STUN 探测为何会引发真实 IP 泄露及防护实验' },
        { id: 'ch-debug', label: '13 章：看 8 行原生 Python 写出真实 SSE 流式接口' },
      ])}
      ${renderChapterFooter('ch-realtime', state.mastered)}
    </article>

    <!-- 第 08 章 -->
    <article id="ch-server" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 08 · 第三篇 · 服务器、网关与全球加速</div>
          <h2>深入网络服务器：静态/动态、L4/L7 负载均衡、网关与 CDN</h2>
        </div>
      </div>
      ${renderChainBridge('ch-server')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🏪</span>
        <div>
          <strong>生活类比：</strong><strong>CDN</strong> 是你家楼下连锁前置仓（直接拿现货），<strong>L4 负载均衡</strong>是园区大门保安（极速放车分车道），<strong>Nginx / API 网关（L7）</strong>是餐厅大堂迎宾（按点菜单把川菜派给川菜厨师、顺带验会员卡与剔除请假厨师），<strong>Python/Node 后端</strong>则是后厨现炒现做的厨师。
        </div>
      </div>

      <div class="net-grid-2">
        <div class="net-info-card" style="border-left:4px solid var(--amber-600);">
          <h4>🕶️ 正向代理（替「客户端」跑腿）</h4>
          <p>站在用户这边出门办事，目标服务器只看得到代理 IP，不知道真实用户是谁（例如公司内网统一出口代理、Charles 抓包代理）。</p>
        </div>
        <div class="net-info-card" style="border-left:4px solid var(--blue-600);">
          <h4>🛡️ 反向代理 & API 网关（替「服务器集群」迎客）</h4>
          <p>站在机房门口统一接待，除了负载均衡，现代 <strong>API 网关</strong>还把 HTTPS 卸载、JWT 鉴权、限流、灰度发布（把 5% 新流量导去新版本试跑）全部一网打尽！</p>
        </div>
      </div>

      <div class="net-lab" id="lab-server">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑧：CDN 缓存 + Nginx 反向代理 & 故障自动摘除模拟器</div>
          <span class="net-lab-tag">亲手压测流量分发</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            <button id="btn-arch-static" type="button" class="net-btn net-btn--primary">📄 发 1 个静态资源请求 (/app.css)</button>
            <button id="btn-arch-api" type="button" class="net-btn net-btn--primary">⚙️ 发 1 个动态 API 请求 (/api/orders)</button>
            <button id="btn-arch-burst" type="button" class="net-btn">⚡ 并发发送 6 个 API 请求</button>
            <button id="btn-arch-reset" type="button" class="net-btn">↺ 清零统计</button>
          </div>
          <div class="net-controls">
            <label class="net-toggle">
              <input id="chk-arch-cdn" type="checkbox" ${state.cdnEnabled ? 'checked' : ''} />
              开启 CDN 边缘缓存（静态资源就近 12ms 返回）
            </label>
            <label class="net-toggle">
              <input id="chk-arch-down" type="checkbox" ${state.app2Down ? 'checked' : ''} />
              💥 模拟后端 App-2 宕机（测试健康检查自动摘除）
            </label>
          </div>

          <div class="arch-grid">
            <div id="arch-node-cdn" class="arch-node">
              <div>
                <div style="font-size:13px;font-weight:800;">🌍 CDN 边缘节点</div>
                <div style="font-size:12px;color:var(--ink-3);margin-top:4px;">离用户最近的缓存前置仓，专门秒回 HTML/JS/CSS/图片</div>
              </div>
              <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">
                缓存命中：<strong id="stat-cdn-hits" style="color:var(--emerald-600);">0</strong> 次
              </div>
            </div>

            <div id="arch-node-nginx" class="arch-node">
              <div>
                <div style="font-size:13px;font-weight:800;">🛡️ Nginx 反向代理</div>
                <div style="font-size:12px;color:var(--ink-3);margin-top:4px;">统一入口（HTTPS 卸载 + 轮询负载均衡 + 剔除故障机）</div>
              </div>
              <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">
                已转发：<strong id="stat-nginx-hits" style="color:var(--blue-600);">0</strong> 次
              </div>
            </div>

            <div class="arch-backends">
              <div id="arch-app-0" class="arch-backend-row">
                <span><strong>🐍 App-1</strong> <span style="color:var(--ink-3);">:8001</span></span>
                <span><span class="badge badge--emerald">健康</span> <strong id="stat-app-0" style="font-family:var(--font-mono);margin-left:6px;">0</strong></span>
              </div>
              <div id="arch-app-1" class="arch-backend-row">
                <span><strong>🐍 App-2</strong> <span style="color:var(--ink-3);">:8002</span></span>
                <span id="badge-app-1"><span class="badge badge--emerald">健康</span> <strong id="stat-app-1" style="font-family:var(--font-mono);margin-left:6px;">0</strong></span>
              </div>
              <div id="arch-app-2" class="arch-backend-row">
                <span><strong>🐍 App-3</strong> <span style="color:var(--ink-3);">:8003</span></span>
                <span><span class="badge badge--emerald">健康</span> <strong id="stat-app-2" style="font-family:var(--font-mono);margin-left:6px;">0</strong></span>
              </div>
            </div>
          </div>

          <div id="arch-log" class="arch-log"></div>
        </div>
      </div>

      <h3>进阶架构：四层负载均衡 (L4) vs 七层负载均衡 (L7)</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>对比维度</th><th>四层负载均衡 L4（TCP/UDP 层）</th><th>七层负载均衡 L7（HTTP 应用层）</th></tr>
          </thead>
          <tbody>${l4l7Rows}</tbody>
        </table>
      </div>

      <h3>4 种常见负载均衡分发策略</h3>
      <div class="net-grid-2">${lbCards}</div>

      ${renderCrossLinks([
        { id: 'ch-kernel', label: '04 章：Nginx 为何靠 epoll + 零拷贝扛住数万并发' },
        { id: 'ch-deploy', label: '11 章：K8s Ingress 如何把这套反向代理自动化' },
      ])}
      ${renderChapterFooter('ch-server', state.mastered)}
    </article>

    <!-- 第 09 章 -->
    <article id="ch-scale" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 09 · 第三篇 · 抗住十倍流量洪峰</div>
          <h2>高并发三板斧：Redis 缓存加速、令牌桶限流与消息队列削峰</h2>
        </div>
      </div>
      ${renderChainBridge('ch-scale')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🏗️</span>
        <div>
          <strong>生活类比：</strong>后端加到 10 台机器后，硬盘数据库瞬间成了单点瓶颈！于是我们在数据库前架起三道防线：<strong>Redis 缓存</strong>（把热销榜贴玻璃上秒看）、<strong>令牌桶限流</strong>（超员亮灯回 <code>429</code> 保场内不踩踏）、<strong>消息队列 MQ</strong>（先打点餐小票，后厨按节奏匀速炒菜）。
        </div>
      </div>

      <div class="net-lab" id="lab-scale">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑨：Redis 缓存命中 + 令牌桶限流（429 防雪崩）实时压测</div>
          <span class="net-lab-tag">每秒自动回血 1 枚令牌</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            <button id="btn-scale-one" type="button" class="net-btn net-btn--primary">🔎 发 1 次热点商品查询</button>
            <button id="btn-scale-burst" type="button" class="net-btn">🌊 模拟突发 8 并发流量</button>
            <button id="btn-scale-evict" type="button" class="net-btn">🗑️ 清空 Redis 缓存</button>
            <button id="btn-scale-reset" type="button" class="net-btn">↺ 重置计数</button>
          </div>
          <div class="net-controls">
            <label class="net-toggle">
              <input id="chk-scale-cache" type="checkbox" ${state.cacheEnabled ? 'checked' : ''} />
              开启 Redis 内存缓存（命中仅 3ms；关闭则每次 85ms 直击数据库）
            </label>
          </div>

          <div class="scale-grid">
            <div id="scale-node-limiter" class="arch-node">
              <div>
                <div style="font-size:13px;font-weight:800;">🚦 令牌桶限流网关</div>
                <div style="font-size:12px;color:var(--ink-3);margin-top:4px;">每来 1 个请求扣 1 枚令牌；桶空立刻回 <code>429</code> 保命</div>
                <div id="scale-bucket-dots" class="bucket-tokens"></div>
              </div>
              <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">
                已限流拦截：<strong id="stat-scale-429" style="color:var(--rose-600);">0</strong> 次
              </div>
            </div>

            <div id="scale-node-redis" class="arch-node">
              <div>
                <div style="font-size:13px;font-weight:800;">⚡ Redis 内存缓存</div>
                <div id="stat-redis-status" style="font-size:12px;color:var(--ink-3);margin-top:4px;">当前缓存为空（首次查询将穿透回填）</div>
              </div>
              <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">
                极速命中(3ms)：<strong id="stat-scale-cache" style="color:var(--emerald-600);">0</strong> 次
              </div>
            </div>

            <div id="scale-node-db" class="arch-node">
              <div>
                <div style="font-size:13px;font-weight:800;">🗄️ 底层数据库 (SQL)</div>
                <div style="font-size:12px;color:var(--ink-3);margin-top:4px;">硬盘 I/O 宝贵资源，每次查询耗时 ~85ms，需极力保护</div>
              </div>
              <div style="margin-top:12px;font-family:var(--font-mono);font-size:12px;">
                真实查库(85ms)：<strong id="stat-scale-db" style="color:var(--amber-600);">0</strong> 次
              </div>
            </div>
          </div>

          <div id="scale-log" class="arch-log"></div>
        </div>
      </div>

      <h3>用缓存必踩的三个经典大坑（穿透 / 击穿 / 雪崩）</h3>
      <div class="net-grid-3">${cachePitfallCards}</div>

      <h3>缓存一致性 & 消息队列防重复扣款（串通幂等性！）</h3>
      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>🔄 改数据时，缓存怎么同步？（Cache-Aside 标准套路）</h4>
          <p>更新商品价格时，业界推荐：<strong>先更新数据库 → 再直接删除旧缓存</strong>（而不是去改缓存，防并发写覆盖成脏数据）。下次有人查询时，会自动把最新价格重新加载进 Redis！</p>
        </div>
        <div class="net-info-card">
          <h4>🔁 消息队列的「至少一次投递」与业务幂等键</h4>
          <p>网络随时可能抖动，MQ 为了绝不丢单往往保证“至少送达一次”，这意味着同一条扣款消息可能送来两次！呼应第 05 章的幂等思想：给每笔订单加唯一 <code>Idempotency-Key</code>（数据库唯一索引），重复收到直接跳过，绝不多扣一分钱！</p>
        </div>
      </div>

      ${renderCrossLinks([
        { id: 'ch-http', label: '05 章：回顾 HTTP 幂等性与 POST 防重复提交' },
        { id: 'ch-distributed', label: '10 章：缓存兜不住时，底层数据库怎么靠主从复制与分片扩容' },
      ])}
      ${renderChapterFooter('ch-scale', state.mastered)}
    </article>

    <!-- 第 10 章 (全新新增：数据库网络架构与分布式容错) -->
    <article id="ch-distributed" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 10 · 第三篇 · 数据高可用与微服务容错</div>
          <h2>数据库网络架构与分布式容错：连接池、主从复制、CAP 与熔断</h2>
        </div>
      </div>
      ${renderChainBridge('ch-distributed')}

      <div class="net-analogy">
        <span class="net-analogy-icon">⚡</span>
        <div>
          <strong>生活类比：</strong>单机程序出故障只会挂自己，而分布式系统里「网络随时会变慢或断线」。为了防止一个边缘小服务（如积分服务）卡死把整栋大楼拖垮，工程界发明了跟家里电闸一模一样的<strong>熔断器（Circuit Breaker）</strong>：某条支路连续短路就直接跳闸断开，主链路立刻走兜底方案保命，冷却几秒后再小心试探通电！
        </div>
      </div>

      <h3>把你学过的 SQL 搬上高并发生产网：4 大核心基石</h3>
      <div class="net-grid-2">${dbNetCards}</div>

      <div class="net-lab" id="lab-cb">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑩：微服务熔断器（Circuit Breaker）防雪崩状态机模拟器</div>
          <span class="net-lab-tag">连续失败 3 次自动跳闸保护</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            <button id="btn-cb-call" type="button" class="net-btn net-btn--primary">📞 发起 1 次订单 → 支付远程调用</button>
            <button id="btn-cb-cool" type="button" class="net-btn">⏳ 快进冷却时间（进入半开试探）</button>
            <button id="btn-cb-reset" type="button" class="net-btn">↺ 重置熔断器</button>
          </div>
          <div class="net-controls">
            <label class="net-toggle">
              <input id="chk-cb-down" type="checkbox" ${state.cbDownstreamDown ? 'checked' : ''} />
              💥 模拟下游支付服务卡死超时（勾选后连续发 3 次请求看自动跳闸！）
            </label>
          </div>

          <div class="cb-states">
            <div id="cb-card-closed" class="cb-state-card cb-state-card--closed">
              <div style="font-size:13.5px;font-weight:800;color:var(--emerald-600);">🟢 CLOSED（闭合放行）</div>
              <div style="font-size:11.8px;color:var(--ink-2);margin-top:4px;">正常转发请求；统计连续失败次数（阈值 3 次）</div>
            </div>
            <div id="cb-card-open" class="cb-state-card cb-state-card--open">
              <div style="font-size:13.5px;font-weight:800;color:var(--rose-600);">🔴 OPEN（跳闸熔断）</div>
              <div style="font-size:11.8px;color:var(--ink-2);margin-top:4px;">不再干等下游超时！1ms 直接快速失败/走兜底保命</div>
            </div>
            <div id="cb-card-half" class="cb-state-card cb-state-card--half">
              <div style="font-size:13.5px;font-weight:800;color:var(--amber-600);">🟡 HALF-OPEN（半开试探）</div>
              <div style="font-size:11.8px;color:var(--ink-2);margin-top:4px;">冷却结束放 1 个探测包：成功就恢复，失败再跳回 OPEN</div>
            </div>
          </div>

          <div id="cb-log" class="arch-log"></div>
        </div>
      </div>

      <div class="net-info-card">
        <h4>⏱️ 顺带牢记：超时 + 指数退避重试（Exponential Backoff + Jitter）</h4>
        <p>远程网络调用<strong>永远必须设超时时间（Timeout）</strong>！如果失败需要重试，千万别 <code>while True</code> 立刻狂重（否则会把刚喘过气的服务器瞬间再踩死，叫“重试风暴”），正确做法是按 <code>100ms → 200ms → 400ms + 随机抖动</code> 退避重试，且最多重试 2–3 次！</p>
      </div>

      ${renderCrossLinks([
        { id: 'ch-observe', label: '12 章：在 TraceID 瀑布图里亲眼看“盲目重试风暴”长什么样' },
        { id: 'ch-tcp-udp', label: '03 章：TCP 自身超时重传 RTO 也是同样的退避哲学' },
      ])}
      ${renderChapterFooter('ch-distributed', state.mastered)}
    </article>

    <!-- 第 11 章 -->
    <article id="ch-deploy" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 11 · 第四篇 · 云原生部署与组网</div>
          <h2>从本机代码到云原生：防火墙、内网穿透、Docker 与 K8s 网络</h2>
        </div>
      </div>
      ${renderChainBridge('ch-deploy')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🚢</span>
        <div>
          <strong>生活类比：</strong>把程序搬上公网就像开实体连锁店：<strong>防火墙安全组</strong>是只开大门、锁死金库的安保；<strong>Docker</strong> 是把整个厨房连带锅碗瓢盆打进标准集装箱；<strong>Kubernetes (K8s)</strong> 则是自动指挥成百上千个集装箱的大船长——哪个坏了自动换新，哪条航线爆单自动加船！
        </div>
      </div>

      <h3>网站上线的 4 个演进阶段</h3>
      <div class="net-grid-2">${deployCards}</div>

      <h3>把前面的网络知识全部串进云原生：Docker 与 K8s 是怎么联网的？</h3>
      <div class="net-grid-2">
        <div class="net-info-card">
          <h4>🐳 Docker 网桥与 <code>-p 8080:8000</code> 端口映射</h4>
          <p>每个 Docker 容器都有自己隔离的内网虚拟 IP。运行 <code>docker run -p 8080:8000</code> 就是借用 Linux NAT 把宿主机的 8080 端口转发到容器内的 8000 端口；在 <code>docker-compose</code> 里更爽——容器之间直接拿服务名（如 <code>redis:6379</code>）当内置 DNS 域名互连！</p>
        </div>
        <div class="net-info-card">
          <h4>☸️ Kubernetes (K8s) Service 与 Ingress</h4>
          <p>K8s 里容器（Pod）随时可能销毁重建、IP 天天变。于是 K8s 给一组 Pod 分配一个永不变的虚拟名字与 IP（<strong>Service</strong>，本质自带 L4 负载均衡），最外层再架一个 <strong>Ingress</strong>（本质就是自动生成配置的 Nginx L7 反向代理！）——你看，学的全串起来了！</p>
        </div>
        <div class="net-info-card">
          <h4>🧱 防火墙与安全组铁律 + 🚇 内网穿透（Tunnel）</h4>
          <p>公网安全组只放行 <code>80/443</code> 与受限 <code>22</code>，严禁暴露 <code>3306/6379</code>！家里没公网 IP 想临时分享本机服务，用 Cloudflare Tunnel / ngrok 由本机<strong>主动向外打通加密长隧道</strong>即可安全穿透 NAT。</p>
        </div>
        <div class="net-info-card">
          <h4>📜 Let's Encrypt 免费证书 & ⚙️ CI/CD 自动化发布</h4>
          <p>现代部署早已告别手动传文件：<code>git push</code> 触发 CI/CD 自动测试、打包容器镜像、灰度上线，由平台或 Caddy 自动向 Let's Encrypt 免费签发并每 90 天续签 HTTPS 证书。</p>
        </div>
      </div>

      ${renderCrossLinks([
        { id: 'ch-layers', label: '02 章：为何容器里必须监听 0.0.0.0 而非 127.0.0.1' },
        { id: 'ch-server', label: '08 章：K8s Ingress 底层就是自动化的 Nginx L7 代理' },
      ])}
      ${renderChapterFooter('ch-deploy', state.mastered)}
    </article>

    <!-- 第 12 章 (全新新增：可观测性与全链路追踪) -->
    <article id="ch-observe" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 12 · 第四篇 · 给全链路装上 X 光透视眼</div>
          <h2>可观测性三支柱：P99 监控指标、日志与 TraceID 全链路追踪</h2>
        </div>
      </div>
      ${renderChainBridge('ch-observe')}

      <div class="net-analogy">
        <span class="net-analogy-icon">🩻</span>
        <div>
          <strong>生活类比：</strong>系统上了云端就像在黑盒里飞行的客机——没有仪表盘和黑匣子，出了故障只能盲猜。<strong>可观测性三支柱</strong>把前面 11 章全部串联透视：<strong>指标 Metrics</strong> 是驾驶舱速度/油量表（看 QPS、错误率、P99），<strong>日志 Logs</strong> 是具体报错现场记录，<strong>全链路追踪 Traces</strong> 则是给每个请求贴一张唯一快递条码（<code>TraceID</code>），沿途经过 CDN → Nginx → App → Redis → SQL 全部扫码打卡，一眼揪出卡在哪一环！
        </div>
      </div>

      <div class="net-grid-3">
        <div class="net-info-card">
          <h4>📊 指标 Metrics（为什么死盯 P99？）</h4>
          <p>99 个请求耗时 20ms、1 个卡死 10 秒，平均值才 120ms 看起来很健康！但 <strong>P99 = 10,000ms</strong> 直接撕掉遮羞布：真实暴露最痛苦的 1% 用户的体验（常用 Prometheus + Grafana）。</p>
        </div>
        <div class="net-info-card">
          <h4>🧾 结构化日志 Logs</h4>
          <p>告别散乱 <code>print()</code>！线上统一输出 JSON 日志，每行自带 <code>timestamp / level / trace_id / user_id / latency_ms</code>，百万行日志里 1 秒过滤出同一用户整条报错链。</p>
        </div>
        <div class="net-info-card">
          <h4>🧬 全链路追踪 TraceID</h4>
          <p>入口网关生成唯一 HTTP 头 <code>traceparent</code>（OpenTelemetry 标准），下游每次 RPC、SQL、MQ 都透传这个 ID。把同一 ID 的耗时条按时间轴一排，就得到下面这张神级「火焰瀑布图」！</p>
        </div>
      </div>

      <div class="net-lab" id="lab-trace">
        <div class="net-lab-head">
          <div class="net-lab-title">🧪 交互实验室 ⑪：全链路 TraceID 瀑布图诊所（3 大真实线上故障一秒定责）</div>
          <span id="trace-id-pill" class="net-lab-tag">TraceID</span>
        </div>
        <div class="net-lab-body">
          <div class="net-controls">
            ${TRACE_SCENARIOS.map(
              (s) =>
                `<button type="button" class="net-btn ${s.id === state.traceScenarioId ? 'net-btn--active' : ''}" data-trace-sc="${s.id}">${escapeHtml(s.label)}</button>`
            ).join('')}
          </div>
          <div id="lab-trace-waterfall" class="trace-waterfall"></div>
          <div id="lab-trace-verdict" class="net-info-card" style="background:#fff;border-left:4px solid var(--rose-600);"></div>
        </div>
      </div>

      ${renderCrossLinks([
        { id: 'ch-distributed', label: '10 章：场景 B 的“重试风暴”怎么用熔断器与指数退避解决' },
        { id: 'ch-http', label: '05 章：场景 C 的 CDN 回源失误源于 Cache-Control 误配' },
      ])}
      ${renderChapterFooter('ch-observe', state.mastered)}
    </article>

    <!-- 第 13 章 -->
    <article id="ch-debug" class="net-chapter">
      <div class="net-chapter-head">
        <div>
          <div class="net-chapter-kicker">CHAPTER 13 · 第四篇 · 落地工具箱与全链路验收</div>
          <h2>命令行排错工具箱、Python 真机代码与 16 题全链路验收</h2>
        </div>
      </div>
      ${renderChainBridge('ch-debug')}

      <h3>工程师桌面常备：6 大网络排错命令速查</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>常用命令 / 工具</th><th>排查层级</th><th>它能告诉你什么</th><th>老司机提示</th></tr>
          </thead>
          <tbody>${cliRows}</tbody>
        </table>
      </div>

      <h3>高频网络故障 10 秒定位速查表</h3>
      <div class="net-table-wrap">
        <table class="net-table">
          <thead>
            <tr><th>报错现象</th><th>出事层级</th><th>大白话原因</th><th>第一时间怎么查</th></tr>
          </thead>
          <tbody>${debugRows}</tbody>
        </table>
      </div>

      <h3>💡 开发与上线高频常见问题（FAQ · 10 问 10 答，点击展开）</h3>
      <p>把日常写前后端、联调接口、上云部署时最容易反复踩坑的 10 个“为什么”集中收在这里，遇到怪问题随时回来翻查：</p>
      <div class="net-faq-list">${faqItems}</div>

      <h3>和前面的 Python 打通：3 段不到 20 行的真实网络代码</h3>
      <p>
        贯通 13 章后再回头看这三段原生 Python 代码，从最底层 TCP Socket、标准 HTTP+SSE 服务，到异步并发客户端，每一行都能精准对应到你刚学过的协议机制：
      </p>
      <div class="net-grid-2">
        <div class="code-card">
          <div class="code-card-head">
            <span>① TCP Socket 底层手写 HTTP（03 & 04 章）</span>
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
            <span>② http.server + SSE AI 流式推送（05 & 07 章）</span>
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

      <div class="code-card" style="margin-bottom:20px;">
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

      <div class="net-lab" id="lab-quiz">
        <div class="net-lab-head">
          <div class="net-lab-title">🎯 实战检验：${QUIZ_QUESTIONS.length} 道覆盖全 13 章知识链与泄露防护的工程情景自测题</div>
          <span id="quiz-score-pill" class="net-lab-tag">已答 0 / ${QUIZ_QUESTIONS.length}</span>
        </div>
        <div class="net-lab-body">
          <div id="quiz-container"></div>
          <div class="net-controls" style="margin-top:12px;margin-bottom:0;justify-content:space-between;">
            <span id="quiz-summary" style="font-size:13px;font-weight:600;color:var(--ink-2);">点击选项即时查看判定与大白话解析。</span>
            <button id="btn-quiz-reset" type="button" class="net-btn">↺ 重做全部自测题</button>
          </div>
        </div>
      </div>

      ${renderChapterFooter('ch-debug', state.mastered)}
    </article>
  `;
}
