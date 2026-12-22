/**
 * 模块 18：综合实战关卡（串联全站知识的 3 个完整小项目）（18.1 – 18.3）
 * 综合实战允许 25–35 行完整工程代码、分步注释框架与多维度自动化判题
 */

export const module18 = {
  id: 'module-18',
  order: 18,
  title: '模块 18：综合实战关卡（3 个完整小项目）',
  summary: '把变量、容器、函数、文件沙盒、正则、时间、异常与面向对象融会贯通，亲手写出 3 个实用小程序。',
  lessons: [
    {
      id: '18-1',
      moduleId: 'module-18',
      code: '18.1',
      title: '实战一：简易个人记账本引擎',
      coreConcept:
        '综合串联「字典列表 + datetime 自动记日期 + json 文件存盘读盘 + 函数封装」四大技能，构建一个能记账、自动落盘、算总支出并按分类统计的完整小引擎。',
      exampleCode: [
        'import json',
        'from datetime import datetime',
        '',
        'def add_record(records, category, amount):',
        '    entry = {',
        '        "date": datetime.now().strftime("%Y-%m-%d"),',
        '        "category": category,',
        '        "amount": amount',
        '    }',
        '    records.append(entry)',
        '',
        'def save_ledger(filename, records):',
        '    with open(filename, "w", encoding="utf-8") as f:',
        '        json.dump(records, f, ensure_ascii=False, indent=2)',
        '',
        'def load_ledger(filename):',
        '    with open(filename, "r", encoding="utf-8") as f:',
        '        return json.load(f)',
        '',
        'def group_by_category(records):',
        '    stats = {}',
        '    for item in records:',
        '        cat = item["category"]',
        '        stats[cat] = stats.get(cat, 0) + item["amount"]',
        '    return stats',
        '',
        'book = []',
        'add_record(book, "餐饮", 28)',
        'add_record(book, "交通", 10)',
        'add_record(book, "餐饮", 32)',
        'save_ledger("demo_book.json", book)',
        'loaded = load_ledger("demo_book.json")',
        'print(f"总支出：{sum(x[\'amount\'] for x in loaded)}元")',
        'for cat, total in group_by_category(loaded).items():',
        '    print(f"{cat}：{total}元")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 json 标准库，用来把账本数据永久保存为文件。' },
        { line: 2, text: '导入 datetime，每次记账自动盖上今天的日期戳。' },
        { line: 3, text: '空行分隔。' },
        { line: 4, text: '封装“记一笔”函数，接收账本列表、分类名和金额。' },
        { line: 5, text: '组装单条消费记录字典。' },
        { line: 6, text: '自动生成 YYYY-MM-DD 格式的今天日期。' },
        { line: 7, text: '记录消费分类（如餐饮、交通）。' },
        { line: 8, text: '记录消费金额。' },
        { line: 9, text: '结束记录字典。' },
        { line: 10, text: '把这笔新消费追加进账本列表。' },
        { line: 11, text: '空行分隔。' },
        { line: 12, text: '封装“存盘”函数，把整个账本写入 JSON 文件。' },
        { line: 13, text: '以 UTF-8 写入模式安全打开文件。' },
        { line: 14, text: '调用 json.dump 带中文缩进格式化落盘。' },
        { line: 15, text: '空行分隔。' },
        { line: 16, text: '封装“读盘”函数，从 JSON 文件还原账本列表。' },
        { line: 17, text: '只读打开文件。' },
        { line: 18, text: '用 json.load 返回还原后的列表。' },
        { line: 19, text: '空行分隔。' },
        { line: 20, text: '封装“按分类汇总”函数。' },
        { line: 21, text: '新建空统计字典 stats。' },
        { line: 22, text: '遍历每条消费记录。' },
        { line: 23, text: '取出当前记录的分类名。' },
        { line: 24, text: '用 .get(cat, 0) 安全累加该分类总金额，不用担心首次出现报 KeyError。' },
        { line: 25, text: '返回统计好的分类字典。' },
        { line: 26, text: '空行分隔。' },
        { line: 27, text: '初始化空账本列表。' },
        { line: 28, text: '记第 1 笔：餐饮 28 元。' },
        { line: 29, text: '记第 2 笔：交通 10 元。' },
        { line: 30, text: '记第 3 笔：餐饮 32 元。' },
        { line: 31, text: '把账本保存到右侧虚拟文件沙盒 demo_book.json。' },
        { line: 32, text: '从磁盘重新读回账本，验证持久化生效。' },
        { line: 33, text: '汇总并打印所有支出的总金额（70 元）。' },
        { line: 34, text: '遍历分类统计字典。' },
        { line: 35, text: '逐行打印每个分类的支出小计。' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」后，点击右侧「虚拟文件沙盒」里的 demo_book.json 查看带日期戳的完整账本文件；再新增一笔 add_record(book, "购物", 120) 重新运行看总支出和分类汇总的变化。',
        observeQuestion:
          '这个记账本把功能拆成了 4 个小函数，相比全部堆在一起写有什么好处？第 24 行的 stats.get(cat, 0) 起到了什么关键作用？',
      },
      challenge: {
        title: '实战构建个人记账本 budget.json',
        scenario:
          '请按分步框架补全个人记账本引擎：① 编写 add_expense(records, category, amount)（自动用 datetime 填入 "date" 字段并追加字典）；② 编写 summary_by_category(records) 返回各分类总支出字典；③ 记录 3 笔消费（餐饮 35、交通 12、餐饮 25），用 json.dump 存盘到 budget.json，再用 json.load 读回后打印「总支出：72元」以及各分类小计（「餐饮：60元」「交通：12元」）。',
        requirements: [
          '使用 datetime 自动写入每条记录的 "date"（YYYY-MM-DD 格式）',
          '将 3 笔账单持久化保存到 /workspace/budget.json 并用 json.load 读回',
          '依次输出 3 行：总支出：72元、餐饮：60元、交通：12元',
        ],
        starterCode: [
          'import json',
          'from datetime import datetime',
          '',
          '# 步骤 1：定义 add_expense(records, category, amount)，自动加 date 字段并追加到 records',
          'def add_expense(records, category, amount):',
          '    pass',
          '',
          '# 步骤 2：定义 summary_by_category(records)，返回 {分类: 分类总额} 字典',
          'def summary_by_category(records):',
          '    pass',
          '',
          '# 步骤 3：记录 3 笔消费 -> 存入 budget.json -> 读回并打印总支出与分类统计',
          'records = []',
          '',
        ].join('\n'),
        hints: [
          'add_expense 内组装 {"date": datetime.now().strftime("%Y-%m-%d"), "category": category, "amount": amount} 并 records.append(...)。',
          'summary_by_category 内遍历 records，用 stats[cat] = stats.get(cat, 0) + item["amount"] 累加后 return stats。',
          '记 3 笔后用 with open("budget.json", "w", encoding="utf-8") + json.dump 存盘，再 json.load 读回并打印总支出和各分类小计。',
        ],
        solution: [
          'import json',
          'from datetime import datetime',
          '',
          'def add_expense(records, category, amount):',
          '    records.append({',
          '        "date": datetime.now().strftime("%Y-%m-%d"),',
          '        "category": category,',
          '        "amount": amount',
          '    })',
          '',
          'def summary_by_category(records):',
          '    stats = {}',
          '    for item in records:',
          '        cat = item["category"]',
          '        stats[cat] = stats.get(cat, 0) + item["amount"]',
          '    return stats',
          '',
          'records = []',
          'add_expense(records, "餐饮", 35)',
          'add_expense(records, "交通", 12)',
          'add_expense(records, "餐饮", 25)',
          '',
          'with open("budget.json", "w", encoding="utf-8") as f:',
          '    json.dump(records, f, ensure_ascii=False, indent=2)',
          '',
          'with open("budget.json", "r", encoding="utf-8") as f:',
          '    loaded = json.load(f)',
          '',
          'total = sum(x["amount"] for x in loaded)',
          'print(f"总支出：{total}元")',
          'for cat, money in summary_by_category(loaded).items():',
          '    print(f"{cat}：{money}元")',
        ].join('\n'),
        validator: ({ lines, fileMap, meta }) => {
          const imports = meta.imports || [];
          const calls = meta.callNames || [];
          const defs = meta.funcDefs || [];
          const structOk =
            imports.includes('json') &&
            imports.includes('datetime') &&
            calls.includes('dump') &&
            calls.includes('load') &&
            defs.includes('add_expense') &&
            defs.includes('summary_by_category');

          const rawBudget = (fileMap || {})['budget.json'] || '';
          let fileOk = false;
          try {
            const parsed = JSON.parse(rawBudget);
            fileOk =
              Array.isArray(parsed) &&
              parsed.length === 3 &&
              parsed.every(
                (r) =>
                  typeof r.category === 'string' &&
                  typeof r.amount === 'number' &&
                  /^\d{4}-\d{2}-\d{2}$/.test(r.date || '')
              );
          } catch {
            fileOk = false;
          }

          const normLines = lines.map((s) => s.trim().replace(':', '：'));
          const outOk =
            normLines.length === 3 &&
            normLines[0] === '总支出：72元' &&
            normLines.includes('餐饮：60元') &&
            normLines.includes('交通：12元');

          const checks = [
            {
              label: '串联使用 datetime、json.dump/load 及两个核心函数',
              passed: structOk,
              detail: structOk
                ? '代码结构完整，模块化清晰！'
                : '请保留并实现 add_expense 与 summary_by_category，同时使用 datetime 和 json.dump/load。',
            },
            {
              label: '成功落盘 /workspace/budget.json，包含 3 条带日期戳的账单',
              passed: fileOk,
              detail: fileOk
                ? '已校验 budget.json 真实存在，3 条记录均含 YYYY-MM-DD 日期、分类和金额！'
                : `budget.json 校验未通过，当前文件：${rawBudget ? rawBudget.slice(0, 100) : '（未找到 budget.json）'}。`,
            },
            {
              label: '准确输出总支出 72 元及餐饮(60元)、交通(12元)分类汇总',
              passed: outOk,
              detail: outOk
                ? '总支出与分类汇总输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '🎉 实战一通关！你已经独立写出了带日期和本地存档的个人记账本核心引擎！'
              : '离通关还差一步，对照下面检查项微调：',
            checks,
          };
        },
      },
    },

    {
      id: '18-2',
      moduleId: 'module-18',
      code: '18.2',
      title: '实战二：评论数据清洗与热词统计器',
      coreConcept:
        '综合串联「预置文本读取 + 正则 re.sub 清洗标点与数字 + 字典词频计数 + lambda 排序截取 Top 3」，从杂乱的真实用户评论里一键提炼最热门的 3 个关键词。',
      presetFiles: {
        'comments.txt':
          'Python 简单 好用 100!\nPython 实战 好用, 有趣 2026!\n实战 Python 效率 好用!\n打卡 Python 实战 999!\n坚持 Python 好用 打卡!\n',
        'reviews.txt':
          '屏幕 清晰 流畅 100!\n电池 清晰 流畅, 屏幕 2026!\n清晰 拍照 流畅 500!\n清晰 流畅 屏幕!\n外观 清晰 99!\n',
      },
      exampleCode: [
        'import re',
        '',
        'def top_words(filename, top_n=3):',
        '    with open(filename, "r", encoding="utf-8") as f:',
        '        raw_text = f.read()',
        '',
        '    # 1. 用正则把标点和数字全部替换成空格',
        '    cleaned = re.sub(r"[^\\u4e00-\\u9fa5a-zA-Z\\s]", " ", raw_text)',
        '    words = cleaned.split()',
        '',
        '    # 2. 用字典统计每个词的出现次数',
        '    counts = {}',
        '    for w in words:',
        '        counts[w] = counts.get(w, 0) + 1',
        '',
        '    # 3. 用 lambda 按词频从高到低排序并取前 top_n 个',
        '    ranked = sorted(counts.items(), key=lambda x: x[1], reverse=True)',
        '    return ranked[:top_n]',
        '',
        'results = top_words("comments.txt", 3)',
        'for rank, (word, num) in enumerate(results, 1):',
        '    print(f"Top{rank} {word}：{num}次")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入正则表达式模块 re。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '封装热词分析函数，默认取排名前 3（带默认参数 top_n=3）。' },
        { line: 4, text: '安全打开预置在右侧沙盒里的评论文本文件。' },
        { line: 5, text: '一次性读取全部评论原文。' },
        { line: 6, text: '空行分隔清洗步骤。' },
        { line: 7, text: '步骤注释：清洗无关字符。' },
        { line: 8, text: '正则把“除了中文、英文字母、空白以外的所有符号和数字”全部换成空格。' },
        { line: 9, text: '用 .split() 按空白切分成干净的词语列表。' },
        { line: 10, text: '空行分隔统计步骤。' },
        { line: 11, text: '步骤注释：字典计词频。' },
        { line: 12, text: '创建空词频字典 counts。' },
        { line: 13, text: '遍历所有词语。' },
        { line: 14, text: '经典字典计数公式：出现一次加 1。' },
        { line: 15, text: '空行分隔排序步骤。' },
        { line: 16, text: '步骤注释：按次数降序排列。' },
        { line: 17, text: '对 (词, 次数) 列表按第 1 号元素（次数 x[1]）从高到低排序。' },
        { line: 18, text: '用切片 [:top_n] 精准截取前 3 名返回。' },
        { line: 19, text: '空行分隔。' },
        { line: 20, text: '分析预置的 comments.txt，拿到前 3 热词。' },
        { line: 21, text: '用 enumerate(..., 1) 同时拿名次和 (词, 次数) 拆包。' },
        { line: 22, text: '输出 Top1 Python：5次、Top2 好用：4次、Top3 实战：3次。' },
      ],
      tweakTask: {
        instruction:
          '先点击右侧沙盒查看预置的 comments.txt 和 reviews.txt，再把第 20 行改成 top_words("comments.txt", 4) 运行，观察第 4 名热词是谁。',
        observeQuestion:
          '为什么第 8 行正则清洗时，要保留空白符 \\s 而把标点和数字替换成空格（而不是直接删成空字符串 ""）？',
      },
      challenge: {
        title: '实战分析商品评价 reviews.txt 的 Top 3 热词',
        scenario:
          '右侧沙盒已预置手机买家评价文件 reviews.txt（夹杂标点和数字）。请编写函数 analyze_top3(filename)：① 读取文件并用 re.sub() 清洗掉标点与数字；② 用字典统计每个词的出现次数；③ 用 sorted + lambda 降序排列并切片取前 3；④ 调用 analyze_top3("reviews.txt") 并用 enumerate 输出 Top1–Top3。',
        requirements: [
          '使用 with open("reviews.txt") 读取文件，并用 re.sub() 清洗标点和数字',
          '使用字典计频 + sorted(..., key=lambda ..., reverse=True) 排序取前 3',
          '依次输出 3 行：Top1 清晰：5次、Top2 流畅：4次、Top3 屏幕：3次',
        ],
        starterCode: [
          'import re',
          '',
          '# 补全 analyze_top3(filename) 函数，返回出现次数最高的前 3 个 (词, 次数)',
          'def analyze_top3(filename):',
          '    # 1. with open 读取文件全文',
          '    # 2. re.sub 清洗标点和数字，split 切词',
          '    # 3. 字典统计词频',
          '    # 4. sorted + lambda 降序并切片返回 [:3]',
          '    pass',
          '',
          '# 调用 analyze_top3("reviews.txt") 并按 "Top1 词：X次" 格式打印 3 行',
          '',
        ].join('\n'),
        hints: [
          '正则清洗与切词：cleaned = re.sub(r"[^\\u4e00-\\u9fa5a-zA-Z\\s]", " ", text)，然后 words = cleaned.split()。',
          '词频与排序：counts[w] = counts.get(w, 0) + 1；ranked = sorted(counts.items(), key=lambda x: x[1], reverse=True)；return ranked[:3]。',
          '打印榜单：for i, (w, c) in enumerate(analyze_top3("reviews.txt"), 1): print(f"Top{i} {w}：{c}次")。',
        ],
        solution: [
          'import re',
          '',
          'def analyze_top3(filename):',
          '    with open(filename, "r", encoding="utf-8") as f:',
          '        text = f.read()',
          '    cleaned = re.sub(r"[^\\u4e00-\\u9fa5a-zA-Z\\s]", " ", text)',
          '    words = cleaned.split()',
          '    counts = {}',
          '    for w in words:',
          '        counts[w] = counts.get(w, 0) + 1',
          '    ranked = sorted(counts.items(), key=lambda x: x[1], reverse=True)',
          '    return ranked[:3]',
          '',
          'for i, (word, num) in enumerate(analyze_top3("reviews.txt"), 1):',
          '    print(f"Top{i} {word}：{num}次")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.imports || []).includes('re') &&
            calls.includes('sub') &&
            calls.includes('sorted') &&
            Boolean(meta.hasWith) &&
            Boolean(meta.hasLambda) &&
            (meta.funcDefs || []).includes('analyze_top3');
          const expected = ['Top1 清晰：5次', 'Top2 流畅：4次', 'Top3 屏幕：3次'];
          const outOk =
            lines.length === 3 &&
            expected.every(
              (exp, idx) =>
                (lines[idx] || '').trim() === exp ||
                (lines[idx] || '').trim() === exp.replace('：', ':')
            );

          const checks = [
            {
              label: '完整串联 with open、re.sub、sorted + lambda 与 analyze_top3 函数',
              passed: structOk,
              detail: structOk
                ? '文本清洗与排序流水线结构完整！'
                : '请确保在 analyze_top3 中使用了 with open、re.sub 与 sorted(..., key=lambda ...)。',
            },
            {
              label: '准确输出 Top1 清晰：5次、Top2 流畅：4次、Top3 屏幕：3次',
              passed: outOk,
              detail: outOk
                ? '热词统计榜单完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '🎉 实战二通关！这套“读文件 → 正则清洗 → 字典计频 → lambda 排序”是数据分析的经典范式！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '18-3',
      moduleId: 'module-18',
      code: '18.3',
      title: '实战三：回合制文字战斗模拟器',
      coreConcept:
        '终极综合实战！把「class 与 super() 继承 + __str__ 状态播报 + random 暴击 + while 回合循环 + raise/try 边界保护」融合成一个可扩展的文字 RPG 战斗模拟器。',
      exampleCode: [
        'import random',
        'random.seed(42)',
        '',
        'class Fighter:',
        '    def __init__(self, name, hp, atk):',
        '        self.name = name',
        '        self.hp = hp',
        '        self.atk = atk',
        '    def __str__(self):',
        '        return f"{self.name}(HP:{self.hp})"',
        '    def take_damage(self, dmg):',
        '        if dmg < 0:',
        '            raise ValueError("伤害不能为负数")',
        '        self.hp = max(0, self.hp - dmg)',
        '',
        'class Warrior(Fighter):',
        '    def __init__(self, name, hp, atk, crit_rate=0.3):',
        '        super().__init__(name, hp, atk)',
        '        self.crit_rate = crit_rate',
        '    def attack(self, target):',
        '        dmg = self.atk * 2 if random.random() < self.crit_rate else self.atk',
        '        target.take_damage(dmg)',
        '        return dmg',
        '',
        'hero = Warrior("亚瑟", 60, 15, 0.4)',
        'boss = Warrior("炎魔", 55, 12, 0.2)',
        'turn = 1',
        'while hero.hp > 0 and boss.hp > 0:',
        '    d1 = hero.attack(boss)',
        '    print(f"第{turn}回合 {hero} 攻击 {boss} 造成 {d1} 伤害")',
        '    if boss.hp <= 0:',
        '        break',
        '    d2 = boss.attack(hero)',
        '    print(f"第{turn}回合 {boss} 反击 {hero} 造成 {d2} 伤害")',
        '    turn += 1',
        'winner = hero if hero.hp > 0 else boss',
        'print(f"战斗结束！胜者：{winner}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 random 模块，用于模拟暴击概率。' },
        { line: 2, text: '固定随机种子 42，让教学演示每次暴击回合可复现；删掉它就会每局不同。' },
        { line: 3, text: '空行分隔。' },
        { line: 4, text: '定义战斗角色通用父类 Fighter。' },
        { line: 5, text: '初始化名字、血量 hp 和攻击力 atk。' },
        { line: 6, text: '保存角色名。' },
        { line: 7, text: '保存当前血量。' },
        { line: 8, text: '保存基础攻击力。' },
        { line: 9, text: '魔术方法 __str__：让角色直接打印成「亚瑟(HP:60)」格式。' },
        { line: 10, text: '返回简洁血条状态文字。' },
        { line: 11, text: '定义受击扣血方法，并加上数据安全校验。' },
        { line: 12, text: '拦截异常的负数伤害。' },
        { line: 13, text: '主动 raise ValueError 拒绝非法伤害。' },
        { line: 14, text: '扣血并用 max(0, ...) 保证血量最低归 0 不会变负数。' },
        { line: 15, text: '空行分隔。' },
        { line: 16, text: '定义战士子类 Warrior 继承自 Fighter。' },
        { line: 17, text: '扩展暴击率参数 crit_rate（带默认值 0.3）。' },
        { line: 18, text: '用 super().__init__() 规范复用父类初始化。' },
        { line: 19, text: '保存战士专属暴击率属性。' },
        { line: 20, text: '定义攻击技能方法 attack。' },
        { line: 21, text: '掷随机数判定是否触发双倍暴击伤害。' },
        { line: 22, text: '调用目标的 take_damage 结算扣血。' },
        { line: 23, text: '返回本次造成的实际伤害值供战报打印。' },
        { line: 24, text: '空行分隔。' },
        { line: 25, text: '创建主角战士亚瑟。' },
        { line: 26, text: '创建对手炎魔。' },
        { line: 27, text: '回合计数器从 1 开始。' },
        { line: 28, text: '只要双方血量都大于 0，战斗循环就继续进行。' },
        { line: 29, text: '亚瑟先手攻击炎魔。' },
        { line: 30, text: '打印本回合战报（自动触发 __str__ 显示双方剩余血量）。' },
        { line: 31, text: '如果炎魔已经被击败，立刻用 break 结束战斗不让它再反击。' },
        { line: 32, text: '跳出 while 回合循环。' },
        { line: 33, text: '炎魔存活时发起反击。' },
        { line: 34, text: '打印反击战报。' },
        { line: 35, text: '回合数加 1。' },
        { line: 36, text: '选出最后存活的一方为胜者。' },
        { line: 37, text: '播报最终获胜角色与剩余血量。' },
      ],
      tweakTask: {
        instruction:
          '把第 2 行的 random.seed(42) 注释掉，连续点击 3 次「运行代码」欣赏每局不一样的暴击战局；也可以把 crit_rate 调高到 0.9 体验“刀刀暴击”！',
        observeQuestion:
          '为什么在第 31 行炎魔血量归 0 后必须立刻写 break？如果去掉这行 break 会出现什么不合理的战斗画面？',
      },
      challenge: {
        title: '打造带非法伤害拦截的英雄竞技场',
        scenario:
          '请按分步框架实现竞技场战斗引擎：① 父类 Fighter（含 __init__、__str__ 返回「名(HP:血)」、take_damage 遇到负数主动 raise ValueError）；② 子类 Warrior(Fighter)（用 super().__init__ 扩展 crit_rate，写 attack(self, target) 用 random 判定双倍暴击）；③ 先用 try/except ValueError 测试 hero.take_damage(-10) 并打印「拦截非法伤害」；④ 用 while 循环让 hero 和 boss 对战至分出胜负，最后打印「胜者：{winner}」。',
        requirements: [
          '定义父类 Fighter（含 __str__ 与 raise ValueError 边界保护）与继承子类 Warrior（调用 super() 与 random）',
          '用 try/except ValueError 成功拦截 hero.take_damage(-10) 并输出第 1 行「拦截非法伤害」',
          '用 while 循环完成至少 2 回合战斗，最后一行输出「胜者：角色名(HP:剩余血量)」',
        ],
        starterCode: [
          'import random',
          'random.seed(7)',
          '',
          '# 1. 定义父类 Fighter(__init__, __str__, take_damage 负数抛 ValueError)',
          '# 2. 定义子类 Warrior(Fighter)，用 super().__init__ 加 crit_rate，并实现 attack(self, target)',
          '# 3. 创建 hero = Warrior("赵云", 50, 14, 0.35) 与 boss = Warrior("吕布", 48, 13, 0.25)',
          '# 4. 用 try/except ValueError 测试 hero.take_damage(-10) 并打印 "拦截非法伤害"',
          '# 5. 用 while 循环对战并打印每回合战报，最后一行打印 f"胜者：{winner}"',
          '',
        ].join('\n'),
        hints: [
          '父类 take_damage：if dmg < 0: raise ValueError("非法伤害")，否则 self.hp = max(0, self.hp - dmg)。',
          '子类 Warrior.__init__(self, name, hp, atk, crit_rate=0.3)：先写 super().__init__(name, hp, atk)，再写 self.crit_rate = crit_rate。',
          '战斗前写 try: hero.take_damage(-10) / except ValueError: print("拦截非法伤害")；然后 while hero.hp > 0 and boss.hp > 0: 轮流 attack，最后 winner = hero if hero.hp > 0 else boss 并 print(f"胜者：{winner}")。',
        ],
        solution: [
          'import random',
          'random.seed(7)',
          '',
          'class Fighter:',
          '    def __init__(self, name, hp, atk):',
          '        self.name = name',
          '        self.hp = hp',
          '        self.atk = atk',
          '    def __str__(self):',
          '        return f"{self.name}(HP:{self.hp})"',
          '    def take_damage(self, dmg):',
          '        if dmg < 0:',
          '            raise ValueError("伤害不能为负数")',
          '        self.hp = max(0, self.hp - dmg)',
          '',
          'class Warrior(Fighter):',
          '    def __init__(self, name, hp, atk, crit_rate=0.3):',
          '        super().__init__(name, hp, atk)',
          '        self.crit_rate = crit_rate',
          '    def attack(self, target):',
          '        dmg = self.atk * 2 if random.random() < self.crit_rate else self.atk',
          '        target.take_damage(dmg)',
          '        return dmg',
          '',
          'hero = Warrior("赵云", 50, 14, 0.35)',
          'boss = Warrior("吕布", 48, 13, 0.25)',
          '',
          'try:',
          '    hero.take_damage(-10)',
          'except ValueError:',
          '    print("拦截非法伤害")',
          '',
          'turn = 1',
          'while hero.hp > 0 and boss.hp > 0:',
          '    d1 = hero.attack(boss)',
          '    print(f"第{turn}回合 {hero} 攻击 {boss} (-{d1})")',
          '    if boss.hp <= 0:',
          '        break',
          '    d2 = boss.attack(hero)',
          '    print(f"第{turn}回合 {boss} 反击 {hero} (-{d2})")',
          '    turn += 1',
          '',
          'winner = hero if hero.hp > 0 else boss',
          'print(f"胜者：{winner}")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const classes = meta.classDefs || [];
          const hasFighter = classes.some((c) => c.name === 'Fighter');
          const warriorDef = classes.find((c) => c.name === 'Warrior');
          const inheritsFighter = Boolean(warriorDef && (warriorDef.bases || []).includes('Fighter'));
          const methods = meta.methodDefs || [];
          const calls = meta.callNames || [];

          const oopOk =
            hasFighter &&
            inheritsFighter &&
            methods.includes('__str__') &&
            calls.includes('super');
          const engineOk =
            (meta.imports || []).includes('random') &&
            Boolean(meta.hasWhile) &&
            Boolean(meta.hasRaise) &&
            Boolean(meta.hasTry);

          const hasGuardLine = lines.some((ln) => ln.trim().includes('拦截非法伤害'));
          const lastLine = (lines[lines.length - 1] || '').trim();
          const hasWinnerBanner = /^胜者[：:]\s*(赵云|吕布)\(HP:\d+\)$/.test(lastLine);
          const hasMultiLines = lines.length >= 4;

          const checks = [
            {
              label: '使用 Fighter 父类、Warrior(Fighter) 继承、super() 与 __str__',
              passed: oopOk,
              detail: oopOk
                ? '面向对象继承、super() 复用与 __str__ 状态播报全部达标！'
                : '请检查 Fighter 与 Warrior(Fighter) 继承、super().__init__() 以及 __str__ 定义。',
            },
            {
              label: '串联使用 random、while 回合循环、raise 与 try/except 边界保护',
              passed: engineOk,
              detail: engineOk
                ? '核心机制全部串联到位！'
                : '请确认同时使用了 random、while、raise ValueError 和 try/except。',
            },
            {
              label: '成功拦截负数伤害并输出「拦截非法伤害」',
              passed: hasGuardLine,
              detail: hasGuardLine
                ? '负数伤害边界保护生效！'
                : '未在输出中检测到「拦截非法伤害」，请用 try/except 测试 hero.take_damage(-10)。',
            },
            {
              label: '完成多回合战斗并在末行播报「胜者：角色(HP:剩余血量)」',
              passed: hasWinnerBanner && hasMultiLines,
              detail:
                hasWinnerBanner && hasMultiLines
                  ? `精彩对决完成（共输出 ${lines.length} 行），最终战报：${lastLine}！`
                  : `当前末行为「${lastLine || '（空）'}」，总行数 ${lines.length}，请打印每回合战报并在最后一行打印 f"胜者：{winner}"。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '🏆 终极通关！你已完成从零基础到进阶实战的全部 18 大模块 54 节 Python 课程！'
              : '离终极通关只差一步，对照下面检查项微调：',
            checks,
          };
        },
      },
    },
  ],
};
