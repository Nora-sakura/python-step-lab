/**
 * 模块 30：动态规划入门（把算过的答案存进小本本）（30.1 – 30.3）
 * 经典算法入门大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 */

export const module30 = {
  id: 'module-30',
  order: 30,
  title: '模块 30：动态规划入门（告别重复计算）',
  summary: '从给递归配“备忘录字典”自然过渡到一维 DP 填表，彻底看懂爬楼梯与不相邻最大收益两大经典 DP 模型。',
  lessons: [
    {
      id: '30-1',
      moduleId: 'module-30',
      code: '30.1',
      title: '记忆化递归（给递归配一本备忘录 memo）',
      coreConcept:
        '普通递归算斐波那契数列像健忘症，同一个 fib(3) 会被反复重算很多次！只要给函数配一个字典小本本 memo：每次开算前先查本子，查到了直接抄现成答案，没查到再算并记下来，调用次数瞬间暴跌！',
      exampleCode: [
        'slow_cnt = 0',
        'def fib_slow(n):',
        '    global slow_cnt',
        '    slow_cnt += 1',
        '    if n <= 1:',
        '        return n',
        '    return fib_slow(n - 1) + fib_slow(n - 2)',
        '',
        'memo, memo_cnt = {}, 0',
        'def fib_memo(n):',
        '    global memo_cnt',
        '    memo_cnt += 1',
        '    if n <= 1:',
        '        return n',
        '    if n not in memo:',
        '        memo[n] = fib_memo(n - 1) + fib_memo(n - 2)',
        '    return memo[n]',
        '',
        'print(f"普通：{fib_slow(6)}({slow_cnt}次) | 记忆化：{fib_memo(6)}({memo_cnt}次)")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '计数器：统计普通递归一共被调用了多少次。' },
        { line: 2, text: '定义不带记忆的普通递归斐波那契函数。' },
        { line: 3, text: '声明修改外部计数变量 slow_cnt。' },
        { line: 4, text: '每进一次函数就计步 + 1。' },
        { line: 5, text: '停止条件：第 0 项是 0，第 1 项是 1。' },
        { line: 6, text: '直接返回 n。' },
        { line: 7, text: '每次都老实分叉重算 n - 1 和 n - 2，大量子问题被重复计算。' },
        { line: 8, text: '空行分隔记忆化版本。' },
        { line: 9, text: '准备备忘录字典 memo 与记忆化调用计数器 memo_cnt。' },
        { line: 10, text: '定义带备忘录的记忆化递归函数。' },
        { line: 11, text: '声明修改外部计数变量 memo_cnt。' },
        { line: 12, text: '每次调用计步 + 1。' },
        { line: 13, text: '同样的最小子问题停止条件。' },
        { line: 14, text: '直接返回 n。' },
        { line: 15, text: '核心提速：先翻小本本，只有 n 还没记过时才动手算！' },
        { line: 16, text: '算完立刻把结果登记到 memo[n]，以后再问直接白嫖。' },
        { line: 17, text: '直接从小本本里取出 memo[n] 返回。' },
        { line: 18, text: '空行分隔结果对比输出。' },
        { line: 19, text: '打印对比：普通：8(25次) | 记忆化：8(11次)——算 n 越大差距越悬殊！' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察右侧 memo 字典如何一格格填满 {2: 1, 3: 2, 4: 3, 5: 5, 6: 8}；接着把第 19 行的两个 6 都改成 10 点「运行」，亲眼对比 177 次 vs 19 次的惊人差距！',
        observeQuestion:
          '如果把参数改成 30，普通递归为什么会瞬间卡死，而记忆化递归不到 60 次调用就秒出答案？',
      },
      challenge: {
        title: '三步跳台阶（记忆化递归防超时）',
        scenario:
          '小青蛙每次能跳 1、2 或 3 级台阶（已知 1 阶有 1 种、2 阶有 2 种、3 阶有 4 种，更高台阶满足 tri(n) = tri(n-1) + tri(n-2) + tri(n-3)）。请用带字典备忘录的记忆化递归实现 tri_steps(n, memo)，秒算 n = 10 和 n = 20 的跳法数！',
        requirements: [
          '定义记忆化递归函数 tri_steps(n, memo)，使用字典 memo 缓存已算结果',
          '第 1 行输出 274（n = 10），第 2 行输出 121415（n = 20）',
        ],
        starterCode: [
          'def tri_steps(n, memo):',
          '    if n == 1: return 1',
          '    if n == 2: return 2',
          '    if n == 3: return 4',
          '    # 若 n 已在 memo 中直接返回；否则算前三项之和存入 memo[n] 后返回',
          '    return 0',
          '',
          'print(tri_steps(10, {}))',
          'print(tri_steps(20, {}))',
        ].join('\n'),
        hints: [
          '先查本子：if n in memo: return memo[n]。',
          '没算过再递归：memo[n] = tri_steps(n - 1, memo) + tri_steps(n - 2, memo) + tri_steps(n - 3, memo)。',
          '最后返回 return memo[n]。',
        ],
        solution: [
          'def tri_steps(n, memo):',
          '    if n == 1: return 1',
          '    if n == 2: return 2',
          '    if n == 3: return 4',
          '    if n not in memo:',
          '        memo[n] = (',
          '            tri_steps(n - 1, memo)',
          '            + tri_steps(n - 2, memo)',
          '            + tri_steps(n - 3, memo)',
          '        )',
          '    return memo[n]',
          '',
          'print(tri_steps(10, {}))',
          'print(tri_steps(20, {}))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const recCalls = (code.match(/\btri_steps\s*\(/g) || []).length;
          const usesMemo = /\bmemo\s*\[/.test(code);
          const structOk =
            (meta.funcDefs || []).includes('tri_steps') &&
            usesMemo &&
            recCalls >= 5;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '274' &&
            lines[1].trim() === '121415';

          const checks = [
            {
              label: '使用字典 memo 缓存并递归实现 tri_steps',
              passed: structOk,
              detail: structOk
                ? '记忆化递归查表与存表结构规范高效！'
                : '请在 tri_steps 中使用 memo[n] 读写缓存，并通过三路递归计算。',
            },
            {
              label: '两组测试依次输出 274 和 121415',
              passed: outOk,
              detail: outOk
                ? 'n = 10 与 n = 20 全部秒出精准结果！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！给递归配上一本 memo 备忘录，你就已经一只脚踏进动态规划的大门了！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '30-2',
      moduleId: 'module-30',
      code: '30.2',
      title: '一维 DP 填表（爬楼梯：从小格子往右推）',
      coreConcept:
        '既然记忆化只是把小答案存起来，不如直接扔掉递归，建一排格子 dp 从小到大一格格往右填！爬到第 i 阶只可能从第 i-1 阶跨 1 步，或从第 i-2 阶跨 2 步上来，所以 dp[i] = dp[i-1] + dp[i-2]！',
      exampleCode: [
        'n = 6',
        'dp = [0] * (n + 1)',
        'dp[1] = 1',
        'dp[2] = 2',
        'for i in range(3, n + 1):',
        '    dp[i] = dp[i - 1] + dp[i - 2]',
        'print(f"爬 {n} 阶共有 {dp[n]} 种走法")',
        'print(f"DP 表格：{dp}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '设定楼梯总共有 6 阶。' },
        { line: 2, text: '创建 7 个格子的 DP 表格（下标 0..6 对应第几阶），初始全填 0。' },
        { line: 3, text: '填好最简单的起跑答案：爬到第 1 阶只有 1 种走法。' },
        { line: 4, text: '填好第 2 阶答案：可 1+1 或直接 2，共 2 种走法。' },
        { line: 5, text: '指针 i 从第 3 阶一路向右推演到第 6 阶。' },
        { line: 6, text: '状态转移核心公式：当前格子的走法数 = 前一格 + 前两格（单步看右侧格子逐个闪烁填满！）。' },
        { line: 7, text: '打印第 6 阶最终答案：13 种走法。' },
        { line: 8, text: '把整张填好的 DP 表格打印出来：[0, 1, 2, 3, 5, 8, 13]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧 dp 数组格子与指针 i：亲眼看着 3、5、8、13 顺着格子从左到右依次点亮填满！再把 n 改成 8 看看第 8 阶有多少种走法。',
        observeQuestion:
          '对比 30.1 的记忆化递归和本节的 DP 填表：一个是“从大往下问”，一个是“从小往大填”，你觉得哪种写法更不容易撞上 RecursionError？',
      },
      challenge: {
        title: '最少体力爬楼梯（一维 DP 填表）',
        scenario:
          '每级台阶踩上去都要花体力 cost[i]，你可以从第 0 阶或第 1 阶免费起步，每次跨 1 阶或 2 阶。请用一维 dp 数组（长度 len(cost) + 1，dp[0]=0, dp[1]=0）实现 min_climb_cost(cost)：dp[i] 表示到达第 i 阶的最少体力，由前两阶推出来，返回楼顶 dp[-1]。',
        requirements: [
          '定义函数 min_climb_cost(cost)，用一维列表 dp 与 for 循环从左向右填表',
          '第 1 行输出 15，第 2 行输出 4',
        ],
        starterCode: [
          'def min_climb_cost(cost):',
          '    n = len(cost)',
          '    dp = [0] * (n + 1)',
          '    # 从 i = 2 填到 n：比较从 i-1 跨 1 步 vs 从 i-2 跨 2 步谁更省力',
          '    return dp[n]',
          '',
          'print(min_climb_cost([10, 15, 20]))',
          'print(min_climb_cost([1, 100, 1, 1, 100, 1]))',
        ].join('\n'),
        hints: [
          '循环范围：for i in range(2, n + 1):',
          '两种上法花费分别是 dp[i - 1] + cost[i - 1] 和 dp[i - 2] + cost[i - 2]。',
          '取更小的填入表格：dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])。',
        ],
        solution: [
          'def min_climb_cost(cost):',
          '    n = len(cost)',
          '    dp = [0] * (n + 1)',
          '    for i in range(2, n + 1):',
          '        dp[i] = min(dp[i - 1] + cost[i - 1], dp[i - 2] + cost[i - 2])',
          '    return dp[n]',
          '',
          'print(min_climb_cost([10, 15, 20]))',
          'print(min_climb_cost([1, 100, 1, 1, 100, 1]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('min_climb_cost') &&
            Boolean(meta.hasFor) &&
            targets.includes('dp');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '15' &&
            lines[1].trim() === '4';

          const checks = [
            {
              label: '使用一维 dp 列表与 for 循环填表实现 min_climb_cost',
              passed: structOk,
              detail: structOk
                ? '一维 DP 填表结构简洁规范！'
                : '请定义 dp 列表并用 for 循环从 2 到 n 逐步填入最优值。',
            },
            {
              label: '两组楼梯测试依次输出 15 和 4',
              passed: outOk,
              detail: outOk
                ? '两组最少体力消耗全部精准计算！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经亲手用 DP 表格解决了带“最小代价”的最优化问题！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '30-3',
      moduleId: 'module-30',
      code: '30.3',
      title: '经典 DP 实战：不相邻最大收益（选或不选）',
      coreConcept:
        '连续两天接高强度兼职会累垮，只能隔天接单！怎么挑出总报酬最高的排班？面对第 i 天的报酬，只做一道“二选一”：要么今天休息沿用昨天最高收益 dp[i-1]，要么今天接单加上前天最高收益 dp[i-2] + rewards[i]，谁大选谁！',
      exampleCode: [
        'rewards = [2, 7, 9, 3, 1, 5]',
        'n = len(rewards)',
        'dp = [0] * n',
        'dp[0] = rewards[0]',
        'dp[1] = max(rewards[0], rewards[1])',
        'for i in range(2, n):',
        '    skip_today = dp[i - 1]',
        '    take_today = dp[i - 2] + rewards[i]',
        '    dp[i] = max(skip_today, take_today)',
        'print(f"最高不相邻收益：{dp[-1]}")',
        'print(f"DP 表格：{dp}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '连续 6 天每天的兼职报酬列表。' },
        { line: 2, text: '记下总天数 n = 6。' },
        { line: 3, text: '准备 6 格 DP 表格：dp[i] 表示截止到第 i 天能赚到的最高总报酬。' },
        { line: 4, text: '只有第 0 天时，当然直接接单赚 2 元。' },
        { line: 5, text: '前两天只能二选一，选更值钱的 max(2, 7) = 7 元。' },
        { line: 6, text: '指针 i 从第 2 天开始，每天做一次“接还是歇”的二选一。' },
        { line: 7, text: '选项 A（今天休息）：总收入维持昨天最高纪录 dp[i - 1]。' },
        { line: 8, text: '选项 B（今天接单）：昨天必须歇着，所以用前天纪录 dp[i - 2] 加上今天报酬。' },
        { line: 9, text: '两种选择挑更大的填进 dp[i]（单步看右侧 rewards 与 dp 两排格子同步推进！）。' },
        { line: 10, text: '打印最终最高收益：16（选第 0、2、5 天：2 + 9 + 5）。' },
        { line: 11, text: '打印完整 DP 推演过程：[2, 7, 11, 11, 12, 16]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」上下对照右侧的 rewards 与 dp 两排格子：特别留意 i = 3 时为什么 skip_today(11) 赢了 take_today(10)，而 i = 5 时 take_today(16) 反超！试着把 rewards 改成 [2, 1, 1, 2] 跑一遍，看 DP 如何自动选出首尾两头！',
        observeQuestion:
          '对于 [2, 1, 1, 2]，如果简单按“全选奇数天”或“全选偶数天”分别能拿多少？为什么 DP 能拿到更高的 4？',
      },
      challenge: {
        title: '经典打家劫舍：不相邻房间最高收益',
        scenario:
          '给定一排房间的价值列表 houses，不能连续选择相邻两间房。请用一维 DP 表格实现函数 max_loot(houses) 返回最高总价值（注意：如果只有 1 间房，要能直接返回 houses[0] 不越界！）。测试三组房间分布。',
        requirements: [
          '定义函数 max_loot(houses)，用一维 dp 数组与 for 循环做“选或不选”状态转移',
          '正确处理只有 1 间房的边界情况',
          '三组测试 [1, 2, 3, 1]、[2, 1, 1, 2]、[8] 依次输出 4、4、8',
        ],
        starterCode: [
          'def max_loot(houses):',
          '    if len(houses) == 1:',
          '        return houses[0]',
          '    dp = [0] * len(houses)',
          '    # 初始化 dp[0]、dp[1]，再用 for 循环填满 dp[2..] 并返回 dp[-1]',
          '    return dp[-1]',
          '',
          'print(max_loot([1, 2, 3, 1]))',
          'print(max_loot([2, 1, 1, 2]))',
          'print(max_loot([8]))',
        ].join('\n'),
        hints: [
          '初始两格：dp[0] = houses[0]，dp[1] = max(houses[0], houses[1])。',
          '状态转移循环：for i in range(2, len(houses)):',
          '每格二选一：dp[i] = max(dp[i - 1], dp[i - 2] + houses[i])，最后 return dp[-1]。',
        ],
        solution: [
          'def max_loot(houses):',
          '    if len(houses) == 1:',
          '        return houses[0]',
          '    dp = [0] * len(houses)',
          '    dp[0] = houses[0]',
          '    dp[1] = max(houses[0], houses[1])',
          '    for i in range(2, len(houses)):',
          '        dp[i] = max(dp[i - 1], dp[i - 2] + houses[i])',
          '    return dp[-1]',
          '',
          'print(max_loot([1, 2, 3, 1]))',
          'print(max_loot([2, 1, 1, 2]))',
          'print(max_loot([8]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('max_loot') &&
            Boolean(meta.hasFor) &&
            targets.includes('dp');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '4' &&
            lines[1].trim() === '4' &&
            lines[2].trim() === '8';

          const checks = [
            {
              label: '使用一维 dp 表格与 for 循环实现 max_loot',
              passed: structOk,
              detail: structOk
                ? '经典一维 DP“选或不选”模型写得非常漂亮！'
                : '请定义 dp 数组并用 for 循环按“选或不选”状态转移填表。',
            },
            {
              label: '三组测试依次输出 4、4、8（含隔两位跳跃与单房间边界）',
              passed: outOk,
              detail: outOk
                ? '全部三组经典测试（含单房间边界与首尾跳跃）精准通关！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '盛大通关！你已经走完从零基础语法、数据结构到经典算法（共 30 模块 90 节）的完整成长路径！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
