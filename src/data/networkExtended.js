/**
 * 《网络服务器与通信协议图解手册》扩展链路知识库
 * 涵盖：OS 内核 Socket/I/O 模型、序列化、L4/L7 网关、数据库网络与 CAP、
 * 云原生容器/K8s 网络、可观测性全链路追踪瀑布图，以及 16 道全链路自测题
 */

export const IO_MODEL_TABLE = [
  {
    model: '阻塞 I/O (BIO)',
    tone: 'rose',
    analogy: '1 位顾客配 1 位专属服务员，顾客看菜单发呆的 10 分钟里服务员也原地傻站着。',
    limit: '约 1,000 ~ 2,000 并发（线程栈吃光内存 + 上下文切换爆表）',
    examples: '早期 Apache prefork、传统 Java Socket、Python 同步多线程',
  },
  {
    model: '非阻塞轮询 (NIO / select)',
    tone: 'amber',
    analogy: '1 位服务员不断满大厅转圈问每桌：“点好了吗？点好了吗？”人多时跑断腿（O(N) 扫描）。',
    limit: '受限于 select 1024 个 fd 上限与 CPU 空转浪费',
    examples: '早期 POSIX select / poll 服务',
  },
  {
    model: '事件驱动多路复用 (epoll / kqueue)',
    tone: 'emerald',
    analogy: '每张桌子装一个「呼叫铃」：谁想点菜就按铃，服务员只响应亮灯的桌号（O(1) 通知）！',
    limit: '单机轻松 100,000+ 长连接（彻底攻克 C10K / C10M 难题）',
    examples: 'Nginx、Redis、Node.js、Python asyncio + uvicorn / FastAPI、Go netpoller',
  },
];

export const SERIALIZATION_COMPARE = [
  {
    name: 'JSON',
    tone: 'emerald',
    readable: '人类直接可读',
    size: '中等（字段名每次重复传输）',
    speed: '快（全语言内置）',
    scene: 'REST API、前后端交互、配置文件（默认首选）',
  },
  {
    name: 'Protobuf (gRPC)',
    tone: 'teal',
    readable: '二进制不可直接读（靠 .proto 契约）',
    size: '极小（比 JSON 省 60–80% 流量）',
    speed: '极快（零字段名解析开销）',
    scene: '高并发内部微服务 RPC、移动端省流量接口',
  },
  {
    name: 'MessagePack',
    tone: 'blue',
    readable: '紧凑二进制（无须预定义 Schema）',
    size: '小（比 JSON 省约 30–50%）',
    speed: '很快',
    scene: 'Redis 缓存对象、实时游戏状态帧、轻量 RPC',
  },
];

export const L4_VS_L7_TABLE = [
  {
    dim: '工作层级',
    l4: '传输层（只看 IP + 端口号，如 LVS / HAProxy TCP 模式 / 云 NLB）',
    l7: '应用层（看懂完整 HTTP URL、Header、Cookie，如 Nginx / Envoy / 云 ALB）',
  },
  {
    dim: '转发能力',
    l4: '把整条 TCP 连接原样透传给后端，不知道里面是 HTTP、MySQL 还是自定义协议',
    l7: '可按路径精准分流（/api 去订单集群、/img 去图片服务），还能做灰度发布与改写 Header',
  },
  {
    dim: '性能极限',
    l4: '极高！单机可扛百万级并发连接与数十 Gbps 吞吐（几乎不解包）',
    l7: '略低于 L4（需终止 TLS 并解析 HTTP 报文），但单机也能轻松扛数万 QPS',
  },
  {
    dim: '大型网站真实搭配',
    l4: '站在最外层挡第一波流量洪峰（入口总闸门），再把流量分给后面一排 L7 Nginx 集群！',
    l7: '承接 L4 转发来的流量，负责 HTTPS 解密、鉴权、限流、按业务路由到具体微服务。',
  },
];

