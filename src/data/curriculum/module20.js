/**
 * 模块 20：栈与队列（有规矩的排队容器）（20.1 – 20.3）
 * 数据结构大分类：coreConcept ≤ 160 字，exampleCode ≤ 18 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module20 = {
  id: 'module-20',
  order: 20,
  title: '模块 20：栈与队列（有规矩的排队容器）',
  summary: '掌握后进先出的栈 Stack、先进先出的队列 deque，以及自动淘汰的定长双端队列。',
  lessons: [
    {
      id: '20-1',
      moduleId: 'module-20',
      code: '20.1',
      title: '栈 Stack（后进先出：撤销键与括号配对）',
      coreConcept:
        '栈就像一摞叠起来的盘子：新盘子只能放最上面（.append() 压栈），拿也只能先拿最上面那个（.pop() 出栈），叫「后进先出」。撤销操作、浏览器后退和括号配对检查都靠它！',
      exampleCode: [
        'history = []',
        'history.append("首页")',
        'history.append("商品列表")',
        'history.append("商品详情")',
        'print(f"当前访问栈：{history}")',
        'last = history.pop()',
        'print(f"点击后退，离开：{last}")',
        'print(f"回到页面：{history[-1]}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '用空列表充当浏览器的访问历史栈。' },
        { line: 2, text: '打开首页，压入栈底。' },
        { line: 3, text: '点进商品列表，压在首页上面。' },
        { line: 4, text: '点进商品详情，压到最顶部（栈顶）。' },
        { line: 5, text: '查看当前栈里叠放的 3 个页面。' },
        { line: 6, text: '点击“后退”：.pop() 弹出最后进来的栈顶页面 "商品详情"。' },
        { line: 7, text: '打印刚刚离开的页面名。' },
        { line: 8, text: '查看现在露出在栈顶（history[-1]）的页面："商品列表"。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」看 history 如何依次叠加又从末尾弹出；在第 8 行后面再加一次 history.pop() 并打印 history[-1]，看看能否一路退回 "首页"。',
        observeQuestion:
          '如果栈已经空了（[]），还继续调用 history.pop() 会发生什么错误？因此在 pop() 之前最好先检查什么？',
      },
      challenge: {
        title: '用栈做基础括号配对检查器',
        scenario:
          '写一个函数 is_valid(text) 检查一串小括号是否全部配对合法：用栈 stack = [] 遍历每个字符，遇到 "(" 就压栈；遇到 ")" 时，如果栈空直接 return False，否则弹出栈顶；遍历结束后若栈刚好清空就返回 True。最后分三行测试 "(())"、"(()"、")("。',
        requirements: [
          '定义函数 is_valid(text)，使用列表的 .append() 和 .pop() 实现栈逻辑',
          '正确拦截右括号多于左括号（栈空直接 False）和左括号未闭合（结束栈非空 False）',
          '依次打印 is_valid("(())")、is_valid("(()")、is_valid(")(") 的结果：True、False、False',
        ],
        starterCode: [
          'def is_valid(text):',
          '    stack = []',
          '    # 遍历 text：遇到 "(" 压栈，遇到 ")" 检查非空后出栈，最后返回 len(stack) == 0',
          '    pass',
          '',
          'print(is_valid("(())"))',
          'print(is_valid("(()"))',
          'print(is_valid(")("))',
        ].join('\n'),
        hints: [
          '遍历每个字符：for ch in text:，如果 ch == "(" 就 stack.append(ch)。',
          '否则如果 ch == ")"：先写 if not stack: return False，再写 stack.pop()。',
          '循环全部跑完后写 return len(stack) == 0（全部抵消干净才算合法）。',
        ],
        solution: [
          'def is_valid(text):',
          '    stack = []',
          '    for ch in text:',
          '        if ch == "(":',
          '            stack.append(ch)',
          '        elif ch == ")":',
          '            if not stack:',
          '                return False',
          '            stack.pop()',
          '    return len(stack) == 0',
          '',
          'print(is_valid("(())"))',
          'print(is_valid("(()"))',
          'print(is_valid(")("))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.funcDefs || []).includes('is_valid') &&
            Boolean(meta.hasFor) &&
            calls.includes('append') &&
            calls.includes('pop');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === 'True' &&
            lines[1].trim() === 'False' &&
            lines[2].trim() === 'False';

          const checks = [
            {
              label: '在 is_valid() 中使用栈的 .append() 与 .pop() 检查配对',
              passed: structOk,
              detail: structOk
                ? '检测到标准的栈压入/弹出配对逻辑！'
                : '请在 is_valid(text) 中用 stack.append() 压栈、stack.pop() 出栈。',
            },
            {
              label: '三组括号测试依次输出 True、False、False',
              passed: outOk,
              detail: outOk
                ? '正常嵌套、缺右括号、顺序颠倒三种情况全部判断正确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！括号匹配正是代码编辑器检查语法报错的经典算法！'
              : '还有一点小偏差，对照提示微调一下：',
            checks,
          };
        },
      },
    },

    {
      id: '20-2',
      moduleId: 'module-20',
      code: '20.2',
      title: '队列 Queue（先进先出：collections.deque 叫号排队）',
      coreConcept:
        '队列就像奶茶店排队：新客人站队尾（.append()），做好一杯就叫走队头第一位（.popleft()），叫「先进先出」。普通列表删第 0 项会让后面所有人往前挪很慢，用 deque 两头进出都飞快！',
      exampleCode: [
        'from collections import deque',
        '',
        'queue = deque(["A01", "A02"])',
        'queue.append("A03")',
        'print(f"当前排队：{list(queue)}")',
        'first = queue.popleft()',
        'print(f"请 {first} 号取餐")',
        'print(f"剩余排队：{list(queue)}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '从内置 collections 库导入专门为排队设计的双端队列 deque。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '创建队列，目前队头是 A01，队尾是 A02（右侧监视器会显示「双端队列 (deque)」标签）。' },
        { line: 4, text: '新顾客 A03 排到队尾。' },
        { line: 5, text: '查看当前整条队伍。' },
        { line: 6, text: '队头出队！.popleft() 一步拿走最早排队的 A01，后面的人不用整体搬家。' },
        { line: 7, text: '广播叫号请 A01 取餐。' },
        { line: 8, text: '打印剩下还在排队的 ["A02", "A03"]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察右侧「双端队列 (deque)」卡片的变化；在第 8 行后再调用一次 queue.popleft() 叫走下一位顾客并打印剩余队伍。',
        observeQuestion:
          '栈（20.1）用的是 .pop()，队列（20.2）用的是 .popleft()，两者拿走的元素位置有什么根本区别？',
      },
      challenge: {
        title: '银行窗口顺序叫号系统',
        scenario:
          '初始排队队列 waiting = deque(["小明", "小红"])。请：① 新顾客 "小刚" 排到队尾；② 用 .popleft() 连续叫走前两位顾客，每叫一位打印「叫号：姓名」；③ 最后打印 list(waiting) 查看剩下谁在等。',
        requirements: [
          '使用 collections.deque 配合 .append() 入队与 .popleft() 出队',
          '先让 "小刚" 入队，再按先进先出叫走前两位',
          '依次输出 3 行：叫号：小明、叫号：小红、[\'小刚\']',
        ],
        starterCode: [
          'from collections import deque',
          'waiting = deque(["小明", "小红"])',
          '# 1. 让 "小刚" 排到队尾',
          '# 2. 连续用 .popleft() 叫走 2 位并打印 "叫号：姓名"',
          '# 3. 打印 list(waiting)',
          '',
        ].join('\n'),
        hints: [
          '入队：waiting.append("小刚")。',
          '叫走两位：写两次 name = waiting.popleft() 和 print(f"叫号：{name}")（或循环 2 次）。',
          '最后一行写 print(list(waiting))。',
        ],
        solution: [
          'from collections import deque',
          'waiting = deque(["小明", "小红"])',
          'waiting.append("小刚")',
          'for _ in range(2):',
          '    name = waiting.popleft()',
          '    print(f"叫号：{name}")',
          'print(list(waiting))',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedDeque =
            (meta.imports || []).includes('collections') &&
            calls.includes('deque') &&
            calls.includes('append') &&
            calls.includes('popleft');
          const vWait = findVar(variables, 'waiting');
          const dequeOk = vWait && vWait.rawType === 'deque' && vWait.value.includes("'小刚'");
          const outOk =
            lines.length === 3 &&
            (lines[0].trim() === '叫号：小明' || lines[0].trim() === '叫号:小明') &&
            (lines[1].trim() === '叫号：小红' || lines[1].trim() === '叫号:小红') &&
            lines[2].trim() === "['小刚']";

          const checks = [
            {
              label: '使用 deque 的 .append() 入队与 .popleft() 头部出队',
              passed: usedDeque && Boolean(dequeOk),
              detail:
                usedDeque && dequeOk
                  ? 'deque 先进先出队列操作完全正确！'
                  : '请使用 deque、.append() 和 .popleft() 操作队列 waiting。',
            },
            {
              label: '依次输出「叫号：小明」「叫号：小红」及剩余队列 [\'小刚\']',
              passed: outOk,
              detail: outOk
                ? '叫号顺序与剩余队伍完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后只要需要“从头部拿走元素”，直接想到 collections.deque 就对了。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '20-3',
      moduleId: 'module-20',
      code: '20.3',
      title: '定长双端队列（自动淘汰的最近记录缓存）',
      coreConcept:
        '给 deque 加上长度上限 maxlen=3，它就变成了一条只有 3 个格子的传送带：每当第 4 条新数据从右边挤进来，最左边最旧的那条会自动掉出去淘汰，实现“最近 3 条历史记录”毫不费力！',
      exampleCode: [
        'from collections import deque',
        '',
        'recent = deque(maxlen=3)',
        'for word in ["手机", "耳机", "键盘", "鼠标", "显示器"]:',
        '    recent.append(word)',
        '    print(f"搜索「{word}」后：{list(recent)}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入双端队列 deque。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '创建最多只装 3 条记录的定长队列（maxlen=3），超出自动挤掉最老的。' },
        { line: 4, text: '模拟用户连续搜索 5 个关键词。' },
        { line: 5, text: '把每次新搜的词追加到右边：第 4 次加入 "鼠标" 时，最老的 "手机" 自动消失。' },
        { line: 6, text: '打印每一步保留的最近 3 条搜索历史。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧「双端队列 (deque)」卡片，看它在满 3 项后如何自动挤掉最左边元素；再把 maxlen=3 改成 maxlen=2 运行对比。',
        observeQuestion:
          '如果不用 deque(maxlen=3) 而是用普通列表，每次新加记录时你必须额外自己多写什么判断代码？',
      },
      challenge: {
        title: '只保留最近 3 首的音乐播放历史',
        scenario:
          '用户按顺序播放了 5 首歌 plays = ["晴天", "七里香", "稻香", "夜曲", "告白气球"]。请创建一个定长队列 recent_songs = deque(maxlen=3)，用循环把 5 首歌依次追加进去，最后第 1 行打印 list(recent_songs)，第 2 行打印 len(recent_songs)。',
        requirements: [
          '创建定长队列 recent_songs = deque(maxlen=3)',
          '依次将 plays 中 5 首歌 .append() 进 recent_songs（自动淘汰前两首）',
          '第 1 行输出 [\'稻香\', \'夜曲\', \'告白气球\']，第 2 行输出 3',
        ],
        starterCode: [
          'from collections import deque',
          'plays = ["晴天", "七里香", "稻香", "夜曲", "告白气球"]',
          '# 1. 创建定长队列 recent_songs = deque(maxlen=3)',
          '# 2. 遍历 plays 将歌曲逐个 append 进去',
          '# 3. 分两行打印 list(recent_songs) 和 len(recent_songs)',
          '',
        ].join('\n'),
        hints: [
          '创建定长队列：recent_songs = deque(maxlen=3)。',
          '依次写入：for song in plays: recent_songs.append(song)。',
          '最后两行写 print(list(recent_songs)) 和 print(len(recent_songs))。',
        ],
        solution: [
          'from collections import deque',
          'plays = ["晴天", "七里香", "稻香", "夜曲", "告白气球"]',
          'recent_songs = deque(maxlen=3)',
          'for song in plays:',
          '    recent_songs.append(song)',
          'print(list(recent_songs))',
          'print(len(recent_songs))',
        ].join('\n'),
        validator: ({ code, lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedMaxlen =
            (meta.imports || []).includes('collections') &&
            calls.includes('deque') &&
            code.includes('maxlen');
          const vRec = findVar(variables, 'recent_songs');
          const varOk =
            vRec &&
            vRec.rawType === 'deque' &&
            vRec.value.includes('maxlen=3') &&
            vRec.value.includes("'告白气球'");
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['稻香', '夜曲', '告白气球']" &&
            lines[1].trim() === '3';

          const checks = [
            {
              label: '使用 deque(maxlen=3) 实现自动淘汰缓存',
              passed: usedMaxlen && Boolean(varOk),
              detail:
                usedMaxlen && varOk
                  ? '已检测到定长队列 recent_songs (maxlen=3)！'
                  : '请创建 recent_songs = deque(maxlen=3) 并将 5 首歌追加进去。',
            },
            {
              label: '第 1 行输出最近 3 首 [\'稻香\', \'夜曲\', \'告白气球\']，第 2 行输出 3',
              passed: outOk,
              detail: outOk
                ? '最近播放记录缓存输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 20！栈、队列和定长缓存三种“有规矩的容器”你已全部掌握。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
