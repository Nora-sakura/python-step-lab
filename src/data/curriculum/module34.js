/**
 * 模块 34：多表关联与小型管理系统实战（34.1 – 34.3）
 * 数据库与 SQL 实战大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行，原生 Pyodide sqlite3 兼容
 */

export const module34 = {
  id: 'module-34',
  order: 34,
  title: '模块 34：多表关联与库存管理系统实战',
  summary: '理解为什么要拆表关联，学会用 INNER JOIN 跨表联查，并联动 /workspace/shop.db 打造真实落盘的迷你库存管理器。',
  lessons: [
    {
      id: '34-1',
      moduleId: 'module-34',
      code: '34.1',
      title: '为什么拆成两张表（用户表 + 订单表与 user_id 关联）',
      coreConcept:
        '如果把顾客姓名和城市直接抄在每笔订单里，老顾客下 100 单就得抄 100 遍，改地址还得改 100 处！把数据拆成「用户表」和「订单表」，订单里只存一个短短的 user_id 指向用户表，省空间又绝不混乱！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT, city TEXT)")',
        'cur.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, item TEXT, amount INTEGER)")',
        'cur.executemany("INSERT INTO users VALUES (?, ?, ?)", [(1, "林林", "上海"), (2, "阿杰", "北京")])',
        'cur.executemany(',
        '    "INSERT INTO orders VALUES (?, ?, ?, ?)",',
        '    [(101, 1, "耳机", 199), (102, 1, "鼠标", 89), (103, 2, "键盘", 299)],',
        ')',
        'cur.execute("SELECT item, amount FROM orders WHERE user_id = ?", (1,))',
        'print("1 号用户的全部订单：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '打开内存数据库。' },
        { line: 4, text: '创建游标。' },
        { line: 5, text: '第 1 张表 users：专门保存顾客基本信息，每人只存 1 行。' },
        { line: 6, text: '第 2 张表 orders：每笔订单只存一个关联编号 user_id 指向 users.id！' },
        { line: 7, text: '写入两位顾客：1 号林林（上海）、2 号阿杰（北京）。' },
        { line: 8, text: '批量写入 3 笔订单。' },
        { line: 9, text: '问号占位符安全写入。' },
        { line: 10, text: '101 和 102 号订单的 user_id 都是 1（都归林林），103 号归 2 号阿杰。' },
        { line: 11, text: '结束批量插入。' },
        { line: 12, text: '凭 user_id = 1 精准查出林林名下的全部订单。' },
        { line: 13, text: '打印结果：[(\'耳机\', 199), (\'鼠标\', 89)]。' },
        { line: 14, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '试着在执行查询前加一句 cur.execute("UPDATE users SET city = \'杭州\' WHERE id = 1")：你看，林林搬家只需改 users 表里的 1 行，orders 表里无论她下过多少笔订单都完全不用动！',
        observeQuestion:
          '如果把作者和图书拆成两张表，一本书的记录里应该存一个什么关联列来指向作者表？',
      },
      challenge: {
        title: '建立作者表与图书表并按 author_id 关联查询',
        scenario:
          '请建立两张关联表：authors(id INTEGER PRIMARY KEY, name TEXT) 和 books(id INTEGER PRIMARY KEY, author_id INTEGER, title TEXT)。写入 2 位作者 (1, "刘慈欣")、(2, "余华") 与 3 本书 (101, 1, "三体")、(102, 1, "流浪地球")、(103, 2, "活着")，查询并打印 1 号作者的所有书名。',
        requirements: [
          '分别创建 authors 与 books 两张表，books 通过 author_id 关联作者',
          '查询 author_id = 1 的全部 title 并打印',
          '输出 [(\'三体\',), (\'流浪地球\',)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          '# 1. 建表 authors(id, name) 和 books(id, author_id, title)',
          '# 2. 写入 2 位作者和 3 本书',
          '# 3. 查询 author_id = 1 的书名 title 并 print(cur.fetchall())',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          '建两张表：CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT) 与 CREATE TABLE books (id INTEGER PRIMARY KEY, author_id INTEGER, title TEXT)。',
          '写入数据：authors 写 (1, "刘慈欣")、(2, "余华")；books 写 (101, 1, "三体")、(102, 1, "流浪地球")、(103, 2, "活着")。',
          '查询打印：cur.execute("SELECT title FROM books WHERE author_id = ?", (1,)) 和 print(cur.fetchall())。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE authors (id INTEGER PRIMARY KEY, name TEXT)")',
          'cur.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, author_id INTEGER, title TEXT)")',
          'cur.executemany("INSERT INTO authors VALUES (?, ?)", [(1, "刘慈欣"), (2, "余华")])',
          'cur.executemany("INSERT INTO books VALUES (?, ?, ?)", [(101, 1, "三体"), (102, 1, "流浪地球"), (103, 2, "活着")])',
          'cur.execute("SELECT title FROM books WHERE author_id = ?", (1,))',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines }) => {
          const structOk =
            /CREATE\s+TABLE\s+authors\b/i.test(code) &&
            /CREATE\s+TABLE\s+books\b/i.test(code) &&
            /\bauthor_id\b/i.test(code);
          const outOk =
            lines.length === 1 && lines[0].trim() === "[('三体',), ('流浪地球',)]";

          const checks = [
            {
              label: '建立 authors 与 books 两张表并用 author_id 关联',
              passed: structOk,
              detail: structOk
                ? '双表拆分与外键关联字段设计清晰！'
                : '请分别建立 authors 和 books 两张表，并通过 author_id 关联查询。',
            },
            {
              label: '查询 1 号作者书名输出 [(\'三体\',), (\'流浪地球\',)]',
              passed: outOk,
              detail: outOk
                ? '1 号作者的两本代表作全部准确查出！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经理解了关系型数据库“拆表防冗余、靠 ID 关联”的核心设计哲学！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '34-2',
      moduleId: 'module-34',
      code: '34.2',
      title: '多表联查 INNER JOIN（把两张表横向拼起来查）',
      coreConcept:
        '把用户表和订单表拆开后，展示订单清单时想一眼看到“谁买了什么、花了多少钱”，就用 INNER JOIN！只要写明 ON orders.user_id = users.id，数据库就会自动把编号对得上的两行横向拼成一条完整结果！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE users (id INTEGER PRIMARY KEY, name TEXT)")',
        'cur.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, user_id INTEGER, item TEXT, amount INTEGER)")',
        'cur.executemany("INSERT INTO users VALUES (?, ?)", [(1, "林林"), (2, "阿杰")])',
        'cur.executemany(',
        '    "INSERT INTO orders VALUES (?, ?, ?, ?)",',
        '    [(101, 1, "耳机", 199), (102, 2, "键盘", 299), (103, 1, "鼠标", 89)],',
        ')',
        'cur.execute("""',
        'SELECT users.name, orders.item, orders.amount',
        'FROM orders',
        'INNER JOIN users ON orders.user_id = users.id',
        'ORDER BY orders.id ASC',
        '""")',
        'print("订单明细：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '连接内存数据库。' },
        { line: 4, text: '创建游标。' },
        { line: 5, text: '建用户表 users。' },
        { line: 6, text: '建订单表 orders。' },
        { line: 7, text: '写入两位顾客。' },
        { line: 8, text: '批量写入 3 笔订单。' },
        { line: 9, text: '问号占位符。' },
        { line: 10, text: '101/103 属于 1 号林林，102 属于 2 号阿杰。' },
        { line: 11, text: '结束写入。' },
        { line: 12, text: '开始多表联查 SQL。' },
        { line: 13, text: '从两张表各取需要的列：users.name（谁）+ orders.item（买了啥）+ orders.amount（花了多少）。' },
        { line: 14, text: '以 orders 订单表为主表出发。' },
        { line: 15, text: '核心拼接指令：INNER JOIN users ON orders.user_id = users.id，按编号精准配对！' },
        { line: 16, text: '按订单号从小到大排序。' },
        { line: 17, text: '结束 SQL 字符串。' },
        { line: 18, text: '打印拼好的完整明细：[(\'林林\', \'耳机\', 199), (\'阿杰\', \'键盘\', 299), (\'林林\', \'鼠标\', 89)]。' },
        { line: 19, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '试着在 ORDER BY 前面加一行 WHERE orders.amount >= 100 跑一次：你看，联表之后依然可以像单表一样自由配合 WHERE 筛选和 ORDER BY 排序！',
        observeQuestion:
          '写多表联查时，为什么我们要写 users.name 和 orders.id 这样带“表名.列名”的写法，而不是只写 id？',
      },
      challenge: {
        title: '联查学生姓名与各科成绩排名',
        scenario:
          '已预置学生表 students(id, name) 和成绩表 scores(id, student_id, subject, score)。请用 INNER JOIN 按 scores.student_id = students.id 把两张表拼在一起，查出 (students.name, scores.subject, scores.score)，按成绩 scores.score DESC 降序排列并打印。',
        requirements: [
          '使用 INNER JOIN ... ON 关联 students 与 scores 两张表',
          '按 scores.score DESC 降序排列',
          '输出 [(\'小明\', \'数学\', 95), (\'小明\', \'英语\', 91), (\'小红\', \'数学\', 88)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT)")',
          'cur.execute("CREATE TABLE scores (id INTEGER PRIMARY KEY, student_id INTEGER, subject TEXT, score INTEGER)")',
          'cur.executemany("INSERT INTO students VALUES (?, ?)", [(1, "小明"), (2, "小红")])',
          'cur.executemany("INSERT INTO scores VALUES (?, ?, ?, ?)", [(1, 1, "数学", 95), (2, 2, "数学", 88), (3, 1, "英语", 91)])',
          '# 用 INNER JOIN 联查 (students.name, scores.subject, scores.score) 按分数降序打印',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          'SELECT 列：SELECT students.name, scores.subject, scores.score FROM scores。',
          '联表条件：INNER JOIN students ON scores.student_id = students.id。',
          '加上排序：ORDER BY scores.score DESC，最后 print(cur.fetchall())。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT)")',
          'cur.execute("CREATE TABLE scores (id INTEGER PRIMARY KEY, student_id INTEGER, subject TEXT, score INTEGER)")',
          'cur.executemany("INSERT INTO students VALUES (?, ?)", [(1, "小明"), (2, "小红")])',
          'cur.executemany("INSERT INTO scores VALUES (?, ?, ?, ?)", [(1, 1, "数学", 95), (2, 2, "数学", 88), (3, 1, "英语", 91)])',
          'cur.execute("""',
          'SELECT students.name, scores.subject, scores.score',
          'FROM scores',
          'INNER JOIN students ON scores.student_id = students.id',
          'ORDER BY scores.score DESC',
          '""")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines }) => {
          const structOk =
            /INNER\s+JOIN/i.test(code) &&
            /\bON\b/i.test(code) &&
            /ORDER\s+BY/i.test(code);
          const outOk =
            lines.length === 1 &&
            lines[0].trim() === "[('小明', '数学', 95), ('小明', '英语', 91), ('小红', '数学', 88)]";

          const checks = [
            {
              label: '使用 INNER JOIN ... ON 与 ORDER BY 完成双表联查',
              passed: structOk,
              detail: structOk
                ? '标准 INNER JOIN 跨表联查写法规范！'
                : '请使用 INNER JOIN ... ON 关联两张表并按 scores.score DESC 排序。',
            },
            {
              label: '输出完整联查成绩榜 [(\'小明\', \'数学\', 95), (\'小明\', \'英语\', 91), (\'小红\', \'数学\', 88)]',
              passed: outOk,
              detail: outOk
                ? '学生姓名、科目与分数完美拼接排序！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！INNER JOIN 是多表数据库开发最核心的一招，你已经顺利攻克！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '34-3',
      moduleId: 'module-34',
      code: '34.3',
      title: '实战：迷你库存数据库管理器（联动 /workspace/shop.db）',
      coreConcept:
        '把连接路径从 ":memory:" 换成真实文件路径 "/workspace/shop.db"，SQLite 就会把整座数据库保存成一个实实在在的文件！结合建表、改库存、低库存预警和分类汇总，就能打造一个真正落盘的迷你库存系统！',
      exampleCode: [
        'import os',
        'import sqlite3',
        '',
        'DB = "/workspace/shop.db"',
        'if os.path.exists(DB):',
        '    os.remove(DB)',
        'conn = sqlite3.connect(DB)',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE stock (id INTEGER PRIMARY KEY, name TEXT, cat TEXT, qty INTEGER)")',
        'cur.executemany(',
        '    "INSERT INTO stock VALUES (?, ?, ?, ?)",',
        '    [(1, "牛奶", "饮品", 12), (2, "可乐", "饮品", 3), (3, "面包", "烘焙", 2), (4, "饼干", "烘焙", 15)],',
        ')',
        'cur.execute("UPDATE stock SET qty = qty + ? WHERE name = ?", (5, "面包"))',
        'conn.commit()',
        'cur.execute("SELECT name, qty FROM stock WHERE qty < 5")',
        'print("低库存预警：", cur.fetchall())',
        'cur.execute("SELECT cat, SUM(qty) FROM stock GROUP BY cat ORDER BY SUM(qty) DESC")',
        'print("分类总库存：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 os 模块用于检查/清理旧测试库文件。' },
        { line: 2, text: '导入 sqlite3 模块。' },
        { line: 3, text: '空行分隔。' },
        { line: 4, text: '把数据库文件路径定在虚拟工作区 /workspace/shop.db（运行后会出现在右侧文件沙盒！）。' },
        { line: 5, text: '为了方便重复点击运行做实验，先检查旧 shop.db 是否存在。' },
        { line: 6, text: '如果已存在则删掉重建，保证每次运行结果干净一致。' },
        { line: 7, text: '连接磁盘文件数据库 shop.db（不存在时 SQLite 会自动创建它）。' },
        { line: 8, text: '创建游标 cur。' },
        { line: 9, text: '建立库存表 stock（商品编号、名称、分类、库存数量）。' },
        { line: 10, text: '批量录入 4 种初始商品库存。' },
        { line: 11, text: '问号占位符安全写入。' },
        { line: 12, text: '初始库存：牛奶 12、可乐 3、面包 2、饼干 15。' },
        { line: 13, text: '结束批量写入。' },
        { line: 14, text: '给“面包”补货 +5 件（从 2 件涨到 7 件）。' },
        { line: 15, text: '提交事务，让全部数据正式写入磁盘文件 shop.db！' },
        { line: 16, text: '查询库存低于 5 件的低库存预警商品。' },
        { line: 17, text: '打印低库存预警：[(\'可乐\', 3)]（面包补完货已脱离预警）。' },
        { line: 18, text: '按分类统计总库存并从高到低排序。' },
        { line: 19, text: '打印分类总库存：[(\'烘焙\', 22), (\'饮品\', 15)]。' },
        { line: 20, text: '关闭数据库连接。' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」后立刻看右侧「虚拟文件沙盒 (Files)」：点击新生成的 shop.db 文件名，直接查看表名和记录条数摘要！再把第 14 行改成给“可乐”补货 10 件试试。',
        observeQuestion:
          '对比 ":memory:" 和 "/workspace/shop.db"：如果把第 5–6 行的删除旧库代码去掉并改用 CREATE TABLE IF NOT EXISTS，第二次打开 shop.db 时上次存的数据还在吗？',
      },
      challenge: {
        title: '封装 /workspace/shop.db 迷你库存管理器',
        scenario:
          '请操作真实文件库 /workspace/shop.db，补全 4 个库存管理函数：① add_item(cur, item_id, name, category, qty) 入库；② update_qty(cur, name, delta) 增减库存；③ low_stock(cur, threshold) 查 qty < threshold 的 (name, qty) 按 qty 升序；④ category_totals(cur) 用 GROUP BY category 返回 (category, SUM(qty)) 按总库存降序。',
        requirements: [
          '连接并生成磁盘文件 /workspace/shop.db，完成 4 个数据库操作函数',
          '第 1 行低库存预警输出 [(\'绿茶\', 2)]',
          '第 2 行分类总库存输出 [(\'零食\', 22), (\'饮品\', 12)]',
        ],
        starterCode: [
          'import os',
          'import sqlite3',
          '',
          'DB = "/workspace/shop.db"',
          'if os.path.exists(DB): os.remove(DB)',
          'conn = sqlite3.connect(DB)',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE inventory (id INTEGER PRIMARY KEY, name TEXT, category TEXT, qty INTEGER)")',
          '',
          'def add_item(cur, item_id, name, category, qty):',
          '    # 插入一条商品记录',
          '    pass',
          '',
          'def update_qty(cur, name, delta):',
          '    # 用 UPDATE 把指定商品的 qty 加上 delta',
          '    pass',
          '',
          'def low_stock(cur, threshold):',
          '    # 返回 qty < threshold 的 (name, qty) 列表（按 qty ASC）',
          '    return []',
          '',
          'def category_totals(cur):',
          '    # 返回按 category 分组的 (category, SUM(qty)) 列表（按 SUM(qty) DESC）',
          '    return []',
          '',
          'add_item(cur, 1, "咖啡", "饮品", 10)',
          'add_item(cur, 2, "绿茶", "饮品", 4)',
          'add_item(cur, 3, "薯片", "零食", 2)',
          'add_item(cur, 4, "坚果", "零食", 14)',
          'update_qty(cur, "绿茶", -2)',
          'update_qty(cur, "薯片", 6)',
          'conn.commit()',
          'print(low_stock(cur, 5))',
          'print(category_totals(cur))',
          'conn.close()',
        ].join('\n'),
        hints: [
          'add_item 写：cur.execute("INSERT INTO inventory VALUES (?, ?, ?, ?)", (item_id, name, category, qty))。',
          'update_qty 写：cur.execute("UPDATE inventory SET qty = qty + ? WHERE name = ?", (delta, name))。',
          'low_stock 用 WHERE qty < ? ORDER BY qty ASC；category_totals 用 GROUP BY category ORDER BY SUM(qty) DESC，记得 return cur.fetchall()。',
        ],
        solution: [
          'import os',
          'import sqlite3',
          '',
          'DB = "/workspace/shop.db"',
          'if os.path.exists(DB): os.remove(DB)',
          'conn = sqlite3.connect(DB)',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE inventory (id INTEGER PRIMARY KEY, name TEXT, category TEXT, qty INTEGER)")',
          '',
          'def add_item(cur, item_id, name, category, qty):',
          '    cur.execute("INSERT INTO inventory VALUES (?, ?, ?, ?)", (item_id, name, category, qty))',
          '',
          'def update_qty(cur, name, delta):',
          '    cur.execute("UPDATE inventory SET qty = qty + ? WHERE name = ?", (delta, name))',
          '',
          'def low_stock(cur, threshold):',
          '    cur.execute("SELECT name, qty FROM inventory WHERE qty < ? ORDER BY qty ASC", (threshold,))',
          '    return cur.fetchall()',
          '',
          'def category_totals(cur):',
          '    cur.execute("SELECT category, SUM(qty) FROM inventory GROUP BY category ORDER BY SUM(qty) DESC")',
          '    return cur.fetchall()',
          '',
          'add_item(cur, 1, "咖啡", "饮品", 10)',
          'add_item(cur, 2, "绿茶", "饮品", 4)',
          'add_item(cur, 3, "薯片", "零食", 2)',
          'add_item(cur, 4, "坚果", "零食", 14)',
          'update_qty(cur, "绿茶", -2)',
          'update_qty(cur, "薯片", 6)',
          'conn.commit()',
          'print(low_stock(cur, 5))',
          'print(category_totals(cur))',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, files, meta }) => {
          const defs = meta.funcDefs || [];
          const hasAllFns = ['add_item', 'update_qty', 'low_stock', 'category_totals'].every((fn) =>
            defs.includes(fn)
          );
          const hasSql =
            /INSERT\s+INTO\s+inventory/i.test(code) &&
            /UPDATE\s+inventory/i.test(code) &&
            /GROUP\s+BY\s+category/i.test(code);
          const hasDbFile = (files || []).some((f) => f.name === 'shop.db');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "[('绿茶', 2)]" &&
            lines[1].trim() === "[('零食', 22), ('饮品', 12)]";

          const checks = [
            {
              label: '封装全部 4 个库存管理函数（INSERT / UPDATE / 低库存查询 / GROUP BY 汇总）',
              passed: hasAllFns && hasSql,
              detail: hasAllFns && hasSql
                ? '四大库存 SQL 函数封装完整清晰！'
                : '请完整实现 add_item、update_qty、low_stock、category_totals 四个函数并执行真实 SQL。',
            },
            {
              label: '在虚拟文件沙盒中真实生成持久化数据库文件 /workspace/shop.db',
              passed: hasDbFile,
              detail: hasDbFile
                ? 'shop.db 已成功落盘并可在右侧文件沙盒预览！'
                : '请连接到 /workspace/shop.db 并调用 conn.commit() 让数据库文件真正落盘。',
            },
            {
              label: '低库存预警输出 [(\'绿茶\', 2)]，分类总库存输出 [(\'零食\', 22), (\'饮品\', 12)]',
              passed: outOk,
              detail: outOk
                ? '入库、调库存、低库存预警与分类汇总全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关整个「数据库与 SQL 实战」大分类（模块 31–34）！你已经具备独立搭建小型数据库后端的能力！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
