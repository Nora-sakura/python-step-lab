/**
 * 《网络服务器与通信协议图解手册》结构化知识库（10 章完整版）
 * 覆盖：网络基石 → 加密安全与现代实时协议 → 缓存限流、云部署与实战排错
 * 全部采用大白话生活类比 + 真实工程机制 + 可交互实验数据
 */

export const CHAPTERS = [
  {
    id: 'ch-journey',
    num: '01',
    group: '第一篇 · 从电信号到可靠通道',
    short: '网页旅程 & DNS 调度',
    title: '一次网页访问的完整旅程与 DNS 域名系统',
    chain: {
      from: '起点：你在浏览器地址栏敲下回车',
      solve: '把人类易记的域名翻译成全球唯一数字 IP（DNS + GeoDNS）',
      next: '拿到 IP 后，数据包如何穿过局域网与十几台路由器找到目标程序？',
      nextId: 'ch-layers',
    },
  },
  {
    id: 'ch-layers',
    num: '02',
    group: '第一篇 · 从电信号到可靠通道',
    short: 'ARP、分层、IP 与端口',
    title: '局域网 ARP、网络分层、IP 路由与端口号',
    chain: {
      from: '承接 01 章：DNS 已经告诉你目标服务器的 IP 地址',
      solve: '通过四层封包、ARP 寻址、路由接力、NAT 与端口精准定位软件',
      next: 'IP 层只“尽力而为”随时会丢包乱序，怎么把烂路变成可靠管道？',
      nextId: 'ch-tcp-udp',
    },
  },
  {
    id: 'ch-tcp-udp',
    num: '03',
    group: '第一篇 · 从电信号到可靠通道',
    short: 'TCP 握手、拥塞 vs UDP',
    title: '传输层核心：TCP 三次握手、拥塞控制与 UDP / QUIC',
    chain: {
      from: '承接 02 章：数据包已跨路由抵达目标端口，但公网会丢包拥堵',
      solve: '用三次握手、序号重传与拥塞控制造出可靠字节流（或用 UDP/QUIC 追求极速）',
      next: '通道建好了，操作系统和你的 Python/Node 程序怎么同时接住上万条连接？',
      nextId: 'ch-kernel',
    },
  },
  {
    id: 'ch-kernel',
    num: '04',
    group: '第一篇 · 从电信号到可靠通道',
    short: 'Socket 内核与 epoll 并发',
    title: '操作系统内核视角：Socket、连接队列与 epoll 高并发模型',
    chain: {
      from: '承接 03 章：TCP 握手在操作系统内核里完成，但业务代码怎么高效收发？',
      solve: '看懂 Socket 插线板、全连接队列、文件描述符 fd 与 epoll 如何攻克 C10K 难题',
      next: '单机连接扛住了，浏览器与服务器之间用什么“标准通用语言”点单交互？',
      nextId: 'ch-http',
    },
  },
  {
    id: 'ch-http',
    num: '05',
    group: '第二篇 · 应用协议、安全与实时进化',
    short: 'HTTP、缓存与身份认证',
    title: 'Web 通用语言：HTTP 报文、缓存决策、CORS 与身份认证',
    chain: {
      from: '承接 04 章：TCP 只是没有边界的字节水流，上层必须约定对话格式',
      solve: '掌握 HTTP 请求/响应报文、状态码、强/协商缓存（304）与 Cookie/JWT/OAuth2',
      next: 'HTTP 默认像透明塑料袋一样明文裸奔，且网页端充满注入风险怎么办？',
      nextId: 'ch-security',
    },
  },
  {
    id: 'ch-security',
    num: '06',
    group: '第二篇 · 应用协议、安全与实时进化',
    short: 'HTTPS、攻防与全类泄露',
    title: '深入 HTTPS、TLS 1.3 加密、安全攻防与全类泄露防护',
    chain: {
      from: '承接 05 章：明文 HTTP 极易被窃听，底层 DNS/WebRTC/IPv6 与密钥也极易悄悄泄露',
      solve: '用 CA 证书 + TLS 1.3 上锁，彻底看懂 DNS/WebRTC/IPv6/SNI 网络泄露与密钥/越权/连接泄露',
      next: '安全的一问一答够用了吗？AI 打字机、聊天室、视频通话和内部微服务怎么办？',
      nextId: 'ch-realtime',
    },
  },
  {
    id: 'ch-realtime',
    num: '07',
    group: '第二篇 · 应用协议、安全与实时进化',
    short: 'SSE、WS、WebRTC 与 gRPC',
    title: '实时通信、音视频与现代 API 协议全景（SSE / WS / gRPC）',
    chain: {
      from: '承接 06 章：传统“问一句答一句”扛不住 AI 流式推送、群聊与超高速内部调用',
      solve: '打通 SSE、WebSocket、WebRTC（NAT 穿透）、gRPC(Protobuf)、GraphQL 与 Webhook',
      next: '各种协议都会写了，但单台服务器面对全球暴增访问瞬间宕机，怎么扩成集群？',
      nextId: 'ch-server',
    },
  },
  {
    id: 'ch-server',
    num: '08',
    group: '第三篇 · 高并发服务器与分布式系统',
    short: 'Nginx、L4/L7 网关与 CDN',
    title: '深入网络服务器：静态/动态、L4/L7 负载均衡、网关与 CDN',
    chain: {
      from: '承接 07 章：单台应用进程算力与地域带宽有上限，需要门面与前置仓',
      solve: '用 CDN 边缘缓存 + L4/L7 反向代理（Nginx）把流量匀给多台后端并自动摘除故障机',
      next: '后端应用扩容到 10 台后，所有请求最终还是冲向同一台数据库——数据库先炸了！',
      nextId: 'ch-scale',
    },
  },
  {
    id: 'ch-scale',
    num: '09',
    group: '第三篇 · 高并发服务器与分布式系统',
    short: 'Redis 缓存、限流与队列',
    title: '高并发三板斧：Redis 缓存加速、令牌桶限流与消息队列削峰',
    chain: {
      from: '承接 08 章：应用层能轻松水平加机器，但硬盘数据库扛不住瞬时洪水流量',
      solve: '用 Redis 挡掉 90% 重复读、令牌桶 429 保命、MQ 异步削峰并做好接口幂等',
      next: '即便有了缓存和队列，海量数据落盘高可用与微服务彼此调用超时怎么办？',
      nextId: 'ch-distributed',
    },
  },
  {
    id: 'ch-distributed',
    num: '10',
    group: '第三篇 · 高并发服务器与分布式系统',
    short: '数据库复制、CAP 与熔断器',
    title: '数据库网络架构与分布式容错：连接池、主从复制、CAP 与熔断',
    chain: {
      from: '承接 09 章：数据要持久化到多台数据库，且拆成多个微服务后网络随时会抖动',
      solve: '掌握连接池复用、主从读写分离、CAP 取舍，以及防雪崩核心武器——熔断器与退避重试',
      next: '整套高并发架构都在纸上串通了，怎么打包、配防火墙并安全部署到公网云端？',
      nextId: 'ch-deploy',
    },
  },
  {
    id: 'ch-deploy',
    num: '11',
    group: '第四篇 · 云原生部署、监控与全链路实战',
    short: '防火墙、Docker 与 K8s',
    title: '从本机代码到云原生：防火墙、内网穿透、Docker 与 K8s 网络',
    chain: {
      from: '承接 10 章：多服务 + 缓存 + 数据库协同工作，手动裸机部署既慢又极易出错',
      solve: '贯通本机 → VPS 防火墙安全组 → Docker 集装箱网桥 → K8s Service → Serverless',
      next: '整套系统上线公网运行了，用户突然反馈“下单好卡”，十几层环节怎么秒抓元凶？',
      nextId: 'ch-observe',
    },
  },
  {
    id: 'ch-observe',
    num: '12',
    group: '第四篇 · 云原生部署、监控与全链路实战',
    short: '可观测性与 TraceID 追踪',
    title: '可观测性三支柱：P99 监控指标、日志与 TraceID 全链路追踪',
    chain: {
      from: '承接 11 章：系统跑在云端黑盒里，光靠猜永远修不好偶发卡顿与跨服务报错',
      solve: '用 Metrics（P99）、Logs 与一根 TraceID 串联前 11 章全部节点的火焰瀑布图',
      next: '最后把所有原理落回自己双手：实操排错命令、看懂 Python 真机代码并验收 16 题！',
      nextId: 'ch-debug',
    },
  },
  {
    id: 'ch-debug',
    num: '13',
    group: '第四篇 · 云原生部署、监控与全链路实战',
    short: '排错、FAQ 与 20 题验收',
    title: '命令行排错工具箱、高频 10 问 FAQ 与 20 题全链路验收',
    chain: {
      from: '承接 01–12 章：全链路知识已打通，现在把直觉转化为日常排错与写代码的能力',
      solve: '掌握 6 大排错命令、避坑 10 大常见问题、看懂 Python 真机代码并通关 20 题',
      next: '闭环达成！可随时回到首页链条或 Python 工作台亲手编码实践',
      nextId: 'ch-journey',
    },
  },
];