export const DB_NETWORK_TOPICS = [
  {
    title: '🔌 数据库连接池（为什么不能每次请求都重新连库？）',
    tone: 'blue',
    body: '新建一条数据库连接要走：TCP 三次握手 + TLS 加密 + 账号密码鉴权（耗时 30–80ms）。连接池在程序启动时提前建好 20 条长连接放在池子里，请求来了借用 1 条执行 SQL（2ms）用完归还，吞吐量直接翻 10 倍！',
  },
  {
    title: '📚 主从复制与读写分离（Primary-Replica）',
    tone: 'teal',
    body: '90% 的互联网业务都是“读多写少”。主库（Primary）专门接收写入，并把修改日志（Binlog / WAL）通过网络实时同步给多台从库（Replica）分担查询。注意经典坑：<strong>主从同步延迟</strong>——用户刚付款写主库，10ms 后刷新读到还没同步完的从库，就会误以为“订单丢了”！',
  },
  {
    title: '🧩 分库分表（Sharding）与一致性哈希',
    tone: 'violet',
    body: '当单张订单表涨到 1 亿行、单台硬盘和内存都装不下时，按 <code>user_id % 4</code> 把数据水平切分到 4 台独立数据库机器上。代价是跨库 <code>JOIN</code> 和跨库事务变得极复杂——能靠索引和缓存解决时，千万别过早分库！',
  },
  {
    title: '⚖️ 分布式铁律：CAP 定理与网络分区',
    tone: 'amber',
    body: '跨机房光纤随时可能被施工挖断（产生<strong>网络分区 P</strong>）。此时系统只能二选一：<strong>CP（强一致）</strong>像银行转账，断网宁可报错也绝不让你双花；<strong>AP（高可用）</strong>像朋友圈点赞，断网期间先各自接受请求，网恢复后再合并最终一致！',
  },
];

export const TRACE_SCENARIOS = [
  {
    id: 'slow-sql',
    label: '场景 A：下单接口卡顿 1.4 秒（慢 SQL 现形）',
    traceId: 'tr-9f41c8a2e017',
    totalMs: 1420,
    verdict: '元凶定位：MySQL 订单查询 Span 独占 1180ms（占总耗时 83%）！原因是 status + created_at 漏建联合索引导致全表扫描。网络、CDN 和 Nginx 全部健康（合计不到 50ms），立刻加索引即可把接口从 1.4s 压到 90ms！',
    spans: [
      { name: 'DNS + TLS 握手（连接复用）', service: 'Browser', start: 0, dur: 18, color: '#38bdf8', tag: '18ms · 正常' },
      { name: 'Nginx 反向代理路由', service: 'Nginx L7', start: 18, dur: 9, color: '#6366f1', tag: '9ms · 正常' },
      { name: 'API 网关 JWT 验签 & 限流', service: 'Gateway', start: 27, dur: 14, color: '#0d9488', tag: '14ms · 正常' },
      { name: 'Redis 查商品库存缓存命中', service: 'Redis', start: 41, dur: 4, color: '#10b981', tag: '4ms · 极快' },
      { name: 'SELECT * FROM orders（全表扫描!）', service: 'MySQL', start: 45, dur: 1180, color: '#e11d48', tag: '1180ms · 🚨 瓶颈' },
      { name: '订单服务拼装 JSON 返回', service: 'Order App', start: 1225, dur: 195, color: '#f59e0b', tag: '195ms · 略慢' },
    ],
  },
  {
    id: 'retry-storm',
    label: '场景 B：支付回调超时触发“重试风暴”',
    traceId: 'tr-7b20d411c992',
    totalMs: 2650,
    verdict: '元凶定位：外部支付网关无响应，而订单服务设了 800ms 超时并盲目连续重试 3 次，把原本 800ms 的局部故障放大成了 2.65 秒的阻塞雪崩！正确修复：配合「指数退避 + 熔断器」并把非关键通知改成 MQ 异步处理。',
    spans: [
      { name: 'Nginx 接入与转发', service: 'Nginx L7', start: 0, dur: 12, color: '#6366f1', tag: '12ms · 正常' },
      { name: '第 1 次调外部支付网关 → 超时', service: 'PayClient', start: 12, dur: 820, color: '#f59e0b', tag: '820ms · Timeout' },
      { name: '第 2 次盲目立即重试 → 再超时', service: 'PayClient', start: 832, dur: 840, color: '#f97316', tag: '840ms · Timeout' },
      { name: '第 3 次重试 → 触发 504 报错', service: 'PayClient', start: 1672, dur: 910, color: '#e11d48', tag: '910ms · 🚨 504' },
      { name: '回滚本地订单状态并返回错误', service: 'Order App', start: 2582, dur: 68, color: '#64748b', tag: '68ms · 兜底' },
    ],
  },
  {
    id: 'cdn-miss',
    label: '场景 C：首页首屏白屏 1.8 秒（CDN 回源未命中 + 未压缩）',
    traceId: 'tr-3c88a904f551',
    totalMs: 1840,
    verdict: '元凶定位：静态大 JS 包既没有开启 Gzip/Brotli 压缩，又因响应头误配 Cache-Control: no-store 导致每次都被迫跨洋回源站拉取 2.4MB！修复后命中 CDN + Brotli 压缩体积缩至 380KB，首屏降至 180ms。',
    spans: [
      { name: 'DNS 解析（GeoDNS 导流至边缘）', service: 'DNS', start: 0, dur: 24, color: '#38bdf8', tag: '24ms · 正常' },
      { name: 'TCP + TLS 1.3 1-RTT 建链', service: 'Edge TLS', start: 24, dur: 46, color: '#6366f1', tag: '46ms · 正常' },
      { name: 'CDN 边缘节点未命中（MISS）跨洋回源', service: 'CDN → Origin', start: 70, dur: 620, color: '#f59e0b', tag: '620ms · 回源慢' },
      { name: '下载未压缩 2.4MB bundle.js', service: 'Download', start: 690, dur: 980, color: '#e11d48', tag: '980ms · 🚨 体积过大' },
      { name: '浏览器解析 JS 并完成首屏绘制', service: 'Browser', start: 1670, dur: 170, color: '#10b981', tag: '170ms · 渲染' },
    ],
  },
];

