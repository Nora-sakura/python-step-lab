/**
 * 模块 23：递归思维与二叉树入门（23.1 – 23.3）
 * 深度联动监视器「🌳 二叉树层级视图」与 RecursionError 报错人话翻译
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module23 = {
  id: 'module-23',
  order: 23,
  title: '模块 23：递归思维与二叉树入门',
  summary: '掌握递归的两大生命线（终止条件与缩小问题）、搭建二叉树，以及深度优先与层序遍历。',
  lessons: [
    {
      id: '23-1',
      moduleId: 'module-23',
      code: '23.1',
      title: '递归入门（自己调用自己：终止条件与缩小问题）',
      coreConcept:
        '递归就像剥洋葱：让函数自己调用自己，把大问题拆成更小的同类问题。写递归牢记两条生命线：① 最开头先写「终止条件」决定何时停下；② 每次递归参数必须「缩小」，否则会报 RecursionError！',
      exampleCode: [
        'def countdown(n):',
        '    if n == 0:',
        '        print("起飞！")',
        '        return',
        '    print(f"倒计时：{n}")',
        '    countdown(n - 1)',
        '',
        'countdown(3)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义倒计时递归函数 countdown。' },
        { line: 2, text: '生命线 1（终止条件）：数到 0 就不能再往下数了！' },
        { line: 3, text: '打印起飞信号。' },
        { line: 4, text: '立刻 return 停止递归，逐层返回退出。' },
        { line: 5, text: '还没到 0，先报出当前数字。' },
        { line: 6, text: '生命线 2（缩小问题）：自己调用自己，但把数字缩小成 n - 1（3 → 2 → 1 → 0）。' },
        { line: 7, text: '空行分隔。' },
        { line: 8, text: '从 3 启动倒计时，依次打印 3、2、1、起飞！。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察函数内局部变量 n 如何从 3 → 2 → 1 → 0 层层缩小并安全停止；再试试把第 6 行故意改成 countdown(n)（忘了缩小！）跑一次，体验「递归过深 (RecursionError)」中文翻译卡，看完改回 n - 1。',
        observeQuestion:
          '缺少终止条件或参数没有缩小，为什么会触发 RecursionError？递归的两个必备条件分别是什么？',
      },
      challenge: {
        title: '用递归计算阶乘 factorial(n)',
        scenario:
          '数学里的阶乘规律非常符合递归：1 的阶乘是 1（终止条件）；n 的阶乘等于 n * factorial(n - 1)（缩小问题）。请不要用 for/while 循环，纯用递归实现 factorial(n)，并分两行打印 factorial(4) 和 factorial(5)。',
        requirements: [
          '使用递归定义 factorial(n)（内部自己调用自己，禁止用 for / while 循环）',
          '写好终止条件（如 if n <= 1: return 1）',
          '第 1 行输出 24（4×3×2×1），第 2 行输出 120（5×4×3×2×1）',
        ],
        starterCode: [
          'def factorial(n):',
          '    # 1. 终止条件：n <= 1 时返回 1',
          '    # 2. 缩小问题：返回 n * factorial(n - 1)',
          '    pass',
          '',
          'print(factorial(4))',
          'print(factorial(5))',
        ].join('\n'),
        hints: [
          '终止条件：if n <= 1: return 1。',
          '递归缩小：return n * factorial(n - 1)。',
          '确保函数内没有使用 for 或 while 循环，运行应输出 24 和 120。',
        ],
        solution: [
          'def factorial(n):',
          '    if n <= 1:',
          '        return 1',
          '    return n * factorial(n - 1)',
          '',
          'print(factorial(4))',
          'print(factorial(5))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const factCalls = calls.filter((n) => n === 'factorial').length;
          const isPureRecursion =
            (meta.funcDefs || []).includes('factorial') &&
            Boolean(meta.hasReturn) &&
            factCalls >= 3 &&
            !meta.hasFor &&
            !meta.hasWhile;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '24' &&
            lines[1].trim() === '120';

          const checks = [
            {
              label: '使用纯递归实现 factorial(n)（内部自调用，未使用循环）',
              passed: isPureRecursion,
              detail: isPureRecursion
                ? '检测到规范的纯递归函数 factorial！'
                : '请让 factorial 内部直接调用 factorial(n - 1)，不要使用 for 或 while 循环。',
            },
            {
              label: '第 1 行输出 24，第 2 行输出 120',
              passed: outOk,
              detail: outOk
                ? '阶乘递归计算全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！掌握“终止条件 + 缩小问题”后，树形结构遍历对你来说轻而易举！'
              : '还有一点小偏差，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '23-2',
      moduleId: 'module-23',
      code: '23.2',
      title: '搭建一棵二叉树（根节点、左右分支与叶子节点）',
      coreConcept:
        '二叉树像一张倒过来长的家谱或电脑文件夹目录：最顶上是「根节点」，每个节点最多分出两条路——左分支 left 和右分支 right，底下不再分叉的末端节点叫「叶子节点」。',
      exampleCode: [
        'class TreeNode:',
        '    def __init__(self, val, left=None, right=None):',
        '        self.val = val',
        '        self.left = left',
        '        self.right = right',
        '',
        'root = TreeNode("总目录")',
        'root.left = TreeNode("文档", TreeNode("简历"), TreeNode("笔记"))',
        'root.right = TreeNode("照片")',
        'print(root.val)',
        'print(root.left.val, root.right.val)',
        'print(root.left.left.val, root.left.right.val)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义二叉树节点类 TreeNode（比链表 Node 多了一个分叉口）。' },
        { line: 2, text: '每个节点带数值 val，以及左、右两个默认为空的分叉挂钩 left、right。' },
        { line: 3, text: '保存节点内容。' },
        { line: 4, text: '保存左子节点。' },
        { line: 5, text: '保存右子节点。' },
        { line: 6, text: '空行分隔。' },
        { line: 7, text: '先造出最顶层的根节点 "总目录"。' },
        { line: 8, text: '左分支挂上 "文档"，并顺手在文档底下挂两个叶子节点 "简历" 和 "笔记"。' },
        { line: 9, text: '右分支挂上叶子节点 "照片"（右侧监视器会自动画出「🌳 二叉树层级视图」！）。' },
        { line: 10, text: '打印根节点名字。' },
        { line: 11, text: '打印第 2 层左右两个子节点。' },
        { line: 12, text: '打印文档底下的两个叶子节点。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」看右侧监视器里 root 的「🌳 二叉树层级视图」如何逐层长出枝叶；再试试在第 9 行后加一句 root.right.left = TreeNode("旅行")，观察树图如何实时长出新分支！',
        observeQuestion:
          '在这棵树里，哪几个节点是“叶子节点”（left 和 right 都是 None）？',
      },
      challenge: {
        title: '搭建 3 层数字二叉树',
        scenario:
          '请用 TreeNode 搭出一棵根节点为 10 的数字二叉树存入 root：左子节点是 5（5 的左子节点是 2，右子节点是 7），右子节点是 15。搭完后分三行打印 root.val、root.left.left.val 和 root.right.val。',
        requirements: [
          '定义 class TreeNode 搭建包含 10、5、2、7、15 的二叉树存入 root',
          '层级准确：根 10 → 左 5(左 2, 右 7)、右 15',
          '分三行依次输出：10、2、15',
        ],
        starterCode: [
          'class TreeNode:',
          '    def __init__(self, val, left=None, right=None):',
          '        self.val = val',
          '        self.left = left',
          '        self.right = right',
          '',
          '# 1. 搭建根为 10、左 5(左 2 右 7)、右 15 的二叉树存入 root',
          '# 2. 分三行打印 root.val、root.left.left.val、root.right.val',
          '',
        ].join('\n'),
        hints: [
          '先建根：root = TreeNode(10)。',
          '挂左子树和右子树：root.left = TreeNode(5, TreeNode(2), TreeNode(7))，root.right = TreeNode(15)。',
          '分三行写 print(root.val)、print(root.left.left.val)、print(root.right.val)。',
        ],
        solution: [
          'class TreeNode:',
          '    def __init__(self, val, left=None, right=None):',
          '        self.val = val',
          '        self.left = left',
          '        self.right = right',
          '',
          'root = TreeNode(10)',
          'root.left = TreeNode(5, TreeNode(2), TreeNode(7))',
          'root.right = TreeNode(15)',
          'print(root.val)',
          'print(root.left.left.val)',
          'print(root.right.val)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasTree = (meta.classDefs || []).some((c) => c.name === 'TreeNode');
          const vRoot = findVar(variables, 'root');
          const treeLines = vRoot?.objectMeta?.structureMeta?.treeLines || [];
          const treeText = treeLines.join('\n');
          const structOk =
            vRoot?.objectMeta?.structureMeta?.kind === 'binary_tree' &&
            treeText.includes('10') &&
            treeText.includes('L: 5') &&
            treeText.includes('L: 2') &&
            treeText.includes('R: 7') &&
            treeText.includes('R: 15');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '10' &&
            lines[1].trim() === '2' &&
            lines[2].trim() === '15';

          const checks = [
            {
              label: '使用 TreeNode 正确搭建 3 层二叉树 root (10 → 5[2,7] & 15)',
              passed: hasTree && structOk,
              detail:
                hasTree && structOk
                  ? '二叉树层级结构验证完全正确！'
                  : `当前 root 树结构为：\n${treeText || '未检测到二叉树结构'}`,
            },
            {
              label: '分三行准确输出 10、2、15',
              passed: outOk,
              detail: outOk
                ? '节点读取输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！快看一眼右侧监视器里为你自动画出的「🌳 二叉树层级视图」！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '23-3',
      moduleId: 'module-23',
      code: '23.3',
      title: '遍历一棵树（深度优先递归 vs 队列按层走）',
      coreConcept:
        '想逛遍一棵二叉树里所有节点，有两种经典路线：①「深度优先（前序）」用递归一路往左钻到底再回头（根 → 左 → 右）；②「按层遍历（层序）」把节点放进队列 deque，一层接一层从上往下扫描。',
      exampleCode: [
        'class TreeNode:',
        '    def __init__(self, val, left=None, right=None):',
        '        self.val, self.left, self.right = val, left, right',
        '',
        'def dfs(node, res):',
        '    if node is None:',
        '        return',
        '    res.append(node.val)',
        '    dfs(node.left, res)',
        '    dfs(node.right, res)',
        '',
        'root = TreeNode(1, TreeNode(2, TreeNode(4), TreeNode(5)), TreeNode(3))',
        'out = []',
        'dfs(root, out)',
        'print(f"深度优先：{out}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义二叉树节点类。' },
        { line: 2, text: '初始化节点值与左右子节点。' },
        { line: 3, text: '用一行逗号赋值简洁存下三个属性。' },
        { line: 4, text: '空行分隔。' },
        { line: 5, text: '定义深度优先前序遍历递归函数 dfs。' },
        { line: 6, text: '终止条件：走到空节点 None 时回头。' },
        { line: 7, text: '结束当前分支。' },
        { line: 8, text: '先记下当前“根”节点的值。' },
        { line: 9, text: '一头扎进左子树把左边全走完。' },
        { line: 10, text: '左边走完回头再把右子树全走完。' },
        { line: 11, text: '空行分隔。' },
        { line: 12, text: '搭建 3 层二叉树：1 下挂 2(4, 5) 和 3。' },
        { line: 13, text: '准备结果列表 out。' },
        { line: 14, text: '从根节点启动递归遍历。' },
        { line: 15, text: '输出前序遍历顺序：[1, 2, 4, 5, 3]。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察递归路线 1 → 2 → 4 → 回头 → 5 → 回头 → 3；再试着把第 8 行的 res.append(node.val) 挪到第 9 行和第 10 行正中间，运行看看遍历顺序变成什么！',
        observeQuestion:
          '把 res.append(node.val) 挪到左右递归中间（左 → 根 → 右，即中序遍历）后，输出顺序变成了什么？',
      },
      challenge: {
        title: '用队列 deque 实现二叉树按层遍历（层序）',
        scenario:
          '下方已搭好字母二叉树 root（第 1 层 A；第 2 层 B、C；第 3 层 D、E、F）。请借助队列 collections.deque 实现函数 level_order(root)：先把 root 入队，while 队列非空就 popleft() 取出节点记入结果，再把它的非空 left 和 right 依次入队。最后打印 level_order(root)。',
        requirements: [
          '使用 collections.deque 配合 while 与 .popleft() 实现按层遍历函数 level_order(root)',
          '每取出一个节点，将其非空的 node.left 和 node.right 依次 .append() 进队列',
          '输出按层从上到下、从左到右的结果：[\'A\', \'B\', \'C\', \'D\', \'E\', \'F\']',
        ],
        starterCode: [
          'from collections import deque',
          'class TreeNode:',
          '    def __init__(self, val, left=None, right=None):',
          '        self.val, self.left, self.right = val, left, right',
          '',
          'def level_order(root):',
          '    res = []',
          '    q = deque([root])',
          '    # 用 while q: 每次 popleft() 取出节点，记录值并把非空左右孩子入队',
          '    return res',
          '',
          'root = TreeNode("A", TreeNode("B", TreeNode("D"), TreeNode("E")), TreeNode("C", None, TreeNode("F")))',
          'print(level_order(root))',
        ].join('\n'),
        hints: [
          '循环开头写：while q: 缩进写 node = q.popleft() 和 res.append(node.val)。',
          '如果左孩子存在：if node.left: q.append(node.left)。',
          '如果右孩子存在：if node.right: q.append(node.right)；循环外 return res。',
        ],
        solution: [
          'from collections import deque',
          'class TreeNode:',
          '    def __init__(self, val, left=None, right=None):',
          '        self.val, self.left, self.right = val, left, right',
          '',
          'def level_order(root):',
          '    res = []',
          '    q = deque([root])',
          '    while q:',
          '        node = q.popleft()',
          '        res.append(node.val)',
          '        if node.left:',
          '            q.append(node.left)',
          '        if node.right:',
          '            q.append(node.right)',
          '    return res',
          '',
          'root = TreeNode("A", TreeNode("B", TreeNode("D"), TreeNode("E")), TreeNode("C", None, TreeNode("F")))',
          'print(level_order(root))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const usedQueueBfs =
            (meta.imports || []).includes('collections') &&
            calls.includes('deque') &&
            calls.includes('popleft') &&
            Boolean(meta.hasWhile);
          const outOk =
            lines.length === 1 &&
            lines[0].trim() === "['A', 'B', 'C', 'D', 'E', 'F']";

          const checks = [
            {
              label: '使用 deque 队列与 while + .popleft() 实现按层遍历',
              passed: usedQueueBfs,
              detail: usedQueueBfs
                ? '已检测到标准的队列层序遍历结构！'
                : '请用 while q: 配合 q.popleft() 和 q.append() 实现层序遍历。',
            },
            {
              label: "输出按层顺序 ['A', 'B', 'C', 'D', 'E', 'F']",
              passed: outOk,
              detail: outOk
                ? '三层节点按层顺序全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 23！递归深度优先与队列层序遍历是走遍一切树形结构的两大法宝。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
