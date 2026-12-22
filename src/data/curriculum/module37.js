/**
 * 模块 37：迷宫探险与自动寻路（地图状态与路径还原）（37.1 – 37.3）
 * 经典小游戏与规则引擎大分类：coreConcept ≤ 160 字，exampleCode ≤ 28 行，零阻塞 input()
 */

export const module37 = {
  id: 'module-37',
  order: 37,
  title: '模块 37：迷宫探险与自动寻路',
  summary: '掌握字符迷宫的碰撞检测移动、用队列 BFS + 前驱字典 parent 寻找最短出口路线，并在地图上高亮渲染导航路径。',
  lessons: [
    {
      id: '37-1',
      moduleId: 'module-37',
      code: '37.1',
      title: '字符迷宫与碰撞检测（上下左右移动与撞墙拦截）',
      coreConcept:
        '字符迷宫用 # 表示墙、. 表示通路、@ 表示玩家、E 表示出口。把上下左右指令放进方向字典 MOVES，每次迈步先算出目标格坐标并检查是否越界或撞墙：撞墙留在原地，安全才更新位置与地图！',
      exampleCode: [
        'MOVES = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}',
        'maze = [',
        '    "#####",',
        '    "#@..#",',
        '    "##.##",',
        '    "#..E#",',
        '    "#####",',
        ']',
        'grid = [list(row) for row in maze]',
        '',
        'def move_player(grid, pos, cmd):',
        '    r, c = pos',
        '    dr, dc = MOVES[cmd]',
        '    nr, nc = r + dr, c + dc',
        '    if grid[nr][nc] == "#":',
        '        return pos, "BLOCKED"',
        '    reached = grid[nr][nc] == "E"',
        '    grid[r][c] = "."',
        '    grid[nr][nc] = "@"',
        '    return (nr, nc), ("EXIT" if reached else "MOVED")',
        '',
        'pos = (1, 1)',
        'for step in ["U", "R", "D", "D", "R"]:',
        '    pos, status = move_player(grid, pos, step)',
        '    print(f"指令 {step} -> {status}，当前位置 {pos}")',
        'for row in grid:',
        '    print("".join(row))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '方向映射字典：U(上) 行减 1，D(下) 行加 1，L(左) 列减 1，R(右) 列加 1。' },
        { line: 2, text: '用字符串列表直观画出 5×5 字符迷宫。' },
        { line: 3, text: '第 0 行：顶部外墙。' },
        { line: 4, text: '第 1 行：玩家 @ 出发在 (1, 1)，右边两格是路。' },
        { line: 5, text: '第 2 行：中间 (2, 2) 留有一格通道。' },
        { line: 6, text: '第 3 行：出口 E 藏在右下角 (3, 3)。' },
        { line: 7, text: '第 4 行：底部外墙。' },
        { line: 8, text: '结束迷宫定义。' },
        { line: 9, text: '把每行不可变字符串拆成可变字符列表，方便随时改写玩家位置。' },
        { line: 10, text: '空行分隔移动规则函数。' },
        { line: 11, text: '定义单步移动函数：输入地图、当前坐标与指令字母。' },
        { line: 12, text: '拆出玩家当前所在行 r 和列 c。' },
        { line: 13, text: '查字典拿到该方向的行、列偏移量。' },
        { line: 14, text: '算出准备迈向的新坐标 (nr, nc)。' },
        { line: 15, text: '碰撞检测：如果目标格是墙壁 "#"。' },
        { line: 16, text: '撞墙拦截！保持原坐标不动并返回 "BLOCKED"。' },
        { line: 17, text: '先记一下新格子是不是出口 "E"（等会覆盖成 "@" 后就看不到了）。' },
        { line: 18, text: '把原来站着的格子还原回普通通路 "."。' },
        { line: 19, text: '把玩家图标 "@" 画到新位置。' },
        { line: 20, text: '返回新坐标与状态（到出口返回 "EXIT"，否则返回 "MOVED"）。' },
        { line: 21, text: '空行分隔指令回放。' },
        { line: 22, text: '玩家起点坐标 (1, 1)。' },
        { line: 23, text: '按预设指令序列模拟行走（无需阻塞 input()，方便单步追踪！）。' },
        { line: 24, text: '执行一步移动并更新最新坐标 pos。' },
        { line: 25, text: '打印每一步的反馈结果：先向上撞墙，再右、下、下、右精准抵达出口！' },
        { line: 26, text: '逐行打印最终迷宫画面。' },
        { line: 27, text: '等宽终端整齐展示玩家已抵达右下角出口。' },
      ],
      tweakTask: {
        instruction:
          '把第 23 行的指令列表改成 ["R", "R", "D"] 看看向右走两格再往下撞墙的效果；再点「单步跟踪」盯住右侧变量 pos 如何一步步移动！',
        observeQuestion:
          '如果迷宫最外圈没有围一整圈 "#" 外墙，第 15 行在访问 grid[nr][nc] 之前还必须补上什么判断才不会报 IndexError？',
      },
      challenge: {
        title: '封装纯坐标碰撞移动引擎 try_move',
        scenario:
          '请补全移动检测函数 try_move(maze, pos, cmd)：根据方向字典 MOVES 算出新坐标 (nr, nc)；若越界或遇到墙 "#" 返回 (pos, "WALL")；若到达出口 "E" 返回 ((nr, nc), "WIN")；否则返回 ((nr, nc), "OK")。测试 5 条连续指令。',
        requirements: [
          '定义函数 try_move(maze, pos, cmd)，包含越界检测与撞墙拦截',
          '禁止调用 input()',
          '5 行输出依次为 ((1, 1), \'WALL\')、((1, 2), \'OK\')、((1, 2), \'WALL\')、((2, 2), \'OK\')、((2, 3), \'WIN\')',
        ],
        starterCode: [
          'MOVES = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}',
          '',
          'def try_move(maze, pos, cmd):',
          '    # 计算 (nr, nc)，拦截越界与 "#" 返回 (pos, "WALL")；到达 "E" 返回 "WIN"；其余返回 "OK"',
          '    return pos, "WALL"',
          '',
          'maze = [',
          '    "#####",',
          '    "#S.##",',
          '    "#..E#",',
          '    "#####",',
          ']',
          'pos = (1, 1)',
          'for cmd in ["L", "R", "R", "D", "R"]:',
          '    pos, status = try_move(maze, pos, cmd)',
          '    print((pos, status))',
        ].join('\n'),
        hints: [
          '拆坐标与偏移：r, c = pos；dr, dc = MOVES[cmd]；nr, nc = r + dr, c + dc。',
          '越界或撞墙判断：if not (0 <= nr < len(maze) and 0 <= nc < len(maze[0])) or maze[nr][nc] == "#": return pos, "WALL"。',
          '判断出口：if maze[nr][nc] == "E": return (nr, nc), "WIN"，否则 return (nr, nc), "OK"。',
        ],
        solution: [
          'MOVES = {"U": (-1, 0), "D": (1, 0), "L": (0, -1), "R": (0, 1)}',
          '',
          'def try_move(maze, pos, cmd):',
          '    r, c = pos',
          '    dr, dc = MOVES[cmd]',
          '    nr, nc = r + dr, c + dc',
          '    if not (0 <= nr < len(maze) and 0 <= nc < len(maze[0])) or maze[nr][nc] == "#":',
          '        return pos, "WALL"',
          '    if maze[nr][nc] == "E":',
          '        return (nr, nc), "WIN"',
          '    return (nr, nc), "OK"',
          '',
          'maze = [',
          '    "#####",',
          '    "#S.##",',
          '    "#..E#",',
          '    "#####",',
          ']',
          'pos = (1, 1)',
          'for cmd in ["L", "R", "R", "D", "R"]:',
          '    pos, status = try_move(maze, pos, cmd)',
          '    print((pos, status))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('try_move') && !calls.includes('input');
          const expected = [
            "((1, 1), 'WALL')",
            "((1, 2), 'OK')",
            "((1, 2), 'WALL')",
            "((2, 2), 'OK')",
            "((2, 3), 'WIN')",
          ];
          const outOk =
            lines.length === expected.length &&
            expected.every((exp, i) => lines[i].trim() === exp);

          const checks = [
            {
              label: '封装解耦的碰撞检测函数 try_move（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '迷宫碰撞与状态判定函数封装规范！'
                : '请定义 try_move(maze, pos, cmd)，不要使用阻塞式 input()。',
            },
            {
              label: '5 条移动指令的坐标与状态反馈全部精准',
              passed: outOk,
              detail: outOk
                ? '撞墙停留、正常前进与抵达出口全部精准无误！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！迷宫的“物理碰撞墙”与状态机已经稳稳搭建完毕！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '37-2',
      moduleId: 'module-37',
      code: '37.2',
      title: '最短路径寻路（BFS 队列 + parent 前驱记录）',
      coreConcept:
        '想自动找出迷宫里步数最少的逃生路线，把队列 deque 从起点一圈一圈像水波一样往外扩散（BFS）：最先撞到出口的那条路一定步数最少！顺手用字典 parent[新格] = 旧格 记下每一步来自哪格，既防走回头路又保留完整导航线索！',
      exampleCode: [
        'from collections import deque',
        '',
        'maze = [',
        '    "######",',
        '    "#S...#",',
        '    "###.##",',
        '    "#...E#",',
        '    "######",',
        ']',
        '',
        'def bfs_find_path(maze, start, goal):',
        '    rows, cols = len(maze), len(maze[0])',
        '    q = deque([start])',
        '    parent = {start: None}',
        '    while q:',
        '        r, c = q.popleft()',
        '        if (r, c) == goal:',
        '            break',
        '        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:',
        '            nr, nc = r + dr, c + dc',
        '            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in parent:',
        '                parent[(nr, nc)] = (r, c)',
        '                q.append((nr, nc))',
        '    return parent',
        '',
        'parents = bfs_find_path(maze, (1, 1), (3, 4))',
        'print("是否找到出口：", (3, 4) in parents)',
        'print("出口前一步来自：", parents[(3, 4)])',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入双端队列 deque 负责按步数由近及远逐层搜索。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '准备一张 5×6 字符迷宫。' },
        { line: 4, text: '顶部外墙。' },
        { line: 5, text: '起点 S 在 (1, 1)。' },
        { line: 6, text: '只有中间 (2, 3) 开了一道缺口通往下方。' },
        { line: 7, text: '出口 E 在 (3, 4)。' },
        { line: 8, text: '底部外墙。' },
        { line: 9, text: '结束迷宫定义。' },
        { line: 10, text: '空行分隔 BFS 寻路核心。' },
        { line: 11, text: '定义 BFS 最短路寻路函数：返回记录“每格从哪来”的 parent 字典。' },
        { line: 12, text: '记下迷宫总行数与总列数。' },
        { line: 13, text: '把起点放进待探索队列。' },
        { line: 14, text: '初始化前驱字典 parent：起点的前驱是 None（它也同时充当“已访问集合”！）。' },
        { line: 15, text: '只要队列里还有待探索的格子就继续扩张水波。' },
        { line: 16, text: '从队头弹出离起点最近的格子 (r, c)。' },
        { line: 17, text: '一旦首次摸到出口 goal，当前路线必为最短，立刻收工！' },
        { line: 18, text: '跳出循环。' },
        { line: 19, text: '尝试上、下、左、右 4 个相邻方向。' },
        { line: 20, text: '算出邻居坐标 (nr, nc)。' },
        { line: 21, text: '在迷宫内、不是墙 "#"、且还没被探索过（不在 parent 中）。' },
        { line: 22, text: '关键记录：记下 (nr, nc) 是从 (r, c) 走过来的！' },
        { line: 23, text: '把新格子排进队尾等待下一圈扩散。' },
        { line: 24, text: '返回完整的前驱脚印字典 parent。' },
        { line: 25, text: '空行分隔测试。' },
        { line: 26, text: '从 (1, 1) 搜索到出口 (3, 4)。' },
        { line: 27, text: '确认出口在脚印字典里：True。' },
        { line: 28, text: '查看出口的上一步脚印：(3, 3)。' },
      ],
      tweakTask: {
        instruction:
          '把第 6 行的 "###.##" 改成 "######"（把中间唯一的通道封死），再运行一次看看 (3, 4) in parents 如何立刻变成 False（别忘了顺手保护一下第 28 行用 parents.get((3, 4))）！',
        observeQuestion:
          '为什么在每步代价都是 1 格的迷宫里，用队列（先进先出）能保证第一次到达出口就是最短路径，而用栈（后进先出）却不能保证？',
      },
      challenge: {
        title: '用 BFS + parent 计算迷宫最短通关步数',
        scenario:
          '请使用 collections.deque 和 parent 前驱字典补全函数 shortest_steps(maze, start, goal)：若能走到出口，沿 parent 倒推统计步数并返回整数；若被墙完全封死无法到达，返回 -1。分别测试可通关迷宫和死胡同迷宫。',
        requirements: [
          '使用 collections.deque（popleft）与 while 循环实现 BFS 寻路',
          '无法到达出口时正确返回 -1，禁止调用 input()',
          '第 1 行输出 5，第 2 行输出 -1',
        ],
        starterCode: [
          'from collections import deque',
          '',
          'def shortest_steps(maze, start, goal):',
          '    rows, cols = len(maze), len(maze[0])',
          '    q = deque([start])',
          '    parent = {start: None}',
          '    # 1. BFS 四方向探索并记录 parent[(nr, nc)] = (r, c)',
          '    # 2. 若 goal 不在 parent 返回 -1；否则沿 parent 倒推回 start 统计步数返回',
          '    return -1',
          '',
          'm1 = ["######", "#S...#", "##.#.#", "#..#E#", "######"]',
          'm2 = ["#####", "#S#E#", "#####"]',
          'print(shortest_steps(m1, (1, 1), (3, 4)))',
          'print(shortest_steps(m2, (1, 1), (1, 3)))',
        ].join('\n'),
        hints: [
          'BFS 主循环：while q: r, c = q.popleft()，遇到 (r, c) == goal 就 break，否则探索上下左右合法且未进 parent 的格子。',
          '判断是否可达：if goal not in parent: return -1。',
          '倒推计步：steps = 0; cur = goal; while cur != start: cur = parent[cur]; steps += 1; return steps。',
        ],
        solution: [
          'from collections import deque',
          '',
          'def shortest_steps(maze, start, goal):',
          '    rows, cols = len(maze), len(maze[0])',
          '    q = deque([start])',
          '    parent = {start: None}',
          '    while q:',
          '        r, c = q.popleft()',
          '        if (r, c) == goal:',
          '            break',
          '        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:',
          '            nr, nc = r + dr, c + dc',
          '            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in parent:',
          '                parent[(nr, nc)] = (r, c)',
          '                q.append((nr, nc))',
          '    if goal not in parent:',
          '        return -1',
          '    steps = 0',
          '    cur = goal',
          '    while cur != start:',
          '        cur = parent[cur]',
          '        steps += 1',
          '    return steps',
          '',
          'm1 = ["######", "#S...#", "##.#.#", "#..#E#", "######"]',
          'm2 = ["#####", "#S#E#", "#####"]',
          'print(shortest_steps(m1, (1, 1), (3, 4)))',
          'print(shortest_steps(m2, (1, 1), (1, 3)))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('shortest_steps') &&
            (meta.imports || []).includes('collections') &&
            calls.includes('deque') &&
            calls.includes('popleft') &&
            Boolean(meta.hasWhile) &&
            !calls.includes('input');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '5' &&
            lines[1].trim() === '-1';

          const checks = [
            {
              label: '使用 deque(popleft) 与 parent 前驱字典实现 BFS 最短路 shortest_steps',
              passed: structOk,
              detail: structOk
                ? '标准 BFS + 前驱倒推实现非常规范！'
                : '请使用 collections.deque 的 popleft() 与 while 循环实现 shortest_steps。',
            },
            {
              label: '可通关迷宫输出 5，封闭死胡同输出 -1',
              passed: outOk,
              detail: outOk
                ? '最短步数计算与无解判定全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经亲手写出了游戏自动寻路的经典核心引擎——BFS 最短路径算法！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '37-3',
      moduleId: 'module-37',
      code: '37.3',
      title: '导航路径高亮渲染（沿 parent 倒推用 * 标出路线）',
      coreConcept:
        '拿到前驱字典 parent 后，从出口前一步 cur = parent.get(goal) 出发，不断跳向 cur = parent[cur] 直到回到起点 start，沿途把每个通道格涂成醒目的导航星号 *，再整齐打印迷宫地图，游戏里的自动寻路高亮效果立刻成型！',
      exampleCode: [
        'from collections import deque',
        '',
        'maze = ["######", "#S...#", "###.##", "#...E#", "######"]',
        '',
        'def solve_and_draw(maze, start, goal):',
        '    rows, cols = len(maze), len(maze[0])',
        '    q = deque([start])',
        '    parent = {start: None}',
        '    while q:',
        '        r, c = q.popleft()',
        '        if (r, c) == goal:',
        '            break',
        '        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:',
        '            nr, nc = r + dr, c + dc',
        '            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in parent:',
        '                parent[(nr, nc)] = (r, c)',
        '                q.append((nr, nc))',
        '    grid = [list(row) for row in maze]',
        '    cur = parent.get(goal)',
        '    while cur and cur != start:',
        '        grid[cur[0]][cur[1]] = "*"',
        '        cur = parent[cur]',
        '    return ["".join(row) for row in grid]',
        '',
        'for line in solve_and_draw(maze, (1, 1), (3, 4)):',
        '    print(line)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入双端队列 deque。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '5×6 字符迷宫（起点 S 在 (1,1)，出口 E 在 (3,4)）。' },
        { line: 4, text: '空行分隔。' },
        { line: 5, text: '定义一键寻路 + 高亮渲染函数 solve_and_draw。' },
        { line: 6, text: '获取迷宫宽高。' },
        { line: 7, text: '初始化 BFS 队列。' },
        { line: 8, text: '初始化前驱脚印字典 parent。' },
        { line: 9, text: '启动 BFS 寻路循环。' },
        { line: 10, text: '取出队头待探索坐标。' },
        { line: 11, text: '找到出口即可停止搜索。' },
        { line: 12, text: '跳出 BFS 循环。' },
        { line: 13, text: '遍历上下左右四方向。' },
        { line: 14, text: '计算邻居坐标。' },
        { line: 15, text: '过滤越界、墙壁与已访问坐标。' },
        { line: 16, text: '登记前驱脚印 parent[(nr, nc)] = (r, c)。' },
        { line: 17, text: '邻居入队继续探索。' },
        { line: 18, text: '把原迷宫转成可编辑的二维字符列表 grid。' },
        { line: 19, text: '从出口的“上一步”开始倒推（保留出口符号 E 不被覆盖！）。' },
        { line: 20, text: '只要还没退回起点 start 且脚印存在，就继续往回画星号。' },
        { line: 21, text: '把当前路径格涂成导航高亮星号 "*"！' },
        { line: 22, text: '沿着脚印字典再往回退一步。' },
        { line: 23, text: '把每行字符列表重新拼回字符串返回。' },
        { line: 24, text: '空行分隔输出。' },
        { line: 25, text: '调用函数得到带星号导航线的迷宫。' },
        { line: 26, text: '在等宽终端里整齐打印出完整通关路线！' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」欣赏等宽终端里清晰的星号路线 #S**.# → ###*## → #..*E#！试着把第 3 行迷宫改成中间多开一条通道，看看 BFS 自动挑出的是哪条最短路。',
        observeQuestion:
          '为什么第 19 行起点是 cur = parent.get(goal) 而不是 cur = goal，且第 20 行条件写 cur != start？这样写保护了地图上哪两个重要标志？',
      },
      challenge: {
        title: '倒推 parent 字典并高亮渲染迷宫导航图',
        scenario:
          '已通过 BFS 算好了前驱字典 parent。请你补全路径还原与渲染函数 render_path(maze, parent, start, goal)：把从 start 到 goal 路径上（不含 start 与 goal 本身）的格子标成 "*"，返回逐行字符串列表并打印。',
        requirements: [
          '定义函数 render_path(maze, parent, start, goal)，使用 while 沿 parent 倒推并标记 "*"',
          '保护起点 S 与终点 E 不被覆盖，禁止调用 input()',
          '6 行迷宫渲染结果依次为 ###### / #S#..# / #**#.# / ##***# / ####E# / ######',
        ],
        starterCode: [
          'from collections import deque',
          '',
          'def build_parent(maze, start, goal):',
          '    rows, cols = len(maze), len(maze[0])',
          '    q, parent = deque([start]), {start: None}',
          '    while q:',
          '        r, c = q.popleft()',
          '        if (r, c) == goal: break',
          '        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:',
          '            nr, nc = r + dr, c + dc',
          '            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in parent:',
          '                parent[(nr, nc)] = (r, c)',
          '                q.append((nr, nc))',
          '    return parent',
          '',
          'def render_path(maze, parent, start, goal):',
          '    grid = [list(row) for row in maze]',
          '    # 从 cur = parent.get(goal) 倒推到 start，把中途格子涂成 "*"',
          '    return ["".join(row) for row in grid]',
          '',
          'maze = ["######", "#S#..#", "#..#.#", "##...#", "####E#", "######"]',
          'p = build_parent(maze, (1, 1), (4, 4))',
          'for line in render_path(maze, p, (1, 1), (4, 4)):',
          '    print(line)',
        ].join('\n'),
        hints: [
          '从出口前一步开始倒推：cur = parent.get(goal)。',
          '循环条件：while cur is not None and cur != start:（保护起点 S 与终点 E）。',
          '循环内标记并回退：grid[cur[0]][cur[1]] = "*"，cur = parent[cur]。',
        ],
        solution: [
          'from collections import deque',
          '',
          'def build_parent(maze, start, goal):',
          '    rows, cols = len(maze), len(maze[0])',
          '    q, parent = deque([start]), {start: None}',
          '    while q:',
          '        r, c = q.popleft()',
          '        if (r, c) == goal: break',
          '        for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]:',
          '            nr, nc = r + dr, c + dc',
          '            if 0 <= nr < rows and 0 <= nc < cols and maze[nr][nc] != "#" and (nr, nc) not in parent:',
          '                parent[(nr, nc)] = (r, c)',
          '                q.append((nr, nc))',
          '    return parent',
          '',
          'def render_path(maze, parent, start, goal):',
          '    grid = [list(row) for row in maze]',
          '    cur = parent.get(goal)',
          '    while cur is not None and cur != start:',
          '        grid[cur[0]][cur[1]] = "*"',
          '        cur = parent[cur]',
          '    return ["".join(row) for row in grid]',
          '',
          'maze = ["######", "#S#..#", "#..#.#", "##...#", "####E#", "######"]',
          'p = build_parent(maze, (1, 1), (4, 4))',
          'for line in render_path(maze, p, (1, 1), (4, 4)):',
          '    print(line)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('render_path') &&
            Boolean(meta.hasWhile) &&
            !calls.includes('input');
          const expected = ['######', '#S#..#', '#**#.#', '##***#', '####E#', '######'];
          const outOk =
            lines.length === expected.length &&
            expected.every((exp, i) => lines[i].trim() === exp);

          const checks = [
            {
              label: '使用 while 沿 parent 倒推并封装 render_path（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '前驱路径还原与高亮渲染实现清晰！'
                : '请在 render_path 中用 while 沿 parent 倒推并用 "*" 标记通路。',
            },
            {
              label: '6 行带星号导航线的迷宫地图输出完全一致',
              passed: outOk,
              detail: outOk
                ? '自动寻路星号导航图渲染丝毫不差！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 37！迷宫碰撞、BFS 最短路与星号路径高亮三件套你已全部打通！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