export const URL_PRESETS = [
  {
    label: '本站点预览页',
    url: 'https://pystep-python-lab.netlify.app/network.html?chapter=http&lang=zh#labs',
  },
  {
    label: '本地开发服务',
    url: 'http://127.0.0.1:4173/api/lessons?module=35&sort=asc',
  },
  {
    label: '带端口后端接口',
    url: 'https://api.shop.example:8443/v2/orders/1024?detail=true#summary',
  },
];

export const JOURNEY_STEPS = [
  {
    step: 1,
    node: '浏览器解析 URL',
    actor: 'Browser',
    time: '0 ms',
    summary: '拆分出协议（HTTPS）、域名、端口（默认 443）、路径和参数，决定该用哪种方式连接谁。',
    detail: '如果之前访问过且本地强缓存（Cache-Control: max-age）未过期，甚至根本不用发网络请求，直接从硬盘/内存秒出！',
  },
  {
    step: 2,
    node: 'DNS 电话簿查 IP',
    actor: 'DNS',
    time: '+18 ms',
    summary: '电脑不认英文字母域名，必须向 DNS 查询对应数字 IP（如 104.21.xx.xx）。',
    detail: '查询顺序：浏览器缓存 → 系统 hosts / DNS 缓存 → 路由器 → 运营商递归 DNS → 根/顶级/权威域名服务器。查到后会按 TTL 缓存起来。',
  },
  {
    step: 3,
    node: 'TCP 三次握手建链',
    actor: 'TCP',
    time: '+42 ms',
    summary: '浏览器与服务器确认“双方都能发、也都能收”，建立可靠的字节流通道。',
    detail: '客户端发 SYN → 服务器回 SYN+ACK → 客户端回 ACK。确认收发正常后，才开始传真正的数据。',
  },
  {
    step: 4,
    node: 'TLS 加密握手 (HTTPS)',
    actor: 'TLS',
    time: '+78 ms',
    summary: '核验服务器的 CA 数字证书防假冒，并安全协商出本次通话专用的对称加密密钥。',
    detail: '这一步完成后，哪怕公共 Wi-Fi 里有人抓包监听，看到的也全是无法破译的乱码。',
  },
  {
    step: 5,
    node: '发送 HTTP 请求 & 服务器处理',
    actor: 'HTTP / Server',
    time: '+115 ms',
    summary: '发送 GET/POST 请求报文；服务器（如 Nginx / Python FastAPI）读取文件或查数据库，拼出响应报文发回。',
    detail: '静态文件（HTML/CSS/JS）可直接由 CDN 边缘节点就近返回；动态接口则会经过反向代理交给后端业务程序处理。',
  },
  {
    step: 6,
    node: '浏览器接收回包并渲染画面',
    actor: 'Browser',
    time: '+160 ms',
    summary: '解析返回的 HTML，发现里面引用了 CSS、JS 和图片，再复用同一条连接并行拉取，最终绘制出完整页面！',
    detail: 'HTTP/2 允许在一条 TCP 连接上同时多路复用传输几十个文件，不必每拉一个文件都重新握手。',
  },
];

