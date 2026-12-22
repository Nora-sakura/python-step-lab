/**
 * 模块 21：哈希表进阶与高效归类（21.1 – 21.3）
 * 数据结构大分类：coreConcept ≤ 160 字，exampleCode ≤ 18 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module21 = {
  id: 'module-21',
  order: 21,
  title: '模块 21：哈希表进阶与高效归类',
  summary: '掌握 Counter 一键频次统计、defaultdict 自动分组归类，以及两数之和的哈希秒查思维。',
  lessons: [
    {
      id: '21-1',
      moduleId: 'module-21',
      code: '21.1',
      title: '用 Counter 一键统计频次（告别手写计数循环）',
      coreConcept:
        '以前数列表里每个元素出现几次，得建空字典再写 for 循环累加；用 collections.Counter(列表) 一行就能全部数完！再调 .most_common(2) 立刻按频次从高到低拿到前两名。',
      exampleCode: [
        'from collections import Counter',
        '',
        'votes = ["苹果", "香蕉", "苹果", "橙子", "苹果", "香蕉"]',
        'cnt = Counter(votes)',
        'print(cnt)',
        'print(cnt.most_common(2))',
        'print(f"得票最多：{cnt.most_common(1)[0][0]}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '从标准库 collections 导入专门用来数数的计数器 Counter。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '模拟一份水果投票名单。' },
        { line: 4, text: '一行完成全部频次统计（右侧监视器会显示「计数器 (Counter)」专属标签）。' },
        { line: 5, text: '打印完整计票结果：苹果 3 票、香蕉 2 票、橙子 1 票。' },
        { line: 6, text: 'most_common(2) 直接返回得票最高的前 2 名：[("苹果", 3), ("香蕉", 2)]。' },
        { line: 7, text: '取第 1 名元组的第 0 项，拿到冠军名字 "苹果"。' },
      ],
      tweakTask: {
        instruction:
          '往第 3 行的 votes 里多加 3 个 "橙子" 再运行，看冠军如何变成橙子；还可以试试打印 print(cnt["西瓜"])，看 Counter 遇到没出现过的键会不会报 KeyError。',
        observeQuestion:
          '查询 cnt["西瓜"] 时返回了什么？相比普通字典，Counter 帮你省掉了哪些繁琐代码？',
      },
      challenge: {
        title: '咖啡店点单销量 Top 2 统计',
        scenario:
          '今日咖啡点单列表 orders = ["美式", "拿铁", "美式", "生椰", "拿铁", "美式", "拿铁", "美式"]。请用 Counter(orders) 统计销量存入 stats：第 1 行打印 stats["美式"]，第 2 行打印销量前两名 stats.most_common(2)。',
        requirements: [
          '导入 collections.Counter 并统计 orders 存入变量 stats',
          '调用 stats.most_common(2) 获取销量前两名',
          '第 1 行输出 4，第 2 行输出 [(\'美式\', 4), (\'拿铁\', 3)]',
        ],
        starterCode: [
          'from collections import Counter',
          'orders = ["美式", "拿铁", "美式", "生椰", "拿铁", "美式", "拿铁", "美式"]',
          '# 1. 用 Counter(orders) 统计存入 stats',
          '# 2. 第 1 行打印 stats["美式"]，第 2 行打印 stats.most_common(2)',
          '',
        ].join('\n'),
        hints: [
          '一行计数：stats = Counter(orders)。',
          '打印美式销量：print(stats["美式"])。',
          '打印前两名：print(stats.most_common(2))。',
        ],
        solution: [
          'from collections import Counter',
          'orders = ["美式", "拿铁", "美式", "生椰", "拿铁", "美式", "拿铁", "美式"]',
          'stats = Counter(orders)',
          'print(stats["美式"])',
          'print(stats.most_common(2))',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedCounter =
            (meta.imports || []).includes('collections') &&
            calls.includes('Counter') &&
            calls.includes('most_common');
          const vStats = findVar(variables, 'stats');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '4' &&
            lines[1].trim() === "[('美式', 4), ('拿铁', 3)]";

          const checks = [
            {
              label: '使用 Counter(orders) 统计并调用 .most_common(2)',
              passed: usedCounter && vStats?.rawType === 'Counter',
              detail:
                usedCounter && vStats?.rawType === 'Counter'
                  ? '已检测到计数器 stats 与 .most_common(2) 调用！'
                  : '请用 stats = Counter(orders) 统计并调用 stats.most_common(2)。',
            },
            {
              label: '第 1 行输出 4，第 2 行输出 [(\'美式\', 4), (\'拿铁\', 3)]',
              passed: outOk,
              detail: outOk
                ? '销量统计与 Top 2 榜单完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后遇到任何统计次数、找热词/销冠的需求，Counter 一行搞定。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '21-2',
      moduleId: 'module-21',
      code: '21.2',
      title: '用 defaultdict 自动分组归类（告别 if key not in d）',
      coreConcept:
        '把数据按类别分组装进普通字典时，每次碰到新分类都要先写 if 分类 not in d: d[分类] = []。用 defaultdict(list) 就像自带“自动建抽屉”功能：新分类一来自动配空列表，直接 .append() 就行！',
      exampleCode: [
        'from collections import defaultdict',
        '',
        'students = [("1班", "小明"), ("2班", "小红"), ("1班", "小刚"), ("2班", "小美")]',
        'groups = defaultdict(list)',
        'for cls, name in students:',
        '    groups[cls].append(name)',
        '',
        'for cls, members in groups.items():',
        '    print(f"{cls}：{members}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '从 collections 导入自动初始化默认值的字典 defaultdict。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '一组零散的 (班级, 学生姓名) 记录。' },
        { line: 4, text: '传入 list 表示“只要查到还没建过的键，就自动替我新建一个空列表 []”（监视器显示「默认字典」）。' },
        { line: 5, text: '遍历每条学生记录，拆出班级 cls 和姓名 name。' },
        { line: 6, text: '完全不用写 if cls not in groups，直接往对应班级列表里 append！' },
        { line: 7, text: '空行分隔。' },
        { line: 8, text: '遍历分组完毕的字典。' },
        { line: 9, text: '依次打印每个班的完整花名册。' },
      ],
      tweakTask: {
        instruction:
          '往第 3 行的 students 里追加一个新班级 ("3班", "阿杰")，再点「单步跟踪」看 groups["3班"] 是如何无需判断直接自动建好新抽屉的。',
        observeQuestion:
          '为什么 defaultdict(list) 里的 list 后面不加小括号 ()？如果把 list 换成 int，新键默认会初始化成什么值？',
      },
      challenge: {
        title: '生鲜超市水果与蔬菜自动分筐',
        scenario:
          '有一批混合进货清单 items = [("水果", "苹果"), ("蔬菜", "青菜"), ("水果", "香蕉"), ("蔬菜", "萝卜"), ("水果", "葡萄")]。请用 defaultdict(list) 建分组字典 baskets，循环把所有商品按类别归筐，最后第 1 行打印 baskets["水果"]，第 2 行打印 baskets["蔬菜"]。',
        requirements: [
          '使用 collections.defaultdict(list) 创建 baskets 并循环 .append() 归类',
          '第 1 行输出 [\'苹果\', \'香蕉\', \'葡萄\']',
          '第 2 行输出 [\'青菜\', \'萝卜\']',
        ],
        starterCode: [
          'from collections import defaultdict',
          'items = [("水果", "苹果"), ("蔬菜", "青菜"), ("水果", "香蕉"), ("蔬菜", "萝卜"), ("水果", "葡萄")]',
          '# 1. 创建 baskets = defaultdict(list) 并循环按类别归筐',
          '# 2. 分两行打印 baskets["水果"] 和 baskets["蔬菜"]',
          '',
        ].join('\n'),
        hints: [
          '初始化默认字典：baskets = defaultdict(list)。',
          '循环分组：for kind, name in items: baskets[kind].append(name)。',
          '最后两行写 print(baskets["水果"]) 和 print(baskets["蔬菜"])。',
        ],
        solution: [
          'from collections import defaultdict',
          'items = [("水果", "苹果"), ("蔬菜", "青菜"), ("水果", "香蕉"), ("蔬菜", "萝卜"), ("水果", "葡萄")]',
          'baskets = defaultdict(list)',
          'for kind, name in items:',
          '    baskets[kind].append(name)',
          'print(baskets["水果"])',
          'print(baskets["蔬菜"])',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedDd =
            (meta.imports || []).includes('collections') &&
            calls.includes('defaultdict') &&
            calls.includes('append');
          const vBaskets = findVar(variables, 'baskets');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['苹果', '香蕉', '葡萄']" &&
            lines[1].trim() === "['青菜', '萝卜']";

          const checks = [
            {
              label: '使用 defaultdict(list) 与 .append() 自动分组',
              passed: usedDd && vBaskets?.rawType === 'defaultdict',
              detail:
                usedDd && vBaskets?.rawType === 'defaultdict'
                  ? '已检测到默认字典 baskets 自动分组！'
                  : '请创建 baskets = defaultdict(list) 并用 baskets[kind].append(name) 分组。',
            },
            {
              label: '分两行准确输出水果筐与蔬菜筐列表',
              passed: outOk,
              detail: outOk
                ? '水果与蔬菜自动归筐结果完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！defaultdict(list) 是处理“按分类汇总列表”最清爽的利器。'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '21-3',
      moduleId: 'module-21',
      code: '21.3',
      title: '哈希思维实战：两数之和（用字典一遍扫描秒找配对）',
      coreConcept:
        '要在列表里找出相加等于目标值的两个数，笨办法是双层循环两两硬试；聪明做法是用字典当“记事本”记下见过的数字和位置：每看到一个数 x，立刻查记事本里有没有 目标 - x，一遍扫完秒出答案！',
      exampleCode: [
        'def two_sum(nums, target):',
        '    seen = {}',
        '    for i, x in enumerate(nums):',
        '        need = target - x',
        '        if need in seen:',
        '            return [seen[need], i]',
        '        seen[x] = i',
        '    return []',
        '',
        'print(two_sum([2, 7, 11, 15], 9))',
        'print(two_sum([3, 2, 4], 6))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义两数之和函数，找出相加等于 target 的两个下标。' },
        { line: 2, text: '准备哈希“记事本” seen，用来存 {已经见过的数字: 它的下标}。' },
        { line: 3, text: '只需一遍 for 循环从左到右扫描，enumerate 同时拿下标 i 和数字 x。' },
        { line: 4, text: '算出当前数字 x 的“另一半”还差多少：need = target - x。' },
        { line: 5, text: '去字典记事本里一步查询：另一半 need 之前出现过吗？' },
        { line: 6, text: '找到了！立刻返回之前那位的位置 seen[need] 和当前位置 i。' },
        { line: 7, text: '还没配对成功，就把当前数字 x 和位置 i 记到本子上留给后面查。' },
        { line: 8, text: '整轮找完都没配对时返回空列表。' },
        { line: 9, text: '空行分隔。' },
        { line: 10, text: '测试 2 + 7 = 9，立刻返回下标 [0, 1]。' },
        { line: 11, text: '测试 2 + 4 = 6，立刻返回下标 [1, 2]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」走完第 11 行 two_sum([3, 2, 4], 6)，观察函数内 seen 字典如何一步步记下 {3: 0} → {3: 0, 2: 1}，直到遇见 4 时一步命中返回 [1, 2]！',
        observeQuestion:
          '为什么要把第 7 行 seen[x] = i 写在第 5 行 if need in seen 的后面，而不是前面？提示：想想 target=6 且遇到数字 3 时会发生什么！',
      },
      challenge: {
        title: '超市满减凑单（一遍扫描两数之和）',
        scenario:
          '请你用单层循环 + 字典记事本实现函数 find_pair(prices, target)，找出价格列表里相加正好等于满减门槛 target 的两件商品下标 [i, j]（禁止写双层 for 暴力循环）。最后测试并打印 find_pair([15, 28, 35, 12], 50) 和 find_pair([8, 19, 21, 30], 40)。',
        requirements: [
          '定义函数 find_pair(prices, target)，只用 1 层 for 循环配合字典 seen 查找',
          '禁止使用双层嵌套 for 循环暴力试探',
          '第 1 行输出 [0, 2]，第 2 行输出 [1, 2]',
        ],
        starterCode: [
          'def find_pair(prices, target):',
          '    seen = {}',
          '    # 只写 1 层 for 循环，查 target - p 是否在 seen 里',
          '    pass',
          '',
          'print(find_pair([15, 28, 35, 12], 50))',
          'print(find_pair([8, 19, 21, 30], 40))',
        ].join('\n'),
        hints: [
          '用 for i, p in enumerate(prices): 扫描商品。',
          '算出差额 need = target - p；如果 need in seen，就 return [seen[need], i]。',
          '没找到就把当前商品记本子：seen[p] = i。',
        ],
        solution: [
          'def find_pair(prices, target):',
          '    seen = {}',
          '    for i, p in enumerate(prices):',
          '        need = target - p',
          '        if need in seen:',
          '            return [seen[need], i]',
          '        seen[p] = i',
          '    return []',
          '',
          'print(find_pair([15, 28, 35, 12], 50))',
          'print(find_pair([8, 19, 21, 30], 40))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const forCount = (code.match(/^\s*for\s+/gm) || []).length;
          const usedHashSinglePass =
            (meta.funcDefs || []).includes('find_pair') &&
            Boolean(meta.hasDict) &&
            Boolean(meta.hasFor) &&
            forCount === 1;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[0, 2]' &&
            lines[1].trim() === '[1, 2]';

          const checks = [
            {
              label: '用单层 for 循环 + 字典记事本实现 find_pair（非双层暴力循环）',
              passed: usedHashSinglePass,
              detail: usedHashSinglePass
                ? '单遍扫描哈希表写法规范高效！'
                : `检测到 ${forCount} 个 for 循环且字典使用=${meta.hasDict ? '是' : '否'}，请只用 1 层 for 搭配字典 seen 完成。`,
            },
            {
              label: '两组凑单测试依次输出 [0, 2] 和 [1, 2]',
              passed: outOk,
              detail: outOk
                ? '两组满减凑单秒查通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 21！你刚亲手解出了算法面试中最经典的“两数之和”哈希优化题！'
              : '还有一点小偏差，对照提示调整：',
            checks,
          };
        },
      },
    },
  ],
};
