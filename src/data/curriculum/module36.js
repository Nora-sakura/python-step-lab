/**
 * 模块 36：扫雷核心逻辑（网格邻居与连锁展开）（36.1 – 36.3）
 * 经典小游戏与规则引擎大分类：coreConcept ≤ 160 字，exampleCode ≤ 28 行，零阻塞 input()
 */

export const module36 = {
  id: 'module-36',
  order: 36,
  title: '模块 36：扫雷核心逻辑（网格与连锁展开）',
  summary: '掌握八方向偏移数组算雷数、队列 deque 实现空白格连锁展开（BFS），以及双层遮罩棋盘与胜负判定。',
  lessons: [
    {
      id: '36-1',
      moduleId: 'module-36',
      code: '36.1',
      title: '布雷与八方向邻居计数（方向偏移数组）',
      coreConcept:
        '扫雷里每个安全格上的数字，就是周围“上、下、左、右加四个斜角”一共 8 个邻居里藏着几颗雷。写一个包含 8 个 (行偏移, 列偏移) 的列表 DIRS，再配合边界判断，一个循环就能优雅数清八方邻居！',
      exampleCode: [
        'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
        '',
        'def build_mine_map(size, mines):',
        '    grid = [["0" for _ in range(size)] for _ in range(size)]',
        '    for r, c in mines:',
        '        grid[r][c] = "*"',
        '    for r in range(size):',
        '        for c in range(size):',
        '            if grid[r][c] == "*":',
        '                continue',
        '            cnt = 0',
        '            for dr, dc in DIRS:',
        '                nr, nc = r + dr, c + dc',
        '                if 0 <= nr < size and 0 <= nc < size and grid[nr][nc] == "*":',
        '                    cnt += 1',
        '            grid[r][c] = str(cnt)',
        '    return grid',
        '',
        'board = build_mine_map(5, [(0, 0), (1, 2), (3, 3)])',
        'for row in board:',
        '    print(" ".join(row))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义八方向坐标偏移表 DIRS：(-1, -1) 是左上角，(0, 1) 是右边，以此类推共 8 个方向。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '定义扫雷底层雷图生成函数：size 为边长，mines 为地雷坐标列表。' },
        { line: 4, text: '先创建一个全填 "0" 的 size × size 二维网格。' },
        { line: 5, text: '遍历所有地雷坐标。' },
        { line: 6, text: '把地雷位置标上 "*"。' },
        { line: 7, text: '外层遍历每一行 r。' },
        { line: 8, text: '内层遍历每一列 c。' },
        { line: 9, text: '如果当前格本身就是雷，不需要算数字。' },
        { line: 10, text: '跳过本轮继续下一格。' },
        { line: 11, text: '初始化当前安全格周围雷数计数器 cnt = 0。' },
        { line: 12, text: '用方向偏移数组逐个访问周围 8 个邻居！' },
        { line: 13, text: '算出邻居坐标 (nr, nc)。' },
        { line: 14, text: '先检查邻居没跑出棋盘边界，再看它是不是雷 "*"。' },
        { line: 15, text: '发现一颗邻雷，计数 +1。' },
        { line: 16, text: '把统计好的雷数转成文字填进格子。' },
        { line: 17, text: '返回完整底层雷图。' },
        { line: 18, text: '空行分隔打印输出。' },
        { line: 19, text: '在 5×5 棋盘的 (0,0)、(1,2)、(3,3) 埋下 3 颗雷。' },
        { line: 20, text: '逐行打印生成的数字雷图。' },
        { line: 21, text: '空格隔开每格，在等宽终端里一目了然！' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」对照右侧 5×5 字符棋盘，亲自数一数 (1, 1) 周围是不是刚好有 2 颗雷！再往 mines 列表多加一颗雷 (2, 2)，观察它周围一圈数字如何同时 +1。',
        observeQuestion:
          '为什么第 14 行必须先判断 0 <= nr < size and 0 <= nc < size，再写 grid[nr][nc] == "*"？如果顺序写反会出什么错？',
      },
      challenge: {
        title: '生成 4×4 扫雷八方向数字雷图',
        scenario:
          '请编写函数 build_mine_map(size, mines)：先在网格中填入地雷 "*"，再用八方向偏移列表计算每个安全格周围的雷数并转为字符串填入。最后对 4×4 棋盘（地雷位于 (0, 1) 和 (2, 2)）逐行打印结果。',
        requirements: [
          '定义函数 build_mine_map(size, mines)，使用方向偏移循环计算八邻域雷数',
          '禁止调用 input()',
          '4 行输出依次为：1 * 1 0 / 1 2 2 1 / 0 1 * 1 / 0 1 1 1',
        ],
        starterCode: [
          'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
          '',
          'def build_mine_map(size, mines):',
          '    grid = [["0" for _ in range(size)] for _ in range(size)]',
          '    # 1. 把 mines 中的每个 (r, c) 设为 "*"',
          '    # 2. 遍历每个非雷格，用 DIRS 统计 8 个邻居中 "*" 的数量并设为 str(cnt)',
          '    return grid',
          '',
          'for row in build_mine_map(4, [(0, 1), (2, 2)]):',
          '    print(" ".join(row))',
        ].join('\n'),
        hints: [
          '先埋雷：for r, c in mines: grid[r][c] = "*"。',
          '对每个非雷格 (r, c)，遍历 for dr, dc in DIRS: 算 nr, nc = r + dr, c + dc。',
          '判断 0 <= nr < size and 0 <= nc < size and grid[nr][nc] == "*" 累加 cnt，最后赋值 grid[r][c] = str(cnt)。',
        ],
        solution: [
          'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
          '',
          'def build_mine_map(size, mines):',
          '    grid = [["0" for _ in range(size)] for _ in range(size)]',
          '    for r, c in mines:',
          '        grid[r][c] = "*"',
          '    for r in range(size):',
          '        for c in range(size):',
          '            if grid[r][c] == "*":',
          '                continue',
          '            cnt = 0',
          '            for dr, dc in DIRS:',
          '                nr, nc = r + dr, c + dc',
          '                if 0 <= nr < size and 0 <= nc < size and grid[nr][nc] == "*":',
          '                    cnt += 1',
          '            grid[r][c] = str(cnt)',
          '    return grid',
          '',
          'for row in build_mine_map(4, [(0, 1), (2, 2)]):',
          '    print(" ".join(row))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('build_mine_map') &&
            Boolean(meta.hasFor) &&
            !calls.includes('input');
          const expected = ['1 * 1 0', '1 2 2 1', '0 1 * 1', '0 1 1 1'];
          const outOk =
            lines.length === expected.length &&
            expected.every((exp, i) => lines[i].trim() === exp);

          const checks = [
            {
              label: '使用循环与偏移数组实现 build_mine_map（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '八方向邻域计数结构规范！'
                : '请实现 build_mine_map(size, mines) 并用循环统计八方向地雷数。',
            },
            {
              label: '4×4 数字雷图全部 4 行输出完全一致',
              passed: outOk,
              detail: outOk
                ? '4×4 底层数字雷图生成丝毫不差！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！方向偏移数组是所有网格类游戏（扫雷、迷宫、贪吃蛇）的通用神技！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '36-2',
      moduleId: 'module-36',
      code: '36.2',
      title: '空白格连锁展开（复用队列 deque 做 BFS 扩散）',
      coreConcept:
        '扫雷点到数字 0 时“唰”一下自动翻开一大片安全区，底层用的正是队列 deque 的广度优先扩散（BFS）：起点入队，每次 popleft 弹出一格；只要它是 0 就把周围没翻过的邻居全翻开，遇到新 0 继续排队扩散，碰到数字边界就自然停下！',
      exampleCode: [
        'from collections import deque',
        '',
        'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
        'mine_map = [',
        '    ["*", "1", "0", "0"],',
        '    ["1", "1", "0", "0"],',
        '    ["0", "0", "0", "0"],',
        '    ["0", "0", "0", "0"],',
        ']',
        '',
        'def flood_open(grid, sr, sc):',
        '    n = len(grid)',
        '    opened = {(sr, sc)}',
        '    q = deque([(sr, sc)])',
        '    while q:',
        '        r, c = q.popleft()',
        '        if grid[r][c] != "0":',
        '            continue',
        '        for dr, dc in DIRS:',
        '            nr, nc = r + dr, c + dc',
        '            if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in opened:',
        '                opened.add((nr, nc))',
        '                if grid[nr][nc] == "0":',
        '                    q.append((nr, nc))',
        '    return opened',
        '',
        'res = flood_open(mine_map, 3, 3)',
        'print(f"点击 (3, 3) 连锁翻开 {len(res)} 格（避开地雷：{(0, 0) not in res}）")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '复用 20.2 学过的双端队列 deque，实现高效先进先出排队扩散。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '八方向邻居偏移表。' },
        { line: 4, text: '准备一张 4×4 雷图（只在左上角 (0, 0) 藏着 1 颗雷）。' },
        { line: 5, text: '第 0 行：左上角是雷，紧挨着 1，右边全是 0。' },
        { line: 6, text: '第 1 行：雷下方和右下角都是数字边界 1。' },
        { line: 7, text: '第 2 行：全都是 0 空白安全区。' },
        { line: 8, text: '第 3 行：全都是 0 空白安全区。' },
        { line: 9, text: '结束雷图定义。' },
        { line: 10, text: '空行分隔核心 BFS 函数。' },
        { line: 11, text: '定义连锁展开函数：从点击起点 (sr, sc) 开始扩散。' },
        { line: 12, text: '记录网格边长 n。' },
        { line: 13, text: '用集合 opened 登记已经翻开的坐标（既当结果又防重复入队死循环！）。' },
        { line: 14, text: '把起始点放进待扩散队列 q。' },
        { line: 15, text: '只要队列里还有等待向外扩散的格子，就继续循环。' },
        { line: 16, text: '从队头弹出当前正在扩散的格子 (r, c)。' },
        { line: 17, text: '如果它不是空白格 "0"（比如点到了数字 "1"），只翻自己不向外扩散。' },
        { line: 18, text: '跳过邻居遍历。' },
        { line: 19, text: '它是空白格 "0"，遍历它的 8 个方向邻居！' },
        { line: 20, text: '算出邻居坐标 (nr, nc)。' },
        { line: 21, text: '只要邻居在棋盘内且还没被翻开过。' },
        { line: 22, text: '立刻把它翻开并记入 opened 集合！' },
        { line: 23, text: '如果这个新邻居本身也是 "0" 空白格。' },
        { line: 24, text: '把它加进队尾 q，稍后继续向外接力扩散！' },
        { line: 25, text: '队列清空后返回全部翻开的坐标集合。' },
        { line: 26, text: '空行分隔测试。' },
        { line: 27, text: '模拟点击右下角空白格 (3, 3)。' },
        { line: 28, text: '打印结果：一口气连锁翻开全部 15 个安全格，且精准停在数字 1 边界绝不碰雷！' },
      ],
      tweakTask: {
        instruction:
          '把第 27 行的起点改成数字格 flood_open(mine_map, 0, 1) 运行一次，看点击数字格时为什么只翻开 1 格就立刻停住；再改回 (3, 3) 体验单步跟踪看队列 q 的伸缩变化！',
        observeQuestion:
          '为什么必须用集合 opened 记录已经翻过的格子？如果不判断 (nr, nc) not in opened，两个相邻的 "0" 格互相把对方加入队列会发生什么？',
      },
      challenge: {
        title: '用 deque 实现扫雷空白格 BFS 连锁展开',
        scenario:
          '请使用 collections.deque 补全函数 flood_open(grid, sr, sc)：点击数字格时只返回包含该格的集合；点击 "0" 空白格时通过 BFS 八方向连锁展开，遇到数字格翻开即停，绝不触碰地雷 "*"。测试点击数字格 (1, 0) 与空白格 (3, 3)。',
        requirements: [
          '使用 collections.deque（popleft）与 while 循环实现 flood_open(grid, sr, sc)',
          '禁止调用 input()',
          '三行输出依次为 1、14、True',
        ],
        starterCode: [
          'from collections import deque',
          '',
          'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
          'mine_map = [',
          '    ["*", "*", "1", "0"],',
          '    ["2", "2", "1", "0"],',
          '    ["0", "0", "0", "0"],',
          '    ["0", "0", "0", "0"],',
          ']',
          '',
          'def flood_open(grid, sr, sc):',
          '    n = len(grid)',
          '    opened = {(sr, sc)}',
          '    q = deque([(sr, sc)])',
          '    # 用 while q: popleft 取出格子，若是 "0" 就扩散翻开周围 8 格并把新的 "0" 入队',
          '    return opened',
          '',
          'print(len(flood_open(mine_map, 1, 0)))',
          'res = flood_open(mine_map, 3, 3)',
          'print(len(res))',
          'print((0, 0) not in res and (0, 1) not in res)',
        ].join('\n'),
        hints: [
          '循环开头写：while q: r, c = q.popleft()，若 grid[r][c] != "0": continue。',
          '遍历八方向：for dr, dc in DIRS: 算 nr, nc = r + dr, c + dc。',
          '若在界内且 (nr, nc) not in opened：opened.add((nr, nc))，若 grid[nr][nc] == "0": q.append((nr, nc))。',
        ],
        solution: [
          'from collections import deque',
          '',
          'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
          'mine_map = [',
          '    ["*", "*", "1", "0"],',
          '    ["2", "2", "1", "0"],',
          '    ["0", "0", "0", "0"],',
          '    ["0", "0", "0", "0"],',
          ']',
          '',
          'def flood_open(grid, sr, sc):',
          '    n = len(grid)',
          '    opened = {(sr, sc)}',
          '    q = deque([(sr, sc)])',
          '    while q:',
          '        r, c = q.popleft()',
          '        if grid[r][c] != "0":',
          '            continue',
          '        for dr, dc in DIRS:',
          '            nr, nc = r + dr, c + dc',
          '            if 0 <= nr < n and 0 <= nc < n and (nr, nc) not in opened:',
          '                opened.add((nr, nc))',
          '                if grid[nr][nc] == "0":',
          '                    q.append((nr, nc))',
          '    return opened',
          '',
          'print(len(flood_open(mine_map, 1, 0)))',
          'res = flood_open(mine_map, 3, 3)',
          'print(len(res))',
          'print((0, 0) not in res and (0, 1) not in res)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('flood_open') &&
            (meta.imports || []).includes('collections') &&
            calls.includes('deque') &&
            calls.includes('popleft') &&
            Boolean(meta.hasWhile) &&
            !calls.includes('input');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '1' &&
            lines[1].trim() === '14' &&
            lines[2].trim() === 'True';

          const checks = [
            {
              label: '使用 deque(popleft) 与 while 循环实现 BFS 连锁展开 flood_open',
              passed: structOk,
              detail: structOk
                ? '标准队列 BFS 扫雷连锁扩散写法规范！'
                : '请使用 collections.deque 的 popleft() 与 while 循环实现 flood_open。',
            },
            {
              label: '点击数字格、点击空白格及零触雷检验依次输出 1、14、True',
              passed: outOk,
              detail: outOk
                ? '单格停止与整片安全区连锁展开全部精准通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你用之前学过的队列 deque 亲手做出了扫雷最经典的连锁展开特效！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '36-3',
      moduleId: 'module-36',
      code: '36.3',
      title: '双层棋盘与通关判定（底层雷图 + 玩家遮罩板）',
      coreConcept:
        '扫雷游戏靠“两层棋盘”保密：底层 secret 存真实雷图，上层 mask 全用 "#" 盖住展示给玩家。玩家翻开一格时，翻到 "*" 立刻返回 "BOOM"；翻安全格则把数字抄到遮罩板（遇到 0 自动连锁），一旦剩余 "#" 数量正好等于总雷数就 "WIN" 通关！',
      exampleCode: [
        'from collections import deque',
        '',
        'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
        'secret = [["*", "1", "0"], ["1", "1", "0"], ["0", "0", "0"]]',
        'mask = [["#" for _ in range(3)] for _ in range(3)]',
        '',
        'def reveal(secret, mask, r, c):',
        '    if secret[r][c] == "*":',
        '        mask[r][c] = "*"',
        '        return "BOOM"',
        '    q = deque([(r, c)])',
        '    while q:',
        '        cr, cc = q.popleft()',
        '        if mask[cr][cc] != "#":',
        '            continue',
        '        mask[cr][cc] = secret[cr][cc]',
        '        if secret[cr][cc] == "0":',
        '            for dr, dc in DIRS:',
        '                nr, nc = cr + dr, cc + dc',
        '                if 0 <= nr < len(secret) and 0 <= nc < len(secret) and mask[nr][nc] == "#":',
        '                    q.append((nr, nc))',
        '    hidden = sum(cell == "#" for row in mask for cell in row)',
        '    mines = sum(cell == "*" for row in secret for cell in row)',
        '    return "WIN" if hidden == mines else "SAFE"',
        '',
        'print("翻开 (2, 2)：", reveal(secret, mask, 2, 2))',
        'for row in mask:',
        '    print(" ".join(row))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入双端队列 deque 负责空白格连锁翻开。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '八方向偏移表。' },
        { line: 4, text: '底层答案棋盘 secret（只有左上角 (0, 0) 有 1 颗雷）。' },
        { line: 5, text: '玩家可见遮罩板 mask，开局全部用 "#" 盖住。' },
        { line: 6, text: '空行分隔翻格核心函数。' },
        { line: 7, text: '定义翻格引擎 reveal(secret, mask, r, c)。' },
        { line: 8, text: '第一步先查底层答案是不是雷 "*"。' },
        { line: 9, text: '踩雷了！把遮罩板该格亮出 "*"。' },
        { line: 10, text: '立刻返回 "BOOM" 宣告游戏结束。' },
        { line: 11, text: '不是雷，把起始点放进队列准备翻开。' },
        { line: 12, text: '开始 BFS 翻开循环。' },
        { line: 13, text: '弹出当前待翻坐标 (cr, cc)。' },
        { line: 14, text: '如果遮罩板上已经翻过了（不再是 "#"），跳过防止重复处理。' },
        { line: 15, text: '继续下一轮。' },
        { line: 16, text: '把底层真实数字抄写到玩家可见遮罩板 mask 上！' },
        { line: 17, text: '如果底层恰好是空白格 "0"，继续把周围还没翻的邻居入队。' },
        { line: 18, text: '遍历 8 个方向邻居。' },
        { line: 19, text: '计算邻居坐标 (nr, nc)。' },
        { line: 20, text: '在棋盘内且遮罩板还是未翻开的 "#" 时。' },
        { line: 21, text: '加入队列等待翻开。' },
        { line: 22, text: '统计遮罩板上目前还盖着的 "#" 格子总数。' },
        { line: 23, text: '统计底层雷图里的地雷总数。' },
        { line: 24, text: '所有安全格都已翻开（未翻数 == 地雷数）就返回 "WIN"，否则返回 "SAFE"！' },
        { line: 25, text: '空行分隔测试。' },
        { line: 26, text: '一键翻开 (2, 2)，8 个安全格全部连锁亮出，直接返回 WIN！' },
        { line: 27, text: '逐行打印玩家最终看到的遮罩棋盘。' },
        { line: 28, text: '左上角地雷仍完好盖着 "#"，其余全部清清爽爽翻开！' },
      ],
      tweakTask: {
        instruction:
          '把第 26 行改成 reveal(secret, mask, 0, 1) 运行一次：看翻开数字格返回 "SAFE" 且其余 8 格仍盖着 "#"；再改测试 reveal(secret, mask, 0, 0) 体验踩雷返回 "BOOM"！',
        observeQuestion:
          '为什么判断扫雷胜利只需要对比“遮罩板上剩余 # 的个数 == 底层雷图里 * 的个数”，而不用挨个核对每个坐标？',
      },
      challenge: {
        title: '完成双层扫雷翻格与胜负引擎 reveal',
        scenario:
          '请补全双层棋盘翻格函数 reveal(secret, mask, r, c)：踩雷返回 "BOOM" 并把 mask[r][c] 置为 "*"；安全则翻开并支持 "0" 格 BFS 连锁展开，最后未翻 "#" 数等于总雷数时返回 "WIN"，否则返回 "SAFE"。',
        requirements: [
          '定义函数 reveal(secret, mask, r, c)，支持踩雷 BOOM、连锁展开、SAFE 与 WIN 通关判定',
          '禁止调用 input()',
          '前 3 行状态依次输出 SAFE、WIN、BOOM，后 3 行遮罩板依次输出 # 2 # / 1 2 1 / 0 0 0',
        ],
        starterCode: [
          'from collections import deque',
          '',
          'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
          '',
          'def reveal(secret, mask, r, c):',
          '    # 1. 若 secret[r][c] == "*"，把 mask[r][c] = "*" 并返回 "BOOM"',
          '    # 2. 用 deque 翻开安全格（若为 "0" 则连锁展开 8 方向未翻格）',
          '    # 3. 比较剩余 "#" 数与总雷数，相等返回 "WIN" 否则返回 "SAFE"',
          '    return "SAFE"',
          '',
          'secret = [["*", "2", "*"], ["1", "2", "1"], ["0", "0", "0"]]',
          'mask = [["#" for _ in range(3)] for _ in range(3)]',
          'print(reveal(secret, mask, 0, 1))',
          'print(reveal(secret, mask, 2, 0))',
          'mask2 = [["#" for _ in range(3)] for _ in range(3)]',
          'print(reveal(secret, mask2, 0, 0))',
          'for row in mask:',
          '    print(" ".join(row))',
        ].join('\n'),
        hints: [
          '踩雷优先拦截：if secret[r][c] == "*": mask[r][c] = "*"; return "BOOM"。',
          '用 q = deque([(r, c)]) 翻格：弹出 (cr, cc)，若 mask[cr][cc] != "#" 跳过，否则 mask[cr][cc] = secret[cr][cc]；若该格是 "0" 则将界内未翻邻居入队。',
          '计算 hidden = sum(cell == "#" for row in mask for cell in row) 和 mines = sum(cell == "*" for row in secret for cell in row)，return "WIN" if hidden == mines else "SAFE"。',
        ],
        solution: [
          'from collections import deque',
          '',
          'DIRS = [(-1, -1), (-1, 0), (-1, 1), (0, -1), (0, 1), (1, -1), (1, 0), (1, 1)]',
          '',
          'def reveal(secret, mask, r, c):',
          '    if secret[r][c] == "*":',
          '        mask[r][c] = "*"',
          '        return "BOOM"',
          '    q = deque([(r, c)])',
          '    while q:',
          '        cr, cc = q.popleft()',
          '        if mask[cr][cc] != "#":',
          '            continue',
          '        mask[cr][cc] = secret[cr][cc]',
          '        if secret[cr][cc] == "0":',
          '            for dr, dc in DIRS:',
          '                nr, nc = cr + dr, cc + dc',
          '                if 0 <= nr < len(secret) and 0 <= nc < len(secret) and mask[nr][nc] == "#":',
          '                    q.append((nr, nc))',
          '    hidden = sum(cell == "#" for row in mask for cell in row)',
          '    mines = sum(cell == "*" for row in secret for cell in row)',
          '    return "WIN" if hidden == mines else "SAFE"',
          '',
          'secret = [["*", "2", "*"], ["1", "2", "1"], ["0", "0", "0"]]',
          'mask = [["#" for _ in range(3)] for _ in range(3)]',
          'print(reveal(secret, mask, 0, 1))',
          'print(reveal(secret, mask, 2, 0))',
          'mask2 = [["#" for _ in range(3)] for _ in range(3)]',
          'print(reveal(secret, mask2, 0, 0))',
          'for row in mask:',
          '    print(" ".join(row))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('reveal') &&
            calls.includes('deque') &&
            Boolean(meta.hasWhile) &&
            !calls.includes('input');
          const expected = ['SAFE', 'WIN', 'BOOM', '# 2 #', '1 2 1', '0 0 0'];
          const outOk =
            lines.length === expected.length &&
            expected.every((exp, i) => lines[i].trim() === exp);

          const checks = [
            {
              label: '实现双层棋盘翻格与队列连锁展开函数 reveal（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '双层棋盘分离与 BFS 连锁翻格实现非常干净！'
                : '请用 deque + while 在 reveal 中实现踩雷、连锁展开及胜负判定。',
            },
            {
              label: 'SAFE / WIN / BOOM 三态返回与最终遮罩棋盘全部精准匹配',
              passed: outOk,
              detail: outOk
                ? '安全、通关、踩雷三大核心状态及最终遮罩板全部完美通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 36！扫雷从布雷算数字、连锁展开到双层棋盘通关判定，全部被你拆解得明明白白！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