export const DNS_RECORDS = [
  { type: 'A', color: 'blue', meaning: '域名 → IPv4 地址', example: 'example.com → 93.184.216.34', usage: '最常见：把网站直接指向一台具体服务器的 IPv4 地址。' },
  { type: 'AAAA', color: 'indigo', meaning: '域名 → IPv6 地址', example: 'example.com → 2606:2800:220:1::', usage: '给支持新一代 IPv6 的设备和网络指路。' },
  { type: 'CNAME', color: 'teal', meaning: '域名 → 另一个域名（别名）', example: 'www.mysite.com → xxx.netlify.app', usage: '托管到 Netlify / Cloudflare / CDN 时最常用，对方换 IP 你也不用改配置！' },
  { type: 'MX', color: 'amber', meaning: '邮件交换记录', example: 'mysite.com → mx.mailprovider.com', usage: '告诉全世界：发往 name@mysite.com 的电子邮件该交给哪台邮件服务器。' },
  { type: 'TXT', color: 'violet', meaning: '纯文本验证记录', example: 'v=spf1 include:... / 站点所有权验证码', usage: '常用于验证“这个域名确实归你管”、配置企业邮箱防垃圾邮件（SPF/DKIM）。' },
];

export const TCPIP_LAYERS = [
  {
    id: 'app',
    name: '应用层 (Application)',
    protocols: 'HTTP / HTTPS / DNS / WebSocket / SSH',
    analogy: '信封里面的「信纸正文」：写明你要干什么（如“请给我首页 HTML”）',
    headerLabel: 'HTTP 报文',
    headerFields: 'GET /network.html HTTP/1.1 | Host: pystep-python-lab.netlify.app | Accept: text/html',
    color: 'blue',
    desc: '离程序员最近的一层。定义了数据的业务格式与对话规则，你的 Python Web 框架、浏览器、微信客户端都工作在这一层。',
  },
  {
    id: 'transport',
    name: '传输层 (Transport)',
    protocols: 'TCP / UDP（核心标识：端口号 Port）',
    analogy: '快递的「服务等级 + 收件分机号」：选顺丰保价签收（TCP）还是平邮直投（UDP），送到大楼里哪个具体窗口（端口 443 / 80 / 3306）',
    headerLabel: 'TCP 首部',
    headerFields: '源端口: 54321 → 目标端口: 443 | Seq: 1001 | Ack: 5001 | 窗口: 64KB | 校验和',
    color: 'indigo',
    desc: '负责把数据精准交给目标机器上“正在监听的那个程序”，并在 TCP 模式下负责切分数据包、编号防乱序、丢包自动重传。',
  },
  {
    id: 'network',
    name: '网络层 (Internet / Network)',
    protocols: 'IP (IPv4 / IPv6) / ICMP (ping)',
    analogy: '快递单上的「全球省市地址」：只管跨城市、跨国家的每一跳路由器该把包裹往哪个方向转交',
    headerLabel: 'IP 首部',
    headerFields: '源 IP: 192.168.1.105 → 目标 IP: 75.2.60.5 | TTL: 64 | 协议: TCP(6)',
    color: 'teal',
    desc: 'IP 地址定位“全球哪一台设备”。沿途十几台路由器只拆看到这一层的目标 IP，查路由表把包裹一跳一跳接力送到目标机房。',
  },
  {
    id: 'link',
    name: '链路层 (Link / Physical)',
    protocols: '以太网 Ethernet / Wi-Fi / 5G / 光纤',
    analogy: '实际跑在路上的「货车与高速路」：把 0 和 1 变成电信号、光脉冲或无线电波，搬运到下一台紧邻的路由器',
    headerLabel: '以太网帧 (MAC)',
    headerFields: '源 MAC: A4:83:E7:... → 下一跳路由器 MAC: C8:3A:35:... | 帧尾 CRC 校验',
    color: 'amber',
    desc: '只管“当前局域网内相邻两台硬件设备”之间怎么传输比特流。每经过一台路由器，外层的 MAC 帧都会换一次，而里面的 IP 和 HTTP 保持不变。',
  },
];

