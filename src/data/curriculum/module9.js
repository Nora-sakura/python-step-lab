/**
 * 模块 9：循环进阶与 Python 快捷写法（9.1 – 9.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module9 = {
  id: 'module-9',
  order: 9,
  title: '模块 9：循环进阶与 Python 快捷写法',
  summary: '掌握逻辑组合 and/or/not、循环控制 break/continue，以及 enumerate 与列表推导式。',
  lessons: [
    {
      id: '9-1',
      moduleId: 'module-9',
      code: '9.1',
      title: '逻辑组合 and、or、not（合并多个判断条件）',
      coreConcept:
        '想把多个条件合并在同一个 if 里判断，就用三个英文连接词：and 表示“两边都要成立”，or 表示“满足任意一边就行”，not 表示“把真假反过来”。',
      exampleCode: [
        'age = 20',
        'has_ticket = True',
        'is_banned = False',
        'if age >= 18 and has_ticket and not is_banned:',
        '    print("核验通过，欢迎入场")',
        'else:',
        '    print("条件不满足，暂无法入场")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '设定游客年龄为 20 岁。',
        },
        {
          line: 2,
          text: 'has_ticket 为 True，表示手里有门票。',
        },
        {
          line: 3,
          text: 'is_banned 为 False，表示不在黑名单里。',
        },
        {
          line: 4,
          text: '用 and 把 3 个条件串起来：年满 18、有票、且“不是黑名单（not False 变成 True）”全部成立，整条才为 True。',
        },
        {
          line: 5,
          text: '三个条件同时满足，执行这行打印欢迎入场。',
        },
        {
          line: 6,
          text: '只要上面三个条件里有任何一个不成立，就会走 else。',
        },
        {
          line: 7,
          text: '不满足入场条件时的提示语。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 3 行改成 is_banned = True 运行一次，再改回 False 并把第 1 行改成 age = 15 运行一次，观察结果变化。',
        observeQuestion:
          '为什么用 and 连接时，只要改坏其中任意一个条件就会掉进 else？如果把 and 换成 or 会有什么区别？',
      },
      challenge: {
        title: '电影院半价优惠判断',
        scenario:
          '已用 input() 读取观影人年龄 age（整数）和是否持学生证 is_student（"是" 或 "否"）。请用 or 写一个 if / else：只要满足 age < 12 或 is_student == "是"，就打印「享受半价」；否则打印「按原价购票」。',
        requirements: [
          '使用 or 关键字把两个优惠条件合并到同一个 if 中',
          '满足任意一条输出「享受半价」，都不满足输出「按原价购票」',
          '系统会自动测试 3 组观众信息（儿童、大学生、普通成人）',
        ],
        starterCode: [
          'age = int(input("请输入年龄："))',
          'is_student = input("是否有学生证(是/否)：")',
          '# 用 or 组合两个条件并输出对应购票提示',
          '',
        ].join('\n'),
        hints: [
          '条件合并写法：if age < 12 or is_student == "是":',
          '成立时缩进 4 空格写：print("享受半价")',
          '否则写 else: 缩进 4 空格写 print("按原价购票")。',
        ],
        solution: [
          'age = int(input("请输入年龄："))',
          'is_student = input("是否有学生证(是/否)：")',
          'if age < 12 or is_student == "是":',
          '    print("享受半价")',
          'else:',
          '    print("按原价购票")',
        ].join('\n'),
        testInputsList: [
          { label: '10 岁非学生（儿童）', inputs: ['10', '否'] },
          { label: '22 岁有学生证', inputs: ['22', '是'] },
          { label: '28 岁非学生（成人）', inputs: ['28', '否'] },
        ],
        validator: ({ meta, runs }) => {
          const usedOr = (meta.boolOps || []).includes('Or');
          const hasIfElse = Boolean(meta.hasIf && meta.hasElse);
          const expectedByRun = ['享受半价', '享受半价', '按原价购票'];

          const runResults = (runs || []).map((r, idx) => {
            const expected = expectedByRun[idx];
            const actual = ((r.printLines || [])[0] || '').trim();
            const ok = (r.printLines || []).length === 1 && actual === expected;
            return { label: r.label, expected, actual, ok };
          });

          const checks = [
            {
              label: '在 if / else 中使用 or 合并判断条件',
              passed: usedOr && hasIfElse,
              detail:
                usedOr && hasIfElse
                  ? '检测到 or 逻辑组合与完整 if / else 结构。'
                  : '请使用 if age < 12 or is_student == "是": 来合并两个条件。',
            },
            ...runResults.map((r) => ({
              label: `${r.label} → 应输出「${r.expected}」`,
              passed: r.ok,
              detail: r.ok
                ? `判断正确：${r.actual}`
                : `当前输出为「${r.actual || '（空）'}」，预期为「${r.expected}」。`,
            })),
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！用 and / or / not 可以把多层嵌套判断精简成清晰的一行。'
              : '还有场景没通过，对照下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '9-2',
      moduleId: 'module-9',
      code: '9.2',
      title: '控制循环节奏（break 立刻退出，continue 跳过本轮）',
      coreConcept:
        '循环跑起来后也能随时控节奏：遇到 continue 会立刻跳过本轮剩下的代码、直接进入下一轮；遇到 break 会立刻彻底结束整个循环，后面元素不再处理。',
      exampleCode: [
        'for n in [10, -5, 20, 0, 30]:',
        '    if n < 0:',
        '        continue',
        '    if n == 0:',
        '        break',
        '    print(f"有效数字：{n}")',
        'print("扫描结束")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '依次扫描列表里的 5 个数字：10、-5、20、0、30。',
        },
        {
          line: 2,
          text: '遇到负数（如 -5）时触发忽略条件。',
        },
        {
          line: 3,
          text: '执行 continue：跳过第 4–6 行，立刻回到第 1 行拿下一个数 20。',
        },
        {
          line: 4,
          text: '遇到停止信号 0 时触发终止条件。',
        },
        {
          line: 5,
          text: '执行 break：直接砸碎整个循环跳到第 7 行，后面的 30 根本不会被扫描到。',
        },
        {
          line: 6,
          text: '既不是负数也不是 0 的有效数字（10 和 20）才会走到这里被打印。',
        },
        {
          line: 7,
          text: '循环结束后的收尾打印。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」，亲眼看 n = -5 时高亮行如何跳回第 1 行，以及 n = 0 时如何直接跳出到第 7 行；接着把第 5 行的 break 改成 continue 再跑一次，观察 30 会不会出现。',
        observeQuestion:
          '把 break 改成 continue 之后，输出多了哪一行？一句话总结 break 和 continue 的区别。',
      },
      challenge: {
        title: '快递包裹安检流水线',
        scenario:
          '传送带上有包裹 packages = ["书籍", "空箱", "水杯", "违禁品", "衣服"]。请用 for 循环检查：① 遇到 "空箱" 用 continue 跳过不打印；② 遇到 "违禁品" 先打印「发现违禁品，停止安检」再用 break 立刻中止循环；③ 其他正常包裹打印「通过：XXX」。',
        requirements: [
          '在 for 循环中同时使用 continue 和 break',
          '跳过 "空箱"，遇到 "违禁品" 打印警报并立刻停止（后面的 "衣服" 不得被打印）',
          '依次输出 3 行：通过：书籍、通过：水杯、发现违禁品，停止安检',
        ],
        starterCode: [
          'packages = ["书籍", "空箱", "水杯", "违禁品", "衣服"]',
          '# 用 for 循环配合 continue 与 break 完成安检',
          '',
        ].join('\n'),
        hints: [
          '遍历包裹：for pkg in packages:',
          '先判断空箱：if pkg == "空箱": 缩进写 continue。',
          '再判断违禁品：if pkg == "违禁品": 打印警报后写 break；最后写 print(f"通过：{pkg}")。',
        ],
        solution: [
          'packages = ["书籍", "空箱", "水杯", "违禁品", "衣服"]',
          'for pkg in packages:',
          '    if pkg == "空箱":',
          '        continue',
          '    if pkg == "违禁品":',
          '        print("发现违禁品，停止安检")',
          '        break',
          '    print(f"通过：{pkg}")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const usedControl = Boolean(meta.hasFor && meta.hasContinue && meta.hasBreak);
          const expected = ['通过：书籍', '通过：水杯', '发现违禁品，停止安检'];
          const outOk =
            lines.length === 3 &&
            expected.every(
              (exp, idx) =>
                (lines[idx] || '').trim() === exp ||
                (lines[idx] || '').trim() === exp.replace('：', ':')
            );

          const checks = [
            {
              label: '在 for 循环中同时使用了 continue 和 break',
              passed: usedControl,
              detail: usedControl
                ? '检测到完整的 for + continue + break 控制结构。'
                : '请确保在循环中用 continue 跳过空箱、用 break 遇违禁品停机。',
            },
            {
              label: '输出准确的 3 行安检记录（"衣服" 已被成功拦截未放行）',
              passed: outOk,
              detail: outOk
                ? '3 行安检流水线输出精准无误！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经能收放自如地控制循环的跳过与急停了。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '9-3',
      moduleId: 'module-9',
      code: '9.3',
      title: 'enumerate 与列表推导式（优雅的 Python 快捷写法）',
      coreConcept:
        '用 for 序号, 元素 in enumerate(列表, 1): 遍历时能同时拿到序号和内容；而列表推导式 [加工结果 for x in 列表] 相当于把“建空列表 + for 循环 append”浓缩成清爽的一行。',
      exampleCode: [
        'songs = ["晴天", "稻香"]',
        'for idx, name in enumerate(songs, 1):',
        '    print(f"{idx}. {name}")',
        'prices = [10, 20, 30]',
        'half = [p // 2 for p in prices]',
        'print(half)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '准备一个歌单列表 songs。',
        },
        {
          line: 2,
          text: 'enumerate(songs, 1) 会边遍历边自动数数（从 1 开始），每轮成对给出序号 idx 和歌名 name。',
        },
        {
          line: 3,
          text: '把序号和歌名拼成排行榜格式打印（1. 晴天、2. 稻香）。',
        },
        {
          line: 4,
          text: '准备原价列表 prices = [10, 20, 30]。',
        },
        {
          line: 5,
          text: '列表推导式：把 prices 里每个 p 都做 p // 2 加工，一行直接生成新列表 [5, 10, 15]（等价于建空列表再 for 循环 append）。',
        },
        {
          line: 6,
          text: '打印打对折后的新价格列表。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 2 行的 enumerate(songs, 1) 改成 enumerate(songs) 看看序号从几开始；再把第 5 行改成 [p * 2 for p in prices] 运行观察。',
        observeQuestion:
          'enumerate(songs, 1) 里的数字 1 起什么作用？列表推导式 [表达式 for x in 列表] 相比普通 for 循环省去了哪几步？',
      },
      challenge: {
        title: '奶茶热销榜与统一涨价',
        scenario:
          '已有热销榜单 drinks = ["珍珠奶茶", "四季春"] 和原价表 prices = [12, 10, 15]。请：① 用 enumerate(drinks, 1) 遍历并打印「第X名：YYY」（共 2 行）；② 用一行列表推导式把每个价格涨 2 元生成新列表 new_prices 并打印。',
        requirements: [
          '使用 enumerate(drinks, 1) 依次打印「第1名：珍珠奶茶」和「第2名：四季春」',
          '使用列表推导式（[...]）生成每个价格加 2 的新列表 new_prices',
          '第 3 行打印 new_prices，输出 [14, 12, 17]',
        ],
        starterCode: [
          'drinks = ["珍珠奶茶", "四季春"]',
          'prices = [12, 10, 15]',
          '# 1. 用 enumerate(drinks, 1) 打印榜单',
          '# 2. 用列表推导式生成涨价 2 元的 new_prices 并打印',
          '',
        ].join('\n'),
        hints: [
          '榜单循环：for i, d in enumerate(drinks, 1): 缩进写 print(f"第{i}名：{d}")。',
          '涨价 2 元的列表推导式：new_prices = [p + 2 for p in prices]。',
          '最后一行顶格写 print(new_prices)。',
        ],
        solution: [
          'drinks = ["珍珠奶茶", "四季春"]',
          'prices = [12, 10, 15]',
          'for i, d in enumerate(drinks, 1):',
          '    print(f"第{i}名：{d}")',
          'new_prices = [p + 2 for p in prices]',
          'print(new_prices)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedEnum = (meta.callNames || []).includes('enumerate');
          const usedComp = Boolean(meta.hasListComp);
          const vNew = findVar(variables, 'new_prices');
          const varOk = vNew && vNew.rawType === 'list' && vNew.value === '[14, 12, 17]';
          const outOk =
            lines.length === 3 &&
            (lines[0].trim() === '第1名：珍珠奶茶' || lines[0].trim() === '第1名:珍珠奶茶') &&
            (lines[1].trim() === '第2名：四季春' || lines[1].trim() === '第2名:四季春') &&
            lines[2].trim() === '[14, 12, 17]';

          const checks = [
            {
              label: '使用 enumerate() 同时获取名次与饮品名',
              passed: usedEnum,
              detail: usedEnum
                ? '已检测到 enumerate() 调用。'
                : '请使用 for i, d in enumerate(drinks, 1): 来自动编号。',
            },
            {
              label: '使用一行列表推导式生成 new_prices = [14, 12, 17]',
              passed: usedComp && Boolean(varOk),
              detail:
                usedComp && varOk
                  ? '列表推导式结构与结果 [14, 12, 17] 完全准确！'
                  : `请用 [p + 2 for p in prices] 一行列表推导式生成 new_prices（当前=${vNew ? vNew.value : '未定义'}）。`,
            },
            {
              label: '终端依次输出 2 行榜单 + 新价格列表',
              passed: outOk,
              detail: outOk
                ? '全部 3 行输出准确无误！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 9！你的 Python 代码已经越来越简洁地道了。'
              : '还有几处没对上，对照提示调整一下：',
            checks,
          };
        },
      },
    },
  ],
};
