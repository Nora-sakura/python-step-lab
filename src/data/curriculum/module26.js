/**
 * 模块 26：双指针技巧（用两个手指头少走弯路）（26.1 – 26.3）
 * 经典算法入门大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 */

export const module26 = {
  id: 'module-26',
  order: 26,
  title: '模块 26：双指针技巧（少走弯路的两根手指）',
  summary: '掌握对撞双指针、快慢原地整理双指针，以及为归并排序打底的双指针合并有序列表。',
  lessons: [
    {
      id: '26-1',
      moduleId: 'module-26',
      code: '26.1',
      title: '对撞双指针（一左一右往中间靠拢）',
      coreConcept:
        '对撞双指针就像左右两根手指按在数组两头往中间靠拢：在有序数组找两数之和时，两数加起来太大就把 right 往左缩，太小就把 left 往右移，只扫一遍就能精准夹出答案！',
      exampleCode: [
        'nums = [2, 5, 7, 11, 15, 20]',
        'target = 18',
        'left, right = 0, len(nums) - 1',
        'ans = []',
        'while left < right:',
        '    s = nums[left] + nums[right]',
        '    if s == target:',
        '        ans = [left, right]',
        '        break',
        '    elif s < target:',
        '        left += 1',
        '    else:',
        '        right -= 1',
        'print(f"找到下标：{ans}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '一个已经从小到大排好序的 6 元素数组。' },
        { line: 2, text: '想在里面找出相加等于 18 的两个数。' },
        { line: 3, text: '左手指按在 0 号位（最小数），右手指按在 5 号位（最大数）。' },
        { line: 4, text: '用来保存找到的下标对。' },
        { line: 5, text: '只要两根手指还没碰头（left < right），就继续往中间夹。' },
        { line: 6, text: '算一下当前左右两根手指所指数字之和 s。' },
        { line: 7, text: '正好等于目标 18！' },
        { line: 8, text: '记下这两个下标 [2, 3]（7 + 11 = 18）。' },
        { line: 9, text: '任务完成立刻退出。' },
        { line: 10, text: '当前和比目标小：想让总和变大，只能把左手指往右移一格换更大的数。' },
        { line: 11, text: 'left 右移一格。' },
        { line: 12, text: '否则当前和比目标大：想让总和变小，只能把右手指往左缩一格。' },
        { line: 13, text: 'right 左移一格。' },
        { line: 14, text: '打印结果：[2, 3]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」欣赏右侧数组格子上方蓝色 left 与玫红色 right 逐步向中间靠拢、浅蓝区间迅速缩小的过程！再把第 2 行改成 target = 25 单步追踪看看。',
        observeQuestion:
          '如果 nums 没有排好序，总和偏小时还能确定一定要把 left 往右移吗？',
      },
      challenge: {
        title: '对撞双指针判断回文字符列表',
        scenario:
          '正着读和倒着读完全一样的词叫“回文”（如 radar）。请用对撞双指针（left 从 0、right 从末尾，while left < right: 逐对比较 chars[left] 和 chars[right]，禁止用 [::-1] 切片偷懒）实现 is_palindrome(chars)，并测试三组字符列表。',
        requirements: [
          '定义函数 is_palindrome(chars)，使用 left、right 对撞双指针与 while 循环',
          '禁止使用切片反转（[::-1]）',
          '三组测试依次输出 True、True、False',
        ],
        starterCode: [
          'def is_palindrome(chars):',
          '    left, right = 0, len(chars) - 1',
          '    # 用 while left < right: 逐对比较两端字符，不等立刻 return False',
          '    return True',
          '',
          'print(is_palindrome(["a", "b", "c", "b", "a"]))',
          'print(is_palindrome(["r", "a", "d", "a", "r"]))',
          'print(is_palindrome(["h", "e", "l", "l", "o"]))',
        ].join('\n'),
        hints: [
          '循环开头写：while left < right:',
          '发现两端不相等立刻返回：if chars[left] != chars[right]: return False。',
          '相等时两根手指同时往中间迈一步：left += 1 和 right -= 1；循环完没发现不等就 return True。',
        ],
        solution: [
          'def is_palindrome(chars):',
          '    left, right = 0, len(chars) - 1',
          '    while left < right:',
          '        if chars[left] != chars[right]:',
          '            return False',
          '        left += 1',
          '        right -= 1',
          '    return True',
          '',
          'print(is_palindrome(["a", "b", "c", "b", "a"]))',
          'print(is_palindrome(["r", "a", "d", "a", "r"]))',
          'print(is_palindrome(["h", "e", "l", "l", "o"]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('is_palindrome') &&
            Boolean(meta.hasWhile) &&
            !meta.hasSlice &&
            targets.includes('left') &&
            targets.includes('right');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === 'True' &&
            lines[1].trim() === 'True' &&
            lines[2].trim() === 'False';

          const checks = [
            {
              label: '使用 left / right 对撞双指针与 while 循环（未使用切片反转）',
              passed: structOk,
              detail: structOk
                ? '标准对撞双指针回文检测结构规范！'
                : '请用 left、right 和 while left < right: 逐对比较，不要用 [::-1] 切片。',
            },
            {
              label: '三组回文测试依次输出 True、True、False',
              passed: outOk,
              detail: outOk
                ? '三组字符列表回文判断全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！对撞双指针既省时间又省内存，是最常用的数组技巧之一。'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '26-2',
      moduleId: 'module-26',
      code: '26.2',
      title: '快慢双指针（一快一慢同向走，原地整理列表）',
      coreConcept:
        '快慢双指针都从左边出发往右走：fast 跑在前面挨个探路挑出有效元素，slow 守在后面标记下一个该填的位置。遇到有效元素就填到 slow 格子里，不用额外建新列表就能原地清理数据！',
      exampleCode: [
        'nums = [0, 3, 0, 5, 8, 0]',
        'slow = 0',
        'for fast in range(len(nums)):',
        '    if nums[fast] != 0:',
        '        nums[slow], nums[fast] = nums[fast], nums[slow]',
        '        slow += 1',
        'print(f"0 移到末尾：{nums}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '一个夹杂着多个 0 的数组，目标是把非 0 元素保序前移、0 全甩到末尾。' },
        { line: 2, text: '蓝色指针 slow 守在 0 号位，指向下一个非 0 元素该坐的座位。' },
        { line: 3, text: '玫红指针 fast 一路从左扫到右负责探路。' },
        { line: 4, text: '每当 fast 发现一个非 0 的有效数字（3、5、8）。' },
        { line: 5, text: '立刻把它和 slow 座位上的元素交换，把非 0 数字请到前排。' },
        { line: 6, text: '前排坐满一个，slow 往前挪一格等下一个有效数字。' },
        { line: 7, text: '全部扫完，所有 0 已被优雅推到末尾：[3, 5, 8, 0, 0, 0]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住 nums 格子上的蓝色 slow 与玫红 fast：看 fast 遇到 0 时 slow 纹丝不动，遇到 3、5、8 时立刻交换并闪烁前移！',
        observeQuestion:
          '整个过程中我们新建了第二个列表吗？当数组里全是 0 或没有 0 时，这段代码还能正常工作吗？',
      },
      challenge: {
        title: '有序列表原地去重（快慢双指针）',
        scenario:
          '给一个已经排好序但有重复数字的列表，请用快慢双指针实现 remove_dups(nums)（禁止使用 set()）：设 slow = 0，fast 从 1 走到末尾，只要发现 nums[fast] != nums[slow]（遇到新数字），就把 slow += 1 并写入 nums[slow] = nums[fast]，最后返回去重后的前段 nums[:slow + 1]。',
        requirements: [
          '定义函数 remove_dups(nums)，使用 slow 与 fast 同向双指针原地去重',
          '禁止调用 set()',
          '第 1 行输出 [1, 2, 3, 4]，第 2 行输出 [5, 6]',
        ],
        starterCode: [
          'def remove_dups(nums):',
          '    slow = 0',
          '    # for fast in range(1, len(nums)): 遇到新数字就 slow += 1 并写入 nums[slow]',
          '    return nums[:slow + 1]',
          '',
          'print(remove_dups([1, 1, 2, 2, 2, 3, 4, 4]))',
          'print(remove_dups([5, 5, 5, 6]))',
        ].join('\n'),
        hints: [
          'fast 从下标 1 开始探路：for fast in range(1, len(nums)):',
          '发现新值（不等于 slow 当前守着的值）：if nums[fast] != nums[slow]:',
          '先让 slow += 1 挪到下一格，再填进去：nums[slow] = nums[fast]；最后 return nums[:slow + 1]。',
        ],
        solution: [
          'def remove_dups(nums):',
          '    slow = 0',
          '    for fast in range(1, len(nums)):',
          '        if nums[fast] != nums[slow]:',
          '            slow += 1',
          '            nums[slow] = nums[fast]',
          '    return nums[:slow + 1]',
          '',
          'print(remove_dups([1, 1, 2, 2, 2, 3, 4, 4]))',
          'print(remove_dups([5, 5, 5, 6]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('remove_dups') &&
            Boolean(meta.hasFor) &&
            !calls.includes('set') &&
            targets.includes('slow');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[1, 2, 3, 4]' &&
            lines[1].trim() === '[5, 6]';

          const checks = [
            {
              label: '使用 slow / fast 快慢双指针原地去重（未调用 set()）',
              passed: structOk,
              detail: structOk
                ? '快慢双指针原地去重结构规范！'
                : '请使用 slow 与 fast 循环比较原地覆写，不要偷懒用 set()。',
            },
            {
              label: '两组测试依次输出 [1, 2, 3, 4] 和 [5, 6]',
              passed: outOk,
              detail: outOk
                ? '两组有序数组去重结果完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！快慢双指针是面试高频考点“原地移除/去重”的万能钥匙。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '26-3',
      moduleId: 'module-26',
      code: '26.3',
      title: '合并两个有序列表（归并排序的直接基石）',
      coreConcept:
        '手上有两排已经各自排好序的队伍，想合并成一排有序大队，完全不必打散重排！两队各派一个指针 i 和 j 站队头，每次挑更小的出列排进新队，最后把没走完的那半队直接接在末尾即可。',
      exampleCode: [
        'a = [1, 4, 7]',
        'b = [2, 3, 8]',
        'i, j = 0, 0',
        'merged = []',
        'while i < len(a) and j < len(b):',
        '    if a[i] <= b[j]:',
        '        merged.append(a[i])',
        '        i += 1',
        '    else:',
        '        merged.append(b[j])',
        '        j += 1',
        'merged.extend(a[i:])',
        'merged.extend(b[j:])',
        'print(f"合并结果：{merged}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '第一排已经排好序的列表 a。' },
        { line: 2, text: '第二排已经排好序的列表 b。' },
        { line: 3, text: '指针 i 站 a 队头，指针 j 站 b 队头。' },
        { line: 4, text: '新建结果大队 merged。' },
        { line: 5, text: '只要两支队伍都还有人没出列，就继续挑队头比大小。' },
        { line: 6, text: '如果 a 队头更小（或相等）。' },
        { line: 7, text: '把 a[i] 放进大队。' },
        { line: 8, text: 'a 队指针 i 往前挪一格。' },
        { line: 9, text: '否则 b 队头更小。' },
        { line: 10, text: '把 b[j] 放进大队。' },
        { line: 11, text: 'b 队指针 j 往前挪一格。' },
        { line: 12, text: '循环结束时必有一队走空，把 a 剩下的尾巴全部接在大队后面。' },
        { line: 13, text: '同样把 b 剩下的尾巴（如果有）接在大队后面。' },
        { line: 14, text: '打印有序大队：[1, 2, 3, 4, 7, 8]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」看 i 在 a 上推进、j 在 b 上推进，同时 merged 格子逐一长出；把 b 改成 [2, 3, 8, 9, 10] 再跑一次，观察第 13 行如何把多余尾巴 [8, 9, 10] 一口接上！',
        observeQuestion:
          '为什么第 12、13 行可以直接用 extend 把剩下的元素一股脑接在末尾，而不用再比大小？',
      },
      challenge: {
        title: '封装双指针合并函数 merge_sorted(a, b)',
        scenario:
          '请你封装函数 merge_sorted(a, b)：用双指针 i、j 与 while 循环把两个有序列表合并为一个新的有序列表并返回（禁止偷懒写 sorted(a + b)！后面的归并排序会直接复用这个思路）。测试并打印两组结果。',
        requirements: [
          '定义函数 merge_sorted(a, b)，使用双指针 i、j 与 while 循环合并',
          '禁止调用 .sort() 或 sorted()',
          '第 1 行输出 [1, 2, 5, 6, 7, 9, 10]，第 2 行输出 [1, 2, 3, 4]',
        ],
        starterCode: [
          'def merge_sorted(a, b):',
          '    i, j = 0, 0',
          '    res = []',
          '    # 用 while i < len(a) and j < len(b): 挑小的放进 res，再补上剩余尾巴',
          '    return res',
          '',
          'print(merge_sorted([2, 6, 9], [1, 5, 7, 10]))',
          'print(merge_sorted([3, 4], [1, 2]))',
        ].join('\n'),
        hints: [
          '循环条件：while i < len(a) and j < len(b):，若 a[i] <= b[j] 就 res.append(a[i]) 且 i += 1，否则 append(b[j]) 且 j += 1。',
          '循环结束后接尾巴：res.extend(a[i:]) 与 res.extend(b[j:])。',
          '最后 return res。',
        ],
        solution: [
          'def merge_sorted(a, b):',
          '    i, j = 0, 0',
          '    res = []',
          '    while i < len(a) and j < len(b):',
          '        if a[i] <= b[j]:',
          '            res.append(a[i])',
          '            i += 1',
          '        else:',
          '            res.append(b[j])',
          '            j += 1',
          '    res.extend(a[i:])',
          '    res.extend(b[j:])',
          '    return res',
          '',
          'print(merge_sorted([2, 6, 9], [1, 5, 7, 10]))',
          'print(merge_sorted([3, 4], [1, 2]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const noBuiltinSort = !calls.includes('sort') && !calls.includes('sorted');
          const structOk =
            (meta.funcDefs || []).includes('merge_sorted') &&
            Boolean(meta.hasWhile) &&
            noBuiltinSort;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[1, 2, 5, 6, 7, 9, 10]' &&
            lines[1].trim() === '[1, 2, 3, 4]';

          const checks = [
            {
              label: '使用双指针 while 循环实现 merge_sorted（未调用 .sort() / sorted()）',
              passed: structOk,
              detail: structOk
                ? '双指针有序合并实现规范！'
                : '请用双指针 while 循环挑较小元素合并，不要直接写 sorted(a + b)。',
            },
            {
              label: '两组测试依次输出 [1, 2, 5, 6, 7, 9, 10] 和 [1, 2, 3, 4]',
              passed: outOk,
              detail: outOk
                ? '两组有序合并输出完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 26！你已经为第 28 章的归并排序亲手打好了最核心的地基！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