export const COMMON_PORTS = [
  { port: '80', proto: 'HTTP', usage: '普通明文网页服务（输入 http:// 时默认省略）', kind: 'Web' },
  { port: '443', proto: 'HTTPS', usage: '加密网页服务（带小锁，现代网站绝对主流）', kind: 'Web' },
  { port: '53', proto: 'DNS', usage: '域名解析服务（通常走 UDP，超长响应走 TCP）', kind: '基础' },
  { port: '22', proto: 'SSH', usage: '远程安全登录 Linux 服务器与 Git SSH 推送', kind: '运维' },
  { port: '3306 / 5432', proto: 'MySQL / PG', usage: '关系型数据库默认监听端口（严禁直接暴露公网）', kind: '数据' },
  { port: '6379', proto: 'Redis', usage: '高速内存缓存与消息队列默认端口', kind: '数据' },
  { port: '4173 / 3000 / 8000', proto: '本地开发', usage: '本工作台（4173）、Node/Vite、Python FastAPI/Django 本地调试端口', kind: '开发' },
];

export const TCP_VS_UDP = [
  { dim: '生活类比', tcp: '打电话（先接通确认“喂听得到吗”，说完再互相道别）', udp: '发对讲机/寄明信片（直接往外发，不确认对方是否收到）' },
  { dim: '连接建立', tcp: '面向连接（必须先三次握手，结束四次挥手）', udp: '无连接（省去握手延迟，发包即走）' },
  { dim: '可靠性', tcp: '绝不丢包、不重复、按顺序到达（序号 + ACK + 重传）', udp: '尽力而为（可能丢包或乱序，应用层需要时自己补）' },
  { dim: '速度与开销', tcp: '首部 20 字节，受握手、重传与拥塞控制影响略慢', udp: '首部仅 8 字节，极低延迟、吞吐高' },
  { dim: '典型场景', tcp: '网页 HTTP/1.1&2、登录支付、文件下载、数据库连接、SSH', udp: '音视频通话、在线直播、FPS/MOBA 游戏同步、DNS、HTTP/3(QUIC)' },
];

export const HTTP_METHODS = [
  { method: 'GET', color: 'emerald', meaning: '读取 / 查询资源', body: '无 Body（参数放 URL）', idempotent: '是（查 10 次结果一样）', example: '拉取课程列表、搜索商品（切忌放密码！）' },
  { method: 'POST', color: 'blue', meaning: '新建资源 / 提交动作', body: '有 Body（常为 JSON）', idempotent: '否（点两次可能下两单）', example: '提交登录、创建新订单、发表评论' },
  { method: 'PUT', color: 'amber', meaning: '整体替换更新', body: '有 Body（完整对象）', idempotent: '是（反复覆盖结果相同）', example: '更新整份个人资料表单' },
  { method: 'PATCH', color: 'violet', meaning: '局部修改字段', body: '有 Body（仅改动字段）', idempotent: '通常视实现而定', example: '只把订单状态改成“已发货”' },
  { method: 'DELETE', color: 'rose', meaning: '删除指定资源', body: '通常无 Body', idempotent: '是（删完再删仍是不存在）', example: '删除草稿、取消收藏' },
];

export const HTTP_STATUS_GROUPS = [
  {
    code: '2xx',
    label: '成功收下并办妥',
    tone: 'emerald',
    items: [
      { num: '200 OK', desc: '最常见：请求成功，正文里带着你要的数据。' },
      { num: '201 Created', desc: '新建成功：比如 POST 创建了一笔新订单或新账号。' },
      { num: '204 No Content', desc: '办妥了但不用回传正文（常用于 DELETE 删除成功）。' },
    ],
  },
  {
    code: '3xx',
    label: '请换个地址 / 用缓存',
    tone: 'sky',
    items: [
      { num: '301 / 302', desc: '重定向：301 永久搬家（如 http 自动跳 https），302 临时跳转（如未登录跳去登录页）。' },
      { num: '304 Not Modified', desc: '文件没变！服务器省掉流量，让浏览器直接复用本地缓存（看到 304 是好事！）。' },
    ],
  },
  {
    code: '4xx',
    label: '客户端请求有问题',
    tone: 'amber',
    items: [
      { num: '400 Bad Request', desc: '参数格式错了（比如少了必填字段或 JSON 少括号）。' },
      { num: '401 Unauthorized', desc: '没登录或 Token 过期：“请问你是谁？”' },
      { num: '403 Forbidden', desc: '已登录但权限不够：“我知道你是谁，但你不能进后台。”' },
      { num: '404 Not Found', desc: '路径写错或资源已被删，服务器上压根没这个地址。' },
      { num: '429 Too Many Requests', desc: '刷得太快触发限流保护，稍等几秒再试。' },
    ],
  },
  {
    code: '5xx',
    label: '服务器内部出故障',
    tone: 'rose',
    items: [
      { num: '500 Internal Server Error', desc: '后端代码抛异常崩溃了（比如数据库连不上、除以 0）。' },
      { num: '502 Bad Gateway', desc: 'Nginx 反向代理收到上游后端发来的坏响应，或后端进程根本没启动！' },
      { num: '503 Service Unavailable', desc: '服务器过载限流或正在停机维护。' },
      { num: '504 Gateway Timeout', desc: 'Nginx 等后端算结果等超时了（常见于慢 SQL 或外部接口卡死）。' },
    ],
  },
];

