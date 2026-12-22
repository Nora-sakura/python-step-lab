/**
 * 模块 31：认识数据库与建表存数据（31.1 – 31.3）
 * 数据库与 SQL 实战大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行，原生 Pyodide sqlite3 兼容
 */

export const module31 = {
  id: 'module-31',
  order: 31,
  title: '模块 31：认识数据库与建表存数据',
  summary: '零门槛上手 Python 内置 sqlite3：学会连接内存数据库、创建带主键的数据表、提交保存与安全防注入批量写入。',
  lessons: [
    {
      id: '31-1',
      moduleId: 'module-31',
      code: '31.1',
      title: '连接 SQLite 与建表（表、列与主键 PRIMARY KEY）',
      coreConcept:
        '数据库就像一本能装百万行数据的超级表格本：每张「表」是一页表格，「列」是表头字段，PRIMARY KEY（主键）则是每行独一无二的“身份证号”。用 sqlite3.connect(":memory:") 可在内存中秒开一个零配置数据库！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("""',
        'CREATE TABLE students (',
        '    id INTEGER PRIMARY KEY,',
        '    name TEXT NOT NULL,',
        '    score INTEGER',
        ')',
        '""")',
        'cur.execute("SELECT name FROM sqlite_master WHERE type=\'table\'")',
        'print("当前已建表：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 Python 内置的轻量级数据库标准库 sqlite3（无需安装任何外部软件）。' },
        { line: 2, text: '空行分隔导入与建库代码。' },
        { line: 3, text: '连接一个纯内存数据库 ":memory:"，用来做实验又快又干净。' },
        { line: 4, text: '向连接要一支“操作笔”（游标 cursor），后面所有 SQL 命令都由它负责发送执行。' },
        { line: 5, text: '用三引号写一段多行 SQL 建表指令。' },
        { line: 6, text: 'CREATE TABLE students 表示创建一张名叫 students 的学生表。' },
        { line: 7, text: '第 1 列 id 是整数类型，PRIMARY KEY 表示它是主键（像身份证号一样绝不重复）。' },
        { line: 8, text: '第 2 列 name 是文本类型，NOT NULL 表示姓名必填、不能为空。' },
        { line: 9, text: '第 3 列 score 是整数类型，用来存放成绩。' },
        { line: 10, text: '右括号结束列定义。' },
        { line: 11, text: '结束三引号字符串并执行这条建表 SQL。' },
        { line: 12, text: '查询 SQLite 自带的总目录表 sqlite_master，确认 students 表已建好。' },
        { line: 13, text: '打印查到的表名列表：[(\'students\',)]。' },
        { line: 14, text: '用完数据库养成好习惯，关闭连接释放资源。' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」确认输出 [(\'students\',)]（首次运行会自动加载 SQLite 模块）。接着在第 9 行后面加逗号并新增一列 age INTEGER，或故意删掉第 7 行的逗号再点运行，体验右侧报错人话翻译卡的 SQL 语法诊断！',
        observeQuestion:
          '为什么每张表几乎都会设一个 PRIMARY KEY 主键列？如果两张表里有两个同名的“小明”，电脑靠什么区分他们？',
      },
      challenge: {
        title: '创建图书表 books 并核对表头列名',
        scenario:
          '请使用 sqlite3.connect(":memory:") 创建一张名为 books 的数据表，包含 3 个字段：id（INTEGER PRIMARY KEY）、title（TEXT NOT NULL）、price（REAL）。最后通过 PRAGMA table_info(books) 取出全部列名并打印。',
        requirements: [
          '导入 sqlite3 并使用 CREATE TABLE books (...) 建表，id 列须声明 PRIMARY KEY',
          '包含 id、title、price 三列（顺序一致）',
          '输出 [\'id\', \'title\', \'price\']',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          '# 执行 CREATE TABLE books 建表：id INTEGER PRIMARY KEY, title TEXT NOT NULL, price REAL',
          '',
          'cur.execute("PRAGMA table_info(books)")',
          'columns = [col[1] for col in cur.fetchall()]',
          'print(columns)',
          'conn.close()',
        ].join('\n'),
        hints: [
          '调用 cur.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT NOT NULL, price REAL)")。',
          '注意列名之间要用英文逗号分隔，最后一列后面不要多写逗号。',
          '保留 starterCode 底部的 PRAGMA table_info(books) 查询，它会自动打印出你建的所有列名。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("""',
          'CREATE TABLE books (',
          '    id INTEGER PRIMARY KEY,',
          '    title TEXT NOT NULL,',
          '    price REAL',
          ')',
          '""")',
          'cur.execute("PRAGMA table_info(books)")',
          'columns = [col[1] for col in cur.fetchall()]',
          'print(columns)',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const imports = meta.imports || [];
          const hasSqlCreate =
            /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?books\b/i.test(code) &&
            /PRIMARY\s+KEY/i.test(code);
          const structOk = imports.includes('sqlite3') && hasSqlCreate;
          const outOk =
            lines.length === 1 && lines[0].trim() === "['id', 'title', 'price']";

          const checks = [
            {
              label: '使用 sqlite3 与 CREATE TABLE books（含 PRIMARY KEY）建表',
              passed: structOk,
              detail: structOk
                ? 'SQL 建表与主键定义规范清晰！'
                : '请导入 sqlite3，并用 CREATE TABLE books (...) 为 id 声明 PRIMARY KEY。',
            },
            {
              label: '表头列名核对输出 [\'id\', \'title\', \'price\']',
              passed: outOk,
              detail: outOk
                ? '三列字段名称与顺序完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经建出了人生第一张真正的 SQLite 关系型数据表！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '31-2',
      moduleId: 'module-31',
      code: '31.2',
      title: '插入数据 INSERT INTO 与提交保存 commit()',
      coreConcept:
        '建好空白表后，用 INSERT INTO 表名 (列...) VALUES (值...) 往表里写入一条条真实记录。写完务必调用 conn.commit() 盖章确认保存——就像写文档按 Ctrl+S，不提交的话关掉连接改动就会白写！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE students (id INTEGER PRIMARY KEY, name TEXT, score INTEGER)")',
        'cur.execute("INSERT INTO students (id, name, score) VALUES (1, \'小明\', 92)")',
        'cur.execute("INSERT INTO students (id, name, score) VALUES (2, \'小红\', 88)")',
        'conn.commit()',
        'cur.execute("SELECT * FROM students")',
        'rows = cur.fetchall()',
        'print(f"已存入 {len(rows)} 条记录：{rows}")',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3 标准库。' },
        { line: 2, text: '空行分隔导入。' },
        { line: 3, text: '打开一个内存 SQLite 数据库。' },
        { line: 4, text: '获取游标 cur 用来执行 SQL。' },
        { line: 5, text: '建一张包含 id、name、score 三列的学生表。' },
        { line: 6, text: '插入第 1 条学生记录：id=1、姓名小明、分数 92（SQL 里文本要用单引号）。' },
        { line: 7, text: '插入第 2 条学生记录：id=2、姓名小红、分数 88。' },
        { line: 8, text: '提交事务（按下 Ctrl+S 正式落盘保存）。' },
        { line: 9, text: '查询表中全部记录验证是否已真正写入。' },
        { line: 10, text: '用 fetchall() 把查询结果取回成 Python 列表（每行是一个元组）。' },
        { line: 11, text: '打印总条数与所有记录。' },
        { line: 12, text: '关闭数据库连接。' },
      ],
      tweakTask: {
        instruction:
          '先点「单步跟踪」看第 10 行执行完后右侧 rows 变量的变化；再试着复制第 7 行并故意把 id 写成已经存在的 1 点运行，亲眼看看报错翻译卡如何精准拦截“主键重复 (sqlite3.IntegrityError)”！',
        observeQuestion:
          '为什么增删改（INSERT / UPDATE / DELETE）之后都要养成写 conn.commit() 的习惯，而单纯查询（SELECT）不用写？',
      },
      challenge: {
        title: '向商品表 products 写入 3 条商品记录并提交',
        scenario:
          '请建一张商品表 products(id INTEGER PRIMARY KEY, name TEXT, price INTEGER)，用 INSERT INTO 写入 3 条记录：(1, \'鼠标\', 89)、(2, \'键盘\', 199)、(3, \'耳机\', 159)，调用 conn.commit() 保存，再查出全部记录并打印。',
        requirements: [
          '建表 products 并用 INSERT INTO 插入上述 3 条商品记录',
          '调用 conn.commit() 提交保存',
          '打印结果为 [(1, \'鼠标\', 89), (2, \'键盘\', 199), (3, \'耳机\', 159)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER)")',
          '# 用 INSERT INTO 插入 3 条商品记录并调用 conn.commit()',
          '',
          'cur.execute("SELECT * FROM products")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        hints: [
          '每条插入类似：cur.execute("INSERT INTO products (id, name, price) VALUES (1, \'鼠标\', 89)")。',
          '依次写入 (2, \'键盘\', 199) 和 (3, \'耳机\', 159)。',
          '写完后别忘了调用 conn.commit()，再通过 SELECT * FROM products 打印。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER)")',
          'cur.execute("INSERT INTO products (id, name, price) VALUES (1, \'鼠标\', 89)")',
          'cur.execute("INSERT INTO products (id, name, price) VALUES (2, \'键盘\', 199)")',
          'cur.execute("INSERT INTO products (id, name, price) VALUES (3, \'耳机\', 159)")',
          'conn.commit()',
          'cur.execute("SELECT * FROM products")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const imports = meta.imports || [];
          const structOk =
            imports.includes('sqlite3') &&
            /INSERT\s+INTO\s+products/i.test(code) &&
            calls.includes('commit');
          const outOk =
            lines.length === 1 &&
            lines[0].trim() === "[(1, '鼠标', 89), (2, '键盘', 199), (3, '耳机', 159)]";

          const checks = [
            {
              label: '使用 INSERT INTO products 写入数据并调用 conn.commit()',
              passed: structOk,
              detail: structOk
                ? '写入与提交保存流程规范！'
                : '请用 INSERT INTO products 写入 3 条记录，并记得调用 conn.commit()。',
            },
            {
              label: '查询输出 [(1, \'鼠标\', 89), (2, \'键盘\', 199), (3, \'耳机\', 159)]',
              passed: outOk,
              detail: outOk
                ? '三条商品记录已准确存入并查回！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！插入与提交保存已经稳稳掌握。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '31-3',
      moduleId: 'module-31',
      code: '31.3',
      title: '批量插入 executemany 与 ? 防注入写法',
      coreConcept:
        '一次写入多条数据时，别傻傻循环写一堆 INSERT，也绝对禁止用 f-string 直接拼接用户输入进 SQL（否则恶意引号会触发“SQL 注入”删库风险）！用问号 ? 占位符 + executemany()，既快又彻底防注入！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price REAL)")',
        'data = [',
        '    (1, "Python 入门", 49.0),',
        '    (2, "算法图解", 59.5),',
        '    (3, "SQL 实战", 68.0),',
        ']',
        'cur.executemany("INSERT INTO books (id, title, price) VALUES (?, ?, ?)", data)',
        'conn.commit()',
        'cur.execute("SELECT * FROM books")',
        'print(f"安全批量写入 {len(cur.fetchall())} 本书！")',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3 标准库。' },
        { line: 2, text: '空行分隔导入。' },
        { line: 3, text: '创建内存数据库连接。' },
        { line: 4, text: '创建游标对象 cur。' },
        { line: 5, text: '建一张图书表 books。' },
        { line: 6, text: '把要批量写入的多条记录打包成一个“元组列表” data。' },
        { line: 7, text: '第 1 本书的数据元组，按列顺序对应 (id, title, price)。' },
        { line: 8, text: '第 2 本书的数据元组。' },
        { line: 9, text: '第 3 本书的数据元组。' },
        { line: 10, text: '结束列表定义。' },
        { line: 11, text: '核心安全写法：用 (?, ?, ?) 占坑，交给 executemany() 自动安全填值，绝不拼 SQL 字符串！' },
        { line: 12, text: '提交事务保存全部 3 条记录。' },
        { line: 13, text: '查出表内全部记录。' },
        { line: 14, text: '打印写入总本数：安全批量写入 3 本书！' },
        { line: 15, text: '关闭数据库连接。' },
      ],
      tweakTask: {
        instruction:
          '试着在 data 里多加一条带单引号的书名 (4, "Alice\'s Python", 72.0) 并把第 14 行改成打印 cur.fetchall()：你会发现用 ? 占位符时，文字里的单引号完全不会弄坏 SQL 语法！',
        observeQuestion:
          '如果不用 ? 占位符，而是手写 f"INSERT ... VALUES (\'{user_name}\')"，当坏人把名字填成 "\'); DROP TABLE books; --" 时会发生什么可怕后果？',
      },
      challenge: {
        title: '用 executemany 与 ? 占位符批量录入员工表',
        scenario:
          '请使用 cur.executemany() 和 (?, ?, ?) 占位符，将已给出的 4 条员工数据 staff 一次性安全写入 employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT) 表中，调用 conn.commit() 后查出全部记录并打印（禁止用 f-string 拼接 SQL）。',
        requirements: [
          '使用 cur.executemany() 与 (?, ?, ?) 占位符安全批量插入',
          '禁止使用 f-string 拼接 SQL，并调用 conn.commit()',
          '打印出完整的 4 条员工记录列表',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT)")',
          'staff = [',
          '    (1, "张敏", "研发"),',
          '    (2, "李雷", "设计"),',
          '    (3, "王芳", "研发"),',
          '    (4, "陈涛", "运营"),',
          ']',
          '# 用 cur.executemany 和 (?, ?, ?) 批量写入 staff，再 conn.commit()',
          '',
          'cur.execute("SELECT * FROM employees")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        hints: [
          '批量写入模板：cur.executemany("INSERT INTO employees (id, name, dept) VALUES (?, ?, ?)", staff)。',
          '写完后记得调用 conn.commit() 确认保存。',
          '保持占位符 ? 的个数（3 个）和元组里的元素个数完全一致。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE employees (id INTEGER PRIMARY KEY, name TEXT, dept TEXT)")',
          'staff = [',
          '    (1, "张敏", "研发"),',
          '    (2, "李雷", "设计"),',
          '    (3, "王芳", "研发"),',
          '    (4, "陈涛", "运营"),',
          ']',
          'cur.executemany("INSERT INTO employees (id, name, dept) VALUES (?, ?, ?)", staff)',
          'conn.commit()',
          'cur.execute("SELECT * FROM employees")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const hasPlaceholders = /VALUES\s*\(\s*\?\s*,\s*\?\s*,\s*\?\s*\)/i.test(code);
          const structOk =
            (meta.imports || []).includes('sqlite3') &&
            calls.includes('executemany') &&
            calls.includes('commit') &&
            hasPlaceholders &&
            !meta.hasFString;
          const outOk =
            lines.length === 1 &&
            lines[0].trim() ===
              "[(1, '张敏', '研发'), (2, '李雷', '设计'), (3, '王芳', '研发'), (4, '陈涛', '运营')]";

          const checks = [
            {
              label: '使用 executemany() + (?, ?, ?) 参数占位符与 commit()（未使用 f-string 拼 SQL）',
              passed: structOk,
              detail: structOk
                ? '安全防注入批量写入写法完全规范！'
                : '请使用 cur.executemany("INSERT INTO ... VALUES (?, ?, ?)", staff) 并调用 conn.commit()，切勿用 f-string 拼接 SQL。',
            },
            {
              label: '完整输出 4 条员工记录',
              passed: outOk,
              detail: outOk
                ? '4 条员工记录已一次性安全落库！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 31！建表、提交与防注入批量写入三大基础已全部夯实！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
