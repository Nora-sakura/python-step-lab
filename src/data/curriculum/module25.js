/**
 * 模块 25：基础排序直觉（25.1 – 25.3）
 * 经典算法入门大分类：结合数组与指针格子视图，coreConcept ≤ 160 字，exampleCode ≤ 20 行
 */

export const module25 = {
  id: 'module-25',
  order: 25,
  title: '模块 25：基础排序直觉',
  summary: '借助数组格子与指针标签，直观掌握冒泡排序、选择排序与插入排序的每一步交换过程。',
  lessons: [
    {
      id: '25-1',
      moduleId: 'module-25',
      code: '25.1',
      title: '冒泡排序 Bubble Sort（大数像气泡一样浮到末尾）',
      coreConcept:
        '冒泡排序就像水底冒气泡：从左到右把相邻两个数两两比较，只要左边比右边大就当场交换。每完整扫完一轮，当前最大的数就会一路被顶到最右边站好，重复几轮整排就整齐了。',
      exampleCode: [
        'nums = [5, 3, 8, 1, 4]',
        'n = len(nums)',
        'for i in range(n - 1):',
        '    for j in range(n - 1 - i):',
        '        if nums[j] > nums[j + 1]:',
        '            nums[j], nums[j + 1] = nums[j + 1], nums[j]',
        'print(f"排序结果：{nums}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '准备 5 个乱序数字（短数组方便单步完整观察每一个格子变动）。' },
        { line: 2, text: '记下数组长度 n = 5。' },
        { line: 3, text: '外层循环控制一共冒几轮泡：5 个数最多排 4 轮，最后一个自然就位。' },
        { line: 4, text: '内层指针 j 从左往右两两对比；末尾已有 i 个最大数排好，所以减去 i 不用重复比。' },
        { line: 5, text: '如果左边格子 nums[j] 比右边格子 nums[j + 1] 更大，说明顺序反了。' },
        { line: 6, text: 'Python 一行交换两个格子的值（单步跟踪时这两个格子会立刻闪烁高亮！）。' },
        { line: 7, text: '全部气泡浮完后打印有序结果：[1, 3, 4, 5, 8]。' },
      ],
      tweakTask: {
        instruction:
          '点击「单步跟踪」盯住右侧 nums 数组方块格子：看指针 j 一路向右扫描，数字 8 如何在第 1 轮像气泡一样连续交换浮到最后 4 号位！接着把第 5 行的 > 改成 < 体验从大到小排序。',
        observeQuestion:
          '为什么内层循环范围是 range(n - 1 - i) 而不是 range(n - 1)？末尾的 - i 省掉了什么多余比较？',
      },
      challenge: {
        title: '用冒泡排序把商品价格从低到高排整齐',
        scenario:
          '请手写冒泡排序函数 bubble_sort(arr)：使用双层 for 循环与相邻元素交换把列表从小到大排好并返回 arr（禁止偷懒调用 .sort() 或 sorted()）。最后测试并打印两组价格列表。',
        requirements: [
          '定义函数 bubble_sort(arr)，用双层 for 循环与相邻交换实现冒泡排序',
          '禁止调用内置 .sort() 或 sorted()',
          '第 1 行输出 [8, 15, 19, 29, 42]，第 2 行输出 [1, 2, 6, 9]',
        ],
        starterCode: [
          'def bubble_sort(arr):',
          '    n = len(arr)',
          '    # 写双层 for 循环：若 arr[j] > arr[j + 1] 则交换两格',
          '    return arr',
          '',
          'print(bubble_sort([29, 15, 42, 8, 19]))',
          'print(bubble_sort([6, 2, 9, 1]))',
        ].join('\n'),
        hints: [
          '外层写 for i in range(n - 1):，内层写 for j in range(n - 1 - i):。',
          '判断并交换：if arr[j] > arr[j + 1]: arr[j], arr[j + 1] = arr[j + 1], arr[j]。',
          '循环外返回 return arr。',
        ],
        solution: [
          'def bubble_sort(arr):',
          '    n = len(arr)',
          '    for i in range(n - 1):',
          '        for j in range(n - 1 - i):',
          '            if arr[j] > arr[j + 1]:',
          '                arr[j], arr[j + 1] = arr[j + 1], arr[j]',
          '    return arr',
          '',
          'print(bubble_sort([29, 15, 42, 8, 19]))',
          'print(bubble_sort([6, 2, 9, 1]))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const forCount = (code.match(/^\s*for\s+/gm) || []).length;
          const noBuiltinSort = !calls.includes('sort') && !calls.includes('sorted');
          const structOk =
            (meta.funcDefs || []).includes('bubble_sort') &&
            forCount >= 2 &&
            noBuiltinSort;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[8, 15, 19, 29, 42]' &&
            lines[1].trim() === '[1, 2, 6, 9]';

          const checks = [
            {
              label: '用双层 for 循环手写 bubble_sort（未调用 .sort() / sorted()）',
              passed: structOk,
              detail: structOk
                ? '手写冒泡排序双层循环结构规范！'
                : '请用双层 for 循环相邻交换实现冒泡排序，不要直接调用 .sort() 或 sorted()。',
            },
            {
              label: '两组测试数据依次输出 [8, 15, 19, 29, 42] 和 [1, 2, 6, 9]',
              passed: outOk,
              detail: outOk
                ? '两组排序结果完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经亲手写出了第一个经典排序算法——冒泡排序！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '25-2',
      moduleId: 'module-25',
      code: '25.2',
      title: '选择排序 Selection Sort（每轮盯紧最小值再交换）',
      coreConcept:
        '选择排序像体育课按身高整队：第 1 轮在所有人里扫一遍记住最矮同学的位置 min_idx，扫完直接把他和第 0 位交换；下一轮在剩下的人里找最矮的放第 1 位，每轮最多只交换 1 次！',
      exampleCode: [
        'nums = [6, 2, 9, 1, 5]',
        'n = len(nums)',
        'for i in range(n - 1):',
        '    min_idx = i',
        '    for j in range(i + 1, n):',
        '        if nums[j] < nums[min_idx]:',
        '            min_idx = j',
        '    nums[i], nums[min_idx] = nums[min_idx], nums[i]',
        'print(f"选择排序：{nums}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '待排序的 5 个数字。' },
        { line: 2, text: '记录长度 n = 5。' },
        { line: 3, text: '指针 i 表示当前正在给第 i 号位挑选最合适的最小值。' },
        { line: 4, text: '先假设第 i 号位就是当前最小，把绿色的 min_idx 指针插在 i 上。' },
        { line: 5, text: '派指针 j 扫过后面所有还没排好的格子。' },
        { line: 6, text: '如果 j 发现了比当前 min_idx 更小的数字。' },
        { line: 7, text: '立刻把 min_idx 挪过去盯住这个更小值的位置（此时还不急着交换）。' },
        { line: 8, text: '一整轮找完，直接把真正的最小值和第 i 号位一次交换到位！' },
        { line: 9, text: '打印排好序的结果：[1, 2, 5, 6, 9]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧数组格子上方三个彩色指针 i（蓝）、j（玫红）和 min_idx（绿）：看 j 遇到更小数时绿色 min_idx 如何立刻跟过去，整轮结束才闪烁交换一次！',
        observeQuestion:
          '对比冒泡排序（边比边换）和选择排序（找完再换），哪一种排序的“交换次数”更少？',
      },
      challenge: {
        title: '用选择排序给短跑成绩（秒）排名',
        scenario:
          '请手写选择排序函数 selection_sort(arr)：每轮维护最小值下标 min_idx，扫完未排序区域后再与 arr[i] 交换（禁止调用 .sort() 或 sorted()）。测试并打印两组短跑用时列表。',
        requirements: [
          '定义函数 selection_sort(arr)，使用 min_idx 记录每轮最小值下标并交换',
          '禁止调用内置 .sort() 或 sorted()',
          '第 1 行输出 [9, 11, 12, 14, 16]，第 2 行输出 [10, 20, 30]',
        ],
        starterCode: [
          'def selection_sort(arr):',
          '    n = len(arr)',
          '    # 外层选位置 i，内层找最小值下标 min_idx，最后交换 arr[i] 和 arr[min_idx]',
          '    return arr',
          '',
          'print(selection_sort([14, 11, 16, 9, 12]))',
          'print(selection_sort([30, 10, 20]))',
        ].join('\n'),
        hints: [
          '外层写 for i in range(n - 1):，先设 min_idx = i。',
          '内层写 for j in range(i + 1, n):，若 arr[j] < arr[min_idx]: 则 min_idx = j。',
          '内层结束后交换：arr[i], arr[min_idx] = arr[min_idx], arr[i]。',
        ],
        solution: [
          'def selection_sort(arr):',
          '    n = len(arr)',
          '    for i in range(n - 1):',
          '        min_idx = i',
          '        for j in range(i + 1, n):',
          '            if arr[j] < arr[min_idx]:',
          '                min_idx = j',
          '        arr[i], arr[min_idx] = arr[min_idx], arr[i]',
          '    return arr',
          '',
          'print(selection_sort([14, 11, 16, 9, 12]))',
          'print(selection_sort([30, 10, 20]))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const forCount = (code.match(/^\s*for\s+/gm) || []).length;
          const noBuiltinSort = !calls.includes('sort') && !calls.includes('sorted');
          const hasMinIdx = (meta.assignTargets || []).includes('min_idx');
          const structOk =
            (meta.funcDefs || []).includes('selection_sort') &&
            forCount >= 2 &&
            hasMinIdx &&
            noBuiltinSort;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[9, 11, 12, 14, 16]' &&
            lines[1].trim() === '[10, 20, 30]';

          const checks = [
            {
              label: '使用双层循环与 min_idx 手写选择排序（未调用 .sort() / sorted()）',
              passed: structOk,
              detail: structOk
                ? '选择排序 min_idx 结构规范准确！'
                : '请用双层 for 循环与 min_idx 变量实现选择排序，不要调用 .sort() 或 sorted()。',
            },
            {
              label: '两组短跑用时依次输出 [9, 11, 12, 14, 16] 和 [10, 20, 30]',
              passed: outOk,
              detail: outOk
                ? '两组排名结果完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！选择排序思路清晰、交换次数极少，看懂 min_idx 指针就一通百通。'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '25-3',
      moduleId: 'module-25',
      code: '25.3',
      title: '插入排序 Insertion Sort（像打扑克理手牌一样插空）',
      coreConcept:
        '插入排序就像打扑克理手牌：默认左手第 1 张牌已经排好，接着每次摸起下一张新牌 cur，拿它跟左手已排好的牌从右往左比，比新牌大的牌就往右挪一格腾空位，最后把新牌插进空位！',
      exampleCode: [
        'nums = [7, 3, 5, 2, 6]',
        'for i in range(1, len(nums)):',
        '    cur = nums[i]',
        '    j = i - 1',
        '    while j >= 0 and nums[j] > cur:',
        '        nums[j + 1] = nums[j]',
        '        j -= 1',
        '    nums[j + 1] = cur',
        'print(f"插入排序：{nums}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '准备 5 张乱序扑克牌点数。' },
        { line: 2, text: '第 0 张牌默认已经排好，从第 1 张牌开始逐张抓起往前面插。' },
        { line: 3, text: '把刚摸到的新牌暂时捏在手里存入 cur。' },
        { line: 4, text: '指针 j 从新牌紧挨着的左手边那张牌开始往左检查。' },
        { line: 5, text: '只要还没退过头（j >= 0）且手牌 nums[j] 比新牌 cur 更大，就给新牌让路。' },
        { line: 6, text: '把这张更大的手牌往右挪一格腾出空位。' },
        { line: 7, text: '继续往左检查前一张牌。' },
        { line: 8, text: '空位找好了！把手里的 cur 稳稳插进 j + 1 号格子。' },
        { line: 9, text: '打印整理整齐的手牌：[2, 3, 5, 6, 7]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」重点观察 i = 3（摸到最小牌 cur = 2）时，7、5、3 如何依次往右滑一格，最后 2 精准落进 0 号格！再把 nums 改成已经有序的 [1, 2, 3, 4, 5] 跑一次，看 while 循环执行了几次。',
        observeQuestion:
          '当数组本来就已经几乎排好序时，插入排序为什么跑得特别快？',
      },
      challenge: {
        title: '用插入排序整理扑克牌点数',
        scenario:
          '请手写插入排序函数 insertion_sort(cards)：外层 for 逐张抓牌 cur，内层 while 把比 cur 大的牌往右挪一格，再把 cur 插入空位（禁止调用 .sort() 或 sorted()）。测试并打印两组牌组。',
        requirements: [
          '定义函数 insertion_sort(cards)，用 for + while 挪位插入实现插入排序',
          '禁止调用内置 .sort() 或 sorted()',
          '第 1 行输出 [2, 4, 5, 7, 9]，第 2 行输出 [1, 3, 6, 8]',
        ],
        starterCode: [
          'def insertion_sort(cards):',
          '    # 从下标 1 开始抓牌 cur，用 while 把左侧更大的牌右移，再插入 cur',
          '    return cards',
          '',
          'print(insertion_sort([9, 4, 7, 2, 5]))',
          'print(insertion_sort([8, 3, 6, 1]))',
        ].join('\n'),
        hints: [
          '外层写 for i in range(1, len(cards)):，取出 cur = cards[i]，设 j = i - 1。',
          '内层写 while j >= 0 and cards[j] > cur:，依次 cards[j + 1] = cards[j] 和 j -= 1。',
          '退出 while 后落牌：cards[j + 1] = cur。',
        ],
        solution: [
          'def insertion_sort(cards):',
          '    for i in range(1, len(cards)):',
          '        cur = cards[i]',
          '        j = i - 1',
          '        while j >= 0 and cards[j] > cur:',
          '            cards[j + 1] = cards[j]',
          '            j -= 1',
          '        cards[j + 1] = cur',
          '    return cards',
          '',
          'print(insertion_sort([9, 4, 7, 2, 5]))',
          'print(insertion_sort([8, 3, 6, 1]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const noBuiltinSort = !calls.includes('sort') && !calls.includes('sorted');
          const structOk =
            (meta.funcDefs || []).includes('insertion_sort') &&
            Boolean(meta.hasFor && meta.hasWhile) &&
            noBuiltinSort;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[2, 4, 5, 7, 9]' &&
            lines[1].trim() === '[1, 3, 6, 8]';

          const checks = [
            {
              label: '使用 for + while 手写插入排序（未调用 .sort() / sorted()）',
              passed: structOk,
              detail: structOk
                ? '插入排序手牌挪位逻辑规范完整！'
                : '请用 for 抓牌 + while 右移插空实现 insertion_sort，不要调用 .sort() 或 sorted()。',
            },
            {
              label: '两组扑克牌依次输出 [2, 4, 5, 7, 9] 和 [1, 3, 6, 8]',
              passed: outOk,
              detail: outOk
                ? '两组手牌整理完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 25！冒泡、选择、插入三大基础排序你已全部亲手实现并看懂！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