export const LEAK_CASES = [
  {
    name: '前端 / Git 仓库密钥泄露',
    badge: '最常见致命坑',
    tone: 'rose',
    how: '把数据库密码、OpenAI / 支付私钥写死在前端 JS（用户按 F12 一秒看见），或把 .env 误 git push 到公开 GitHub（自动化爬虫 10 秒内就会盗刷你的额度！）。',
    fix: '密钥只放服务端环境变量；.env 必加进 .gitignore；前端只能调自己的后端代理接口，绝不直接藏私钥。',
  },
  {
    name: '接口水平越权泄露（IDOR）',
    badge: '业务逻辑泄露',
    tone: 'amber',
    how: '用户登录后把请求 /api/orders/1001 改成 /api/orders/1002，后端只查了“你登录了没”却没查“这笔订单是不是你的”，导致别人姓名、地址、账单全泄露！',
    fix: '任何按 ID 查/改/删接口，SQL 或业务层必须强制校验 owner_id == current_user.id，且对外优先用难猜测的 UUID。',
  },
  {
    name: 'URL 参数、报错堆栈与日志泄露',
    badge: '隐蔽泄露',
    tone: 'violet',
    how: '把密码/Token 塞进 GET URL（会被永久写进 Nginx 日志、浏览器历史和 Referer 头）；线上忘关 DEBUG=True 把源码和数据库连接串直接吐给浏览器！',
    fix: '敏感凭证只放 POST Body 或 Authorization 请求头；生产关闭 Debug 模式；日志系统对手机号/密码/Token 自动打码脱敏。',
  },
  {
    name: '存储桶与数据库端口裸奔泄露',
    badge: '配置失误',
    tone: 'rose',
    how: '云对象存储（OSS/S3）误勾“公共读”，或把 MySQL(3306)/Redis(6379)/Elasticsearch(9200) 直接对 0.0.0.0/0 开放，几分钟内即被全网扫描器拖库勒索。',
    fix: '存储桶默认私有 + 后端签发短期临时下载链接；数据库与缓存只允许内网私网访问，严禁暴露公网。',
  },
  {
    name: '隐私元数据与 IP / 会话泄露',
    badge: '终端与协议',
    tone: 'blue',
    how: '用户上传原图未清 EXIF 导致家庭 GPS 坐标泄露；Cookie 漏加 HttpOnly 被 XSS 脚本偷走；公共代理下 DNS/WebRTC 仍走直连暴露真实出口 IP。',
    fix: '服务端上传图片时重编码剥离 EXIF；认证 Cookie 强制 HttpOnly + Secure + SameSite；加密 DNS (DoH)。',
  },
  {
    name: '连接泄露与文件描述符（fd）泄露',
    badge: '系统资源泄露',
    tone: 'teal',
    how: '代码里开了 Socket、HTTP 客户端或数据库连接，遇到异常直接 return 忘了 close()，导致可用连接越漏越少，跑几小时后报 Too many open files 或连接池耗尽彻底雪崩！',
    fix: '永远使用 Python 的 with 上下文管理器（或 try...finally）确保释放连接，并配置连接池最大空闲超时与泄漏告警。',
  },
];