export const HTTP_SANDBOX_SCENARIOS = [
  {
    id: 'get-lessons',
    label: 'GET 查询课程列表',
    method: 'GET',
    path: '/api/v1/lessons?category=sql',
    needAuth: false,
    useCache: false,
    reqBody: '',
    run: () => ({
      status: 200,
      statusText: 'OK',
      tone: 'emerald',
      latency: '36 ms',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
      },
      body: JSON.stringify(
        {
          category: 'sql-database',
          count: 12,
          items: [
            { code: '31.1', title: '连接 SQLite 与建表' },
            { code: '34.2', title: '多表联查 INNER JOIN' },
          ],
        },
        null,
        2
      ),
      explain: '最标准的只读查询：参数拼在 URL 问号后面，服务器查完数据库返回 200 OK 与 JSON 列表。',
    }),
  },
  {
    id: 'post-order',
    label: 'POST 提交创建数据',
    method: 'POST',
    path: '/api/v1/notes',
    needAuth: false,
    useCache: false,
    reqBody: JSON.stringify({ lesson: '34.2', note: 'INNER JOIN 一定要写 ON 条件！' }, null, 2),
    run: () => ({
      status: 201,
      statusText: 'Created',
      tone: 'emerald',
      latency: '58 ms',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        Location: '/api/v1/notes/9081',
      },
      body: JSON.stringify({ id: 9081, saved: true, message: '学习笔记已写入数据库' }, null, 2),
      explain: '写操作放进 POST 的 JSON 请求体（Body），服务器落库后返回 201 Created 及新记录 ID。',
    }),
  },
  {
    id: 'auth-check',
    label: 'GET 受保护接口（切 Token 看 401/200）',
    method: 'GET',
    path: '/api/v1/profile/progress',
    needAuth: true,
    useCache: false,
    reqBody: '',
    run: ({ withToken }) =>
      withToken
        ? {
            status: 200,
            statusText: 'OK',
            tone: 'emerald',
            latency: '42 ms',
            headers: { 'Content-Type': 'application/json; charset=utf-8' },
            body: JSON.stringify({ user: 'learner_01', completed: 114, role: 'student' }, null, 2),
            explain: '请求头带上了合法的 Authorization: Bearer <token>，服务器验签通过后放行并返回个人进度！',
          }
        : {
            status: 401,
            statusText: 'Unauthorized',
            tone: 'amber',
            latency: '14 ms',
            headers: {
              'Content-Type': 'application/json; charset=utf-8',
              'WWW-Authenticate': 'Bearer',
            },
            body: JSON.stringify({ error: 'MISSING_TOKEN', message: '请先登录后再查看个人学习进度' }, null, 2),
            explain: '未携带身份凭证 Token：服务器在网关层直接拦截返回 401（“你是谁？”）。勾上方的 Token 开关再发一次试试！',
          },
  },
  {
    id: 'cache-etag',
    label: 'GET 静态资源协商缓存（切 ETag 看 304/200）',
    method: 'GET',
    path: '/src/styles/app.css',
    needAuth: false,
    useCache: true,
    reqBody: '',
    run: ({ withEtag }) =>
      withEtag
        ? {
            status: 304,
            statusText: 'Not Modified',
            tone: 'sky',
            latency: '11 ms',
            headers: {
              ETag: '"v2026-a9f3c"',
              'Cache-Control': 'public, max-age=0, must-revalidate',
            },
            body: '（空正文 —— 0 字节传输，浏览器直接秒读本地硬盘缓存！）',
            explain: '浏览器发了 If-None-Match 指纹，服务器核对文件没改过，直接回 304 空包，省下 99% 带宽！这正是我们给 Netlify 配的缓存策略。',
          }
        : {
            status: 200,
            statusText: 'OK',
            tone: 'emerald',
            latency: '49 ms',
            headers: {
              'Content-Type': 'text/css; charset=utf-8',
              ETag: '"v2026-a9f3c"',
            },
            body: '/* app.css (4.2 KB 完整文件内容) */\nbody { background: #F7F8FA; } ...',
            explain: '首次访问没带缓存指纹，服务器返回完整 200 OK 文件内容并附带 ETag 指纹供下次核对。',
          },
  },
  {
    id: 'not-found',
    label: 'GET 访问不存在路径（404）',
    method: 'GET',
    path: '/api/v1/magic-page',
    needAuth: false,
    useCache: false,
    reqBody: '',
    run: () => ({
      status: 404,
      statusText: 'Not Found',
      tone: 'amber',
      latency: '19 ms',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ error: 'NOT_FOUND', path: '/api/v1/magic-page' }, null, 2),
      explain: '服务器正常收到了请求，但路由表里根本没有 /api/v1/magic-page 对应处理函数，因此返回 404。',
    }),
  },
  {
    id: 'bad-gateway',
    label: 'POST 后端进程宕机（502）',
    method: 'POST',
    path: '/api/v1/pay',
    needAuth: false,
    useCache: false,
    reqBody: JSON.stringify({ order_id: 'ORD-8821', amount: 99 }, null, 2),
    run: () => ({
      status: 502,
      statusText: 'Bad Gateway',
      tone: 'rose',
      latency: '22 ms',
      headers: { Server: 'nginx/1.26', 'Content-Type': 'text/html; charset=utf-8' },
      body: '<html><body><h1>502 Bad Gateway</h1><p>nginx 无法连接到上游应用服务器 127.0.0.1:8000</p></body></html>',
      explain: '注意区分：此时 Nginx 门面本身是活着的！报错 502 说明后面的 Python/Node 业务进程挂了或端口没起来。',
    }),
  },
];

