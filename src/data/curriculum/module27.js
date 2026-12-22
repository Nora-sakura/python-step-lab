/**
 * 模块 27：滑动窗口（动态伸缩的“取景框”）（27.1 – 27.3）
 * 经典算法入门大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 */

export const module27 = {
  id: 'module-27',
  order: 27,
  title: '模块 27：滑动窗口（动态伸缩的取景框）',
  summary: '掌握固定窗口增量更新、可变窗口伸缩寻最短，以及结合集合 set 的字符串无重复窗口实战。',
  lessons: [
    {
      id: '27-1',
      moduleId: 'module-27',
      code: '27.1',
      title: '固定大小滑动窗口（加进来的、减离开的）',
      coreConcept:
        '求连续 k 天的最高销售额，不必每次把窗内数字重加一遍！把长度固定为 k 的取景框向右滑一格时，只需加上右边刚滑进来的新数、减去左边刚滑出去的旧数，一步就能更新窗口总和。',
      exampleCode: [
        'sales = [4, 2, 7, 5, 9, 3, 6]',
        'k = 3',
        'left, right = 0, k - 1',
        'win_sum = sum(sales[:k])',
        'best = win_sum',
        'for right in range(k, len(sales)):',
        '    left = right - k + 1',
        '    win_sum += sales[right] - sales[left - 1]',
        '    if win_sum > best:',
        '        best = win_sum',
        'print(f"连续 {k} 天最高销售额：{best}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '连续 7 天的日销售额列表。' },
        { line: 2, text: '取景框固定宽度为连续 3 天。' },
        { line: 3, text: '初始窗口框住下标 0 到 2（右侧格子会给 [0..2] 涂上浅蓝窗口高亮）。' },
        { line: 4, text: '先算出第一个 3 天窗口 [4, 2, 7] 的总和 13。' },
        { line: 5, text: '把初始窗口总和 13 记为当前最高纪录 best。' },
        { line: 6, text: '窗口右边界 right 逐格向右滑动（从下标 3 滑到 6）。' },
        { line: 7, text: '左边界 left 紧跟着同步右移，始终保持窗口宽度正好是 k。' },
        { line: 8, text: '核心增量公式：加上刚进窗的 sales[right]，减去刚出窗的 sales[left - 1]！' },
        { line: 9, text: '如果当前窗口总和刷新了历史最高纪录。' },
        { line: 10, text: '更新最高销售额 best。' },
        { line: 11, text: '打印结果：连续 3 天最高销售额：21（来自 [7, 5, 9]）。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧 sales 格子上方的蓝色 left、玫红 right 与浅蓝窗口高亮区域，看整个 3 格取景框如何一路向右平移！再把第 2 行改成 k = 2 观察窗口宽度变化。',
        observeQuestion:
          '如果列表有 10 万天、窗口宽 k = 1000，用“加新减旧”和“每次重新 sum 切片”相比省掉了多少重复加法？',
      },
      challenge: {
        title: '统计连续 k 小时的最高客流量',
        scenario:
          '请用固定大小滑动窗口实现函数 max_window_sum(nums, k)：先算第一个宽度为 k 的窗口总和，再用单层 for 循环每次“加新进元素、减刚离开元素”更新窗口和并返回最大值（禁止在循环内部反复切片求和）。',
        requirements: [
          '定义函数 max_window_sum(nums, k)，使用单层循环加新减旧维护窗口总和',
          '禁止在循环内对切片反复调用 sum(nums[...])',
          '第 1 行输出 73，第 2 行输出 13',
        ],
        starterCode: [
          'def max_window_sum(nums, k):',
          '    win_sum = sum(nums[:k])',
          '    best = win_sum',
          '    # 用 for right in range(k, len(nums)): 加右边新数、减左边旧数并更新 best',
          '    return best',
          '',
          'print(max_window_sum([10, 25, 18, 30, 22, 15, 28], 3))',
          'print(max_window_sum([5, 1, 9, 4, 8], 2))',
        ].join('\n'),
        hints: [
          '循环头写：for right in range(k, len(nums)):',
          '刚离开窗口的是左边第 right - k 号元素，所以写：win_sum += nums[right] - nums[right - k]。',
          '每次更新完 win_sum 后写：if win_sum > best: best = win_sum（或 best = max(best, win_sum)）。',
        ],
        solution: [
          'def max_window_sum(nums, k):',
          '    win_sum = sum(nums[:k])',
          '    best = win_sum',
          '    for right in range(k, len(nums)):',
          '        win_sum += nums[right] - nums[right - k]',
          '        if win_sum > best:',
          '            best = win_sum',
          '    return best',
          '',
          'print(max_window_sum([10, 25, 18, 30, 22, 15, 28], 3))',
          'print(max_window_sum([5, 1, 9, 4, 8], 2))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const forLines = code.split('\n').slice(
            Math.max(0, code.split('\n').findIndex((l) => /^\s*for\s+/.test(l)))
          );
          const loopBody = forLines.join('\n');
          const hasLoopSliceSum = /sum\s*\([^)]*:/.test(loopBody);
          const structOk =
            (meta.funcDefs || []).includes('max_window_sum') &&
            Boolean(meta.hasFor) &&
            !hasLoopSliceSum;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '73' &&
            lines[1].trim() === '13';

          const checks = [
            {
              label: '使用固定滑动窗口增量更新实现 max_window_sum（未在循环内反复切片求和）',
              passed: structOk,
              detail: structOk
                ? '固定滑动窗口增量更新写法非常地道！'
                : '请先算首个窗口总和，再在 for 循环中用“加新数、减旧数”更新，不要在循环内反复 sum(nums[...])。',
            },
            {
              label: '两组测试数据依次输出 73 和 13',
              passed: outOk,
              detail: outOk
                ? '两组连续窗口最高值全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！固定大小滑动窗口把重复求和变成一步加减，效率立刻起飞。'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '27-2',
      moduleId: 'module-27',
      code: '27.2',
      title: '可变大小滑动窗口（先撑大达标，再尽力收缩）',
      coreConcept:
        '当窗口长度不固定、想找“总和至少达到 target 的最短连续片段”时，就像毛毛虫爬行：右边界 right 不断往前伸吃进新数；一旦总和达标，左边界 left 就赶紧缩回来挤干水分，记下最短长度！',
      exampleCode: [
        'nums = [2, 3, 1, 2, 4, 3]',
        'target = 7',
        'left = 0',
        'win_sum = 0',
        'best = len(nums) + 1',
        'for right in range(len(nums)):',
        '    win_sum += nums[right]',
        '    while win_sum >= target:',
        '        cur_len = right - left + 1',
        '        if cur_len < best:',
        '            best = cur_len',
        '        win_sum -= nums[left]',
        '        left += 1',
        'print(f"最短达标长度：{best}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '6 个正整数组成的测试数组。' },
        { line: 2, text: '目标要求：连续片段总和至少达到 7。' },
        { line: 3, text: '左边界指针 left 从 0 号格出发。' },
        { line: 4, text: '记录当前窗口内所有数字之和。' },
        { line: 5, text: '先把最短长度初始化为一个不可能达到的“极大值”（长度 + 1）。' },
        { line: 6, text: '右边界 right 负责向前扩张，逐个把新数字纳进窗口。' },
        { line: 7, text: '新进入的数字加进窗口总和 win_sum。' },
        { line: 8, text: '只要当前窗口总和已经达标（>= 7），就循环尝试往右收缩左边界！' },
        { line: 9, text: '算出此刻达标窗口的长度：right - left + 1。' },
        { line: 10, text: '如果比之前记录的最短长度更短。' },
        { line: 11, text: '刷新最短纪录 best。' },
        { line: 12, text: '把最左边那个数字移出窗口总和，看看缩掉它之后还达不达标。' },
        { line: 13, text: '左边界 left 右移一格完成收缩。' },
        { line: 14, text: '打印结果：最短达标长度：2（来自末尾的 [4, 3]）。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察右侧浅蓝窗口像毛毛虫一样先拉长、达标后迅速从左边缩紧的节奏！把 target 改成 10 再走一遍，看最短达标窗口落在哪几个格子。',
        observeQuestion:
          '为什么第 8 行要用 while 而不是 if？如果只缩一次会漏掉什么情况？',
      },
      challenge: {
        title: '寻找凑够目标金额的最短连续天数',
        scenario:
          '请用可变大小滑动窗口实现函数 min_subarray_len(nums, target)：返回总和 >= target 的最短连续子数组长度；如果整个列表全加起来都没达到 target，则返回 0。测试三组数据。',
        requirements: [
          '定义函数 min_subarray_len(nums, target)，使用 for 扩张右边界 + while 收缩左边界',
          '所有元素总和仍小于 target 时正确返回 0',
          '三组测试依次输出 2、0、1',
        ],
        starterCode: [
          'def min_subarray_len(nums, target):',
          '    left = 0',
          '    win_sum = 0',
          '    best = len(nums) + 1',
          '    # for right 扩张窗口；while win_sum >= target 更新 best 并收缩 left',
          '    return 0 if best > len(nums) else best',
          '',
          'print(min_subarray_len([1, 4, 2, 5, 3, 2], 8))',
          'print(min_subarray_len([2, 2, 2, 2], 10))',
          'print(min_subarray_len([3, 1, 6, 2], 6))',
        ].join('\n'),
        hints: [
          '外层循环：for right in range(len(nums)): win_sum += nums[right]。',
          '内层收缩：while win_sum >= target:，用 best = min(best, right - left + 1) 更新答案。',
          '收缩两步不能忘：win_sum -= nums[left] 和 left += 1；最后若 best 没被更新过返回 0。',
        ],
        solution: [
          'def min_subarray_len(nums, target):',
          '    left = 0',
          '    win_sum = 0',
          '    best = len(nums) + 1',
          '    for right in range(len(nums)):',
          '        win_sum += nums[right]',
          '        while win_sum >= target:',
          '            best = min(best, right - left + 1)',
          '            win_sum -= nums[left]',
          '            left += 1',
          '    return 0 if best > len(nums) else best',
          '',
          'print(min_subarray_len([1, 4, 2, 5, 3, 2], 8))',
          'print(min_subarray_len([2, 2, 2, 2], 10))',
          'print(min_subarray_len([3, 1, 6, 2], 6))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('min_subarray_len') &&
            Boolean(meta.hasFor && meta.hasWhile) &&
            targets.includes('left');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '2' &&
            lines[1].trim() === '0' &&
            lines[2].trim() === '1';

          const checks = [
            {
              label: '使用 for 扩张 + while 收缩（left 指针）实现可变滑动窗口',
              passed: structOk,
              detail: structOk
                ? '可变滑动窗口扩张/收缩双循环结构完全规范！'
                : '请用 for 推进右边界、while 收缩左边界 left 实现 min_subarray_len。',
            },
            {
              label: '三组测试依次输出 2、0、1（含无解返回 0 与单元素达标）',
              passed: outOk,
              detail: outOk
                ? '三组边界与常规用例全部精准通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经掌握了“右扩左缩”的可变滑动窗口核心套路！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '27-3',
      moduleId: 'module-27',
      code: '27.3',
      title: '字符串滑动窗口实战（最长无重复片段）',
      coreConcept:
        '把滑动窗口和集合 set 联手，就能秒解经典面试题“最长不含重复字符的子串”：集合负责一步查出新字符有没有撞车；只要撞车，就持续把左边字符踢出集合、收紧 left，直到窗口重回干净！',
      exampleCode: [
        'chars = list("abcbde")',
        'seen = set()',
        'left = 0',
        'best = 0',
        'for right in range(len(chars)):',
        '    while chars[right] in seen:',
        '        seen.remove(chars[left])',
        '        left += 1',
        '    seen.add(chars[right])',
        '    best = max(best, right - left + 1)',
        'print(f"最长无重复片段长度：{best}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '把 6 字母字符串拆成字符列表，方便在右侧数组格子上直接看到窗口滑动。' },
        { line: 2, text: '用集合 seen 登记当前窗口里已经出现过的字符（查找只需 1 步）。' },
        { line: 3, text: '窗口左边界 left 从 0 出发。' },
        { line: 4, text: '记录见过的最长干净窗口长度。' },
        { line: 5, text: '右边界 right 逐个把新字符迎进窗口。' },
        { line: 6, text: '一旦发现新字符 chars[right] 已经在窗口里出现过（撞车了！）。' },
        { line: 7, text: '把最左边的字符从集合 seen 中请出去。' },
        { line: 8, text: '左边界 left 右移一格，直到把前面那个重复字符也踢出去为止。' },
        { line: 9, text: '现在窗口干净了，安心把新字符登记进 seen。' },
        { line: 10, text: '用当前窗口宽度 right - left + 1 刷新最长纪录 best。' },
        { line: 11, text: '打印结果：最长无重复片段长度：4（对应片段 "cbde"）。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」特别盯住 right = 3（遇到第二个 "b"）的那一刻：看 while 循环如何连续把 "a" 和旧 "b" 从 seen 中移出、left 一路滑到 2，再把新 "b" 放进来！',
        observeQuestion:
          '当遇到第二个 "b" 时，为什么在踢出旧 "b" 之前，必须连它前面的 "a" 也一起踢出窗口？',
      },
      challenge: {
        title: '找出密码串中最长的不重复连续片段',
        scenario:
          '请使用滑动窗口 + 集合 set 实现函数 longest_unique_len(text)：返回字符串 text 中“不含任何重复字符的最长连续子串”的长度，并测试三组字符串。',
        requirements: [
          '定义函数 longest_unique_len(text)，结合 set 集合与滑动窗口（for + while）',
          '三组测试 "abcabcbb"、"pwwkew"、"bbbb" 依次输出 3、3、1',
        ],
        starterCode: [
          'def longest_unique_len(text):',
          '    seen = set()',
          '    left = 0',
          '    best = 0',
          '    # 右边界逐个加入字符；若撞车就循环移除 text[left] 并让 left += 1',
          '    return best',
          '',
          'print(longest_unique_len("abcabcbb"))',
          'print(longest_unique_len("pwwkew"))',
          'print(longest_unique_len("bbbb"))',
        ].join('\n'),
        hints: [
          '外层用 for right in range(len(text)): 遍历每个位置。',
          '撞车时写：while text[right] in seen: seen.remove(text[left]); left += 1。',
          '接着写 seen.add(text[right]) 并用 best = max(best, right - left + 1) 更新最长长度。',
        ],
        solution: [
          'def longest_unique_len(text):',
          '    seen = set()',
          '    left = 0',
          '    best = 0',
          '    for right in range(len(text)):',
          '        while text[right] in seen:',
          '            seen.remove(text[left])',
          '            left += 1',
          '        seen.add(text[right])',
          '        best = max(best, right - left + 1)',
          '    return best',
          '',
          'print(longest_unique_len("abcabcbb"))',
          'print(longest_unique_len("pwwkew"))',
          'print(longest_unique_len("bbbb"))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('longest_unique_len') &&
            Boolean(meta.hasFor && meta.hasWhile) &&
            calls.includes('set');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '3' &&
            lines[1].trim() === '3' &&
            lines[2].trim() === '1';

          const checks = [
            {
              label: '结合 set 与 for + while 滑动窗口实现 longest_unique_len',
              passed: structOk,
              detail: structOk
                ? '滑动窗口 + 集合去重组合拳写得非常漂亮！'
                : '请使用 set() 搭配 for（右扩）+ while（左缩）实现 longest_unique_len。',
            },
            {
              label: '三组字符串测试依次输出 3、3、1',
              passed: outOk,
              detail: outOk
                ? '三组经典测试用例全部精准通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 27！滑动窗口是高频刷题利器，三大场景你已全部收入囊中！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
