# PyStep Lab · 零基础 Python 渐进式交互工作台 & 网络协议全景图谱

纯前端、零构建步骤（Zero-Build Static App）的交互式编程与网络原理学习站：在浏览器内直接运行真实 Python 3.12（Pyodide WASM 自托管运行时）与 SQLite，支持逐行单步跟踪、变量/数据结构/数组指针可视化、虚拟文件沙盒、自由练习（Playground），并内置独立视觉化的「网络服务器与通信协议全景交互图谱」。

---

## 核心功能亮点

### 1. Python 渐进式交互工作台（`index.html`）
- **6 大分类 · 38 个模块 · 114 个原子小节**（完整涵盖概念拆解、可运行示例、逐行注释、微实验与自动判题闯关）：
  1. **核心语法**（模块 1–12）：变量、类型、流程控制、循环、函数、常用容器与基础实践
  2. **进阶语法**（模块 13–18）：推导式、面向对象、异常处理、文件读写与常用标准库
  3. **数据结构**（模块 19–24）：引用与拷贝、栈与队列、`Counter`/`defaultdict`、链表、递归与二叉树、图与 BFS/二分查找
  4. **经典算法入门**（模块 25–30）：基础排序、对撞/快慢双指针、滑动窗口、分治与归并/快排、贪心与回溯、动态规划
  5. **数据库与 SQL 实战**（模块 31–34）：原生浏览器端 `sqlite3` 建表、防注入批量写入、查询筛选排序、聚合分组、多表 `INNER JOIN` 与库存管理实战
  6. **经典小游戏与规则引擎**（模块 35–38）：井字棋 AI 对战、扫雷 BFS 连锁展开、迷宫最短路径导航、带 JSON 存档的文字策略引擎
- **自由练习模式（Playground）**：脱离题目限制自由编写与单步调试，支持 `localStorage` 自动保存，内置 `空白画布`、`算法与指针演示`、`SQLite 数据库实验`、`虚拟文件读写实验` 4 套一键模板。
- **逐行单步跟踪（`sys.settrace`）与可视化监视器**：
  - 支持「上一步 / 下一步」回放执行轨迹，同步高亮代码行与终端输出（内置 500 步追踪防卡死与超时重启保护）。
  - **结构化变量监视**：短一维数组自动渲染为**带下标与彩色指针标签（`i`/`j`/`left`/`right`/`mid`/`slow`/`fast` 等）的格子视图**；链表自动绘制 `10 → 20 → 30 → None` 链式路径；二叉树层级缩进展开；支持循环引用检测与 `collections` 中文标签。
  - **虚拟文件沙盒（`/workspace`）**：实时预览读写产生的文本、JSON、CSV 与 SQLite `.db` 表结构。
  - **新手报错人话翻译卡**：自动识别语法、缩进、类型、递归超限（`RecursionError`）、SQLite 语法/主键约束等常见异常，给出直白中文排查提示。
- **高质感启动屏 & 进度备份**：纯 CSS + SVG 玻璃拟态启动动画（与真实 Pyodide 加载进度联动），并支持一键导出 / 导入 JSON 学习进度。

### 2. 网络服务器与通信协议全景交互图谱（`network.html`）
- **Obsidian Liquid Glass 液态玻璃美学界面**：低发光深色画布 + 柔光聚焦玻璃透镜，无框架套框架压迫感，支持三段渐进披露（`① 核心直觉`、`② 动手实验`、`③ 速查与延伸`）与完整键盘快捷键（`1`/`2`/`3`、`←`/`→`、`M`、`Esc`、`/`）。
- **13 章因果链条 · 4 幕完整贯通**：从物理层与网线、IP/子网/NAT、DNS 递归解析、TCP/UDP 与三次握手、TLS 加密与证书、HTTP/1.1→HTTP/3 演进、WebSocket/SSE 实时通信、Web 服务器与反向代理（Nginx/CDN）、安全边界与认证，直至线上性能排查。
- **互动实操与安全排障**：内置 **12 个可交互协议实验室**、**12 类网络与应用隐私泄露排查指南**（涵盖 DNS 泄露、WebRTC 泄露、IPv6 泄露、SNI 明文、Referer 泄露、ARP 欺骗等）、**10 个高频实战 FAQ** 与 **20 道即时测验题**。

---

## Pyodide 静态自托管架构（免外部 CDN 超时）

本项目将 Pyodide v0.26.4 核心运行时与 `sqlite3` 静态包直接内置于 `pyodide-cdn/`（总计 **14.53 MiB**，最大单文件 `pyodide.asm.wasm` 为 **9.62 MiB**，符合 Cloudflare Pages 单文件 ≤ 25 MiB 限制）：

- `pyodide-cdn/pyodide.js`
- `pyodide-cdn/pyodide-lock.json`
- `pyodide-cdn/pyodide.asm.js`
- `pyodide-cdn/pyodide.asm.wasm`
- `pyodide-cdn/python_stdlib.zip`
- `pyodide-cdn/sqlite3-1.0.0.zip`

`src/engine/pyodideWorker.js` 默认**第一优先直连同源 `本站自托管节点`**（`./pyodide-cdn/`），并配合 `_headers` 开启 1 年不可变边缘缓存（`Cache-Control: public, max-age=31536000, immutable`）；仅当自托管节点不可用时，才会自动降级竞速外部 CDN 镜像（Fastly / unpkg / jsDelivr / Gcore）。

---

## 本地运行

无需安装任何 `npm` 依赖（仅需 Node.js 18+）：

```bash
node server.mjs
```

启动后访问：
- Python 学习工作台：`http://127.0.0.1:4173/`
- 网络服务器与协议图谱：`http://127.0.0.1:4173/network.html`
- 启动加载屏预览模式：`http://127.0.0.1:4173/?splash=preview`

---

## Cloudflare Pages 部署说明

本项目为纯静态站点，推荐直接通过 **GitHub → Cloudflare Pages** 自动部署：

1. 在 Cloudflare Dashboard 进入 **Workers & Pages → Create → Pages → Connect to Git**，选择本仓库 `Nora-sakura/python-step-lab`。
2. 构建配置保持最简：
   - **Production branch**：`main`
   - **Framework preset**：`None`
   - **Build command**：留空
   - **Build output directory**：`/`（或 `.`）
3. 部署完成后，在项目的 **Custom domains** 绑定自定义域名（例如 `lab.selunely.com`），Cloudflare 会自动配置 DNS CNAME 与 HTTPS 证书，同时应用根目录 `_headers` 中的 WASM 长期边缘缓存策略。

---

## 项目目录概览

```text
python-step-lab/
├── index.html                 # Python 交互式学习工作台入口
├── network.html               # 网络服务器与通信协议全景交互图谱
├── server.mjs                 # 零依赖本地静态开发服务器（支持 .wasm / .zip MIME）
├── _headers                   # Cloudflare Pages 安全头与 Pyodide 长期缓存配置
├── pyodide-cdn/               # 自托管 Pyodide v0.26.4 核心静态资源与 sqlite3 包
└── src/
    ├── app.js                 # 工作台主控与 Playground / 进度备份调度
    ├── network.js             # 网络协议图谱交互引擎与 12 个协议实验室
    ├── components/            # 启动屏、编辑器、变量监视器、终端与网络图谱章节数据
    ├── data/curriculum/       # 38 模块 114 节结构化课程与自动判题规则
    ├── engine/                # Pyodide Web Worker、主线程调度器与报错人话翻译层
    └── styles/                # 工作台与 Obsidian Liquid Glass 样式表
```