export const SECURITY_THREATS = [
  {
    name: '中间人攻击 (MITM)',
    badge: '链路窃听',
    tone: 'rose',
    attack: '黑客在咖啡馆搭建同名假 Wi-Fi，你发出的明文 HTTP 密码和银行卡号全从他电脑经过，他不仅能偷看还能偷偷改金额。',
    defense: '全站强制 HTTPS (TLS 1.3) + HSTS 响应头，校验证书链，任何篡改立刻被浏览器红屏拦截。',
  },
  {
    name: 'SQL 注入 (SQLi)',
    badge: '数据库注入',
    tone: 'amber',
    attack: '在登录框输入 \' OR 1=1 --，若后端直接用字符串拼接 SQL，整句查询语义被篡改，不输密码也能登录甚至删库！',
    defense: '永远使用参数化查询（如 Python sqlite3 的 ? 占位符，见工作台模块 31.3），严禁 f-string 拼 SQL。',
  },
  {
    name: 'XSS 跨站脚本攻击',
    badge: '前端注入',
    tone: 'violet',
    attack: '攻击者在评论区提交 <script>steal(document.cookie)</script>，如果网站原样塞进 HTML，其他用户一看这条评论就中招！',
    defense: '输出全部 HTML 转义（如本页的 escapeHtml）、Cookie 开启 HttpOnly（禁止 JS 读取）、配置 CSP 内容安全策略。',
  },
  {
    name: 'CSRF 跨站请求伪造',
    badge: '借刀杀人',
    tone: 'blue',
    attack: '你刚登录银行网站没退出，又点开一个钓鱼链接，钓鱼网页偷偷向银行发转账请求，浏览器自动附带了你的银行 Cookie！',
    defense: 'Cookie 设置 SameSite=Lax/Strict + 敏感操作校验随机 CSRF Token 或使用请求头 Authorization Bearer。',
  },
  {
    name: 'DDoS 分布式拒绝服务',
    badge: '流量洪水',
    tone: 'rose',
    attack: '黑客操控成千上万台“肉鸡”同时疯狂访问你的网站，把带宽、TCP 连接数或 CPU 瞬间打满，让正常用户进不来。',
    defense: '接入 Cloudflare / 云 WAF 流量清洗中心 + CDN 分散吸收 + 网关层限流（429）与黑名单封禁。',
  },
];

export const MODERN_PROTOCOLS = [
  {
    name: 'REST (HTTP + JSON)',
    tone: 'emerald',
    direction: '一问一答（单向请求）',
    format: '易读文本 JSON',
    bestFor: '90% 的常规 Web / 移动 App 增删改查业务接口',
    note: '生态最成熟、浏览器和 curl 直接能看懂，团队协作门槛最低。',
  },
  {
    name: 'SSE (Server-Sent Events)',
    tone: 'blue',
    direction: '服务器持续单向推送',
    format: '纯文本事件流 (text/event-stream)',
    bestFor: 'AI 大模型逐字“打字机”回复、实时股票行情、构建进度日志',
    note: '基于普通 HTTP，自带断线自动重连，比 WebSocket 轻量得多！',
  },
  {
    name: 'WebSocket (ws / wss)',
    tone: 'violet',
    direction: '全双工双向实时推送',
    format: '轻量文本帧 / 二进制帧',
    bestFor: '在线聊天室、多人协作文档、实时对战小游戏',
    note: '一次 HTTP 101 升级后长连接常驻，双方随时互发消息零握手延迟。',
  },
  {
    name: 'gRPC (HTTP/2 + Protobuf)',
    tone: 'teal',
    direction: '支持一元 & 双向流式调用',
    format: '紧凑二进制 Protobuf',
    bestFor: '大型公司内部微服务之间高频高速通信（Go / Python / Java 跨语言）',
    note: '比 JSON 体积小 3–5 倍、强类型契约，但浏览器无法直接原生调（通常只在机房内网用）。',
  },
  {
    name: 'GraphQL',
    tone: 'amber',
    direction: '客户端按需声明字段查询',
    format: '单一入口 /graphql + JSON',
    bestFor: '页面字段复杂多变、需要把多个接口合并成一次请求的场景（如 GitHub API）',
    note: '“要什么字段给什么字段”，彻底告别接口返回一大堆用不上的冗余数据。',
  },
  {
    name: 'Webhook（反向回调）',
    tone: 'sky',
    direction: '事件发生时对方主动 POST 你',
    format: 'HTTP POST JSON + 签名校验',
    bestFor: '微信/支付宝支付成功通知、GitHub 代码 push 后自动触发部署',
    note: '不用你每隔 1 秒傻傻去问“付完钱没”，对方办完事主动发个 HTTP 请求通知你！',
  },
  {
    name: 'MQTT',
    tone: 'rose',
    direction: '发布 / 订阅 (Pub/Sub)',
    format: '超省流二进制（首部最小 2 字节）',
    bestFor: '智能家居传感器、共享单车、车联网等弱网低功耗物联网设备',
    note: '专为断断续续的 4G/NB-IoT 弱网设计，极省电省流量。',
  },
];

export const LOAD_BALANCE_STRATEGIES = [
  { name: '轮询 (Round Robin)', desc: '按 1 → 2 → 3 → 1 挨个派单，适合所有后端机器配置完全一样的场景（上方实验室默认使用）。' },
  { name: '加权轮询 (Weighted)', desc: '给配置更高的 16 核机器分配更高权重（如权重 3），8 核机器权重 1，能者多劳。' },
  { name: '最少连接 (Least Conn)', desc: '把新请求交给当前正在处理任务最少的服务器，适合每个接口耗时差异大的场景（如 AI 推理）。' },
  { name: 'IP Hash（会话粘性）', desc: '按用户 IP 算哈希固定分配到同一台机器，但现代架构更推荐用 Redis 统一存 Session 解耦！' },
];

