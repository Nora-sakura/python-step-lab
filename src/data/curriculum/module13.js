/**
 * 模块 13：Pythonic 简洁写法与函数进阶（13.1 – 13.3）
 * 进阶课程约束：coreConcept ≤ 160 字，exampleCode ≤ 15 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module13 = {
  id: 'module-13',
  order: 13,
  title: '模块 13：Pythonic 简洁写法与函数进阶',
  summary: '掌握 lambda 自定义排序、可变参数 *args/**kwargs，以及 zip 并行遍历与字典推导式。',
  lessons: [
    {
      id: '13-1',
      moduleId: 'module-13',
      code: '13.1',
      title: '匿名函数 lambda 与自定义排序',
      coreConcept:
        'lambda 参数: 表达式 是一行写完的“一次性小函数”，不用专门用 def 起名字。它最常搭配 sorted(列表, key=lambda x: ...) 使用，用来告诉电脑按字典里的哪个字段（如价格、分数）来排序。',
      exampleCode: [
        'goods = [',
        '    {"name": "鼠标", "price": 99},',
        '    {"name": "键盘", "price": 299},',
        '    {"name": "数据线", "price": 25}',
        ']',
        'by_price = sorted(goods, key=lambda g: g["price"])',
        'for item in by_price:',
        '    print(f"{item[\'name\']}：{item[\'price\']}元")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '准备一个商品列表，列表里每个元素都是一个商品字典。' },
        { line: 2, text: '第 1 个商品：鼠标 99 元。' },
        { line: 3, text: '第 2 个商品：键盘 299 元。' },
        { line: 4, text: '第 3 个商品：数据线 25 元。' },
        { line: 5, text: '结束商品列表定义。' },
        { line: 6, text: '关键一行！key=lambda g: g["price"] 告诉 sorted()：排序时别管别的，取出每个商品 g 的 price 字段比大小（默认从小到大）。' },
        { line: 7, text: '遍历排好序的新列表 by_price（原列表 goods 不会被改乱）。' },
        { line: 8, text: '按价格从低到高打印商品名和价格：数据线 → 鼠标 → 键盘。' },
      ],
      tweakTask: {
        instruction:
          '在第 6 行 sorted() 的括号末尾加上 , reverse=True（变成 sorted(goods, key=lambda g: g["price"], reverse=True)），点击「运行代码」观察排序方向。',
        observeQuestion:
          '为什么不能直接写 sorted(goods) 对字典列表排序？key=lambda g: g["price"] 在这里帮电脑做了什么？',
      },
      challenge: {
        title: '学生成绩排行榜（从高到低）',
        scenario:
          '下方给出了学生成绩列表 students。请用 sorted() 配合 key=lambda 与 reverse=True 按分数从高到低排序存入 ranked，然后用 for 循环逐行打印「姓名：XX分」。',
        requirements: [
          '使用 sorted(..., key=lambda ..., reverse=True) 按 score 从高到低排序',
          '不要手动调换列表顺序',
          '依次输出 3 行：小红：95分、小刚：86分、小明：78分',
        ],
        starterCode: [
          'students = [',
          '    {"name": "小明", "score": 78},',
          '    {"name": "小红", "score": 95},',
          '    {"name": "小刚", "score": 86}',
          ']',
          '# 1. 用 sorted + lambda + reverse=True 按分数降序存入 ranked',
          '# 2. 遍历 ranked 打印 "姓名：XX分"',
          '',
        ].join('\n'),
        hints: [
          '排序写法：ranked = sorted(students, key=lambda s: s["score"], reverse=True)',
          '遍历打印：for s in ranked: 缩进写 print(f"{s[\'name\']}：{s[\'score\']}分")。',
          '注意 f-string 外面用双引号时，里面字典的键用单引号 s[\'name\']。',
        ],
        solution: [
          'students = [',
          '    {"name": "小明", "score": 78},',
          '    {"name": "小红", "score": 95},',
          '    {"name": "小刚", "score": 86}',
          ']',
          'ranked = sorted(students, key=lambda s: s["score"], reverse=True)',
          'for s in ranked:',
          '    print(f"{s[\'name\']}：{s[\'score\']}分")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const usedSortedLambda = Boolean(
            meta.hasLambda && (meta.callNames || []).includes('sorted')
          );
          const expected = ['小红：95分', '小刚：86分', '小明：78分'];
          const outOk =
            lines.length === 3 &&
            expected.every(
              (exp, idx) =>
                (lines[idx] || '').trim() === exp ||
                (lines[idx] || '').trim() === exp.replace('：', ':')
            );

          const checks = [
            {
              label: '使用 sorted() 搭配 lambda 自定义排序规则',
              passed: usedSortedLambda,
              detail: usedSortedLambda
                ? '已检测到 sorted() 与 lambda 匿名函数。'
                : '请使用 sorted(students, key=lambda s: s["score"], reverse=True) 排序。',
            },
            {
              label: '按分数从高到低依次输出小红(95)、小刚(86)、小明(78)',
              passed: outOk,
              detail: outOk
                ? '降序排行榜输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，检查是否加上了 reverse=True。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！lambda 搭配 sorted() 是日常处理榜单、账单排序的王牌写法。'
              : '还有一点小偏差，对照提示微调一下：',
            checks,
          };
        },
      },
    },

    {
      id: '13-2',
      moduleId: 'module-13',
      code: '13.2',
      title: '可变参数 *args 与 **kwargs（接收任意数量参数）',
      coreConcept:
        '不确定调用时会传几个参数？参数名前加一颗星 *args 会把任意多个位置参数打包成元组；加两颗星 **kwargs 会把任意多个 键=值 参数打包成字典，让函数极度灵活。',
      exampleCode: [
        'def calc_sum(*nums):',
        '    print(f"收到元组：{nums}")',
        '    return sum(nums)',
        '',
        'def show_profile(**info):',
        '    print(f"收到字典：{info}")',
        '',
        'print(calc_sum(10, 20, 30))',
        'show_profile(name="小林", city="杭州")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '*nums 中的星号表示“来多少个数字都装进一个叫 nums 的元组里”。' },
        { line: 2, text: '打印收到的元组，可以看到它是 (10, 20, 30)。' },
        { line: 3, text: '用内置 sum(nums) 直接把元组里所有数字相加并返回。' },
        { line: 4, text: '空行分隔。' },
        { line: 5, text: '**info 中的双星号表示“把所有 名字=值 打包成一个叫 info 的字典”。' },
        { line: 6, text: '打印收到的字典，方便核对键值内容。' },
        { line: 7, text: '空行分隔。' },
        { line: 8, text: '传入 3 个数字调用 calc_sum，以后传 2 个或 10 个也能照常跑。' },
        { line: 9, text: '用关键字参数调用 show_profile，自动被打包成 {"name": "小林", "city": "杭州"}。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」走进两个函数内部，看右侧「当前函数内变量」中 nums（元组）与 info（字典）的真实结构；再把第 8 行改成 calc_sum(10, 20, 30, 40) 并给第 9 行多加一个 vip=True 运行试试。',
        observeQuestion:
          '单星 *args 和双星 **kwargs 在函数内部各自被自动打包成了什么容器类型？',
      },
      challenge: {
        title: '万能订单小计与备注生成器',
        scenario:
          '请定义函数 order_summary(*prices, **meta)：第 1 行打印「商品总价：{sum(prices)}元」，接着遍历 meta.items() 逐行打印「键：值」。然后调用 order_summary(18, 22, 10, 顾客="小王", 配送="外卖")。',
        requirements: [
          '函数参数同时包含单星 *prices 与双星 **meta',
          '内部用 sum(prices) 计算总价，并遍历 meta.items() 打印全部备注信息',
          '依次输出 3 行：商品总价：50元、顾客：小王、配送：外卖',
        ],
        starterCode: [
          '# 1. 定义 def order_summary(*prices, **meta):',
          '# 2. 打印总价并遍历 meta 打印所有键值',
          '# 3. 调用 order_summary(18, 22, 10, 顾客="小王", 配送="外卖")',
          '',
        ].join('\n'),
        hints: [
          '函数头写：def order_summary(*prices, **meta):',
          '打印总价：print(f"商品总价：{sum(prices)}元")；遍历备注：for k, v in meta.items(): print(f"{k}：{v}")。',
          '函数外顶格调用：order_summary(18, 22, 10, 顾客="小王", 配送="外卖")。',
        ],
        solution: [
          'def order_summary(*prices, **meta):',
          '    print(f"商品总价：{sum(prices)}元")',
          '    for k, v in meta.items():',
          '        print(f"{k}：{v}")',
          '',
          'order_summary(18, 22, 10, 顾客="小王", 配送="外卖")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const hasVarAndKw = Boolean(meta.hasVarArgs && meta.hasKwArgs);
          const hasFn = (meta.funcDefs || []).includes('order_summary');
          const expected = ['商品总价：50元', '顾客：小王', '配送：外卖'];
          const outOk =
            lines.length === 3 &&
            expected.every(
              (exp, idx) =>
                (lines[idx] || '').trim() === exp ||
                (lines[idx] || '').trim() === exp.replace('：', ':')
            );

          const checks = [
            {
              label: '定义函数 order_summary 并同时使用 *args 和 **kwargs',
              passed: hasFn && hasVarAndKw,
              detail:
                hasFn && hasVarAndKw
                  ? '检测到 order_summary(*prices, **meta) 完整可变参数签名。'
                  : '请确保函数名为 order_summary 且参数中同时包含单星 * 与双星 **。',
            },
            {
              label: '准确输出 3 行订单小计与备注信息',
              passed: outOk,
              detail: outOk
                ? '订单小计与备注输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后看第三方库源码里的 (*args, **kwargs) 再也不会一头雾水了。'
              : '还有几处没对上，对照提示调整：',
            checks,
          };
        },
      },
    },

    {
      id: '13-3',
      moduleId: 'module-13',
      code: '13.3',
      title: 'zip() 并行遍历与字典推导式',
      coreConcept:
        'zip(列表A, 列表B) 像拉拉链一样把两个列表同位置的元素一对一配对，方便同时遍历；字典推导式 {k: v for k, v in ...} 能用一行代码把配对数据直接组装并筛选成新字典。',
      exampleCode: [
        'names = ["语文", "数学", "英语"]',
        'scores = [88, 95, 76]',
        'for name, s in zip(names, scores):',
        '    print(f"{name}：{s}分")',
        'high = {k: v for k, v in zip(names, scores) if v >= 85}',
        'print(high)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '存放科目名称的列表。' },
        { line: 2, text: '存放对应分数的列表，位置与 names 一一对应。' },
        { line: 3, text: 'zip(names, scores) 把两列拉链配对，每轮吐出 ("语文", 88)、("数学", 95) 等。' },
        { line: 4, text: '同步打印每门课的分数，不用自己维护下标 i。' },
        { line: 5, text: '字典推导式：一行把配对结果中分数 >= 85 的筛选出来，直接组装成新字典 high。' },
        { line: 6, text: '打印筛选后的高分科目字典：{"语文": 88, "数学": 95}。' },
      ],
      tweakTask: {
        instruction:
          '把第 5 行的 if v >= 85 改成 if v >= 90 运行一次，再试着把 if v >= 90 整个删掉运行一次，看字典 high 的内容变化。',
        observeQuestion:
          '如果 names 有 3 项而 scores 只有 2 项，zip(names, scores) 会报错还是按较短的那个列表对齐？可以改一下试试看！',
      },
      challenge: {
        title: '商品配对与高价商品筛选字典',
        scenario:
          '下方有两个关联列表 items = ["铅笔", "钢笔", "书包", "台灯"] 与 prices = [3, 45, 120, 88]。请用 zip(items, prices) 配合一行字典推导式筛选出价格 >= 50 的商品存入字典 expensive；第 1 行打印 expensive，第 2 行打印 len(expensive)。',
        requirements: [
          '使用 zip(items, prices) 配对两个列表',
          '使用字典推导式（{k: v for ... if ...}）筛选价格 >= 50 存入 expensive',
          '第 1 行输出 {\'书包\': 120, \'台灯\': 88}，第 2 行输出 2',
        ],
        starterCode: [
          'items = ["铅笔", "钢笔", "书包", "台灯"]',
          'prices = [3, 45, 120, 88]',
          '# 1. 用 zip + 字典推导式筛选价格 >= 50 存入 expensive',
          '# 2. 分两行打印 expensive 和 len(expensive)',
          '',
        ].join('\n'),
        hints: [
          '配对并筛选的字典推导式：{k: v for k, v in zip(items, prices) if v >= 50}',
          '把它赋值给变量 expensive：expensive = {k: v for k, v in zip(items, prices) if v >= 50}',
          '最后两行写 print(expensive) 和 print(len(expensive))。',
        ],
        solution: [
          'items = ["铅笔", "钢笔", "书包", "台灯"]',
          'prices = [3, 45, 120, 88]',
          'expensive = {k: v for k, v in zip(items, prices) if v >= 50}',
          'print(expensive)',
          'print(len(expensive))',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedZipDictComp = Boolean(
            (meta.callNames || []).includes('zip') && meta.hasDictComp
          );
          const vExp = findVar(variables, 'expensive');
          const dictOk =
            vExp &&
            vExp.rawType === 'dict' &&
            vExp.value.includes("'书包': 120") &&
            vExp.value.includes("'台灯': 88") &&
            !vExp.value.includes('铅笔') &&
            !vExp.value.includes('钢笔');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "{'书包': 120, '台灯': 88}" &&
            lines[1].trim() === '2';

          const checks = [
            {
              label: '使用 zip() 搭配一行字典推导式生成 expensive',
              passed: usedZipDictComp,
              detail: usedZipDictComp
                ? '已检测到 zip() 与字典推导式。'
                : '请用 {k: v for k, v in zip(items, prices) if v >= 50} 一行生成字典。',
            },
            {
              label: "expensive 仅包含高价商品 {'书包': 120, '台灯': 88}",
              passed: Boolean(dictOk),
              detail: dictOk
                ? '筛选条件与字典内容完全正确！'
                : `当前 expensive=${vExp ? vExp.value : '未定义'}。`,
            },
            {
              label: '分两行输出筛选字典与数量 2',
              passed: outOk,
              detail: outOk
                ? '终端输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 13！lambda、可变参数、zip 与字典推导式让你的代码更具 Python 功力。'
              : '离通过只差一步，对照下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
