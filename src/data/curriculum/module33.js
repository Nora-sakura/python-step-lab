/**
 * 模块 33：修改、删除与统计汇总（33.1 – 33.3）
 * 数据库与 SQL 实战大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行，原生 Pyodide sqlite3 兼容
 */

export const module33 = {
  id: 'module-33',
  order: 33,
  title: '模块 33：修改、删除与统计汇总',
  summary: '掌握 UPDATE/DELETE 安全带条件改删（严防漏写 WHERE），以及五大聚合函数与 GROUP BY 分类汇总。',
  lessons: [
    {
      id: '33-1',
      moduleId: 'module-33',
      code: '33.1',
      title: '更新 UPDATE 与删除 DELETE（千万别漏写 WHERE！）',
      coreConcept:
        '改数据用 UPDATE 表名 SET 列=新值 WHERE 条件，删数据用 DELETE FROM 表名 WHERE 条件。务必牢记铁律：如果手滑漏写了 WHERE 条件，整张表的所有行都会被瞬间全改或清空！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE products (id INTEGER PRIMARY KEY, name TEXT, price INTEGER)")',
        'cur.executemany(',
        '    "INSERT INTO products VALUES (?, ?, ?)",',
        '    [(1, "钢笔", 20), (2, "尺子", 5), (3, "过期橡皮", 3)],',
        ')',
        'cur.execute("UPDATE products SET price = ? WHERE name = ?", (25, "钢笔"))',
        'cur.execute("DELETE FROM products WHERE id = ?", (3,))',
        'conn.commit()',
        'cur.execute("SELECT * FROM products")',
        'print("更新删除后：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '打开内存数据库。' },
        { line: 4, text: '创建游标 cur。' },
        { line: 5, text: '建商品表 products。' },
        { line: 6, text: '批量写入 3 件初始商品。' },
        { line: 7, text: '安全问号占位符。' },
        { line: 8, text: '初始商品：钢笔(20)、尺子(5)、过期橡皮(3)。' },
        { line: 9, text: '结束批量插入。' },
        { line: 10, text: '精准改价：只把 name 为“钢笔”的那一行价格改成 25（必须带 WHERE！）。' },
        { line: 11, text: '精准删除：只删掉 id 为 3 的过期商品（单元素元组别忘末尾逗号）。' },
        { line: 12, text: '提交事务，让修改与删除正式生效。' },
        { line: 13, text: '查询全表核对最新状态。' },
        { line: 14, text: '打印结果：[(1, \'钢笔\', 25), (2, \'尺子\', 5)]。' },
        { line: 15, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '做一次“无伤风险演练”：试着把第 10 行改成 cur.execute("UPDATE products SET price = ?", (25,))（故意删掉 WHERE），点运行亲眼看看为什么尺子也惨遭改价成 25！看完记得恢复 WHERE。',
        observeQuestion:
          '在真实公司数据库里执行 DELETE 或 UPDATE 前，老手常先用相同的 WHERE 条件跑一遍 SELECT，这能帮我们避免什么灾难？',
      },
      challenge: {
        title: '更新会员积分并清理测试账号',
        scenario:
          '已预置会员表 members(id, name, points)。请你完成两项维护操作并提交保存：① 用 UPDATE ... WHERE 把「阿伟」的积分改为 150（或 points + 50）；② 用 DELETE FROM ... WHERE 删除 id = 3 的「测试账号」；③ 调用 conn.commit() 并查询打印剩余会员列表。',
        requirements: [
          '使用带 WHERE 条件的 UPDATE 与 DELETE 语句，并调用 conn.commit()',
          '查询打印输出 [(1, \'阿伟\', 150), (2, \'小琳\', 250)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, points INTEGER)")',
          'cur.executemany("INSERT INTO members VALUES (?, ?, ?)", [',
          '    (1, "阿伟", 100),',
          '    (2, "小琳", 250),',
          '    (3, "测试账号", 0),',
          '])',
          '# 1. UPDATE 把阿伟的 points 改为 150（必须带 WHERE）',
          '# 2. DELETE 删除 id = 3 的测试账号（必须带 WHERE）',
          '# 3. conn.commit()',
          '',
          'cur.execute("SELECT * FROM members")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        hints: [
          '更新语句：cur.execute("UPDATE members SET points = points + ? WHERE name = ?", (50, "阿伟"))。',
          '删除语句：cur.execute("DELETE FROM members WHERE id = ?", (3,))。',
          '别忘了调用 conn.commit() 提交更改。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE members (id INTEGER PRIMARY KEY, name TEXT, points INTEGER)")',
          'cur.executemany("INSERT INTO members VALUES (?, ?, ?)", [',
          '    (1, "阿伟", 100),',
          '    (2, "小琳", 250),',
          '    (3, "测试账号", 0),',
          '])',
          'cur.execute("UPDATE members SET points = points + ? WHERE name = ?", (50, "阿伟"))',
          'cur.execute("DELETE FROM members WHERE id = ?", (3,))',
          'conn.commit()',
          'cur.execute("SELECT * FROM members")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const hasSafeUpdate = /UPDATE\s+members\b[^\n"]*WHERE\b/i.test(code);
          const hasSafeDelete = /DELETE\s+FROM\s+members\b[^\n"]*WHERE\b/i.test(code);
          const structOk = hasSafeUpdate && hasSafeDelete && calls.includes('commit');
          const outOk =
            lines.length === 1 &&
            lines[0].trim() === "[(1, '阿伟', 150), (2, '小琳', 250)]";

          const checks = [
            {
              label: '使用带 WHERE 条件的 UPDATE / DELETE 语句并调用 conn.commit()',
              passed: structOk,
              detail: structOk
                ? '安全带条件改删与事务提交完全规范！'
                : '请确保 UPDATE members 和 DELETE FROM members 都带有 WHERE 条件，并调用 conn.commit()。',
            },
            {
              label: '维护后查询结果输出 [(1, \'阿伟\', 150), (2, \'小琳\', 250)]',
              passed: outOk,
              detail: outOk
                ? '阿伟积分已更新、测试账号已清理！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！记住“改删必写 WHERE”，你就已经避开了后端开发最著名的删库大坑！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '33-2',
      moduleId: 'module-33',
      code: '33.2',
      title: '聚合函数一键统计（COUNT / SUM / AVG / MAX / MIN）',
      coreConcept:
        '想统计订单总数、总金额、平均价、最高价和最低价，根本不用把全部记录拉回 Python 写循环！直接在 SQL 里用 COUNT(*)、SUM()、AVG()、MAX()、MIN() 五大聚合函数，一句话就能在数据库层算完！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE orders (id INTEGER PRIMARY KEY, amount REAL)")',
        'cur.executemany(',
        '    "INSERT INTO orders VALUES (?, ?)",',
        '    [(1, 50.0), (2, 120.0), (3, 80.0), (4, 150.0)],',
        ')',
        'cur.execute("SELECT COUNT(*), SUM(amount), AVG(amount), MAX(amount), MIN(amount) FROM orders")',
        'cnt, total, avg_val, max_val, min_val = cur.fetchone()',
        'print(f"共 {cnt} 单，总额 {total}，均价 {avg_val}，最高 {max_val}，最低 {min_val}")',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '连接内存数据库。' },
        { line: 4, text: '创建游标。' },
        { line: 5, text: '建立订单表 orders。' },
        { line: 6, text: '批量插入 4 笔金额不同的订单。' },
        { line: 7, text: '问号占位符。' },
        { line: 8, text: '订单金额分别为 50、120、80、150。' },
        { line: 9, text: '结束批量插入。' },
        { line: 10, text: '一条 SQL 齐上五大聚合函数：算行数、总和、平均值、最大值与最小值！' },
        { line: 11, text: '聚合查询只返回 1 行汇总元组，用 fetchone() 取出并直接拆包到 5 个变量。' },
        { line: 12, text: '打印清晰汇总：共 4 单，总额 400.0，均价 100.0，最高 150.0，最低 50.0。' },
        { line: 13, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '试着在第 10 行的 FROM orders 后面加上 WHERE amount >= 100 再运行：你会发现聚合函数可以和 WHERE 无缝配合，只统计大额订单！',
        observeQuestion:
          '为什么聚合统计结果我们用 cur.fetchone() 而不是 cur.fetchall() 来取？',
      },
      challenge: {
        title: '一条 SQL 算出全班成绩五项统计',
        scenario:
          '已预置成绩表 exam(name, score)。请执行一条包含 COUNT(*)、SUM(score)、AVG(score)、MAX(score)、MIN(score) 的 SQL 查询（禁止把分数拉回 Python 用 len/sum/max/min 手算），直接用 print(cur.fetchone()) 输出统计元组。',
        requirements: [
          '在 SQL 中同时使用 COUNT、SUM、AVG、MAX、MIN 五个聚合函数',
          '禁止调用 Python 内置的 sum()、max()、min()',
          '输出 (4, 340, 85.0, 95, 70)',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE exam (name TEXT, score INTEGER)")',
          'cur.executemany("INSERT INTO exam VALUES (?, ?)", [',
          '    ("小明", 80), ("小红", 95), ("小刚", 70), ("小丽", 95),',
          '])',
          '# 写一条 SELECT COUNT(*), SUM(score), AVG(score), MAX(score), MIN(score) FROM exam 并 print(cur.fetchone())',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          'SQL 语句：cur.execute("SELECT COUNT(*), SUM(score), AVG(score), MAX(score), MIN(score) FROM exam")。',
          '紧接着直接打印：print(cur.fetchone())。',
          '注意五个聚合函数的排列顺序要与题目要求完全一致。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE exam (name TEXT, score INTEGER)")',
          'cur.executemany("INSERT INTO exam VALUES (?, ?)", [',
          '    ("小明", 80), ("小红", 95), ("小刚", 70), ("小丽", 95),',
          '])',
          'cur.execute("SELECT COUNT(*), SUM(score), AVG(score), MAX(score), MIN(score) FROM exam")',
          'print(cur.fetchone())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const noPyAgg = !calls.includes('sum') && !calls.includes('max') && !calls.includes('min');
          const hasSqlAgg =
            /COUNT\s*\(/i.test(code) &&
            /SUM\s*\(/i.test(code) &&
            /AVG\s*\(/i.test(code) &&
            /MAX\s*\(/i.test(code) &&
            /MIN\s*\(/i.test(code);
          const structOk = hasSqlAgg && noPyAgg;
          const outOk = lines.length === 1 && lines[0].trim() === '(4, 340, 85.0, 95, 70)';

          const checks = [
            {
              label: '在 SQL 中使用 COUNT/SUM/AVG/MAX/MIN 五大聚合函数（未使用 Python 聚合）',
              passed: structOk,
              detail: structOk
                ? '五大 SQL 聚合函数一气呵成！'
                : '请把 COUNT(*)、SUM(score)、AVG(score)、MAX(score)、MIN(score) 写在 SQL 里，不要用 Python 的 sum/max/min。',
            },
            {
              label: '输出统计元组 (4, 340, 85.0, 95, 70)',
              passed: outOk,
              detail: outOk
                ? '全班成绩五项指标全部精准算出！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！在数据库层直接做聚合统计，比把百万行拉回内存算快上百倍！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '33-3',
      moduleId: 'module-33',
      code: '33.3',
      title: '分组统计 GROUP BY（按类别一键分堆汇总）',
      coreConcept:
        '聚合函数默认把整张表算成一笔总账；想看“每个商品类别各卖了多少件、总金额多少”，只要加上 GROUP BY category，数据库就会先把同类别自动分堆，再分别算出每堆的 COUNT 和 SUM！',
      exampleCode: [
        'import sqlite3',
        '',
        'conn = sqlite3.connect(":memory:")',
        'cur = conn.cursor()',
        'cur.execute("CREATE TABLE sales (item TEXT, category TEXT, amount INTEGER)")',
        'rows = [',
        '    ("咖啡", "饮品", 25),',
        '    ("奶茶", "饮品", 18),',
        '    ("面包", "烘焙", 15),',
        '    ("蛋糕", "烘焙", 45),',
        '    ("果汁", "饮品", 22),',
        ']',
        'cur.executemany("INSERT INTO sales VALUES (?, ?, ?)", rows)',
        'cur.execute("""',
        'SELECT category, COUNT(*), SUM(amount)',
        'FROM sales GROUP BY category ORDER BY SUM(amount) DESC',
        '""")',
        'print("分类汇总：", cur.fetchall())',
        'conn.close()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 sqlite3。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '打开内存数据库。' },
        { line: 4, text: '创建游标。' },
        { line: 5, text: '建销售流水表 sales（商品、类别、金额）。' },
        { line: 6, text: '准备 5 笔横跨“饮品”和“烘焙”的销售记录。' },
        { line: 7, text: '咖啡属于饮品，25 元。' },
        { line: 8, text: '奶茶属于饮品，18 元。' },
        { line: 9, text: '面包属于烘焙，15 元。' },
        { line: 10, text: '蛋糕属于烘焙，45 元。' },
        { line: 11, text: '果汁属于饮品，22 元。' },
        { line: 12, text: '结束记录列表。' },
        { line: 13, text: '批量写入全部 5 笔流水。' },
        { line: 14, text: '执行多行分组汇总 SQL。' },
        { line: 15, text: '查出每个类别名、该类别的订单笔数 COUNT(*) 和总金额 SUM(amount)。' },
        { line: 16, text: '按 category 分堆，并按各堆总金额从高到低排序！' },
        { line: 17, text: '结束 SQL 字符串。' },
        { line: 18, text: '打印结果：[(\'饮品\', 3, 65), (\'烘焙\', 2, 60)]。' },
        { line: 19, text: '关闭连接。' },
      ],
      tweakTask: {
        instruction:
          '在 rows 里新增一笔 ("牛角包", "烘焙", 20) 再点运行，观察“烘焙”的总金额如何从 60 涨到 80 并自动反超“饮品”排到第一名！',
        observeQuestion:
          '在分组查询里，如果想只保留“总金额大于 62 的类别”，你知道在 GROUP BY 后面可以用 HAVING SUM(amount) > 62 吗？试试看！',
      },
      challenge: {
        title: '按部门分组统计人数与薪资总额',
        scenario:
          '已预置部门薪资表 staff(name, dept, salary)。请用一条 SQL 的 GROUP BY dept 统计每个部门的 (dept, COUNT(*), SUM(salary))，并按总薪资 SUM(salary) 从高到低（DESC）排序后打印结果列表。',
        requirements: [
          '使用 GROUP BY dept、COUNT(*)、SUM(salary) 与 ORDER BY SUM(salary) DESC',
          '输出 [(\'技术\', 2, 27000), (\'市场\', 2, 19000), (\'设计\', 1, 11000)]',
        ],
        starterCode: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE staff (name TEXT, dept TEXT, salary INTEGER)")',
          'cur.executemany("INSERT INTO staff VALUES (?, ?, ?)", [',
          '    ("张三", "技术", 12000),',
          '    ("李四", "市场", 9000),',
          '    ("王五", "技术", 15000),',
          '    ("赵六", "设计", 11000),',
          '    ("钱七", "市场", 10000),',
          '])',
          '# 用 GROUP BY dept 查出 (dept, COUNT(*), SUM(salary)) 按总薪资降序排列并打印',
          '',
          'conn.close()',
        ].join('\n'),
        hints: [
          'SELECT 列写：SELECT dept, COUNT(*), SUM(salary) FROM staff。',
          '分组与排序写：GROUP BY dept ORDER BY SUM(salary) DESC。',
          '执行完后用 print(cur.fetchall()) 输出结果。',
        ],
        solution: [
          'import sqlite3',
          '',
          'conn = sqlite3.connect(":memory:")',
          'cur = conn.cursor()',
          'cur.execute("CREATE TABLE staff (name TEXT, dept TEXT, salary INTEGER)")',
          'cur.executemany("INSERT INTO staff VALUES (?, ?, ?)", [',
          '    ("张三", "技术", 12000),',
          '    ("李四", "市场", 9000),',
          '    ("王五", "技术", 15000),',
          '    ("赵六", "设计", 11000),',
          '    ("钱七", "市场", 10000),',
          '])',
          'cur.execute("SELECT dept, COUNT(*), SUM(salary) FROM staff GROUP BY dept ORDER BY SUM(salary) DESC")',
          'print(cur.fetchall())',
          'conn.close()',
        ].join('\n'),
        validator: ({ code, lines }) => {
          const structOk =
            /GROUP\s+BY\s+dept/i.test(code) &&
            /COUNT\s*\(/i.test(code) &&
            /SUM\s*\(/i.test(code) &&
            /ORDER\s+BY/i.test(code);
          const outOk =
            lines.length === 1 &&
            lines[0].trim() === "[('技术', 2, 27000), ('市场', 2, 19000), ('设计', 1, 11000)]";

          const checks = [
            {
              label: '使用 GROUP BY dept、COUNT、SUM 与 ORDER BY 完成部门分组汇总',
              passed: structOk,
              detail: structOk
                ? '分组统计 + 聚合排序写法非常专业！'
                : '请在 SQL 中使用 GROUP BY dept、COUNT(*)、SUM(salary) 与 ORDER BY SUM(salary) DESC。',
            },
            {
              label: '输出 [(\'技术\', 2, 27000), (\'市场\', 2, 19000), (\'设计\', 1, 11000)]',
              passed: outOk,
              detail: outOk
                ? '三个部门的人数与薪资总额汇总完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 33！增删改查 + 聚合 + 分组汇总，你已经掌握日常 80% 的数据分析 SQL！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
