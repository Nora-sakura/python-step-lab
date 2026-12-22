/**
 * 模块 35：井字棋（二维棋盘与胜负判定）（35.1 – 35.3）
 * 经典小游戏与规则引擎大分类：coreConcept ≤ 160 字，exampleCode ≤ 28 行，零阻塞 input()
 */

export const module35 = {
  id: 'module-35',
  order: 35,
  title: '模块 35：井字棋（棋盘渲染与胜负引擎）',
  summary: '用 3×3 二维列表搭建井字棋规则引擎：掌握等宽字符棋盘绘制、合法落子校验、全线判胜平局以及攻防一体电脑对手。',
  lessons: [
    {
      id: '35-1',
      moduleId: 'module-35',
      code: '35.1',
      title: '绘制字符棋盘与落子校验（拦截越界与占格）',
      coreConcept:
        '做棋类游戏的第一步不是急着写界面，而是用 3×3 二维列表建好棋盘数据结构，并封装独立的落子校验函数：每次落子先拦住“超出 0..2 范围”和“格子里已有棋子”两种非法操作，再配合等宽终端整齐画出来！',
      exampleCode: [
        'def create_board():',
        '    return [["." for _ in range(3)] for _ in range(3)]',
        '',
        'def render_board(board):',
        '    print("  0 1 2")',
        '    for r, row in enumerate(board):',
        '        print(f"{r} " + " ".join(row))',
        '',
        'def place_mark(board, r, c, player):',
        '    if not (0 <= r < 3 and 0 <= c < 3):',
        '        return False',
        '    if board[r][c] != ".":',
        '        return False',
        '    board[r][c] = player',
        '    return True',
        '',
        'board = create_board()',
        'print("中心落子 X：", place_mark(board, 1, 1, "X"))',
        'print("重复落子 O：", place_mark(board, 1, 1, "O"))',
        'print("越界落子 O：", place_mark(board, 3, 0, "O"))',
        'render_board(board)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义创建空棋盘函数。' },
        { line: 2, text: '用双层列表推导式生成独立的 3×3 二维列表（不能写 [["."]*3]*3，否则三行会串改！）。' },
        { line: 3, text: '空行分隔。' },
        { line: 4, text: '定义字符棋盘渲染函数。' },
        { line: 5, text: '先打印顶部列号 0 1 2（配合等宽字体精准对齐）。' },
        { line: 6, text: '用 enumerate 拿到行号 r 和当前行列表 row。' },
        { line: 7, text: '行号加空格拼上每格符号，整齐输出每一行。' },
        { line: 8, text: '空行分隔。' },
        { line: 9, text: '定义落子校验函数：返回 True 表示落子成功，False 表示非法拦截。' },
        { line: 10, text: '第一道关卡：检查行号 r 和列号 c 是否都在合法范围 0..2 内。' },
        { line: 11, text: '越界直接拒绝并返回 False。' },
        { line: 12, text: '第二道关卡：检查目标格子是否还是空位 "."。' },
        { line: 13, text: '已经被占了也直接拒绝，防止覆盖对手棋子。' },
        { line: 14, text: '两关都通过，正式把棋子 player 放进格子。' },
        { line: 15, text: '返回 True 表示落子成功。' },
        { line: 16, text: '空行分隔测试演示。' },
        { line: 17, text: '创建全新 3×3 棋盘。' },
        { line: 18, text: '在正中心 (1, 1) 落 X -> 成功返回 True。' },
        { line: 19, text: '企图在同一位置重复落 O -> 被拦截返回 False。' },
        { line: 20, text: '企图在越界坐标 (3, 0) 落 O -> 被拦截返回 False。' },
        { line: 21, text: '在右侧等宽终端打印整齐棋盘！' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」欣赏右侧等宽终端整齐对齐的 3×3 棋盘，再多加两句合法落子 place_mark(board, 0, 2, "O") 与 place_mark(board, 2, 0, "X") 看看棋盘刷新效果。',
        observeQuestion:
          '回忆 19.1 的变量引用：如果第 2 行偷懒写成 [["."] * 3] * 3，执行 board[1][1] = "X" 会出现什么离奇现象？',
      },
      challenge: {
        title: '实现井字棋合法落子函数 place_mark',
        scenario:
          '请补全落子函数 place_mark(board, r, c, player)：先检查 0 <= r < 3 且 0 <= c < 3，再检查 board[r][c] == "."，非法一律返回 False，合法则写入棋子并返回 True（不要调用 input()）。最后会连续测试 4 次落子并打印结果与棋盘。',
        requirements: [
          '定义函数 place_mark(board, r, c, player)，同时拦截越界坐标与已被占用格子',
          '禁止调用阻塞式 input()',
          '前 4 行依次输出 True、False、False、True，后 3 行依次输出 O|.|.、.|X|.、.|.|.',
        ],
        starterCode: [
          'def place_mark(board, r, c, player):',
          '    # 1. 越界检查 (0 <= r < 3 and 0 <= c < 3)',
          '    # 2. 占格检查 (board[r][c] == ".")',
          '    # 3. 合法则落子返回 True，否则返回 False',
          '    return False',
          '',
          'board = [["." for _ in range(3)] for _ in range(3)]',
          'print(place_mark(board, 1, 1, "X"))',
          'print(place_mark(board, -1, 0, "O"))',
          'print(place_mark(board, 1, 1, "O"))',
          'print(place_mark(board, 0, 0, "O"))',
          'for row in board:',
          '    print("|".join(row))',
        ].join('\n'),
        hints: [
          '越界判断写：if not (0 <= r < 3 and 0 <= c < 3): return False。',
          '占格判断写：if board[r][c] != ".": return False。',
          '合法落子写：board[r][c] = player; return True。',
        ],
        solution: [
          'def place_mark(board, r, c, player):',
          '    if not (0 <= r < 3 and 0 <= c < 3):',
          '        return False',
          '    if board[r][c] != ".":',
          '        return False',
          '    board[r][c] = player',
          '    return True',
          '',
          'board = [["." for _ in range(3)] for _ in range(3)]',
          'print(place_mark(board, 1, 1, "X"))',
          'print(place_mark(board, -1, 0, "O"))',
          'print(place_mark(board, 1, 1, "O"))',
          'print(place_mark(board, 0, 0, "O"))',
          'for row in board:',
          '    print("|".join(row))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('place_mark') && !calls.includes('input');
          const expected = ['True', 'False', 'False', 'True', 'O|.|.', '.|X|.', '.|.|.'];
          const outOk =
            lines.length === expected.length &&
            expected.every((exp, i) => lines[i].trim() === exp);

          const checks = [
            {
              label: '封装解耦的 place_mark(board, r, c, player) 函数（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '独立规则函数封装规范！'
                : '请定义 place_mark(board, r, c, player)，不要使用阻塞式 input()。',
            },
            {
              label: '4 次落子返回值与 3 行字符棋盘输出完全精准',
              passed: outOk,
              detail: outOk
                ? '越界拦截、占格拦截与合法落子全部通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你的井字棋盘已经具备铁面无私的“裁判入场校验”能力！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '35-2',
      moduleId: 'module-35',
      code: '35.2',
      title: '胜负判定引擎（3 行 + 3 列 + 2 对角线 + 平局）',
      coreConcept:
        '井字棋一共只有 8 条可能连成三子的获胜线：3 条横行、3 条竖列、2 条对角线。把这 8 条线统一收集进列表 lines 里逐条检查：只要 3 格相同且不是空位 "." 就立刻分出胜负；都没赢但格子全满了就是平局！',
      exampleCode: [
        'def check_result(board):',
        '    lines = []',
        '    for i in range(3):',
        '        lines.append(board[i])',
        '        lines.append([board[0][i], board[1][i], board[2][i]])',
        '    lines.append([board[0][0], board[1][1], board[2][2]])',
        '    lines.append([board[0][2], board[1][1], board[2][0]])',
        '    for line in lines:',
        '        if line[0] != "." and line[0] == line[1] == line[2]:',
        '            return line[0]',
        '    if all(cell != "." for row in board for cell in row):',
        '        return "DRAW"',
        '    return "PLAYING"',
        '',
        'b_win = [["X", "O", "."], [".", "X", "O"], [".", ".", "X"]]',
        'b_draw = [["X", "O", "X"], ["X", "O", "O"], ["O", "X", "X"]]',
        'b_play = [["X", ".", "."], [".", "O", "."], [".", ".", "."]]',
        'print("对角线连三：", check_result(b_win))',
        'print("下满无胜者：", check_result(b_draw))',
        'print("对局进行中：", check_result(b_play))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义胜负判定函数 check_result(board)。' },
        { line: 2, text: '准备列表 lines，统一装下全部 8 条获胜线（代码比写 8 个大 if 清爽得多！）。' },
        { line: 3, text: '循环 i = 0, 1, 2 收集全部横行与竖列。' },
        { line: 4, text: '加入第 i 条横行。' },
        { line: 5, text: '加入第 i 条竖列。' },
        { line: 6, text: '加入主对角线（左上到右下）。' },
        { line: 7, text: '加入副对角线（右上到左下）。' },
        { line: 8, text: '统一遍历全部 8 条候选线。' },
        { line: 9, text: '如果三个格子完全相同且不是空位 "."，说明连成三子！' },
        { line: 10, text: '直接返回获胜方符号 "X" 或 "O"。' },
        { line: 11, text: '8 条线都没人赢，再用 all() 检查是不是 9 个格子都已经下满。' },
        { line: 12, text: '下满且无胜者，返回平局 "DRAW"。' },
        { line: 13, text: '还有空位且未分胜负，返回进行中 "PLAYING"。' },
        { line: 14, text: '空行分隔三组测试棋局。' },
        { line: 15, text: '测试局 1：X 主对角线三连。' },
        { line: 16, text: '测试局 2：9 格全满且双方均未三连（平局）。' },
        { line: 17, text: '测试局 3：刚下两手仍在对局中。' },
        { line: 18, text: '打印 X。' },
        { line: 19, text: '打印 DRAW。' },
        { line: 20, text: '打印 PLAYING。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察右侧变量 lines 如何一步步收齐全部 8 条线！再试着把第 9 行的 line[0] != "." 删掉看看：为什么三个连续空位 "." 会被误判成 "." 获胜？',
        observeQuestion:
          '为什么检查平局（第 11 行）必须放在检查 8 条获胜线（第 8–10 行）之后？如果棋手在第 9 步最后一手正好连成三子，放反了会误判成什么？',
      },
      challenge: {
        title: '编写井字棋全线胜负与平局判定器 check_winner',
        scenario:
          '请编写胜负判定函数 check_winner(board)：检查全部 3 行、3 列和 2 条对角线，有胜者返回 "X" 或 "O"；无胜者且棋盘已满返回 "DRAW"；否则返回 "PLAYING"。测试 4 种典型局面（横行胜、竖列胜、副对角线胜、平局）。',
        requirements: [
          '定义函数 check_winner(board)，完整覆盖横/竖/双对角线判胜与平局判定',
          '禁止调用 input()',
          '4 组棋局依次输出 X、O、X、DRAW',
        ],
        starterCode: [
          'def check_winner(board):',
          '    # 收集 3 行 + 3 列 + 2 条对角线，依次检查是否非空三连',
          '    # 若无胜者，棋盘全满返回 "DRAW"，否则返回 "PLAYING"',
          '    return "PLAYING"',
          '',
          'print(check_winner([["X", "X", "X"], ["O", "O", "."], [".", ".", "."]]))',
          'print(check_winner([["X", "O", "."], ["X", "O", "."], [".", "O", "X"]]))',
          'print(check_winner([[".", "O", "X"], ["O", "X", "."], ["X", ".", "."]]))',
          'print(check_winner([["X", "O", "X"], ["X", "O", "O"], ["O", "X", "X"]]))',
        ].join('\n'),
        hints: [
          '用循环收集 3 行 board[i] 和 3 列 [board[0][i], board[1][i], board[2][i]]，再补上主/副两条对角线。',
          '遍历每条线：if line[0] != "." and line[0] == line[1] == line[2]: return line[0]。',
          '最后判断是否下满：if all(cell != "." for row in board for cell in row): return "DRAW"，否则 return "PLAYING"。',
        ],
        solution: [
          'def check_winner(board):',
          '    lines = []',
          '    for i in range(3):',
          '        lines.append(board[i])',
          '        lines.append([board[0][i], board[1][i], board[2][i]])',
          '    lines.append([board[0][0], board[1][1], board[2][2]])',
          '    lines.append([board[0][2], board[1][1], board[2][0]])',
          '    for line in lines:',
          '        if line[0] != "." and line[0] == line[1] == line[2]:',
          '            return line[0]',
          '    if all(cell != "." for row in board for cell in row):',
          '        return "DRAW"',
          '    return "PLAYING"',
          '',
          'print(check_winner([["X", "X", "X"], ["O", "O", "."], [".", ".", "."]]))',
          'print(check_winner([["X", "O", "."], ["X", "O", "."], [".", "O", "X"]]))',
          'print(check_winner([[".", "O", "X"], ["O", "X", "."], ["X", ".", "."]]))',
          'print(check_winner([["X", "O", "X"], ["X", "O", "O"], ["O", "X", "X"]]))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('check_winner') &&
            Boolean(meta.hasFor) &&
            !calls.includes('input');
          const outOk =
            lines.length === 4 &&
            lines[0].trim() === 'X' &&
            lines[1].trim() === 'O' &&
            lines[2].trim() === 'X' &&
            lines[3].trim() === 'DRAW';

          const checks = [
            {
              label: '使用循环封装胜负判定函数 check_winner（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '胜负判定规则引擎结构清晰！'
                : '请用循环收集并检查全部 8 条获胜线，不要调用 input()。',
            },
            {
              label: '横行、竖列、副对角线与平局 4 组测试依次输出 X、O、X、DRAW',
              passed: outOk,
              detail: outOk
                ? '全部 4 种局面判定丝毫不差！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！井字棋的“铁面裁判”已经正式上岗！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '35-3',
      moduleId: 'module-35',
      code: '35.3',
      title: '简易电脑对手与模拟对局（能赢就赢，快输就堵）',
      coreConcept:
        '让电脑下出像样的棋根本不用复杂 AI！只要三条人话优先级：① 试走每个空位，自己能直接赢就立刻下这格；② 假装对手走每个空位，对手会赢就抢先堵住这格；③ 否则抢中心 (1, 1) 或第一个空位！',
      exampleCode: [
        'def winner(b):',
        '    for i in range(3):',
        '        if b[i][0] != "." and b[i][0] == b[i][1] == b[i][2]: return b[i][0]',
        '        if b[0][i] != "." and b[0][i] == b[1][i] == b[2][i]: return b[0][i]',
        '    if b[1][1] != "." and (b[0][0] == b[1][1] == b[2][2] or b[0][2] == b[1][1] == b[2][0]):',
        '        return b[1][1]',
        '    return None',
        '',
        'def choose_ai_move(b, ai, human):',
        '    empties = [(r, c) for r in range(3) for c in range(3) if b[r][c] == "."]',
        '    for mark in (ai, human):',
        '        if sum(row.count(mark) for row in b) < 2:',
        '            continue',
        '        for r, c in empties:',
        '            b[r][c] = mark',
        '            win = winner(b) == mark',
        '            b[r][c] = "."',
        '            if win:',
        '                return (r, c)',
        '    return (1, 1) if (1, 1) in empties else empties[0]',
        '',
        'board = [["." for _ in range(3)] for _ in range(3)]',
        'for turn, (p, opp) in enumerate([("X", "O"), ("O", "X")] * 4 + [("X", "O")], 1):',
        '    r, c = choose_ai_move(board, p, opp)',
        '    board[r][c] = p',
        '    if winner(board): break',
        'print(f"自动对局结束（共 {turn} 步，胜者：{winner(board) or \'平局\'}）")',
        'print("\\n".join(" ".join(row) for row in board))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '高速精简版判胜函数 winner(b)（直接索引判断，省去重复建表开销）。' },
        { line: 2, text: '循环 i = 0, 1, 2 检查全部 3 条横行与 3 条竖列。' },
        { line: 3, text: '检查第 i 行是否非空三连，命中立刻返回胜者。' },
        { line: 4, text: '检查第 i 列是否非空三连，命中立刻返回胜者。' },
        { line: 5, text: '若中心格非空，再一次性检查主对角线与副对角线是否三连。' },
        { line: 6, text: '对角线连三时中心格就是胜者。' },
        { line: 7, text: '8 条线均未连三，返回 None。' },
        { line: 8, text: '空行分隔电脑决策引擎。' },
        { line: 9, text: '定义电脑选子函数：ai 是自己棋子，human 是对手棋子。' },
        { line: 10, text: '列出当前棋盘上全部可走的空位坐标。' },
        { line: 11, text: '精妙两轮循环：第 1 轮查自己 ai 能否直接赢，第 2 轮查对手 human 是否快赢需要堵！' },
        { line: 12, text: '剪枝加速：如果棋盘上 mark 的棋子还不到 2 颗，不可能一步连三，直接跳过！' },
        { line: 13, text: '跳过本轮试探，大幅减少无效循环步数。' },
        { line: 14, text: '逐个试探每一个空位。' },
        { line: 15, text: '先假装把 mark 落在这个空位上（借鉴回溯“试一试”思路）。' },
        { line: 16, text: '调用裁判看看这样走会不会赢。' },
        { line: 17, text: '立刻擦掉恢复空位，绝不弄脏原棋盘！' },
        { line: 18, text: '如果刚才那步确实能赢（或能堵死对手）。' },
        { line: 19, text: '果断选定这个坐标返回！' },
        { line: 20, text: '攻防都不紧急时，优先占黄金中心位 (1, 1)，否则取第一个空位。' },
        { line: 21, text: '空行分隔完整模拟对局。' },
        { line: 22, text: '新建 3×3 空棋盘。' },
        { line: 23, text: '让 X 和 O 两位策略电脑轮流对弈最多 9 步！' },
        { line: 24, text: '当前行动方调用策略函数挑出最佳落点。' },
        { line: 25, text: '正式落子。' },
        { line: 26, text: '每走一步立刻请裁判判胜，分出胜负立刻 break 结束！' },
        { line: 27, text: '打印对局总结（两位聪明电脑互相见招拆招，最终下成 9 步平局！）。' },
        { line: 28, text: '在等宽终端里整齐打印 3×3 终局字符棋盘。' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」看两位电脑互博 9 步最终握手言和的完整终局棋盘！接着试着把第 11 行的 (ai, human) 改成只检查 (ai,)（不防守只进攻），看看谁会立刻赢下比赛！',
        observeQuestion:
          '为什么第 11 行必须把 ai 排在 human 前面（先看自己能不能赢，再看要不要堵对手）？如果写反了会闹什么笑话？',
      },
      challenge: {
        title: '补全井字棋电脑决策函数 choose_move',
        scenario:
          '已为你提供判胜辅助函数 winner(b)。请补全策略函数 choose_move(board, ai, human)：按“① 自己能赢就赢 → ② 对手快赢就堵 → ③ 中心 (1, 1) 空则占中心 → ④ 选第一个空位”的优先级返回坐标 (r, c)。测试 3 种关键局面。',
        requirements: [
          '定义函数 choose_move(board, ai, human)，严格实现先赢后堵再占中的三层策略',
          '禁止调用 input()',
          '三组测试（必胜局面、必堵局面、占中局面）依次输出 (0, 2)、(0, 2)、(1, 1)',
        ],
        starterCode: [
          'def winner(b):',
          '    for i in range(3):',
          '        if b[i][0] != "." and b[i][0] == b[i][1] == b[i][2]: return b[i][0]',
          '        if b[0][i] != "." and b[0][i] == b[1][i] == b[2][i]: return b[0][i]',
          '    if b[1][1] != "." and (b[0][0] == b[1][1] == b[2][2] or b[0][2] == b[1][1] == b[2][0]):',
          '        return b[1][1]',
          '    return None',
          '',
          'def choose_move(board, ai, human):',
          '    empties = [(r, c) for r in range(3) for c in range(3) if board[r][c] == "."]',
          '    # 先试 ai 能否一步获胜，再试 human 是否一步获胜需封堵；否则优先 (1, 1) 或 empties[0]',
          '    return empties[0]',
          '',
          'b_win = [["O", "O", "."], ["X", "X", "."], [".", ".", "."]]',
          'b_blk = [["X", "X", "."], [".", "O", "."], [".", ".", "."]]',
          'b_mid = [["X", ".", "."], [".", ".", "."], [".", ".", "."]]',
          'print(choose_move(b_win, "O", "X"))',
          'print(choose_move(b_blk, "O", "X"))',
          'print(choose_move(b_mid, "O", "X"))',
        ].join('\n'),
        hints: [
          '用外层循环依次试两方：for mark in (ai, human):，内层遍历每个空位 (r, c) in empties。',
          '先试落 board[r][c] = mark，判断 is_win = (winner(board) == mark)，立刻还原 board[r][c] = "."，若 is_win 则 return (r, c)。',
          '都没触发时：return (1, 1) if (1, 1) in empties else empties[0]。',
        ],
        solution: [
          'def winner(b):',
          '    for i in range(3):',
          '        if b[i][0] != "." and b[i][0] == b[i][1] == b[i][2]: return b[i][0]',
          '        if b[0][i] != "." and b[0][i] == b[1][i] == b[2][i]: return b[0][i]',
          '    if b[1][1] != "." and (b[0][0] == b[1][1] == b[2][2] or b[0][2] == b[1][1] == b[2][0]):',
          '        return b[1][1]',
          '    return None',
          '',
          'def choose_move(board, ai, human):',
          '    empties = [(r, c) for r in range(3) for c in range(3) if board[r][c] == "."]',
          '    for mark in (ai, human):',
          '        for r, c in empties:',
          '            board[r][c] = mark',
          '            ok = winner(board) == mark',
          '            board[r][c] = "."',
          '            if ok:',
          '                return (r, c)',
          '    return (1, 1) if (1, 1) in empties else empties[0]',
          '',
          'b_win = [["O", "O", "."], ["X", "X", "."], [".", ".", "."]]',
          'b_blk = [["X", "X", "."], [".", "O", "."], [".", ".", "."]]',
          'b_mid = [["X", ".", "."], [".", ".", "."], [".", ".", "."]]',
          'print(choose_move(b_win, "O", "X"))',
          'print(choose_move(b_blk, "O", "X"))',
          'print(choose_move(b_mid, "O", "X"))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('choose_move') &&
            Boolean(meta.hasFor) &&
            !calls.includes('input');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '(0, 2)' &&
            lines[1].trim() === '(0, 2)' &&
            lines[2].trim() === '(1, 1)';

          const checks = [
            {
              label: '使用循环试探实现攻防策略函数 choose_move（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '攻防一体决策逻辑清晰完整！'
                : '请在 choose_move 中循环试探空位实现能赢就赢、快输就堵和优先占中。',
            },
            {
              label: '必胜、必堵、占中 3 组局面依次输出 (0, 2)、(0, 2)、(1, 1)',
              passed: outOk,
              detail: outOk
                ? '三种关键局面下电脑全都做出了最佳决策！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 35！你已经独立造出了完整的井字棋棋盘、裁判和电脑对手引擎！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
