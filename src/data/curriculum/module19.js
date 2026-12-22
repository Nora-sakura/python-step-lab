/**
 * 模块 19：内存直觉与二维网格（19.1 – 19.3）
 * 数据结构大分类：去学术化、直白生活类比，coreConcept ≤ 160 字，exampleCode ≤ 18 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module19 = {
  id: 'module-19',
  order: 19,
  title: '模块 19：内存直觉与二维网格',
  summary: '看清变量引用与浅/深拷贝、建立查找快慢的步数直觉，并用二维列表管理网格坐标。',
  lessons: [
    {
      id: '19-1',
      moduleId: 'module-19',
      code: '19.1',
      title: '变量引用与浅/深拷贝（避开“改一个全跟着变”的坑）',
      coreConcept:
        '对列表写 b = a 时，电脑并不是复制了一份新列表，只是给同一个袋子贴了第二张标签，改 b 会连累 a！单层列表用 .copy() 拆开，列表套列表必须用 copy.deepcopy() 才能彻底独立。',
      exampleCode: [
        'import copy',
        '',
        'a = [1, 2]',
        'b = a',
        'b.append(3)',
        'print(f"直接赋值：a={a}, b={b}")',
        '',
        'c = a.copy()',
        'c.append(99)',
        'print(f"浅拷贝后：a={a}, c={c}")',
        '',
        'nest = [[10, 20], [30]]',
        'deep = copy.deepcopy(nest)',
        'deep[0].append(999)',
        'print(f"深拷贝后：nest={nest}, deep={deep}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入内置 copy 工具箱，用来做彻底隔离的深拷贝。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '在内存里造一个列表袋子 [1, 2]，贴上标签 a。' },
        { line: 4, text: '给同一个袋子再贴一张标签 b（单步跟踪可看到右侧出现「🔗 与 a 共用」提醒！）。' },
        { line: 5, text: '往 b 袋子里塞入 3，因为 a 和 b 是同一个袋子，a 也会同步变成 [1, 2, 3]。' },
        { line: 6, text: '打印对比，发现 a 和 b 一模一样都被改了。' },
        { line: 7, text: '空行分隔。' },
        { line: 8, text: '用 .copy() 造一个独立的新袋子 c，不再和 a 共用。' },
        { line: 9, text: '往 c 塞入 99，a 完全不受影响。' },
        { line: 10, text: '打印验证：a 还是 [1, 2, 3]，只有 c 变成了 [1, 2, 3, 99]。' },
        { line: 11, text: '空行分隔。' },
        { line: 12, text: '创建一个“大袋子套小袋子”的嵌套列表 nest。' },
        { line: 13, text: '用 copy.deepcopy() 把外层大袋子和里面的每个小袋子都完整克隆一份。' },
        { line: 14, text: '修改 deep 里面的第一个小袋子，不会波及 nest。' },
        { line: 15, text: '打印验证：nest 原封不动，只有 deep 变了。' },
      ],
      tweakTask: {
        instruction:
          '先点击「单步跟踪」走到第 4 行，看右侧变量监视器上 a 和 b 同时亮起的「🔗 与 a/b 共用」标签；再把第 13 行的 copy.deepcopy(nest) 改成 nest.copy() 运行一次，亲眼见证浅拷贝在嵌套列表上会翻车！',
        observeQuestion:
          '把第 13 行改成 nest.copy() 后，为什么改 deep[0] 还是把 nest[0] 给连累改掉了？',
      },
      challenge: {
        title: '独立克隆下周运动计划表（深拷贝）',
        scenario:
          '下方是第 1 周的嵌套运动计划 week1 = [["跑步", 30], ["游泳", 45]]。请用 copy.deepcopy(week1) 克隆出完全独立的第 2 周计划 week2，把 week2[0][1] 改成 50（跑步加练到 50 分钟），最后分两行打印 week1 和 week2（week1 必须保持 30 分钟不被改动）。',
        requirements: [
          '导入 copy 并使用 copy.deepcopy(week1) 克隆出 week2',
          '将 week2[0][1] 修改为 50',
          '第 1 行输出原计划 [[\'跑步\', 30], [\'游泳\', 45]]，第 2 行输出新计划 [[\'跑步\', 50], [\'游泳\', 45]]',
        ],
        starterCode: [
          'import copy',
          'week1 = [["跑步", 30], ["游泳", 45]]',
          '# 1. 用 copy.deepcopy() 克隆出 week2',
          '# 2. 修改 week2[0][1] = 50',
          '# 3. 分两行打印 week1 和 week2',
          '',
        ].join('\n'),
        hints: [
          '深拷贝写法：week2 = copy.deepcopy(week1)。',
          '修改下周跑步时长：week2[0][1] = 50。',
          '最后两行写 print(week1) 和 print(week2)。',
        ],
        solution: [
          'import copy',
          'week1 = [["跑步", 30], ["游泳", 45]]',
          'week2 = copy.deepcopy(week1)',
          'week2[0][1] = 50',
          'print(week1)',
          'print(week2)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedDeep =
            (meta.imports || []).includes('copy') &&
            (meta.callNames || []).includes('deepcopy');
          const v1 = findVar(variables, 'week1');
          const v2 = findVar(variables, 'week2');
          const varsOk =
            v1 && v1.value === "[['跑步', 30], ['游泳', 45]]" &&
            v2 && v2.value === "[['跑步', 50], ['游泳', 45]]";
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "[['跑步', 30], ['游泳', 45]]" &&
            lines[1].trim() === "[['跑步', 50], ['游泳', 45]]";

          const checks = [
            {
              label: '使用 copy.deepcopy() 深度克隆嵌套列表',
              passed: usedDeep,
              detail: usedDeep
                ? '已检测到 copy.deepcopy() 调用。'
                : '请用 week2 = copy.deepcopy(week1) 来隔离内层列表。',
            },
            {
              label: '修改 week2 为 50 分钟且未连累 week1（仍为 30）',
              passed: Boolean(varsOk && outOk),
              detail:
                varsOk && outOk
                  ? 'week1 与 week2 彻底隔离，输出完全准确！'
                  : `当前输出为：[${lines.join(' / ') || '无输出'}]，检查是否误用了浅拷贝导致 week1 也变成了 50。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后处理嵌套列表或字典备份，记得优先请出 copy.deepcopy()。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '19-2',
      moduleId: 'module-19',
      code: '19.2',
      title: '查得快 vs 查得慢（用步数建立效率直觉）',
      coreConcept:
        '在列表里找东西，像翻一摞乱序的快递单，最倒霉要从第 1 张翻到最后一张；而在集合（set）或字典（dict）里查东西，像按门牌号直接开锁，不管存多少万条，几乎都能 1 步命中！',
      exampleCode: [
        'names = [f"用户{i}" for i in range(1, 51)]',
        'target = "用户50"',
        '',
        'steps = 0',
        'for name in names:',
        '    steps += 1',
        '    if name == target:',
        '        break',
        'print(f"列表逐个找：走了 {steps} 步")',
        '',
        'name_set = set(names)',
        'found = target in name_set',
        'print(f"集合直接查：{found}（仅需 1 步定位）")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '造一个包含 50 个用户的名单列表（用户1 到 用户50）。' },
        { line: 2, text: '要查找排在最末尾的 "用户50"。' },
        { line: 3, text: '空行分隔。' },
        { line: 4, text: '准备计步器 steps，记录列表一共比对了多少次。' },
        { line: 5, text: '列表没有门牌索引，只能老老实实从头一个个看。' },
        { line: 6, text: '每看一个名字，步数加 1。' },
        { line: 7, text: '检查是不是要找的目标。' },
        { line: 8, text: '找到了立刻停下（此时已经走了整整 50 步）。' },
        { line: 9, text: '打印列表查找所花的步数。' },
        { line: 10, text: '空行分隔。' },
        { line: 11, text: '把名单装进集合 set（内部自动建好哈希门牌表）。' },
        { line: 12, text: '用 in 在集合里查：直接按门牌号一步定位，无需从头翻。' },
        { line: 13, text: '打印结果 True，直观感受两者的差距。' },
      ],
      tweakTask: {
        instruction:
          '把第 1 行的 range(1, 51) 改成 range(1, 201)、第 2 行改成 target = "用户200" 再运行，对比列表步数如何涨到 200 步而集合依然瞬间查到。',
        observeQuestion:
          '如果名单里有 100 万个黑名单账号，每次有新请求都要检查是否在黑名单里，你应该把它存成 list 还是 set？为什么？',
      },
      challenge: {
        title: '黑名单查杀：列表步数统计 vs 集合秒查',
        scenario:
          '已有黑名单列表 blacklist = [f"账号{i}" for i in range(1, 101)] 和待检账号 check = "账号98"。请：① 用 for 循环逐个查找并统计比对次数存入 list_steps（找到后 break）；② 把 blacklist 转成集合 black_set = set(blacklist) 并用 in 判断存入 in_black；③ 第 1 行打印 list_steps，第 2 行打印 in_black。',
        requirements: [
          '用 for 循环 + break 统计在列表里找到 "账号98" 所需的步数 list_steps（应为 98）',
          '用 set(blacklist) 建集合 black_set，并用 in 计算 in_black（应为 True）',
          '第 1 行输出 98，第 2 行输出 True',
        ],
        starterCode: [
          'blacklist = [f"账号{i}" for i in range(1, 101)]',
          'check = "账号98"',
          '# 1. 用 for 循环 + break 统计列表查找步数存入 list_steps',
          '# 2. 转为集合 black_set = set(blacklist)，用 in 判断存入 in_black',
          '# 3. 分两行打印 list_steps 和 in_black',
          '',
        ].join('\n'),
        hints: [
          '计步循环：list_steps = 0，for acc in blacklist: list_steps += 1，if acc == check: break。',
          '集合秒查：black_set = set(blacklist)，in_black = check in black_set。',
          '最后两行写 print(list_steps) 和 print(in_black)。',
        ],
        solution: [
          'blacklist = [f"账号{i}" for i in range(1, 101)]',
          'check = "账号98"',
          'list_steps = 0',
          'for acc in blacklist:',
          '    list_steps += 1',
          '    if acc == check:',
          '        break',
          'black_set = set(blacklist)',
          'in_black = check in black_set',
          'print(list_steps)',
          'print(in_black)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedLoop = Boolean(meta.hasFor && meta.hasBreak);
          const usedSetIn =
            (meta.callNames || []).includes('set') &&
            (meta.compareOps || []).includes('In');
          const vSteps = findVar(variables, 'list_steps');
          const vSet = findVar(variables, 'black_set');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '98' &&
            lines[1].trim() === 'True';

          const checks = [
            {
              label: '使用 for 循环与 break 真实计步得到 list_steps = 98',
              passed: usedLoop && vSteps?.value === '98',
              detail:
                usedLoop && vSteps?.value === '98'
                  ? '列表线性查找计步准确（98 步）！'
                  : `请用 for + break 统计步数（当前 list_steps=${vSteps ? vSteps.value : '未定义'}）。`,
            },
            {
              label: '转为集合 black_set 并用 in 一步查出 True',
              passed: usedSetIn && vSet?.rawType === 'set',
              detail:
                usedSetIn && vSet?.rawType === 'set'
                  ? '已检测到集合 black_set 与 in 查找。'
                  : '请创建 black_set = set(blacklist) 并用 check in black_set 查找。',
            },
            {
              label: '第 1 行输出 98，第 2 行输出 True',
              passed: outOk,
              detail: outOk
                ? '对比结果输出准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经亲手验证了“频繁查存在性时优先用 set/dict”的核心数据结构直觉。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '19-3',
      moduleId: 'module-19',
      code: '19.3',
      title: '二维列表与网格坐标（grid[行][列] 与双层遍历）',
      coreConcept:
        '想用代码表示电影院座位、棋盘或表格，就把多个小列表装进一个大列表，叫「二维列表」。取值口诀是 网格[行号][列号]（都从 0 开始数），用双层 for 循环就能逐行逐列扫完所有格子。',
      exampleCode: [
        'seats = [',
        '    ["空", "已售", "空"],',
        '    ["已售", "已售", "空"]',
        ']',
        'print(f"第 0 行第 1 列：{seats[0][1]}")',
        'empty_count = 0',
        'for row in seats:',
        '    for cell in row:',
        '        if cell == "空":',
        '            empty_count += 1',
        'print(f"剩余空座：{empty_count} 个")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '创建一个 2 行 3 列的影院座位二维列表 seats。' },
        { line: 2, text: '第 0 行（最前排）的 3 个座位状态。' },
        { line: 3, text: '第 1 行（第二排）的 3 个座位状态。' },
        { line: 4, text: '结束二维列表定义。' },
        { line: 5, text: '先按行取 seats[0] 拿到第 0 行列表，再取 [1] 拿到该行第 1 列元素 "已售"。' },
        { line: 6, text: '准备空座计数器。' },
        { line: 7, text: '外层循环：每次拿出一整排座位 row。' },
        { line: 8, text: '内层循环：逐个查看这一排里的每个座位 cell。' },
        { line: 9, text: '如果是空座位就计数加 1。' },
        { line: 10, text: '累加剩余空座数。' },
        { line: 11, text: '打印总剩余空座：3 个。' },
      ],
      tweakTask: {
        instruction:
          '在第 5 行后面加上一句 seats[1][2] = "已售" 买下最后一个空座，再点击「运行代码」，观察剩余空座数如何从 3 变成 2。',
        observeQuestion:
          'seats[1][2] 中，前面方括号里的 1 代表行还是列？如果写 seats[2][0] 会触发什么错？',
      },
      challenge: {
        title: '统计教室二维座位出勤表',
        scenario:
          '下方是 3 行 3 列的教室出勤表 classroom。请：① 第 1 行用二维坐标打印第 2 行第 0 列（classroom[2][0]）的状态；② 用双层 for 循环统计整个教室一共有多少个 "到"，存入变量 present 并在第 2 行打印。',
        requirements: [
          '通过二维坐标 classroom[2][0] 读取并输出第 1 行结果「缺」',
          '使用双层 for 循环遍历所有格子并统计 "到" 的个数存入 present',
          '第 2 行输出出勤总人数 7',
        ],
        starterCode: [
          'classroom = [',
          '    ["到", "缺", "到"],',
          '    ["到", "到", "到"],',
          '    ["缺", "到", "到"]',
          ']',
          '# 1. 打印第 2 行第 0 列的值',
          '# 2. 用双层 for 循环统计 "到" 的总数存入 present 并打印',
          '',
        ].join('\n'),
        hints: [
          '第 1 行坐标取值：print(classroom[2][0])。',
          '双层循环统计：present = 0，外层 for row in classroom:，内层 for status in row:，如果 status == "到" 就 present += 1。',
          '最后顶格写 print(present)。',
        ],
        solution: [
          'classroom = [',
          '    ["到", "缺", "到"],',
          '    ["到", "到", "到"],',
          '    ["缺", "到", "到"]',
          ']',
          'print(classroom[2][0])',
          'present = 0',
          'for row in classroom:',
          '    for status in row:',
          '        if status == "到":',
          '            present += 1',
          'print(present)',
        ].join('\n'),
        validator: ({ code, lines, variables, meta }) => {
          const forMatches = (code.match(/^\s*for\s+/gm) || []).length;
          const usedNestedFor = Boolean(meta.hasFor) && forMatches >= 2;
          const vPresent = findVar(variables, 'present');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '缺' &&
            lines[1].trim() === '7';

          const checks = [
            {
              label: '使用双层 for 循环遍历二维网格',
              passed: usedNestedFor,
              detail: usedNestedFor
                ? '已检测到双层 for 循环遍历二维列表。'
                : '请用外层 for 遍历行、内层 for 遍历列来统计出勤人数。',
            },
            {
              label: '变量 present 统计准确为 7，且两行输出为「缺」和「7」',
              passed: Boolean(vPresent?.value === '7' && outOk),
              detail:
                vPresent?.value === '7' && outOk
                  ? '二维坐标读取与双层遍历统计全部正确！'
                  : `当前 present=${vPresent ? vPresent.value : '未定义'}，输出=[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 19！内存引用、查找效率与二维网格已经为你铺平数据结构之路。'
              : '离通过只差一步，对照提示检查一下：',
            checks,
          };
        },
      },
    },
  ],
};
