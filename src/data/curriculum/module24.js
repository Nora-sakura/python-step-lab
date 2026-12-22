/**
 * 模块 24：图的关系网与经典查找思路（24.1 – 24.3）
 * 数据结构大分类收官模块：邻接表表示图、BFS 最少步数与二分查找
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module24 = {
  id: 'module-24',
  order: 24,
  title: '模块 24：图的关系网与经典查找思路',
  summary: '学会用字典邻接表表示关系网、用 BFS 找最少经过步数，以及用二分查找极速定位有序数据。',
  lessons: [
    {
      id: '24-1',
      moduleId: 'module-24',
      code: '24.1',
      title: '用字典表示“图”（邻接表：好友网与地铁网）',
      coreConcept:
        '树只能从上往下单向分叉，而社交好友、地铁线路可以四通八达互相连接，叫「图」。在 Python 里只需一个普通字典就能画出整张图：{点: [直接相连的邻居列表]}，查询某人的所有直接好友只要一步！',
      exampleCode: [
        'friends = {',
        '    "小明": ["小红", "小刚"],',
        '    "小红": ["小明", "小美"],',
        '    "小刚": ["小明"],',
        '    "小美": ["小红"]',
        '}',
        'print(f"小明的直接好友：{friends[\'小明\']}")',
        'print(f"小红和小美是好友吗：{\'小美\' in friends[\'小红\']}")',
        'for person, group in friends.items():',
        '    print(f"{person} 有 {len(group)} 位好友")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '用字典邻接表构建一张 4 人的社交关系图。' },
        { line: 2, text: '小明的直接好友（邻居）有小红和小刚。' },
        { line: 3, text: '双向关系里，小红的邻居列表里也有小明，外加小美。' },
        { line: 4, text: '小刚目前只和小明相连。' },
        { line: 5, text: '小美目前只和小红相连。' },
        { line: 6, text: '结束关系图字典。' },
        { line: 7, text: '直接按字典键查小明的所有邻居：["小红", "小刚"]。' },
        { line: 8, text: '用 in 检查两人之间有没有直接连线，输出 True。' },
        { line: 9, text: '遍历图里的每一个节点和它的邻居列表。' },
        { line: 10, text: '统计每个人的好友数量。' },
      ],
      tweakTask: {
        instruction:
          '让小刚和小美也互加好友（分别在对方列表里添上对方名字），再运行看看两人的好友数是否同步变成 2。',
        observeQuestion:
          '为什么社交好友关系（无向图）里，A 认识 B 时要在 A 和 B 两边的列表里都记上一笔？如果是微博“单向关注”呢？',
      },
      challenge: {
        title: '搭建 4 站地铁线路邻接表',
        scenario:
          '请用字典 subway 表示一条 4 站地铁线路（双向互通）：静安寺 — 人民广场 — 南京东路 — 陆家嘴（注意人民广场连着 ["南京东路", "静安寺"]，南京东路连着 ["人民广场", "陆家嘴"]，两端站点各连 1 站）。第 1 行打印 subway["南京东路"]，第 2 行用 in 判断并打印 "静安寺" in subway["人民广场"]。',
        requirements: [
          '创建包含 4 个站点键的字典邻接表 subway',
          'subway["南京东路"] 为 ["人民广场", "陆家嘴"]',
          '第 1 行输出 [\'人民广场\', \'陆家嘴\']，第 2 行输出 True',
        ],
        starterCode: [
          '# 1. 创建字典邻接表 subway 表示：静安寺 — 人民广场 — 南京东路 — 陆家嘴',
          '# 2. 第 1 行打印 subway["南京东路"]，第 2 行打印 "静安寺" in subway["人民广场"]',
          '',
        ].join('\n'),
        hints: [
          '4 个键分别为 "静安寺"、"人民广场"、"南京东路"、"陆家嘴"。',
          '南京东路连着人民广场和陆家嘴："南京东路": ["人民广场", "陆家嘴"]；人民广场连着 ["南京东路", "静安寺"]。',
          '最后两行写 print(subway["南京东路"]) 和 print("静安寺" in subway["人民广场"])。',
        ],
        solution: [
          'subway = {',
          '    "静安寺": ["人民广场"],',
          '    "人民广场": ["南京东路", "静安寺"],',
          '    "南京东路": ["人民广场", "陆家嘴"],',
          '    "陆家嘴": ["南京东路"]',
          '}',
          'print(subway["南京东路"])',
          'print("静安寺" in subway["人民广场"])',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedDictIn =
            Boolean(meta.hasDict) && (meta.compareOps || []).includes('In');
          const vSub = findVar(variables, 'subway');
          const dictOk =
            vSub &&
            vSub.rawType === 'dict' &&
            vSub.value.includes('静安寺') &&
            vSub.value.includes('人民广场') &&
            vSub.value.includes('南京东路') &&
            vSub.value.includes('陆家嘴');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['人民广场', '陆家嘴']" &&
            lines[1].trim() === 'True';

          const checks = [
            {
              label: '用字典邻接表 subway 正确建好 4 站地铁关系图',
              passed: usedDictIn && Boolean(dictOk),
              detail:
                usedDictIn && dictOk
                  ? '4 站地铁邻接表与邻居查询结构完全正确！'
                  : '请创建包含 4 个站点的字典 subway 并用 in 查询相邻关系。',
            },
            {
              label: "第 1 行输出 ['人民广场', '陆家嘴']，第 2 行输出 True",
              passed: outOk,
              detail: outOk
                ? '邻居查询结果全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！只要会写字典，你就能把任何地图或社交关系网装进电脑里。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '24-2',
      moduleId: 'module-24',
      code: '24.2',
      title: '广度优先搜索 BFS（用队列找最少经过步数）',
      coreConcept:
        '想知道从起点到终点最少走几步？「广度优先搜索 (BFS)」像丢石头激起的水波一圈圈向外扩散：用队列 deque 存 (当前点, 已走步数)，用集合 visited 记下走过的点防绕圈，第一次碰到终点就是最少步数！',
      exampleCode: [
        'from collections import deque',
        'graph = {',
        '    "A": ["B", "C"], "B": ["A", "D"],',
        '    "C": ["A", "D"], "D": ["B", "C", "E"], "E": ["D"]',
        '}',
        'def min_steps(start, target):',
        '    q = deque([(start, 0)])',
        '    visited = {start}',
        '    while q:',
        '        node, step = q.popleft()',
        '        if node == target:',
        '            return step',
        '        for nxt in graph[node]:',
        '            if nxt not in visited:',
        '                visited.add(nxt)',
        '                q.append((nxt, step + 1))',
        '    return -1',
        'print(f"A 到 E 最少步数：{min_steps(\'A\', \'E\')}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入双端队列 deque，它是 BFS 一圈圈向外扩散的发动机。' },
        { line: 2, text: '定义一张 5 个节点的关系图 graph。' },
        { line: 3, text: 'A 连着 B、C；B 连着 A、D。' },
        { line: 4, text: 'C 连着 A、D；D 连着 B、C、E；E 连着 D。' },
        { line: 5, text: '结束图定义。' },
        { line: 6, text: '定义寻找最少步数的 BFS 函数。' },
        { line: 7, text: '把起点和步数 0 放进队列：水波从第 0 圈出发。' },
        { line: 8, text: '用集合 visited 记下已经踏足过的节点，防止来回兜圈死循环。' },
        { line: 9, text: '只要队列里还有待探索的点，就继续向外扩散。' },
        { line: 10, text: '从队头取出最早入队的点，保证按 0 步 → 1 步 → 2 步 的顺序逐圈扫描。' },
        { line: 11, text: '一碰到目标终点，当前步数一定是全局最少步数！' },
        { line: 12, text: '直接返回最少步数。' },
        { line: 13, text: '查看当前点的所有直接邻居。' },
        { line: 14, text: '如果这个邻居还没去过。' },
        { line: 15, text: '立刻记进 visited 防止重复入队。' },
        { line: 16, text: '把它和 step + 1 排进队尾，留给下一圈扩散。' },
        { line: 17, text: '如果队列空了都没碰到终点，说明根本走不到，返回 -1。' },
        { line: 18, text: '查询 A → B/C → D → E，输出最少步数 3。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」亲眼看 q（双端队列）和 visited（集合）如何一圈圈扩张；再试着在 graph["A"] 里加上 "E"（修一条直达快线）并运行，看最少步数如何瞬间从 3 变成 1！',
        observeQuestion:
          '为什么 BFS 必须搭配集合 visited？如果没有 visited，在双向连通的图里会发生什么？',
      },
      challenge: {
        title: '地铁导航：计算两站间最少站数 (BFS)',
        scenario:
          '下方给出了 5 站地铁网 metro（从 "家" 到 "公司" 有两条路：经公园→商场要 3 站，经学校只要 2 站）。请用 deque 和 visited 集合补全 shortest_stops(start, end) 返回最少经过站数，并依次打印 shortest_stops("家", "公司") 和 shortest_stops("公园", "学校")。',
        requirements: [
          '使用 deque 队列与 visited 集合实现 BFS 函数 shortest_stops(start, end)',
          '用 .popleft() 逐层扩散并在入队时标记 visited.add()',
          '第 1 行输出 2（家→学校→公司），第 2 行输出 2（公园→家→学校）',
        ],
        starterCode: [
          'from collections import deque',
          'metro = {',
          '    "家": ["公园", "学校"],',
          '    "公园": ["家", "商场"],',
          '    "商场": ["公园", "公司"],',
          '    "学校": ["家", "公司"],',
          '    "公司": ["商场", "学校"]',
          '}',
          'def shortest_stops(start, end):',
          '    q = deque([(start, 0)])',
          '    visited = {start}',
          '    # 用 while q: 实现 BFS 返回最少站数',
          '    return -1',
          '',
          'print(shortest_stops("家", "公司"))',
          'print(shortest_stops("公园", "学校"))',
        ].join('\n'),
        hints: [
          '循环内写：node, step = q.popleft()，如果 node == end 就 return step。',
          '遍历邻居：for nxt in metro[node]: 如果 nxt not in visited，就 visited.add(nxt) 和 q.append((nxt, step + 1))。',
          '运行后两组查询结果应都是 2。',
        ],
        solution: [
          'from collections import deque',
          'metro = {',
          '    "家": ["公园", "学校"],',
          '    "公园": ["家", "商场"],',
          '    "商场": ["公园", "公司"],',
          '    "学校": ["家", "公司"],',
          '    "公司": ["商场", "学校"]',
          '}',
          'def shortest_stops(start, end):',
          '    q = deque([(start, 0)])',
          '    visited = {start}',
          '    while q:',
          '        node, step = q.popleft()',
          '        if node == end:',
          '            return step',
          '        for nxt in metro[node]:',
          '            if nxt not in visited:',
          '                visited.add(nxt)',
          '                q.append((nxt, step + 1))',
          '    return -1',
          '',
          'print(shortest_stops("家", "公司"))',
          'print(shortest_stops("公园", "学校"))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const usedBfs =
            (meta.imports || []).includes('collections') &&
            calls.includes('deque') &&
            calls.includes('popleft') &&
            calls.includes('add') &&
            Boolean(meta.hasWhile);
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '2' &&
            lines[1].trim() === '2';

          const checks = [
            {
              label: '使用 deque + popleft() + visited 集合实现 BFS 最短步数搜索',
              passed: usedBfs,
              detail: usedBfs
                ? '标准 BFS 队列与防环集合实现完整！'
                : '请在 while q: 中使用 q.popleft()、visited.add() 和 q.append()。',
            },
            {
              label: '两组地铁导航均准确算出最少 2 站',
              passed: outOk,
              detail: outOk
                ? '自动避开 3 站绕路线，精准找出 2 站最短路径！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！地图导航找最少换乘、走迷宫找最短出路，底层用的正是你刚写的 BFS！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '24-3',
      moduleId: 'module-24',
      code: '24.3',
      title: '二分查找 Binary Search（一刀砍掉一半范围）',
      coreConcept:
        '在「已经排好序」的列表里找数字，就像玩猜数字游戏：每次直接猜正中间 mid，猜大了就把右半边全扔掉，猜小了就把左半边全扔掉！一刀排除一半，100 万个数最多 20 步就能命中！',
      exampleCode: [
        'def binary_search(nums, target):',
        '    left, right = 0, len(nums) - 1',
        '    while left <= right:',
        '        mid = (left + right) // 2',
        '        if nums[mid] == target:',
        '            return mid',
        '        elif nums[mid] < target:',
        '            left = mid + 1',
        '        else:',
        '            right = mid - 1',
        '    return -1',
        '',
        'data = [3, 8, 12, 19, 25, 31, 44, 58]',
        'print(f"找 31 的位置：{binary_search(data, 31)}")',
        'print(f"找 20 的位置：{binary_search(data, 20)}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义二分查找函数，前提是 nums 必须已经从小到大排好序！' },
        { line: 2, text: '设定左右夹逼边界：一开始涵盖整个列表 [0, len(nums) - 1]。' },
        { line: 3, text: '只要左边界还没超过右边界（范围里还有数），就继续对半猜。' },
        { line: 4, text: '用整除 // 2 算出正中间位置 mid。' },
        { line: 5, text: '猜中啦！直接返回中间下标 mid。' },
        { line: 6, text: '返回找到的位置。' },
        { line: 7, text: '中间数比目标小，说明目标肯定在右边，左半边全部作废！' },
        { line: 8, text: '把左边界拉到 mid + 1，瞬间砍掉一半数据。' },
        { line: 9, text: '否则说明中间数比目标大，目标肯定在左边，右半边全部作废！' },
        { line: 10, text: '把右边界缩到 mid - 1。' },
        { line: 11, text: '范围夹空了还没找到，说明列表里没有这个数，返回 -1。' },
        { line: 12, text: '空行分隔。' },
        { line: 13, text: '准备一个已升序排好的 8 个数字列表。' },
        { line: 14, text: '查找 31，仅需 2 步就定位到下标 5！' },
        { line: 15, text: '查找不存在的 20，安全返回 -1。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」走进第 14 行 binary_search(data, 31)，盯住右侧函数内局部变量 left、right、mid 如何迅速夹逼：[0..7] → [4..7] 仅猜 2 次就精准命中 31！',
        observeQuestion:
          '如果列表 [31, 3, 58, 8] 没有排好序，直接用二分查找还能保证找对吗？为什么？',
      },
      challenge: {
        title: '有序成绩单极速二分查找',
        scenario:
          '已有升序成绩表 sorted_scores = [55, 62, 70, 78, 85, 91, 96, 100]。请用二分查找（维护 left、right、mid = (left + right) // 2 与 while left <= right:，禁止用 .index() 或 for 遍历）实现 find_score(scores, target)，找不到返回 -1。分两行打印 find_score(sorted_scores, 91) 和 find_score(sorted_scores, 80)。',
        requirements: [
          '定义 find_score(scores, target)，使用 while 循环与 (left + right) // 2 实现二分查找',
          '禁止使用 .index() 或 for 循环从头扫描',
          '第 1 行输出 5（91 的下标），第 2 行输出 -1（80 不存在）',
        ],
        starterCode: [
          'def find_score(scores, target):',
          '    left, right = 0, len(scores) - 1',
          '    # 用 while left <= right: 和 mid = (left + right) // 2 缩小范围',
          '    return -1',
          '',
          'sorted_scores = [55, 62, 70, 78, 85, 91, 96, 100]',
          'print(find_score(sorted_scores, 91))',
          'print(find_score(sorted_scores, 80))',
        ].join('\n'),
        hints: [
          '循环内先算中点：mid = (left + right) // 2。',
          '三路比较：if scores[mid] == target: return mid；elif scores[mid] < target: left = mid + 1；else: right = mid - 1。',
          '循环结束没找到时 return -1。',
        ],
        solution: [
          'def find_score(scores, target):',
          '    left, right = 0, len(scores) - 1',
          '    while left <= right:',
          '        mid = (left + right) // 2',
          '        if scores[mid] == target:',
          '            return mid',
          '        elif scores[mid] < target:',
          '            left = mid + 1',
          '        else:',
          '            right = mid - 1',
          '    return -1',
          '',
          'sorted_scores = [55, 62, 70, 78, 85, 91, 96, 100]',
          'print(find_score(sorted_scores, 91))',
          'print(find_score(sorted_scores, 80))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const usedBinary =
            (meta.funcDefs || []).includes('find_score') &&
            Boolean(meta.hasWhile) &&
            (meta.binOps || []).includes('FloorDiv') &&
            !calls.includes('index') &&
            !meta.hasFor;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '5' &&
            lines[1].trim() === '-1';

          const checks = [
            {
              label: '使用 while 与 // 2 指针夹逼实现二分查找（未用 .index() 或 for 扫描）',
              passed: usedBinary,
              detail: usedBinary
                ? '标准二分查找三指针夹逼逻辑完全正确！'
                : '请用 while left <= right: 和 mid = (left + right) // 2 实现，不要用 .index() 或 for 循环。',
            },
            {
              label: '第 1 行输出 5，第 2 行输出 -1',
              passed: outOk,
              detail: outOk
                ? '命中查找与未命中返回 -1 全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '🏆 终极大满贯！你已完整走完「基础入门 → 核心语法 → 进阶实战 → 数据结构」全站 24 大模块 72 节 Python 课程！'
              : '就差最后一点点了，对照提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