export const NETWORK_PRIVACY_LEAKS = [
  {
    name: 'DNS 泄露（DNS Leak）',
    badge: '解析层绕道',
    tone: 'rose',
    linkId: 'ch-journey',
    linkLabel: '关联 01 章 DNS',
    how: '网页正文走了加密代理或隧道，但系统查「域名 → IP」时未走隧道，仍把明文 UDP 53 查询发给了本地路由器或运营商 DNS！结果出口 IP 换了，运营商却把你访问过的每一个域名看得一清二楚。',
    fix: '开启加密 DNS（DoH / DoT），在代理中使用远程解析（如 curl 的 socks5h:// 而非 socks5://），并确认系统 DNS 路由由隧道统一接管。',
  },
  {
    name: 'WebRTC 泄露（WebRTC IP Leak）',
    badge: 'UDP 绕过代理',
    tone: 'amber',
    linkId: 'ch-realtime',
    linkLabel: '关联 07 章 WebRTC',
    how: '浏览器 WebRTC 为了音视频 P2P 直连，会通过 RTCPeerConnection 向公网 STUN 服务器发 UDP 包探测候选地址（ICE）。它常常绕过浏览器 HTTP/HTTPS 代理，网页只需几行隐藏 JS 就能套出你的真实公网 IP 或局域网 IP！',
    fix: '现代浏览器默认用 mDNS（随机 .local 别名）遮蔽局域网 IP；隐私敏感场景可在浏览器设置“禁止 WebRTC 走非代理 UDP”，或用全局 TUN 虚拟网卡接管 UDP。',
  },
  {
    name: 'IPv6 泄露（IPv6 Leak）',
    badge: '双栈漏网',
    tone: 'violet',
    linkId: 'ch-layers',
    linkLabel: '关联 02 章 IPv6',
    how: '很多代理客户端或防火墙规则只拦截了 IPv4（0.0.0.0/0），忘了接管 IPv6（::/0）！当目标网站同时有 A 与 AAAA 记录时，系统优先走 IPv6 直连出门，直接把你的真实 IPv6 公网地址暴露给对方服务器。',
    fix: '确保代理/防火墙同时支持 IPv4 + IPv6 双栈接管；若隧道暂不支持 IPv6，需明确阻断隧道外的 IPv6 直连泄露。',
  },
  {
    name: 'TLS SNI 域名元数据泄露',
    badge: 'HTTPS 握手明文',
    tone: 'blue',
    linkId: 'ch-security',
    linkLabel: 'TLS 1.3 / ECH',
    how: '即使开了 HTTPS，传统 TLS 握手首包 ClientHello 里必须明文写出目标域名（SNI，否则同一 IP 托管百个网站时服务器不知该发哪张证书）。所以公共 Wi-Fi 虽看不见正文，却依然知道你上了哪个域名！',
    fix: '新一代 TLS 扩展 ECH（Encrypted Client Hello）配合 DoH 可把 ClientHello 里的域名也一并加密，彻底封住 SNI 明文元数据。',
  },
  {
    name: 'Referer 与浏览器指纹关联泄露',
    badge: 'HTTP 头与终端特征',
    tone: 'teal',
    linkId: 'ch-http',
    linkLabel: '关联 05 章 Headers',
    how: '从私密后台点外部链接时，浏览器可能自动带 Referer 头把含私密参数的来源网址送给第三方；此外屏幕尺寸、已装字体、时区、Canvas 渲染细微差异也能拼出跨站追踪你的唯一「浏览器指纹」。',
    fix: '站点配置 Referrer-Policy: strict-origin-when-cross-origin；浏览器禁用第三方追踪 Cookie 并开启防指纹保护。',
  },
  {
    name: '局域网 ARP 欺骗与恶意热点',
    badge: '链路层劫持',
    tone: 'rose',
    linkId: 'ch-layers',
    linkLabel: '关联 02 章 ARP',
    how: '在陌生公共 Wi-Fi 里，同局域网攻击者伪造 ARP 广播谎称“我才是路由器网关”，把你的全部出网流量先拐到他电脑偷看再转发出去。',
    fix: '坚持全站 HTTPS + HSTS 强制加密（哪怕被 ARP 劫持也只剩密文），公共场所避免处理无加密协议与明文后台登录。',
  },
];