export const CACHE_PITFALLS = [
  {
    name: '缓存穿透（查不存在的数据）',
    tone: 'rose',
    analogy: '黑客故意反复查“订单号 -999”，Redis 里没有，每次都穿透直打数据库！',
    fix: '把查不到的空结果也短时间缓存（如 30 秒），或前置「布隆过滤器」直接拦掉非法 ID。',
  },
  {
    name: '缓存击穿（爆款热点突然过期）',
    tone: 'amber',
    analogy: '双十一唯一爆款商品缓存刚好在第 60 秒失效，那一毫秒涌来 5000 个请求同时冲进数据库重建缓存。',
    fix: '对超级热点 key 设置逻辑过期（后台异步续期）或加分布式互斥锁，只放 1 个人去查库。',
  },
  {
    name: '缓存雪崩（大批缓存同时失效）',
    tone: 'violet',
    analogy: '凌晨 0 点初始化了 1 万条商品缓存全设 1 小时过期，1 点整全同时失效，数据库瞬间被洪水拍死！',
    fix: '给过期时间加上随机抖动（如 3600 ± 随机 300 秒）错峰过期，并搭建高可用 Redis 哨兵/集群。',
  },
];

export const DEPLOYMENT_MODELS = [
  {
    stage: '阶段 1 · 本机开发',
    badge: 'localhost',
    tone: 'sky',
    what: '直接运行 python app.py 或 node server.mjs 监听 127.0.0.1:4173。',
    pros: '启动快、改一行立刻看效果，零费用。',
    cons: '只有自己电脑能连，关机就断，外网无法访问。',
  },
  {
    stage: '阶段 2 · 云服务器 (VPS / ECS)',
    badge: 'Linux + Nginx',
    tone: 'blue',
    what: '租一台 24 小时开机的公网 Linux（阿里云 / AWS / 腾讯云），装好 Python、Nginx、数据库并开放 80/443 防火墙端口。',
    pros: '完全掌控系统，啥程序都能跑，适合有长期后台与数据库的项目。',
    cons: '需要自己管安全补丁、HTTPS 证书续签、进程守护和流量扩容。',
  },
  {
    stage: '阶段 3 · 容器化 (Docker)',
    badge: '一次打包随处运行',
    tone: 'teal',
    what: '把代码 + Python 版本 + 依赖库 + 系统环境打成一个标准镜像（Image），任何装了 Docker 的服务器都能 1 秒拉起。',
    pros: '彻底消灭“在我电脑上好好的，上服务器就报错”，极易配合 K8s 水平扩缩容。',
    cons: '需要学习 Dockerfile、镜像构建与容器网络映射（-p 8000:8000）。',
  },
  {
    stage: '阶段 4 · 边缘托管 / Serverless',
    badge: 'Netlify / Cloudflare',
    tone: 'emerald',
    what: '像本站部署在 Netlify 一样：只管提交代码，平台自动完成全球 CDN 分发、免费 HTTPS 证书与按需弹性函数。',
    pros: '免运维、自带全球加速和抗攻击能力，个人与小团队上线最快！',
    cons: '受平台单次执行时长与无状态限制，不适合跑超长耗时常驻计算。',
  },
];

export const CLI_COMMANDS = [
  {
    cmd: 'ping pystep-python-lab.netlify.app',
    layer: '网络层 (ICMP)',
    purpose: '测目标机房通不通、往返延迟（RTT 毫秒数）高不高、有没有丢包。',
    tip: '部分云服务器会禁 ping（回包超时不代表网站挂了，但通了说明网络一定可达）。',
  },
  {
    cmd: 'nslookup pystep-python-lab.netlify.app',
    layer: 'DNS 解析层',
    purpose: '查看域名到底被解析成了哪个 IP 地址、用的是哪台 DNS 服务器。',
    tip: '刚改完域名解析不生效时，用它一眼看出是不是本地 DNS 缓存还没过期。',
  },
  {
    cmd: 'curl -i https://pystep-python-lab.netlify.app/network.html',
    layer: 'HTTP 应用层',
    purpose: '绕过浏览器缓存和 CORS，直接打印最真实的 HTTP 状态码、全部响应头和正文！',
    tip: '加 -v 还能看到完整的 DNS、TCP 建链和 TLS 证书握手日志，后端排错神器。',
  },
  {
    cmd: 'tracert 域名（Mac/Linux 用 traceroute）',
    layer: '网络路由层',
    purpose: '利用 IP 包的 TTL 逐跳递减机制，追踪数据包一路经过了哪十几台路由器。',
    tip: '网站特别卡时，能精准揪出到底是家里光猫慢、还是跨海国际出口拥堵。',
  },
  {
    cmd: 'netstat -ano | findstr 4173',
    layer: '本机传输层端口',
    purpose: '检查本机 4173 端口到底有没有程序在 LISTEN，以及被哪个进程 PID 占用了。',
    tip: 'Linux/Mac 可用 lsof -i :4173 或 ss -tlnp，解决“Address already in use”一招搞定。',
  },
  {
    cmd: '浏览器 F12 → Network（网络面板）',
    layer: '全链路可视化',
    purpose: '看清每个请求的 URL、状态码、请求/响应头、耗时瀑布图（DNS / TLS / TTFB / Download）。',
    tip: 'TTFB（首字节时间）长说明后端/数据库慢；Download 长说明文件太大或带宽慢。',
  },
];

