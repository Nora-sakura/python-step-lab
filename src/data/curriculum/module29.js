/**
 * 模块 29：贪心与回溯入门（“只看眼前” vs “试错撤回”）（29.1 – 29.3）
 * 经典算法入门大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 */

export const module29 = {
  id: 'module-29',
  order: 29,
  title: '模块 29：贪心与回溯入门',
  summary: '直观对比“每步选眼前最划算”的贪心策略（含区间排期），以及“试错—深入—撤回”的回溯探索套路。',
  lessons: [
    {
      id: '29-1',
      moduleId: 'module-29',
      code: '29.1',
      title: '贪心算法入门（每步都挑眼前最划算的）',
      coreConcept:
        '贪心算法就像收拾限重行李箱想多装几件东西：不去瞻前顾后，先把物品按重量从小到大排好，每次闭眼挑当前最轻的那件塞进去，装不下立刻收手，就能保证装进的件数一定最多！',
      exampleCode: [
        'weights = [6, 2, 4, 1, 5, 3]',
        'limit = 10',
        'weights.sort()',
        'used = 0',
        'count = 0',
        'for i in range(len(weights)):',
        '    if used + weights[i] <= limit:',
        '        used += weights[i]',
        '        count += 1',
        '    else:',
        '        break',
        'print(f"最多装 {count} 件，共重 {used}kg")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '6 件待装物品的重量（单位 kg），初始顺序是打乱的。' },
        { line: 2, text: '书包最大承重上限为 10kg。' },
        { line: 3, text: '贪心前置动作：按重量从小到大排好，让最轻的物品排最前面！' },
        { line: 4, text: '记录当前书包已经装了多少公斤。' },
        { line: 5, text: '记录已经装进了多少件物品。' },
        { line: 6, text: '指针 i 依次考察从轻到重的每一件物品。' },
        { line: 7, text: '如果再塞进这件最轻的物品也不会超重（<= 10）。' },
        { line: 8, text: '把它装进书包，累加已用重量。' },
        { line: 9, text: '装入件数加 1。' },
        { line: 10, text: '一旦连当前最轻的都塞不进了。' },
        { line: 11, text: '后面的物品只会更重，直接 break 提前结束！' },
        { line: 12, text: '打印结果：最多装 4 件，共重 10kg（1+2+3+4）。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」先看第 3 行 weights 格子瞬间按重量排齐，再看指针 i 一路贪心装入 1、2、3、4 并在遇到 5 时果断刹车！把 limit 改成 15 再观察能装几件。',
        observeQuestion:
          '如果不先执行第 3 行的 weights.sort()，直接按原顺序 [6, 2, 4, ...] 装包，还能装满 4 件吗？',
      },
      challenge: {
        title: '贪心找零：算出最少需要几枚硬币',
        scenario:
          '收银台要找给顾客 amount 元零钱，手头有标准面额 coins（如 [1, 5, 10, 25]）。请用贪心算法编写 min_coins_greedy(amount, coins)：先把面额从大到小排序，每次尽量多用当前最大面额的硬币（用 // 算张数、%= 算剩余），返回最少硬币总数。',
        requirements: [
          '定义函数 min_coins_greedy(amount, coins)，先将硬币面额降序排序再循环贪心扣减',
          '第 1 行输出 6（63 = 25×2 + 10×1 + 1×3），第 2 行输出 3（41 = 20×2 + 1×1）',
        ],
        starterCode: [
          'def min_coins_greedy(amount, coins):',
          '    # 1. 把 coins 从大到小排序',
          '    # 2. 遍历每种面额 c，算出能用几枚 amount // c，再更新剩余 amount %= c',
          '    total = 0',
          '    return total',
          '',
          'print(min_coins_greedy(63, [1, 5, 10, 25]))',
          'print(min_coins_greedy(41, [1, 5, 10, 20]))',
        ].join('\n'),
        hints: [
          '降序排序：for c in sorted(coins, reverse=True):',
          '当前面额最多可用 cnt = amount // c 枚，累加 total += cnt。',
          '更新剩余零钱：amount %= c；循环结束 return total。',
        ],
        solution: [
          'def min_coins_greedy(amount, coins):',
          '    total = 0',
          '    for c in sorted(coins, reverse=True):',
          '        total += amount // c',
          '        amount %= c',
          '    return total',
          '',
          'print(min_coins_greedy(63, [1, 5, 10, 25]))',
          'print(min_coins_greedy(41, [1, 5, 10, 20]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const hasSort = calls.includes('sort') || calls.includes('sorted');
          const structOk =
            (meta.funcDefs || []).includes('min_coins_greedy') &&
            Boolean(meta.hasFor) &&
            hasSort;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '6' &&
            lines[1].trim() === '3';

          const checks = [
            {
              label: '使用排序 + for 循环贪心实现 min_coins_greedy',
              passed: structOk,
              detail: structOk
                ? '先排序再优先取大面额的贪心逻辑规范清晰！'
                : '请先将 coins 从大到小排序，再用 for 循环依次贪心扣减面额。',
            },
            {
              label: '两组找零测试依次输出 6 和 3',
              passed: outOk,
              detail: outOk
                ? '两组最少硬币数全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！“先排序 + 每步取当前最优”正是贪心算法最经典的操作范式。'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '29-2',
      moduleId: 'module-29',
      code: '29.2',
      title: '贪心实战：最多能安排几场会议（区间调度）',
      coreConcept:
        '同一间会议室收到一堆起止时间不同的申请，怎么排才能开最多场？秘诀不是挑最早开始的，也不是挑最短的，而是按“结束时间最早”排序：越早散会腾出场地，后面就能塞下越多场！',
      exampleCode: [
        'meetings = [[1, 4], [2, 3], [3, 5], [5, 7], [4, 8]]',
        'meetings.sort(key=lambda m: m[1])',
        'picked = []',
        'last_end = 0',
        'for start, end in meetings:',
        '    if start >= last_end:',
        '        picked.append([start, end])',
        '        last_end = end',
        'print(f"最多安排 {len(picked)} 场：{picked}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '5 场待排会议，每项为 [开始时间, 结束时间]。' },
        { line: 2, text: '核心贪心排序：按每场会议的结束时间 m[1] 从早到晚排列！' },
        { line: 3, text: '用来记录最终入选的会议列表。' },
        { line: 4, text: '记录上一场入选会议的结束时间，初始为 0 点。' },
        { line: 5, text: '按结束时间顺序逐场考察 [start, end]。' },
        { line: 6, text: '只要这场会议的开始时间不早于上一场的结束时间（不冲突）。' },
        { line: 7, text: '果断把这场会议安排进日程表 picked！' },
        { line: 8, text: '更新会议室最新空闲时间点为本场结束时间 end。' },
        { line: 9, text: '打印结果：最多安排 3 场：[[2, 3], [3, 5], [5, 7]]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」先观察第 2 行把 [2, 3] 排到了最前面，接着看 [1, 4] 和 [4, 8] 因为时间冲突被自动跳过！试着把第 2 行的 m[1] 改成 m[0]（按开始时间排），看排出来的场数会发生什么变化。',
        observeQuestion:
          '如果有一场特别长的全天会议 [0, 23]，为什么“按开始时间排序”会掉进陷阱，而“按结束时间排序”能完美避开它？',
      },
      challenge: {
        title: '校园活动室最大排期场数',
        scenario:
          '请用区间调度贪心算法实现 max_activities(intervals)：按活动结束时间升序排序，依次选入与上一场不冲突（start >= last_end）的活动，返回最多可安排的活动场数。测试三组排期表。',
        requirements: [
          '定义函数 max_activities(intervals)，按结束时间排序并贪心计数',
          '三组测试依次输出 3、3、2',
        ],
        starterCode: [
          'def max_activities(intervals):',
          '    # 按结束时间 x[1] 排序，维护 last_end 和 count 统计不冲突的最大场数',
          '    count = 0',
          '    return count',
          '',
          'print(max_activities([[1, 5], [2, 3], [3, 6], [6, 8], [7, 9]]))',
          'print(max_activities([[1, 2], [2, 3], [3, 4], [1, 4]]))',
          'print(max_activities([[1, 10], [2, 5], [6, 9]]))',
        ].join('\n'),
        hints: [
          '排序写：ordered = sorted(intervals, key=lambda x: x[1])。',
          '初始化 last_end = -1（或 0）与 count = 0。',
          '遍历 for start, end in ordered:，只要 start >= last_end 就 count += 1 且 last_end = end。',
        ],
        solution: [
          'def max_activities(intervals):',
          '    ordered = sorted(intervals, key=lambda x: x[1])',
          '    last_end = 0',
          '    count = 0',
          '    for start, end in ordered:',
          '        if start >= last_end:',
          '            count += 1',
          '            last_end = end',
          '    return count',
          '',
          'print(max_activities([[1, 5], [2, 3], [3, 6], [6, 8], [7, 9]]))',
          'print(max_activities([[1, 2], [2, 3], [3, 4], [1, 4]]))',
          'print(max_activities([[1, 10], [2, 5], [6, 9]]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const hasSort = calls.includes('sort') || calls.includes('sorted');
          const structOk =
            (meta.funcDefs || []).includes('max_activities') &&
            Boolean(meta.hasFor) &&
            hasSort;
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '3' &&
            lines[1].trim() === '3' &&
            lines[2].trim() === '2';

          const checks = [
            {
              label: '使用按结束时间排序 + for 循环贪心实现 max_activities',
              passed: structOk,
              detail: structOk
                ? '区间调度贪心排序与筛选结构规范！'
                : '请按活动结束时间排序后用 for 循环判断 start >= last_end 贪心计数。',
            },
            {
              label: '三组活动排期测试依次输出 3、3、2',
              passed: outOk,
              detail: outOk
                ? '三组区间调度用例全部精准通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！“按结束时间排序”是所有区间调度题的黄金法则。'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '29-3',
      moduleId: 'module-29',
      code: '29.3',
      title: '回溯算法直觉（试错—深入—撤回三部曲）',
      coreConcept:
        '当问题需要穷举所有可能组合（贪心搞不定时），就请出回溯算法！回溯就像走迷宫做选择：先选一个数放进 path（做选择），再递归往下探路（深入），探完立刻 path.pop()（撤回选择），接着试下一个岔路口！',
      exampleCode: [
        'nums = [1, 2, 3]',
        'path = []',
        'result = []',
        '',
        'def backtrack(start):',
        '    result.append(path.copy())',
        '    for i in range(start, len(nums)):',
        '        path.append(nums[i])',
        '        backtrack(i + 1)',
        '        path.pop()',
        '',
        'backtrack(0)',
        'print(f"共 {len(result)} 个子集：{result}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '准备 3 个待选数字，用来生成它们的全部子集组合。' },
        { line: 2, text: '当前正在尝试的临时选择路径 path。' },
        { line: 3, text: '最终收集所有合法子集的大口袋 result。' },
        { line: 4, text: '空行分隔回溯函数定义。' },
        { line: 5, text: '定义回溯函数：start 表示本轮只能从下标 start 往后挑，避免挑重。' },
        { line: 6, text: '把当前路径拍照留档（必须用 .copy() 拷贝，否则后面 pop 会把存好的也清空！）。' },
        { line: 7, text: '指针 i 挨个尝试从 start 到末尾的每个候选数字。' },
        { line: 8, text: '三部曲第 1 步【做选择】：把 nums[i] 放进当前路径 path。' },
        { line: 9, text: '三部曲第 2 步【深入探索】：带着这个选择继续往下挑后面的数字。' },
        { line: 10, text: '三部曲第 3 步【撤回选择】：刚才那条岔路探完了，把 nums[i] 弹出来还原现场！' },
        { line: 11, text: '空行分隔主调用。' },
        { line: 12, text: '从 0 号下标启动整棵选择树的回溯探索。' },
        { line: 13, text: '打印全部 8 个子集：[[], [1], [1, 2], [1, 2, 3], [1, 3], [2], [2, 3], [3]]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧 path 格子：亲眼看着 [1] → [1, 2] → [1, 2, 3] 一步步长长，再通过 path.pop() 退回 [1, 2] → [1] → [1, 3] 的“试错撤回”全过程！',
        observeQuestion:
          '回想 19.1 学过的浅拷贝：如果第 6 行直接写 result.append(path) 而不是 path.copy()，最后打印出来的 8 个子集会变成什么样？',
      },
      challenge: {
        title: '用回溯三部曲找出所有“两两组合”',
        scenario:
          '请使用回溯三部曲（path.append → 递归 → path.pop，禁止导入 itertools）实现 combine_two(nums)：从无重复数字列表 nums 中任选 2 个数字，按原顺序返回所有不重复组合。提示：当 len(path) == 2 时把 path.copy() 存入结果并 return！',
        requirements: [
          '定义函数 combine_two(nums)，用回溯三部曲（append / 递归 / pop / copy）收集 2 元组合',
          '禁止导入 itertools',
          '第 1 行输出 [[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]，第 2 行输出 [[10, 20], [10, 30], [20, 30]]',
        ],
        starterCode: [
          'def combine_two(nums):',
          '    res, path = [], []',
          '    def dfs(start):',
          '        # 当 len(path) == 2 时保存 path.copy() 并 return',
          '        # 否则循环 start..len(nums)-1，依次 append → dfs(i + 1) → pop',
          '        pass',
          '    dfs(0)',
          '    return res',
          '',
          'print(combine_two([1, 2, 3, 4]))',
          'print(combine_two([10, 20, 30]))',
        ].join('\n'),
        hints: [
          '终止条件：if len(path) == 2: res.append(path.copy()); return。',
          '选择循环：for i in range(start, len(nums)):',
          '三部曲：path.append(nums[i])、dfs(i + 1)、path.pop()。',
        ],
        solution: [
          'def combine_two(nums):',
          '    res, path = [], []',
          '    def dfs(start):',
          '        if len(path) == 2:',
          '            res.append(path.copy())',
          '            return',
          '        for i in range(start, len(nums)):',
          '            path.append(nums[i])',
          '            dfs(i + 1)',
          '            path.pop()',
          '    dfs(0)',
          '    return res',
          '',
          'print(combine_two([1, 2, 3, 4]))',
          'print(combine_two([10, 20, 30]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const imports = meta.imports || [];
          const structOk =
            (meta.funcDefs || []).includes('combine_two') &&
            !imports.includes('itertools') &&
            calls.includes('append') &&
            calls.includes('pop') &&
            calls.includes('copy');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[[1, 2], [1, 3], [1, 4], [2, 3], [2, 4], [3, 4]]' &&
            lines[1].trim() === '[[10, 20], [10, 30], [20, 30]]';

          const checks = [
            {
              label: '使用回溯三部曲（append / 递归 / pop + copy，未偷懒调用 itertools）',
              passed: structOk,
              detail: structOk
                ? '标准回溯三部曲（做选择→深入→撤回）写法非常地道！'
                : '请用 append、递归、pop 与 path.copy() 手写回溯，不要导入 itertools。',
            },
            {
              label: '两组测试依次输出 6 组与 3 组完整两两组合',
              passed: outOk,
              detail: outOk
                ? '两组组合结果全部精准无误！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 29！贪心与回溯两大策略的适用边界你已彻底分清！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
