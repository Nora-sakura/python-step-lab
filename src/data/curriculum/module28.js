/**
 * 模块 28：分治思维与高效排序（大事化小，各个击破）（28.1 – 28.3）
 * 经典算法入门大分类：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 */

export const module28 = {
  id: 'module-28',
  order: 28,
  title: '模块 28：分治思维与高效排序',
  summary: '理解“对半拆分、各自击破、逐层汇总”的分治思维，并亲手写出归并排序与快速排序两大高效排序算法。',
  lessons: [
    {
      id: '28-1',
      moduleId: 'module-28',
      code: '28.1',
      title: '分治思维直白入门（大事化小，一劈两半）',
      coreConcept:
        '分治就是“大事化小，各个击破”：面对一大堆数字，直接从中间 mid 一劈两半，让左右两小队分别递归算出各自的结果，最后把两份小结果一合并，大问题就迎刃而解了！',
      exampleCode: [
        'def dc_max(nums, left, right):',
        '    if left == right:',
        '        return nums[left]',
        '    mid = (left + right) // 2',
        '    left_max = dc_max(nums, left, mid)',
        '    right_max = dc_max(nums, mid + 1, right)',
        '    return left_max if left_max >= right_max else right_max',
        '',
        'nums = [4, 9, 2, 7, 5, 8]',
        'ans = dc_max(nums, 0, len(nums) - 1)',
        'print(f"分治最大值：{ans}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义分治函数：负责找出 nums 在 [left, right] 区间内的最大值。' },
        { line: 2, text: '停止条件（最小子问题）：区间缩到只剩 1 个格子时，不必再拆了。' },
        { line: 3, text: '这唯一的数字就是当前区间的最大值，直接返回。' },
        { line: 4, text: '算出正中间的分界点 mid，把区间一劈两半。' },
        { line: 5, text: '递归交给左半边 [left, mid] 算出左队冠军 left_max。' },
        { line: 6, text: '递归交给右半边 [mid + 1, right] 算出右队冠军 right_max。' },
        { line: 7, text: '合并结果：左右两位冠军碰面比一下，把更大的那个交上去！' },
        { line: 8, text: '空行分隔函数定义与测试调用。' },
        { line: 9, text: '准备 6 个待比较数字。' },
        { line: 10, text: '从整段区间 [0, 5] 启动分治递归。' },
        { line: 11, text: '打印全场冠军：9。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」看右侧调用栈不断展开，同时 nums 格子上方的 left、mid、right 指针如何把 [0..5] 精准劈成 [0..2] 和 [3..5]，再一路拆到单格并逐层汇报冠军！',
        observeQuestion:
          '在递归分治函数里，如果把第 2–3 行的 if left == right: 删掉会发生什么报错？',
      },
      challenge: {
        title: '用分治递归计算数组总和',
        scenario:
          '请模仿分治找最大值的思路，编写递归函数 dc_sum(nums, left, right) 计算区间总和：只剩 1 个元素直接返回 nums[left]；否则算 mid = (left + right) // 2，把左右两半递归求和结果相加返回（禁止使用 for、while 和内置 sum()）。',
        requirements: [
          '定义递归函数 dc_sum(nums, left, right)，使用 mid 对半拆分并递归求和',
          '禁止使用 for、while 循环或内置 sum()',
          '第 1 行输出 25，第 2 行输出 100',
        ],
        starterCode: [
          'def dc_sum(nums, left, right):',
          '    # 1. 只剩一个元素时直接返回 nums[left]',
          '    # 2. 计算 mid，对半递归求左右两半总和并相加返回',
          '    return 0',
          '',
          'a = [3, 8, 2, 7, 5]',
          'b = [10, 20, 30, 40]',
          'print(dc_sum(a, 0, len(a) - 1))',
          'print(dc_sum(b, 0, len(b) - 1))',
        ].join('\n'),
        hints: [
          '先写停止条件：if left == right: return nums[left]。',
          '算中间位置：mid = (left + right) // 2。',
          '返回左右两半之和：return dc_sum(nums, left, mid) + dc_sum(nums, mid + 1, right)。',
        ],
        solution: [
          'def dc_sum(nums, left, right):',
          '    if left == right:',
          '        return nums[left]',
          '    mid = (left + right) // 2',
          '    return dc_sum(nums, left, mid) + dc_sum(nums, mid + 1, right)',
          '',
          'a = [3, 8, 2, 7, 5]',
          'b = [10, 20, 30, 40]',
          'print(dc_sum(a, 0, len(a) - 1))',
          'print(dc_sum(b, 0, len(b) - 1))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const dcCalls = (code.match(/\bdc_sum\s*\(/g) || []).length;
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('dc_sum') &&
            !calls.includes('sum') &&
            !meta.hasFor &&
            !meta.hasWhile &&
            targets.includes('mid') &&
            dcCalls >= 4;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '25' &&
            lines[1].trim() === '100';

          const checks = [
            {
              label: '用 mid 对半拆分并递归实现 dc_sum（未使用循环或 sum()）',
              passed: structOk,
              detail: structOk
                ? '标准分治递归结构清晰准确！'
                : '请用 mid = (left + right) // 2 递归调用 dc_sum 求左右两半之和，不要用循环或内置 sum()。',
            },
            {
              label: '两组测试数据依次输出 25 和 100',
              passed: outOk,
              detail: outOk
                ? '两组分治求和结果全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！分治“拆成两半→各自解决→合并答案”的直觉已经稳稳建立！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '28-2',
      moduleId: 'module-28',
      code: '28.2',
      title: '归并排序 Merge Sort（先拆到单张，再两两合并）',
      coreConcept:
        '归并排序就是“分治 + 26.3 合并有序列表”的完美合体：先把乱序数组不断对半拆到只剩 1 个数（1 个数天生有序），再逐层调用双指针合并把两小排有序数组拼成大排有序数组，速度比冒泡快得多！',
      exampleCode: [
        'def merge(a, b):',
        '    i, j, res = 0, 0, []',
        '    while i < len(a) and j < len(b):',
        '        if a[i] <= b[j]:',
        '            res.append(a[i])',
        '            i += 1',
        '        else:',
        '            res.append(b[j])',
        '            j += 1',
        '    return res + a[i:] + b[j:]',
        '',
        'def merge_sort(nums):',
        '    if len(nums) <= 1:',
        '        return nums',
        '    mid = len(nums) // 2',
        '    left = merge_sort(nums[:mid])',
        '    right = merge_sort(nums[mid:])',
        '    return merge(left, right)',
        '',
        'print(f"归并排序：{merge_sort([6, 2, 8, 1, 5, 3])}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '复用 26.3 的双指针合并函数：把两个各自有序的列表合成一个有序列表。' },
        { line: 2, text: '准备指针 i、j 和空结果列表 res。' },
        { line: 3, text: '只要两排都还有元素，就不断挑更小的放进 res。' },
        { line: 4, text: '左边队头更小（或相等）。' },
        { line: 5, text: '把 a[i] 放进结果列表。' },
        { line: 6, text: '指针 i 往前移一格。' },
        { line: 7, text: '否则右边队头更小。' },
        { line: 8, text: '把 b[j] 放进结果列表。' },
        { line: 9, text: '指针 j 往前移一格。' },
        { line: 10, text: '把尚未走完的那半截有序尾巴直接拼在末尾返回。' },
        { line: 11, text: '空行分隔合并函数与排序主函数。' },
        { line: 12, text: '定义归并排序主函数 merge_sort。' },
        { line: 13, text: '停止条件：只剩 0 个或 1 个数字时已经天然有序，无需再拆。' },
        { line: 14, text: '直接返回这个微型有序列表。' },
        { line: 15, text: '找到中间切分点 mid。' },
        { line: 16, text: '把左半边递归排好序，得到有序列表 left。' },
        { line: 17, text: '把右半边递归排好序，得到有序列表 right。' },
        { line: 18, text: '调用 merge 把两个有序半边合并成完整有序列表返回！' },
        { line: 19, text: '空行分隔测试输出。' },
        { line: 20, text: '对 6 个乱序数字执行归并排序并打印：[1, 2, 3, 5, 6, 8]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」亲眼见证 [6, 2, 8, 1, 5, 3] 如何先被拆碎成单元素 [6]、[2]、[8]...，再经由 merge 逐层拼成 [2, 6]、[2, 6, 8] 直到全局有序！',
        observeQuestion:
          '如果把第 4 行的 a[i] <= b[j] 改成 a[i] >= b[j]，最终结果会变成什么顺序？',
      },
      challenge: {
        title: '手写归并排序整理快递单号',
        scenario:
          '请独立编写 merge(a, b) 与归并排序函数 merge_sort(nums)：先递归对半拆分，再用双指针 while 合并两半有序结果（禁止调用 .sort() 或 sorted()）。测试并打印两组单号列表。',
        requirements: [
          '定义递归函数 merge_sort(nums) 与双指针合并逻辑（while 循环）',
          '禁止调用内置 .sort() 或 sorted()',
          '第 1 行输出 [3, 7, 9, 12, 18, 25]，第 2 行输出 [1, 2, 4, 5]',
        ],
        starterCode: [
          'def merge(a, b):',
          '    i, j, res = 0, 0, []',
          '    # 用 while 双指针合并两个有序列表 a、b',
          '    return res + a[i:] + b[j:]',
          '',
          'def merge_sort(nums):',
          '    # 若长度 <= 1 直接返回；否则从 mid 劈开分别 merge_sort 再 merge',
          '    return nums',
          '',
          'print(merge_sort([18, 7, 25, 3, 12, 9]))',
          'print(merge_sort([5, 1, 4, 2]))',
        ].join('\n'),
        hints: [
          'merge 中写：while i < len(a) and j < len(b):，比较 a[i] <= b[j] 决定追加哪一个并推进对应指针。',
          'merge_sort 停止条件：if len(nums) <= 1: return nums。',
          '对半递归合并：mid = len(nums) // 2，return merge(merge_sort(nums[:mid]), merge_sort(nums[mid:]))。',
        ],
        solution: [
          'def merge(a, b):',
          '    i, j, res = 0, 0, []',
          '    while i < len(a) and j < len(b):',
          '        if a[i] <= b[j]:',
          '            res.append(a[i])',
          '            i += 1',
          '        else:',
          '            res.append(b[j])',
          '            j += 1',
          '    return res + a[i:] + b[j:]',
          '',
          'def merge_sort(nums):',
          '    if len(nums) <= 1:',
          '        return nums',
          '    mid = len(nums) // 2',
          '    return merge(merge_sort(nums[:mid]), merge_sort(nums[mid:]))',
          '',
          'print(merge_sort([18, 7, 25, 3, 12, 9]))',
          'print(merge_sort([5, 1, 4, 2]))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const noBuiltinSort = !calls.includes('sort') && !calls.includes('sorted');
          const msCalls = (code.match(/\bmerge_sort\s*\(/g) || []).length;
          const structOk =
            (meta.funcDefs || []).includes('merge_sort') &&
            Boolean(meta.hasWhile) &&
            noBuiltinSort &&
            msCalls >= 4;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[3, 7, 9, 12, 18, 25]' &&
            lines[1].trim() === '[1, 2, 4, 5]';

          const checks = [
            {
              label: '使用递归拆分 + while 双指针合并实现 merge_sort（未调用 .sort()/sorted()）',
              passed: structOk,
              detail: structOk
                ? '归并排序分治与合并结构完整规范！'
                : '请在 merge_sort 中对半递归拆分并用 while 双指针合并，不要调用 .sort() 或 sorted()。',
            },
            {
              label: '两组测试依次输出 [3, 7, 9, 12, 18, 25] 和 [1, 2, 4, 5]',
              passed: outOk,
              detail: outOk
                ? '两组归并排序输出完全精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经亲手实现工业级高效排序算法——归并排序！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '28-3',
      moduleId: 'module-28',
      code: '28.3',
      title: '快速排序 Quick Sort（选裁判站两边，各自递归）',
      coreConcept:
        '快速排序像老师按身高分队：随便挑第一个同学当裁判 pivot，比裁判矮的站左队 smaller，比裁判高的站右队 bigger；裁判自己直接站定最终位置，再让左队和右队各自重复分队，一会就全排齐！',
      exampleCode: [
        'def quick_sort(nums):',
        '    if len(nums) <= 1:',
        '        return nums',
        '    pivot = nums[0]',
        '    smaller = [x for x in nums[1:] if x <= pivot]',
        '    bigger = [x for x in nums[1:] if x > pivot]',
        '    return quick_sort(smaller) + [pivot] + quick_sort(bigger)',
        '',
        'data = [6, 3, 8, 2, 7, 4]',
        'print(f"快速排序：{quick_sort(data)}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义快速排序函数 quick_sort。' },
        { line: 2, text: '停止条件：队伍里只剩 0 或 1 个人，不需要再找裁判分队了。' },
        { line: 3, text: '直接返回这个有序小队。' },
        { line: 4, text: '挑选第 0 个数字当本轮裁判（基准数 pivot）。' },
        { line: 5, text: '把剩下的数字里小于等于裁判的收进左队 smaller（用 <= 能稳妥保留重复值）。' },
        { line: 6, text: '把剩下的数字里严格大于裁判的收进右队 bigger。' },
        { line: 7, text: '递归排好左队和右队，再按“左队 + [裁判] + 右队”拼成完整有序列表！' },
        { line: 8, text: '空行分隔测试代码。' },
        { line: 9, text: '准备 6 个待排序数字。' },
        { line: 10, text: '打印快排结果：[2, 3, 4, 6, 7, 8]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧变量监视器里的 pivot、smaller 和 bigger 三个数组格子：看第一轮裁判 6 如何一口气把数组劈成 [3, 2, 4] 和 [8, 7]！把 data 改成含重复数的 [5, 2, 5, 1, 5] 试试，确认重复的 5 不会丢。',
        observeQuestion:
          '如果第 5 行不小心写成 x < pivot（少了等号），当列表里有重复数字时会发生什么问题？',
      },
      challenge: {
        title: '手写快速排序给比赛积分排名（含重复分数）',
        scenario:
          '请手写快速排序函数 quick_sort(nums)：选出基准数 pivot，把其余数字按 <= pivot 和 > pivot 分成左右两组，再递归排序并拼接返回（禁止调用 .sort() 或 sorted()）。注意第二组测试包含重复数字 4，别把重复值弄丢！',
        requirements: [
          '定义递归函数 quick_sort(nums)，使用基准数 pivot 左右分队并递归拼接',
          '禁止调用内置 .sort() 或 sorted()，且必须正确保留重复元素',
          '第 1 行输出 [9, 12, 19, 27, 35, 48]，第 2 行输出 [1, 2, 3, 4, 4]',
        ],
        starterCode: [
          'def quick_sort(nums):',
          '    if len(nums) <= 1:',
          '        return nums',
          '    # 选 pivot = nums[0]，分出 smaller(<= pivot) 与 bigger(> pivot)，递归拼接返回',
          '    return nums',
          '',
          'print(quick_sort([35, 12, 48, 9, 27, 19]))',
          'print(quick_sort([4, 2, 4, 1, 3]))',
        ].join('\n'),
        hints: [
          '选第 0 个元素当裁判：pivot = nums[0]。',
          '用列表推导式分两队（注意保留相等值）：smaller = [x for x in nums[1:] if x <= pivot]，bigger = [x for x in nums[1:] if x > pivot]。',
          '递归拼接返回：return quick_sort(smaller) + [pivot] + quick_sort(bigger)。',
        ],
        solution: [
          'def quick_sort(nums):',
          '    if len(nums) <= 1:',
          '        return nums',
          '    pivot = nums[0]',
          '    smaller = [x for x in nums[1:] if x <= pivot]',
          '    bigger = [x for x in nums[1:] if x > pivot]',
          '    return quick_sort(smaller) + [pivot] + quick_sort(bigger)',
          '',
          'print(quick_sort([35, 12, 48, 9, 27, 19]))',
          'print(quick_sort([4, 2, 4, 1, 3]))',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const calls = meta.callNames || [];
          const noBuiltinSort = !calls.includes('sort') && !calls.includes('sorted');
          const qsCalls = (code.match(/\bquick_sort\s*\(/g) || []).length;
          const targets = meta.assignTargets || [];
          const structOk =
            (meta.funcDefs || []).includes('quick_sort') &&
            noBuiltinSort &&
            targets.includes('pivot') &&
            qsCalls >= 4;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[9, 12, 19, 27, 35, 48]' &&
            lines[1].trim() === '[1, 2, 3, 4, 4]';

          const checks = [
            {
              label: '使用基准数 pivot 左右分队并递归实现 quick_sort（未调用 .sort()/sorted()）',
              passed: structOk,
              detail: structOk
                ? '快速排序分治递归实现非常清晰！'
                : '请选出 pivot 划分左右两队并递归调用 quick_sort 拼接返回，不要调用 .sort() 或 sorted()。',
            },
            {
              label: '两组测试依次输出 [9, 12, 19, 27, 35, 48] 和 [1, 2, 3, 4, 4]',
              passed: outOk,
              detail: outOk
                ? '常规列表与含重复值列表全部排序精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]（检查是否漏掉了与 pivot 相等的元素）。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 28！分治思维、归并排序与快速排序三大核心技能已全部拿下！'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