export const COMMON_FAQS = [
  {
    q: '为什么本地开发好好的，上线部署后接口就报 CORS 跨域或 404？',
    a: '① 本地和线上域名/端口变了，若后端 Access-Control-Allow-Origin 还写死 localhost 就会触发浏览器 CORS 拦截；② 静态单页应用（SPA）刷新子路由报 404，需要给 Netlify/Nginx 配置 fallback 重写到 index.html；③ 静态资源尽量用相对路径 ./ 避免子目录部署找不到文件。',
  },
  {
    q: '为什么 HTTPS 网页里发起 http:// 接口请求会被浏览器直接拦截？',
    a: '这叫「混合内容（Mixed Content）」保护！主页面是加密的 HTTPS，但里面的接口或图片走明文 HTTP，黑客就能通过这条明文漏洞篡改整个页面，因此现代浏览器强制禁止 HTTPS 页面加载明文 HTTP 接口（应统一升级为 HTTPS 或走同源反向代理）。',
  },
  {
    q: '为什么我在浏览器 F12 看到发 POST 请求前，多出一条陌生的 OPTIONS 请求？',
    a: '这是浏览器的 CORS「预检请求（Preflight）」！当你跨域发送带自定义请求头（如 Authorization）或 Content-Type: application/json 的请求时，浏览器会先发一个轻量的 OPTIONS 问服务器“允许我发吗？”，得到允许后再发真正的 POST。',
  },
  {
    q: '代码明明改完重新部署了，为什么用户打开看到的还是旧页面？',
    a: '浏览器或 CDN 命中了旧的强缓存（Cache-Control: max-age）。标准工程解法：① HTML 入口设 no-cache 每次校验 ETag（304 很快且必最新）；② JS/CSS 打包文件名带上内容指纹（如 app.a8f3c.js）再设 1 年强缓存，改代码文件名就变，永不撞缓存！',
  },
  {
    q: '服务已经在云服务器上跑起来了，为什么外网 / 手机还是连不上？',
    a: '按「三道门」依次排查：① 程序绑的是 127.0.0.1 还是 0.0.0.0？（必须 0.0.0.0 或前面加 Nginx）；② 云厂商控制台的「安全组入站规则」放行该端口了吗？③ Linux 系统内部防火墙（ufw / firewalld）放行了吗？99% 的连不上都卡在这三道门之一。',
  },
  {
    q: '502 Bad Gateway 和 504 Gateway Timeout 到底怎么一眼区分？',
    a: '一句话记住：502 是「瞬间联系不上后端或后端直接挂了」（比如 Python 进程崩溃、端口没监听）；504 是「后端活着接了单，但干活太慢超过 Nginx 等待上限」（常见于没加索引的慢 SQL、死循环或调外部第三方接口卡死）。',
  },
  {
    q: '为什么程序刚启动很快，跑几个小时后突然卡死或报 Too many open files？',
    a: '90% 是「连接/文件句柄泄露」！例如每次请求都新建数据库连接或 HTTP Session 却没用 with 关闭，或者 Linux 默认 ulimit -n 只有 1024。排查方法：用 netstat / lsof 看是否堆满大量 CLOSE_WAIT 连接，并立刻改成复用连接池 + with 自动释放。',
  },
  {
    q: '为什么明明后端返回了 Set-Cookie，前端却存不进去或下次请求没带上？',
    a: '跨域传 Cookie 极其严格：前端 fetch 必须显式加 credentials: "include"，后端 CORS 的 Access-Control-Allow-Origin 不能写通配符 * 必须写死具体域名并加 Allow-Credentials: true，且跨站 Cookie 必须同时设置 SameSite=None; Secure（即强制 HTTPS）。',
  },
  {
    q: '免费托管平台（Netlify / Cloudflare）和自己买云服务器（VPS）怎么选？',
    a: '纯前端网站、文档站、静态交互工具（如本站 PyStep Lab）首选 Netlify / Cloudflare：免费自带全球 CDN、自动 HTTPS、零运维；如果你要跑常驻 Python 后端、MySQL/Redis 数据库、定时爬虫或 WebSocket 长连接游戏服，则买一台 Linux 云服务器（或容器云平台）。',
  },
  {
    q: '不小心把 API Key 推送到公开 GitHub 仓库了，只删除最新一次 commit 就安全了吗？',
    a: '绝对不安全！① Git 历史记录里依然留着那份密钥；② 全网自动化扫库机器人通常在你 push 后不到 1 分钟就抓走了。唯一正确补救动作：立刻去对应平台「吊销/作废旧 Key 并重新生成新 Key」，再去清理 Git 历史！',
  },
];

