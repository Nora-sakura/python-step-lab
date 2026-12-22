/**
 * 模块 32：精准查询与筛选排序（32.1 – 32.3）
 * 数据库与 SQL 实战大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行，原生 Pyodide sqlite3 兼容
 */

export const module32 = {
  id: 'module-32',
  order: 32,
  title: '模块 32：精准查询与筛选排序',
  summary: '掌握 SELECT 指定列查询（fetchall vs fetchone）、WHERE 条件与 LIKE 模糊搜索，以及 ORDER BY 排序和 LIMIT 排行榜分页。',
  lessons: [
    {
      id: '32-1',
      moduleId: 'module-32',
      code: '32.1',
      title: '查询数据 SELECT（fetchall 一网打尽 vs fetchone 逐条抓）',
      coreConcept:
        'SELECT * 会搬出所有列，而在真实项目里更推荐写出具体列名（如 SELECT name, score）按需取材。查完后 fetchone() 像书签一样只取当前第 1 条并往后挪一格，fetchall() 则把剩下的全部取成列表！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE scores (id INTEGER PRIMARY KEY, name TEXT, score INTEGER)")',
        'cur.executemany(',
        '    "INSERT INTO scores VALUES (?, ?, ?)",',
        '    [(1, "阿明", 85), (2, "小雪", 96), (3, "大壮", 78)],',
        ')',
        'conn.commit()',
        'cur.execute("SELECT name, score FROM scores")',
        'first_row = cur.fetchone()',
        'rest_rows = cur.fetchall()',
        'print("第 1 条：", first_row)',
        'print("剩余记录：", rest_rows)',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3 标准库。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '打开内存数据库。' },
        { line: 4, text: '创建游标 cur。' },
        { line: 5, text: '建立成绩表 scores。' },
        { line: 6, text: '批量准备 3 名同学的成绩数据。' },
        { line: 7, text: '用问号占位符安全写入。' },
        { line: 8, text: '写入阿明、小雪、大壮 3 条记录。' },
        { line: 9, text: '结束 executemany 调用。' },
        { line: 10, text: '提交保存。' },
        { line: 11, text: '按需查询：只取 name 和 score 两列（省去不需要的 id 列）。' },
        { line: 12, text: 'fetchone() 从游标当前位置取出第 1 条元组 (\'阿明\', 85)，并把书签移向下一条。' },
        { line: 13, text: 'fetchall() 把书签后面剩余的 2 条记录一次性取成列表！' },
        { line: 14, text: '打印第 1 条记录。' },
        { line: 15, text: '打印剩余的 2 条记录。' },
        { line: 16, text: '关闭数据库连接。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧变量监视器里的 first_row 和 rest_rows，确认 fetchone() 取走第一条后，紧接着的 fetchall() 不会重复取到“阿明”！试着再多调用一次 cur.fetchone()，看取空时会返回什么。',
        observeQuestion:
          '如果表里有 20 列，但页面只需要展示商品名称和价格，为什么写 SELECT name, price 比写 SELECT * 更好？',
      },
      challenge: {
        title: '按需查询电影榜单（只取片名与评分）',
        scenario:
          '已建好电影表 movies(id, title, rating) 并写入 3 部高分电影。请只查询 title 和 rating 两列（不要写 SELECT *），先用 cur.fetchone() 打印第 1 部电影元组，再用 cur.fetchall() 打印其余电影列表。',
        requirements: [
          '使用 SELECT title, rating FROM movies 按需查两列（不使用 SELECT *）',
          '依次调用 cur.fetchone() 与 cur.fetchall() 并各打印 1 行',
          '第 1 行输出 (\'星际穿越\', 9.4)，第 2 行输出 [(\'疯狂动物城\', 9.2), (\'寻梦环游记\', 9.1)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT, rating REAL)")',
          'cur.executemany(',
          '    "INSERT INTO movies VALUES (?, ?, ?)",',
          '    [(1, "星际穿越", 9.4), (2, "疯狂动物城", 9.2), (3, "寻梦环游记", 9.1)],',
          ')',
          '# 只查询 title, rating 两列，先 print(cur.fetchone()) 再 print(cur.fetchall())',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          '查询语句写：cur.execute("SELECT title, rating FROM movies")。',
          '先打印第 1 条：print(cur.fetchone())。',
          '再打印其余全部：print(cur.fetchall())。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE movies (id INTEGER PRIMARY KEY, title TEXT, rating REAL)")',
          'cur.executemany(',
          '    "INSERT INTO movies VALUES (?, ?, ?)",',
          '    [(1, "星际穿越", 9.4), (2, "疯狂动物城", 9.2), (3, "寻梦环游记", 9.1)],',
          ')',
          'cur.execute("SELECT title, rating FROM movies")',
          'print(cur.fetchone())',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const hasExplicitSelect = /SELECT\s+title\s*,\s*rating\s+FROM\s+movies/i.test(code);
          const noSelectStar = !/SELECT\s+\*/i.test(code);
          const structOk =
            hasExplicitSelect &&
            noSelectStar &&
            calls.includes('fetchone') &&
            calls.includes('fetchall');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "('星际穿越', 9.4)" &&
            lines[1].trim() === "[('疯狂动物城', 9.2), ('寻梦环游记', 9.1)]";

          const checks = [
            {
              label: '使用 SELECT title, rating 按需查询，并结合 fetchone() 与 fetchall()',
              passed: structOk,
              detail: structOk
                ? '按需取列与游标读取用法非常规范！'
                : '请明确写出 SELECT title, rating FROM movies（不要 SELECT *），再先后调用 fetchone() 和 fetchall()。',
            },
            {
              label: '两行输出与预期电影元组/列表完全一致',
              passed: outOk,
              detail: outOk
                ? '首条记录与剩余记录全部精准查出！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经分清了 SELECT 指定列以及 fetchone / fetchall 的游标行为！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '32-2',
      moduleId: 'module-32',
      code: '32.2',
      title: '条件筛选 WHERE 与模糊搜索 LIKE',
      coreConcept:
        'WHERE 就像网购筛选栏，用 >=、AND、OR 精准过滤满足条件的记录；只记得名字里某几个关键词时，用 LIKE \'%关键词%\' 就能模糊搜出所有包含它的记录（% 代表“前后任意文字”）。',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE items (id INTEGER PRIMARY KEY, name TEXT, price INTEGER, stock INTEGER)")',
        'rows = [',
        '    (1, "Python 编程书", 59, 12),',
        '    (2, "Python 鼠标垫", 25, 0),',
        '    (3, "机械键盘", 299, 8),',
        '    (4, "SQL 实战手册", 68, 5),',
        ']',
        'cur.executemany("INSERT INTO items VALUES (?, ?, ?, ?)", rows)',
        'cur.execute("SELECT name, price FROM items WHERE price >= 50 AND stock > 0")',
        'print("高价有货：", cur.fetchall())',
        'cur.execute("SELECT name FROM items WHERE name LIKE ?", ("%Python%",))',
        'print("含 Python：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '创建内存数据库。' },
        { line: 4, text: '创建游标。' },
        { line: 5, text: '建立商品表 items（含编号、名称、价格、库存）。' },
        { line: 6, text: '准备 4 件测试商品。' },
        { line: 7, text: '第 1 件：价格 59，有货（12 件）。' },
        { line: 8, text: '第 2 件：价格 25，已售罄（0 件）。' },
        { line: 9, text: '第 3 件：价格 299，有货（8 件）。' },
        { line: 10, text: '第 4 件：价格 68，有货（5 件）。' },
        { line: 11, text: '结束商品列表。' },
        { line: 12, text: '批量插入 4 件商品。' },
        { line: 13, text: '多条件筛选：同时满足价格 >= 50 且库存 > 0（用 AND 连接两个条件）。' },
        { line: 14, text: '打印满足条件的 3 件高价有货商品。' },
        { line: 15, text: '模糊搜索：用 LIKE ? 搭配 ("%Python%",) 查找名称里包含 Python 的商品（单元素元组末尾必须带逗号）。' },
        { line: 16, text: '打印包含 Python 的 2 件商品。' },
        { line: 17, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '把第 13 行的 AND 改成 OR 跑一次，观察查出来的记录条数如何立刻增加；再把第 15 行的 "%Python%" 改成 "%手册"（只在左边加 %）试试看。',
        observeQuestion:
          '为什么第 15 行传参要写成 ("%Python%",) 而不是 ("%Python%")？少写那个逗号在 Python 里会变成什么类型？',
      },
      challenge: {
        title: '课程商城双条件筛选与关键词搜索',
        scenario:
          '已预置课程表 courses(id, title, price, rating)。请用 SQL 完成两次查询并分别打印 cur.fetchall()：① 用 WHERE 和 AND 筛选 price <= 150 且 rating >= 4.8 的 (title, price)；② 用 WHERE title LIKE ? 模糊搜索标题含 "Python" 的 (title,)。',
        requirements: [
          '第 1 次查询使用 WHERE 与 AND 筛选 price <= 150 且 rating >= 4.8',
          '第 2 次查询使用 LIKE 进行关键词模糊搜索',
          '第 1 行输出 [(\'Python 零基础\', 99), (\'SQL 数据库入门\', 129)]，第 2 行输出 [(\'Python 零基础\',), (\'Python 数据分析\',)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, price INTEGER, rating REAL)")',
          'cur.executemany("INSERT INTO courses VALUES (?, ?, ?, ?)", [',
          '    (1, "Python 零基础", 99, 4.9),',
          '    (2, "Python 数据分析", 199, 4.8),',
          '    (3, "Excel 办公技巧", 79, 4.6),',
          '    (4, "SQL 数据库入门", 129, 4.9),',
          '])',
          '# 1. 查询 price <= 150 且 rating >= 4.8 的 title, price 并打印',
          '# 2. 模糊搜索标题包含 Python 的 title 并打印',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          '第 1 条查询：cur.execute("SELECT title, price FROM courses WHERE price <= 150 AND rating >= 4.8")，紧接着 print(cur.fetchall())。',
          '第 2 条查询：cur.execute("SELECT title FROM courses WHERE title LIKE ?", ("%Python%",))，紧接着 print(cur.fetchall())。',
          '注意单个参数的元组一定要写末尾逗号：("%Python%",)。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE courses (id INTEGER PRIMARY KEY, title TEXT, price INTEGER, rating REAL)")',
          'cur.executemany("INSERT INTO courses VALUES (?, ?, ?, ?)", [',
          '    (1, "Python 零基础", 99, 4.9),',
          '    (2, "Python 数据分析", 199, 4.8),',
          '    (3, "Excel 办公技巧", 79, 4.6),',
          '    (4, "SQL 数据库入门", 129, 4.9),',
          '])',
          'cur.execute("SELECT title, price FROM courses WHERE price <= 150 AND rating >= 4.8")',
          'print(cur.fetchall())',
          'cur.execute("SELECT title FROM courses WHERE title LIKE ?", ("%Python%",))',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines }) => {
          const structOk =
            /WHERE\b/i.test(code) &&
            /\bAND\b/i.test(code) &&
            /\bLIKE\b/i.test(code);
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "[('Python 零基础', 99), ('SQL 数据库入门', 129)]" &&
            lines[1].trim() === "[('Python 零基础',), ('Python 数据分析',)]";

          const checks = [
            {
              label: '使用 SQL 的 WHERE、AND 与 LIKE 完成精准筛选与模糊查找',
              passed: structOk,
              detail: structOk
                ? 'WHERE 多条件与 LIKE 模糊搜索 SQL 规范准确！'
                : '请在 SQL 查询中分别使用 WHERE ... AND ... 以及 LIKE 模糊匹配。',
            },
            {
              label: '两次查询结果均与预期课程列表完全一致',
              passed: outOk,
              detail: outOk
                ? '两次筛选与搜索结果全部精准命中！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经会像真实电商后台一样做多条件筛选和关键词搜索了！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '32-3',
      moduleId: 'module-32',
      code: '32.3',
      title: '排序与分页 ORDER BY / LIMIT（秒出排行榜）',
      coreConcept:
        '想做“销量前 3 名”或“价格最便宜前 5 件”，不必把整张表拉进 Python 再排序！在 SQL 末尾直接加上 ORDER BY 列名 DESC（降序，升序写 ASC）和 LIMIT N，数据库瞬间排好队只把前 N 名交给你！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE players (name TEXT, score INTEGER)")',
        'cur.executemany(',
        '    "INSERT INTO players VALUES (?, ?)",',
        '    [("阿强", 320), ("小美", 580), ("老王", 450), ("安琪", 610), ("大伟", 290)],',
        ')',
        'cur.execute("SELECT name, score FROM players ORDER BY score DESC LIMIT 3")',
        'print("前三名榜单：", cur.fetchall())',
        'cur.execute("SELECT name, score FROM players ORDER BY score ASC LIMIT 2")',
        'print("最低分两位：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '创建内存数据库。' },
        { line: 4, text: '创建游标。' },
        { line: 5, text: '建玩家积分表 players。' },
        { line: 6, text: '批量插入 5 名玩家的分数。' },
        { line: 7, text: '安全问号占位符。' },
        { line: 8, text: '5 名乱序玩家与积分。' },
        { line: 9, text: '结束批量写入。' },
        { line: 10, text: '按 score 从高到低排序（DESC），并只截取前 3 名（LIMIT 3）。' },
        { line: 11, text: '打印前三名榜单：[(\'安琪\', 610), (\'小美\', 580), (\'老王\', 450)]。' },
        { line: 12, text: '按 score 从低到高排序（ASC），只截取前 2 名（LIMIT 2）。' },
        { line: 13, text: '打印分数最低的两位：[(\'大伟\', 290), (\'阿强\', 320)]。' },
        { line: 14, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '把第 10 行的 LIMIT 3 改成 LIMIT 2 OFFSET 1 再运行，观察它如何跳过第 1 名“安琪”、精准取出第 2～3 名（这就是网站“翻到第 2 页”的底层秘密！）。',
        observeQuestion:
          '如果数据库里有 100 万条商品记录，只在页面展示销量前 10 名，在 SQL 里加 ORDER BY ... LIMIT 10 相比把 100 万条全读回 Python 再排序有什么优势？',
      },
      challenge: {
        title: '生成商品畅销榜与平价榜',
        scenario:
          '已预置商品表 goods(name, price, sales)。请用 SQL 的 ORDER BY 与 LIMIT 完成两次榜单查询并分别打印（禁止用 Python 的 .sort() 或 sorted() 偷懒）：① 按销量 sales 降序取前 2 名的 (name, sales)；② 按价格 price 升序取最便宜前 3 件的 (name, price)。',
        requirements: [
          '使用 SQL 的 ORDER BY（含 DESC）与 LIMIT 排序截断，不调用 Python 的 .sort() / sorted()',
          '第 1 行输出 [(\'笔记本\', 340), (\'保温瓶\', 210)]',
          '第 2 行输出 [(\'笔记本\', 18), (\'咖啡杯\', 39), (\'帆布包\', 49)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE goods (name TEXT, price INTEGER, sales INTEGER)")',
          'cur.executemany("INSERT INTO goods VALUES (?, ?, ?)", [',
          '    ("咖啡杯", 39, 120),',
          '    ("台灯", 129, 85),',
          '    ("笔记本", 18, 340),',
          '    ("保温瓶", 89, 210),',
          '    ("帆布包", 49, 160),',
          '])',
          '# 1. 按 sales 降序取前 2 名的 (name, sales) 并打印',
          '# 2. 按 price 升序取前 3 名的 (name, price) 并打印',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          '畅销榜：cur.execute("SELECT name, sales FROM goods ORDER BY sales DESC LIMIT 2")，紧接着 print(cur.fetchall())。',
          '平价榜：cur.execute("SELECT name, price FROM goods ORDER BY price ASC LIMIT 3")，紧接着 print(cur.fetchall())。',
          '升序 ASC 默认可省，但显式写出 ORDER BY price ASC 更易读。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE goods (name TEXT, price INTEGER, sales INTEGER)")',
          'cur.executemany("INSERT INTO goods VALUES (?, ?, ?)", [',
          '    ("咖啡杯", 39, 120),',
          '    ("台灯", 129, 85),',
          '    ("笔记本", 18, 340),',
          '    ("保温瓶", 89, 210),',
          '    ("帆布包", 49, 160),',
          '])',
          'cur.execute("SELECT name, sales FROM goods ORDER BY sales DESC LIMIT 2")',
          'print(cur.fetchall())',
          'cur.execute("SELECT name, price FROM goods ORDER BY price ASC LIMIT 3")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const noPySort = !calls.includes('sort') && !calls.includes('sorted');
          const structOk =
            /ORDER\s+BY/i.test(code) &&
            /\bDESC\b/i.test(code) &&
            /\bLIMIT\b/i.test(code) &&
            noPySort;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "[('笔记本', 340), ('保温瓶', 210)]" &&
            lines[1].trim() === "[('笔记本', 18), ('咖啡杯', 39), ('帆布包', 49)]";

          const checks = [
            {
              label: '使用 SQL ORDER BY (DESC) 与 LIMIT 生成榜单（未使用 Python sort/sorted）',
              passed: structOk,
              detail: structOk
                ? '数据库层排序分页写法简洁高效！'
                : '请在 SQL 语句中使用 ORDER BY ... DESC/ASC LIMIT N，不要拉回 Python 用 sort/sorted 排序。',
            },
            {
              label: '畅销榜与平价榜两行输出完全精准',
              passed: outOk,
              detail: outOk
                ? '两个商品排行榜全部精准命中！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 32！精准查询、筛选搜索与排行榜分页三大高频 SQL 技能已全部拿下！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
