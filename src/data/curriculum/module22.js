/**
 * 模块 22：链表入门（像火车车厢一样串联数据）（22.1 – 22.3）
 * 深度联动升级后的变量监视器「🚂 链表结构路径」可视化卡片
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module22 = {
  id: 'module-22',
  order: 22,
  title: '模块 22：链表入门（火车车厢式串联）',
  summary: '掌握节点类 Node、链表的遍历与头尾挂接插入，以及跳过删除与三指针反转链表。',
  lessons: [
    {
      id: '22-1',
      moduleId: 'module-22',
      code: '22.1',
      title: '认识节点 Node（手动串起一列 3 节火车）',
      coreConcept:
        '链表就像一列靠挂钩连起来的火车：每节车厢是一个极简的 Node 对象，只装两样东西——货物 val 和指向下一节车厢的挂钩 next（车尾挂钩指着 None）。中间插拔车厢只需改挂钩，不用搬动整列车！',
      exampleCode: [
        'class Node:',
        '    def __init__(self, val, next=None):',
        '        self.val = val',
        '        self.next = next',
        '',
        'n1 = Node(10)',
        'n2 = Node(20)',
        'n3 = Node(30)',
        'n1.next = n2',
        'n2.next = n3',
        'print(n1.val, n1.next.val, n1.next.next.val)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义一个极简的车厢节点类 Node。' },
        { line: 2, text: '每节车厢出生时带一个货物 val，挂钩 next 默认先不挂东西（None）。' },
        { line: 3, text: '保存车厢里的货物数据。' },
        { line: 4, text: '保存指向下一节车厢的挂钩引用。' },
        { line: 5, text: '空行分隔。' },
        { line: 6, text: '造出第 1 节车厢 n1（装 10），此时 n1 是孤零零的 10 → None。' },
        { line: 7, text: '造出第 2 节车厢 n2（装 20）。' },
        { line: 8, text: '造出第 3 节车厢 n3（装 30）。' },
        { line: 9, text: '把 n1 的挂钩挂到 n2 上：n1 变成 10 → 20 → None。' },
        { line: 10, text: '把 n2 的挂钩挂到 n3 上：整条链表串通成 10 → 20 → 30 → None！' },
        { line: 11, text: '顺着 .next 挂钩一路摸到第 1、2、3 节车厢的值并打印。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧监视器里 n1 的「🚂 链表结构路径」卡片，亲眼看它在第 9、10 行从 10 → None 一步步接长成 10 → 20 → 30 → None！还可以临时加一行 n3.next = n1 体验监视器安全的「(循环引用)」检测，看完删掉。',
        observeQuestion:
          '把 n3.next = n1 挂成环形后，为什么右侧变量监视器没有卡死而是安全标出了「(循环引用)」？',
      },
      challenge: {
        title: '串联 3 站地铁线路链表',
        scenario:
          '请定义节点类 Node（含 self.val 与 self.next），创建 3 个地铁站节点：s1 = Node("人民广场")、s2 = Node("南京东路")、s3 = Node("陆家嘴")，把它们依次用 .next 串起来，最后分三行打印 s1.val、s1.next.val、s1.next.next.val。',
        requirements: [
          '定义 class Node 并在 __init__ 中设置 self.val 和 self.next',
          '串成完整链表：s1("人民广场") → s2("南京东路") → s3("陆家嘴") → None',
          '分三行依次输出：人民广场、南京东路、陆家嘴',
        ],
        starterCode: [
          'class Node:',
          '    def __init__(self, val, next=None):',
          '        self.val = val',
          '        self.next = next',
          '',
          '# 1. 创建 s1("人民广场")、s2("南京东路")、s3("陆家嘴") 并用 .next 串起来',
          '# 2. 分三行打印 s1.val、s1.next.val、s1.next.next.val',
          '',
        ].join('\n'),
        hints: [
          '创建三个节点：s1 = Node("人民广场")、s2 = Node("南京东路")、s3 = Node("陆家嘴")。',
          '挂接链条：s1.next = s2 以及 s2.next = s3。',
          '分三行打印：print(s1.val)、print(s1.next.val)、print(s1.next.next.val)。',
        ],
        solution: [
          'class Node:',
          '    def __init__(self, val, next=None):',
          '        self.val = val',
          '        self.next = next',
          '',
          's1 = Node("人民广场")',
          's2 = Node("南京东路")',
          's3 = Node("陆家嘴")',
          's1.next = s2',
          's2.next = s3',
          'print(s1.val)',
          'print(s1.next.val)',
          'print(s1.next.next.val)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasNode = (meta.classDefs || []).some((c) => c.name === 'Node');
          const vS1 = findVar(variables, 's1');
          const chainText = vS1?.objectMeta?.structureMeta?.chainText || '';
          const chainOk =
            chainText.includes('人民广场') &&
            chainText.includes('南京东路') &&
            chainText.includes('陆家嘴') &&
            chainText.endsWith('None');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '人民广场' &&
            lines[1].trim() === '南京东路' &&
            lines[2].trim() === '陆家嘴';

          const checks = [
            {
              label: '使用 Node 类串起 3 站完整链表（人民广场 → 南京东路 → 陆家嘴 → None）',
              passed: hasNode && chainOk,
              detail:
                hasNode && chainOk
                  ? `链表结构路径验证通过：${chainText}`
                  : `当前 s1 链表路径为：${chainText || '未形成链表'}。`,
            },
            {
              label: '顺着 .next 分三行输出 3 个站名',
              passed: outOk,
              detail: outOk
                ? '三站输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！看看右侧监视器里的「🚂 链表结构路径」，链表其实一点也不抽象！'
              : '还有几处没对上，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '22-2',
      moduleId: 'module-22',
      code: '22.2',
      title: '遍历与插入节点（while 走完链表 + 头尾挂新车厢）',
      coreConcept:
        '想走完一整条链表，只需派一个“手指变量” curr = head：只要 curr is not None，就读出 curr.val 再往后挪一格 curr = curr.next。想在车头插新车厢，让新车厢的 .next 指着旧车头即可！',
      exampleCode: [
        'class Node:',
        '    def __init__(self, val, next=None):',
        '        self.val = val',
        '        self.next = next',
        '',
        'head = Node("B", Node("C"))',
        '# 在链表头部挂接新车厢 "A"',
        'head = Node("A", head)',
        '',
        'curr = head',
        'result = []',
        'while curr is not None:',
        '    result.append(curr.val)',
        '    curr = curr.next',
        'print(" -> ".join(result))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义节点类 Node。' },
        { line: 2, text: '初始化时可直接传 next 参数，方便一行串多节车厢。' },
        { line: 3, text: '保存节点值。' },
        { line: 4, text: '保存下一节引用。' },
        { line: 5, text: '空行分隔。' },
        { line: 6, text: '先创建 2 节链表：B → C → None。' },
        { line: 7, text: '注释说明头部插入操作。' },
        { line: 8, text: '头插法只需一行！造出 "A" 并把它的 next 指向旧 head，再把 head 挪到新龙头 "A"。' },
        { line: 9, text: '空行分隔。' },
        { line: 10, text: '派出遍历手指 curr，一开始指着龙头 head（绝不要直接拿 head 去往后移，否则会丢掉龙头！）。' },
        { line: 11, text: '准备空列表收集沿途节点值。' },
        { line: 12, text: '只要 curr 还没走到尽头 None，就继续循环。' },
        { line: 13, text: '记下当前这节车厢的货物。' },
        { line: 14, text: '把手指 curr 往前推一节，指向下一节车厢（防死循环的关键！）。' },
        { line: 15, text: '把收集到的节点拼成 A -> B -> C 打印。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧 curr 的链表路径：看它如何每走一轮缩掉一节（A→B→C → B→C → C → None），而 head 始终牢牢守在龙头不动！',
        observeQuestion:
          '为什么遍历时要单独新建一个变量 curr = head，而不是直接写 while head is not None: head = head.next？',
      },
      challenge: {
        title: '在链表尾部挂接新车厢并遍历输出',
        scenario:
          '已有链表 head = Node(10, Node(20))。请：① 用 while 找到最后一节车厢（curr.next is None），把新节点 Node(30) 挂到它的 .next 上；② 再从 head 出发用 while 遍历整条链表，把所有节点值收集到列表 vals 中并打印（应输出 [10, 20, 30]）。',
        requirements: [
          '不覆盖 head，顺着链表找到尾节点并将 Node(30) 挂接到尾部',
          '用 while 循环从 head 遍历整条链表收集到 vals',
          '链表变为 10 → 20 → 30 → None，终端输出 [10, 20, 30]',
        ],
        starterCode: [
          'class Node:',
          '    def __init__(self, val, next=None):',
          '        self.val = val',
          '        self.next = next',
          '',
          'head = Node(10, Node(20))',
          '# 1. 找到尾节点（curr.next is None），挂上 Node(30)',
          '# 2. 重新从 head 遍历整条链表存入 vals 并打印',
          '',
        ].join('\n'),
        hints: [
          '找尾节点：tail = head，while tail.next is not None: tail = tail.next，然后 tail.next = Node(30)。',
          '重新遍历收集：vals = []，curr = head，while curr is not None: vals.append(curr.val) 与 curr = curr.next。',
          '最后一行写 print(vals)。',
        ],
        solution: [
          'class Node:',
          '    def __init__(self, val, next=None):',
          '        self.val = val',
          '        self.next = next',
          '',
          'head = Node(10, Node(20))',
          'tail = head',
          'while tail.next is not None:',
          '    tail = tail.next',
          'tail.next = Node(30)',
          '',
          'vals = []',
          'curr = head',
          'while curr is not None:',
          '    vals.append(curr.val)',
          '    curr = curr.next',
          'print(vals)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedWhile = Boolean(meta.hasWhile);
          const vHead = findVar(variables, 'head');
          const chainText = vHead?.objectMeta?.structureMeta?.chainText || '';
          const chainOk = chainText === '10 → 20 → 30 → None';
          const outOk = lines.length === 1 && lines[0].trim() === '[10, 20, 30]';

          const checks = [
            {
              label: '使用 while 循环完成尾插与链表遍历',
              passed: usedWhile,
              detail: usedWhile
                ? '已检测到 while 循环遍历链表。'
                : '请使用 while 循环定位尾节点并遍历收集节点值。',
            },
            {
              label: '链表 head 结构成功更新为 10 → 20 → 30 → None',
              passed: chainOk,
              detail: chainOk
                ? `链表路径验证通过：${chainText}`
                : `当前 head 路径为：${chainText || '未定义'}。`,
            },
            {
              label: '终端输出 [10, 20, 30]',
              passed: outOk,
              detail: outOk
                ? '遍历结果完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经熟练掌握链表的头插、尾插和 while 遍历了。'
              : '还有一点小偏差，按下面提示检查：',
            checks,
          };
        },
      },
    },

    {
      id: '22-3',
      moduleId: 'module-22',
      code: '22.3',
      title: '删除节点与链表反转直觉（改挂钩跳过 + 三指针调头）',
      coreConcept:
        '删掉链表中间某节车厢，只需把前一节的挂钩跨过它直接挂到下一节（prev.next = target.next）；而反转整条链表，则是用 prev、curr、nxt 三个手指边走边把每节车厢的挂钩反向挂回去。',
      exampleCode: [
        'class Node:',
        '    def __init__(self, val, next=None):',
        '        self.val = val',
        '        self.next = next',
        'def to_list(head):',
        '    res, curr = [], head',
        '    while curr:',
        '        res.append(curr.val)',
        '        curr = curr.next',
        '    return res',
        '',
        'head = Node(1, Node(2, Node(3)))',
        'prev, curr = None, head',
        'while curr:',
        '    nxt = curr.next',
        '    curr.next = prev',
        '    prev, curr = curr, nxt',
        'print(to_list(prev))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义节点类 Node。' },
        { line: 2, text: '初始化节点值与挂钩。' },
        { line: 3, text: '保存 val。' },
        { line: 4, text: '保存 next。' },
        { line: 5, text: '小辅助函数 to_list：把链表转成列表方便打印核对。' },
        { line: 6, text: '准备结果列表和遍历手指。' },
        { line: 7, text: '只要 curr 不为 None 就继续。' },
        { line: 8, text: '记下当前节点值。' },
        { line: 9, text: '移向下一节。' },
        { line: 10, text: '返回完整列表。' },
        { line: 11, text: '空行分隔。' },
        { line: 12, text: '原始链表：1 → 2 → 3 → None。' },
        { line: 13, text: '准备两个手指：prev 指着已经调好头的新链（初始 None），curr 指着还没调头的旧链。' },
        { line: 14, text: '只要旧链里还有节点没调头，就一节一节反过来挂。' },
        { line: 15, text: '第 1 步（保命备份！）：先用 nxt 记住 curr 原本的下一节，防止改完挂钩后后面的车厢走丢。' },
        { line: 16, text: '第 2 步（调转挂钩）：让当前节点反向指向它前面的 prev。' },
        { line: 17, text: '第 3 步（整体前移）：prev 挪到 curr，curr 挪到刚才备份的 nxt。' },
        { line: 18, text: '循环结束后 prev 就是反转后的新龙头，打印 [3, 2, 1]。' },
      ],
      tweakTask: {
        instruction:
          '强烈推荐点「单步跟踪」走完第 14–17 行！紧盯右侧监视器里的 prev 和 curr：亲眼看 curr 一节节缩短（1→2→3 → 2→3 → 3 → None），同时 prev 一节节倒着长出（None → 1 → 2→1 → 3→2→1）！',
        observeQuestion:
          '为什么第 15 行必须先写 nxt = curr.next 存下来，不能先改 curr.next = prev？',
      },
      challenge: {
        title: '跳过删除节点 20 并反转剩余链表',
        scenario:
          '已有 4 节链表 head = Node(10, Node(20, Node(30, Node(40)))) 和辅助函数 to_list()。请：① 改写 head.next 跳过并删掉 20，第 1 行打印 to_list(head)（应得 [10, 30, 40]）；② 用三指针 while 循环把剩余链表反转存入 new_head，第 2 行打印 to_list(new_head)（应得 [40, 30, 10]）。',
        requirements: [
          '通过改写 head.next = head.next.next 跳过删除 20，第 1 行输出 [10, 30, 40]',
          '使用 while 三指针反转剩余链表并存入变量 new_head（40 → 30 → 10 → None）',
          '第 2 行输出 [40, 30, 10]',
        ],
        starterCode: [
          'class Node:',
          '    def __init__(self, val, next=None):',
          '        self.val = val',
          '        self.next = next',
          'def to_list(node):',
          '    res, c = [], node',
          '    while c:',
          '        res.append(c.val)',
          '        c = c.next',
          '    return res',
          '',
          'head = Node(10, Node(20, Node(30, Node(40))))',
          '# 1. 跳过删掉 20，打印 to_list(head)',
          '# 2. 用三指针 while 循环反转剩余链表存入 new_head，打印 to_list(new_head)',
          '',
        ].join('\n'),
        hints: [
          '跳过 20 只需一行：head.next = head.next.next，接着 print(to_list(head))。',
          '三指针反转：prev, curr = None, head，while curr: nxt = curr.next / curr.next = prev / prev, curr = curr, nxt。',
          '循环结束后把反转后的龙头赋给 new_head = prev，再 print(to_list(new_head))。',
        ],
        solution: [
          'class Node:',
          '    def __init__(self, val, next=None):',
          '        self.val = val',
          '        self.next = next',
          'def to_list(node):',
          '    res, c = [], node',
          '    while c:',
          '        res.append(c.val)',
          '        c = c.next',
          '    return res',
          '',
          'head = Node(10, Node(20, Node(30, Node(40))))',
          'head.next = head.next.next',
          'print(to_list(head))',
          'prev, curr = None, head',
          'while curr:',
          '    nxt = curr.next',
          '    curr.next = prev',
          '    prev, curr = curr, nxt',
          'new_head = prev',
          'print(to_list(new_head))',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedWhile = Boolean(meta.hasWhile);
          const vNew = findVar(variables, 'new_head');
          const chainText = vNew?.objectMeta?.structureMeta?.chainText || '';
          const chainOk = chainText === '40 → 30 → 10 → None';
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[10, 30, 40]' &&
            lines[1].trim() === '[40, 30, 10]';

          const checks = [
            {
              label: '跳过删除 20 并用 while 反转得到新链表 new_head (40 → 30 → 10 → None)',
              passed: usedWhile && chainOk,
              detail:
                usedWhile && chainOk
                  ? `反转后链表路径验证通过：${chainText}`
                  : `当前 new_head 路径为：${chainText || '未定义'}，请确认把反转后的龙头赋给了 new_head。`,
            },
            {
              label: '第 1 行输出 [10, 30, 40]，第 2 行输出 [40, 30, 10]',
              passed: outOk,
              detail: outOk
                ? '删除与反转两步输出全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 22！链表删除与三指针反转这两道王牌经典题你已彻底吃透！'
              : '离通过只差一步，对照提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