export const TROUBLESHOOTING_CASES = [
  {
    symptom: 'DNS_PROBE_FINISHED_NXDOMAIN',
    layer: 'DNS 解析层',
    cause: '域名拼写错了、域名没续费，或者 DNS A/CNAME 记录还没生效。',
    check: '终端运行 nslookup 域名，核对能否解析出正确的 IP 地址。',
  },
  {
    symptom: 'ERR_CONNECTION_REFUSED',
    layer: '传输层 (TCP)',
    cause: 'IP 找到了，但目标端口上根本没有程序在监听（比如忘了启动本地 server.mjs / Python 服务，或防火墙直接拒绝）。',
    check: '确认服务进程是否正在运行、监听的是 127.0.0.1 还是 0.0.0.0，以及端口号是否一致。',
  },
  {
    symptom: 'ERR_CERT_DATE_INVALID / 不安全警告',
    layer: 'TLS 证书层',
    cause: '网站 SSL/TLS 证书过期、域名和证书不匹配，或本机系统时间调错了。',
    check: '点地址栏小锁查看证书有效期，线上可用 Let\'s Encrypt 自动续签。',
  },
  {
    symptom: '401 Unauthorized vs 403 Forbidden',
    layer: 'HTTP 认证与授权',
    cause: '401 是“没带登录凭证或 Token 过期”；403 是“已认出你是谁，但你的角色无权操作”。',
    check: '按 F12 → Network 点开失败请求，检查 Request Headers 里有没有 Authorization / Cookie。',
  },
  {
    symptom: 'CORS 跨域策略拦截报错',
    layer: '浏览器安全策略',
    cause: '前端页面域名/端口与后端 API 不同源（协议+域名+端口任一不同），而后端响应头未返回 Access-Control-Allow-Origin。注意：不是服务器拒收，是浏览器替用户拦截了读取响应！',
    check: '在后端接口（或 Nginx）配置允许的 Access-Control-Allow-Origin，或通过同源反向代理转发 /api。',
  },
  {
    symptom: '502 Bad Gateway / 504 Gateway Timeout',
    layer: '反向代理 → 上游后端',
    cause: '502 是上游后端进程崩溃/没启动；504 是上游后端处理太慢（如死循环、慢 SQL）超过代理等待时限。',
    check: '查看后端应用日志和进程状态，优化慢查询或适当调大 Nginx proxy_read_timeout。',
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
    question: '在云服务器上运行 Python Web 服务时，监听 127.0.0.1:8000 导致外网连不上，通常应该改成监听什么地址（并配合防火墙/Nginx）？',
    options: [
      '监听 0.0.0.0:8000（代表监听本机所有网卡），或者由同机 Nginx 反向代理转发到 127.0.0.1:8000',
      '改成监听 255.255.255.255',
      '把端口号改成 0',
      '把协议从 TCP 改成 ICMP',
    ],
    answer: 0,
    explanation: '127.0.0.1 只接收本机内部回环流量，公网网卡进来的连接根本进不到这个地址！对外直接暴露服务（或 Docker 容器内对外映射端口）必须监听 0.0.0.0；生产中更安全的做法是服务仅听 127.0.0.1，由 Nginx 统一监听 443 并反向代理过去。',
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
    id: 'q5',
    question: '你在浏览器按 F12 看到某个 CSS 文件返回了 HTTP 304 Not Modified，这说明什么？',
    options: [
      '文件丢失报错了，需要立刻修复',
      '服务器核对后发现文件自上次以来没变过，通知浏览器直接复用本地缓存，省下了下载流量',
      '网站被永久重定向到了新域名',
      '服务器过载拒绝服务',
    ],
    answer: 1,
    explanation: '304 是协商缓存命中（ETag / Last-Modified 匹配）的良性状态码，响应体 0 字节，速度极快，说明网站缓存配置得非常合理！',
  },
  {
    id: 'q6',
    question: 'HTTPS 加密通信为什么既要用「非对称加密」，又要用「对称加密」？',
    options: [
      '只是为了把流程弄复杂，没有实际区别',
      '非对称加密很安全但运算太慢，所以只在握手阶段用来安全传递「对称密钥」；后续海量正文全用极快的对称加密传输',
      '对称加密用来加密图片，非对称加密用来加密文字',
      '非对称加密不需要任何密钥',
    ],
    answer: 1,
    explanation: '这叫混合加密体系：用 CA 证书 + 非对称加密解决“陌生人如何安全商量出同一把钥匙”的难题，商量好后立刻切到高速的对称加密（如 AES-GCM）传正文，兼顾安全与性能！',
  },
  {
    id: 'q7',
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
    id: 'q8',
    question: 'ChatGPT 等 AI 对话网页能够像打字机一样逐字往页面吐答案，最常用且最轻量的通信协议是哪一个？',
    options: [
      '每秒发一次普通短轮询 GET 请求',
      'SSE（Server-Sent Events，基于 HTTP 的单向事件流 text/event-stream）',
      'SMTP 电子邮件协议',
      'FTP 文件传输协议',
    ],
    answer: 1,
    explanation: 'AI 对话主要是“用户问一句 → 服务器持续逐段往外推结果”，属于典型的单向流式推送。SSE 直接复用 HTTP、自带断线重连且极易穿越代理防火墙，因此成为大模型流式输出的事实标准。',
  },
  {
    id: 'q9',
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
    id: 'q10',
    question: '网站上线后给静态文件套了一层 CDN（内容分发网络），用户打开变快的根本原因是？',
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
    id: 'q11',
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
    id: 'q12',
    question: '为什么线上生产环境严禁把 MySQL(3306) 或 Redis(6379) 的端口直接在云服务器防火墙对公网 0.0.0.0/0 开放？',
    options: [
      '因为公网不支持 3306 这个数字',
      '数据库和缓存一旦暴露公网，几分钟内就会遭到全球自动化扫描器暴力破解或漏洞勒索；应仅允许内网应用服务器访问',
      '开放 3306 会导致网页字体变乱码',
      '因为浏览器会默认访问 3306 端口',
    ],
    answer: 1,
    explanation: '最小暴露面原则是服务器安全第一铁律：公网防火墙（安全组）通常只放行 80/443（给 Nginx/CDN）与受限 IP 的 22(SSH)，数据库与缓存必须藏在内网私网里！',
  },
];