export const QUIZ_QUESTIONS = [
  {
    id: 'q1',
    question: '你在本地启动开发服务时忘记运行 server.mjs，打开 http://127.0.0.1:4173 浏览器提示 ERR_CONNECTION_REFUSED，最准确的解释是？',
    options: [
      'DNS 服务器解析 127.0.0.1 失败了',
      '本机 IP 可达，但 4173 端口没有任何程序在监听，TCP 握手被操作系统直接拒绝',
      '服务器的 HTTPS 数字证书过期了',
      '浏览器缓存太大导致无法打开',
    ],
    answer: 1,
    explanation: '127.0.0.1 本身就是本机回环 IP，不走 DNS。当目标端口没有进程调用 listen() 时，操作系统内核会直接回一个 TCP RST 包拒绝连接，浏览器就显示 ERR_CONNECTION_REFUSED。',
  },
  {
    id: 'q2',
    question: '在云服务器或 Docker 容器内运行 Python Web 服务时，监听 127.0.0.1:8000 导致外网连不上，通常应该改成？',
    options: [
      '监听 0.0.0.0:8000（代表监听本机/容器所有网卡），或由同机 Nginx 反向代理转发到 127.0.0.1:8000',
      '改成监听 255.255.255.255',
      '把端口号改成 0',
      '把协议从 TCP 改成 ICMP',
    ],
    answer: 0,
    explanation: '127.0.0.1 只接收本机内部回环流量，公网网卡或 Docker 网桥进来的连接根本进不到这个地址！容器内对外映射端口必须监听 0.0.0.0。',
  },
  {
    id: 'q3',
    question: '为什么 TCP 建立连接需要「三次握手」，而不是「两次握手」？',
    options: [
      '为了让黑客更难破解密码',
      '法律规定必须发三次包',
      '两次握手只能确认客户端能发、服务端能收发，必须有第三次 ACK 才能确认「客户端自己也能收」且双方初始序号同步',
      '因为网络一共有三层',
    ],
    answer: 2,
    explanation: '第 1 次(SYN)证明客发/服收正常；第 2 次(SYN+ACK)证明服发/客收正常；第 3 次(ACK)让服务端亲耳确认“客户端确实收到了我的回复”，还能防止历史失效旧包白白占着服务端连接资源。',
  },
  {
    id: 'q4',
    question: '为什么 Nginx、Redis 和 Node.js 单进程就能轻松扛住上万并发连接（攻克 C10K 问题）？',
    options: [
      '因为它们给每个用户新买了一台 CPU',
      '它们用操作系统提供的 epoll/kqueue（I/O 多路复用事件循环），只响应真正有数据就绪的连接，避免了为每个连接开线程的内存与切换灾难',
      '因为它们拒绝接收第 1000 个以后的用户',
      '因为它们直接绕过了操作系统网卡',
    ],
    answer: 1,
    explanation: '传统一连接一线程（BIO）在 1 万并发时线程栈和上下文切换会瞬间压垮系统；epoll 像给每张餐桌装呼叫铃，单线程只处理真正“按铃有数据”的连接，效率天差地别！',
  },
  {
    id: 'q5',
    question: '下面哪一个业务场景最适合优先使用 UDP（而不是传统 TCP）？',
    options: [
      '银行转账与支付扣款',
      '下载 2GB 软件安装包（要求 1 个字节都不能错）',
      '多人在线实时语音通话 / 竞技射击游戏位置同步',
      '向 SQLite/MySQL 远程写入财务账单',
    ],
    answer: 2,
    explanation: '实时语音和竞技游戏最怕卡顿延迟：0.3 秒前丢掉的一帧语音重传过来早就过期了，不如直接丢弃继续播最新帧，因此低延迟无重传阻塞的 UDP 最合适。',
  },
  {
    id: 'q6',
    question: '你在浏览器按 F12 看到某个 CSS 文件返回了 HTTP 304 Not Modified，这说明什么？',
    options: [
      '文件丢失报错了，需要立刻修复',
      '服务器核对 ETag 后发现文件没变过，通知浏览器直接复用本地缓存，省下了下载流量',
      '网站被永久重定向到了新域名',
      '服务器过载拒绝服务',
    ],
    answer: 1,
    explanation: '304 是协商缓存命中（ETag / Last-Modified 匹配）的良性状态码，响应体 0 字节，速度极快，说明网站缓存配置得非常合理！',
  },
  {
    id: 'q7',
    question: 'HTTPS 加密通信为什么既要用「非对称加密」，又要用「对称加密」？',
    options: [
      '只是为了把流程弄复杂，没有实际区别',
      '非对称加密安全但运算慢，只在握手阶段安全协商「临时对称密钥」；后续海量正文全用极快的对称加密（如 AES-GCM）传输',
      '对称加密用来加密图片，非对称加密用来加密文字',
      '非对称加密不需要任何密钥',
    ],
    answer: 1,
    explanation: '这叫混合加密体系：用 CA 证书 + 非对称加密解决“陌生人如何安全商量出同一把钥匙”的难题，商量好后立刻切到高速对称加密传正文，兼顾安全与性能！',
  },
  {
    id: 'q8',
    question: '一个普通登录用户试图访问管理员后台接口 /api/admin/users，服务器最规范应该返回哪个状态码？',
    options: [
      '200 OK',
      '401 Unauthorized',
      '403 Forbidden',
      '502 Bad Gateway',
    ],
    answer: 2,
    explanation: '用户已经登录（服务器知道他是谁），只是权限等级不够，规范状态码是 403 Forbidden；如果他压根没登录或 Token 失效，才是 401 Unauthorized。',
  },
  {
    id: 'q9',
    question: 'ChatGPT 等 AI 对话网页像打字机一样逐字往页面吐答案，最常用且轻量的协议是哪一个？',
    options: [
      '每秒发一次普通短轮询 GET 请求',
      'SSE（Server-Sent Events，基于 HTTP 的单向事件流 text/event-stream）',
      'SMTP 电子邮件协议',
      'FTP 文件传输协议',
    ],
    answer: 1,
    explanation: 'AI 对话属于“用户问一句 → 服务器持续单向推送结果”。SSE 直接复用 HTTP、自带断线重连且极易穿越代理防火墙，因此成为大模型流式输出的事实标准。',
  },
  {
    id: 'q10',
    question: '前后端分离项目中，网页在 http://localhost:4173 调用 http://api.other.com 报 CORS 跨域错，真正拦下响应的是谁？',
    options: [
      '路由器防火墙',
      'DNS 服务器',
      '用户的浏览器（出于同源安全策略，检查响应头缺少允许的 Access-Control-Allow-Origin 后禁止前端 JS 读取）',
      'Python 解释器',
    ],
    answer: 2,
    explanation: 'CORS 是浏览器强制执行的安全机制（用 curl 或 Python requests 直接请求不会触发 CORS）。解决方式是在后端接口或同源 Nginx 代理中正确设置 CORS 响应头。',
  },
  {
    id: 'q11',
    question: '网站上线后给静态文件套了一层 CDN，用户打开变快的根本原因是？',
    options: [
      'CDN 把用户的家用宽带升级成了千兆光纤',
      'CDN 把 HTML/JS/CSS/图片缓存到离用户地理距离最近的边缘机房，大幅缩短物理传输距离与源站压力',
      'CDN 自动删掉了所有 JavaScript 代码',
      'CDN 把 TCP 改成了串口通信',
    ],
    answer: 1,
    explanation: '光速在光纤里跨越大洋也要上百毫秒。CDN 在全球各地部署边缘节点（就像社区前置仓），用户就近几公里拿到缓存静态资源，延迟直接从 200ms 降到 10–20ms！',
  },
  {
    id: 'q12',
    question: '为了防止电商大促瞬间涌入 10 倍流量把数据库彻底打垮，后端架构最经典的组合拳是？',
    options: [
      '直接把数据库密码改得更长',
      '热点读请求走 Redis 缓存 + 网关层做令牌桶限流（超载返回 429）+ 耗时写任务扔进消息队列异步削峰',
      '关闭 HTTPS 改回明文 HTTP',
      '要求用户手动每隔 5 分钟刷新一次网页',
    ],
    answer: 1,
    explanation: '缓存挡掉 90% 的重复读、限流保证系统在承载极限内优雅拒绝过载流量（保命）、消息队列把瞬时写高峰摊平慢慢落库——这就是高并发后端架构的“三板斧”。',
  },
  {
    id: 'q13',
    question: '在微服务架构里，当下游“积分服务”突然卡死超时，上游“下单服务”引入「熔断器（Circuit Breaker）」的核心目的是？',
    options: [
      '自动帮下游修复代码 Bug',
      '连续失败达到阈值后立刻跳闸（OPEN），短时间内不再白等超时而是直接快速失败或走降级兜底，防止把上游自己的线程池也一起拖死',
      '把所有 HTTP 改成明文传输',
      '把数据库数据全部清空重启',
    ],
    answer: 1,
    explanation: '熔断器就像家里电闸的空气开关：某条支路短路时立刻跳闸隔离，保住整栋楼（主交易链路）不断电；过几秒冷却后再进入 HALF-OPEN 放少量探测包看它是否恢复！',
  },
  {
    id: 'q14',
    question: '为什么在读写分离（主从复制）的数据库架构里，用户刚提交完一笔订单，立刻刷新页面偶尔会“查不到刚才那笔订单”？',
    options: [
      '因为浏览器不支持显示新订单',
      '新订单刚写入主库（Primary），Binlog 还没来得及通过网络同步到从库（Replica），而刷新查询恰好打到了稍有延迟的从库上',
      '因为 TCP 协议不允许传订单号',
      '因为 CDN 删除了数据库表',
    ],
    answer: 1,
    explanation: '这就是经典的“主从复制延迟”！关键业务（如刚支付完查订单详情）可以强制路由读主库，或把刚写入的订单短暂放进 Redis 缓存来消除延迟错觉。',
  },
  {
    id: 'q15',
    question: '线上服务监控大盘里，为什么资深工程师更看重「P99 延迟」而不是只看「平均响应时间」？',
    options: [
      '因为平均值算起来太慢',
      '平均数会被 99% 的正常快速请求拉得很漂亮，掩盖掉那 1% 卡死 5 秒的慢请求；P99 能真实暴露最差 1% 用户的痛苦体验',
      '因为 P99 永远等于 99 毫秒',
      '因为平均响应时间只能用来测 DNS',
    ],
    answer: 1,
    explanation: '如果 99 个请求耗时 20ms、1 个请求卡死 10 秒，平均值才 120ms 看起来很美，但每天 100 万次访问就意味着 1 万次极其糟糕的卡顿！所以线上 SLA 普遍盯死 P95 / P99。',
  },
  {
    id: 'q16',
    question: '为什么线上生产环境严禁把 MySQL(3306) 或 Redis(6379) 的端口直接在云服务器防火墙对公网 0.0.0.0/0 开放？',
    options: [
      '因为公网不支持 3306 这个数字',
      '数据库和缓存一旦暴露公网，几分钟内就会遭到全球自动化扫描器暴力破解或勒索；应仅允许内网应用服务器访问',
      '开放 3306 会导致网页字体变乱码',
      '因为浏览器会默认访问 3306 端口',
    ],
    answer: 1,
    explanation: '最小暴露面原则是服务器安全第一铁律：公网防火墙（安全组）只放行 80/443（给 Nginx/CDN）与受限 IP 的 22(SSH)，数据库与缓存必须藏在私网内网里！',
  },
  {
    id: 'q17',
    question: '你不小心把包含真实 API Key 的 .env 文件推送到了公开 GitHub 仓库，1 分钟后发现，最关键的第一步补救动作是？',
    options: [
      '把本地电脑断网 10 分钟',
      '仅仅新建一个 commit 把文件删掉就万事大吉',
      '立刻前往对应服务商后台「吊销/作废旧 API Key 并重新生成」，再清理仓库历史并把 .env 加入 .gitignore',
      '把仓库名字改成英文',
    ],
    answer: 2,
    explanation: '公开仓库有大量全天候自动扫描机器人，密钥一旦 push 就必须视作已泄露！只删最新 commit 无法抹去 Git 历史，也拦不住已抓走密钥的攻击者，必须第一时间吊销轮换密钥。',
  },
  {
    id: 'q18',
    question: '用户登录后把请求 /api/orders/1001 改成 /api/orders/1002，结果竟然直接看到了别人的收货地址和手机号，这属于哪种典型泄露？',
    options: [
      'DNS 缓存污染',
      '接口水平越权数据泄露（IDOR）——后端只校验了“是否登录”，漏校验了“这条记录是否归当前用户所有”',
      'TCP 三次握手失败',
      '浏览器强缓存命中 304',
    ],
    answer: 1,
    explanation: 'IDOR（不安全的直接对象引用）是真实业务里排名前三的高危数据泄露漏洞！后端绝不能轻信前端传来的 ID，每次查改删都必须校验记录归属权（WHERE id=? AND user_id=?）。',
  },
  {
    id: 'q19',
    question: '某用户开启了网络代理后，网页出口 IP 确实变了，但本地运营商依然能看到他访问了哪些域名，最常见的原因是？',
    options: [
      '发生了 DNS 泄露——网页正文走了代理，但「域名解析」仍走本机明文 UDP 53 发给了本地运营商 DNS',
      '浏览器把 CSS 字体删掉了',
      'TCP 端口号超过了 80',
      '硬盘空间不够用',
    ],
    answer: 0,
    explanation: '这就是典型的 DNS 泄露！如果只代理了流量本身而没把 DNS 解析放进加密隧道（或未启用 DoH / socks5h 远程解析），每次访问前的域名查询依然会明文暴露给本地网络。',
  },
  {
    id: 'q20',
    question: '为什么网页里的几行 JavaScript 有时能在用户开了浏览器 HTTP 代理的情况下，依然探测出用户的真实 IP？',
    options: [
      'JavaScript 可以直接读取路由器外壳上的贴纸',
      '触发了 WebRTC 泄露——WebRTC 为实现 P2P 音视频直连，会通过底层 UDP 向 STUN 服务器探测真实候选 IP，绕过了普通 HTTP 代理设置',
      'HTTP 状态码 200 自动附带了家庭住址',
      '因为 SQLite 数据库泄露了 IP',
    ],
    answer: 1,
    explanation: 'WebRTC 的 ICE/STUN 探测默认走 UDP 直连而非 HTTP 代理通道，因此会产生 WebRTC IP 泄露。通过浏览器策略限制非代理 UDP、启用 mDNS 遮蔽局域网 IP 或全局接管 UDP 即可有效防护。',
  },
];
