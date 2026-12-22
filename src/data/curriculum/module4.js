/**
 * 模块 4：让电脑学会做判断（4.1 – 4.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module4 = {
  id: 'module-4',
  order: 4,
  title: '模块 4：让电脑学会做判断',
  summary: '掌握比较大小与真假值、if/else 二选一以及 elif 多重条件分支。',
  lessons: [
    {
      id: '4-1',
      moduleId: 'module-4',
      code: '4.1',
      title: '比较大小与真假值（==, >, <, True/False）',
      coreConcept:
        '想比较两个值谁大谁小、或是不是相等，可以用 >、<、>=、<=、==（两个等号）和 !=。比较的结果只有两种真假值：True（成立）或 False（不成立）。',
      exampleCode: [
        'age = 20',
        'is_adult = age >= 18',
        'is_exact = age == 18',
        'print(is_adult)',
        'print(is_exact)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '把年龄 20 存入变量 age。单个等号 = 表示“放进去”。',
        },
        {
          line: 2,
          text: '判断 age 是否大于等于 18：20 >= 18 成立，所以把真假值 True 存入 is_adult。',
        },
        {
          line: 3,
          text: '两个等号 == 用来问“两边是否相等”：20 == 18 不成立，所以把 False 存入 is_exact。',
        },
        {
          line: 4,
          text: '打印 is_adult，终端输出 True。注意首字母必须大写。',
        },
        {
          line: 5,
          text: '打印 is_exact，终端输出 False。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 1 行的 age 改成 16 运行一次，再改成 18 运行一次，同时观察右侧「变量监视器」中两个盒子的类型和值。',
        observeQuestion:
          '当 age = 18 时，为什么 is_adult 和 is_exact 会同时变成 True？单个 = 和两个 == 有什么本质区别？',
      },
      challenge: {
        title: '游乐场项目安检判断',
        scenario:
          '下方已给出游客数据 height = 138 和 ticket = "儿童票"。请用比较运算符创建两个真假值变量：can_ride 判断 height >= 120，is_vip 判断 ticket == "VIP票"，最后分两行打印 can_ride 和 is_vip。',
        requirements: [
          '使用比较运算符计算 can_ride（判断是否满足 height >= 120）',
          '使用 == 计算 is_vip（判断 ticket 是否等于 "VIP票"）',
          '分两行打印 can_ride 和 is_vip（不要直接手写 True / False）',
        ],
        starterCode: [
          'height = 138',
          'ticket = "儿童票"',
          '# 1. 用比较运算符给 can_ride 和 is_vip 赋值',
          '# 2. 分两行打印 can_ride 和 is_vip',
          '',
        ].join('\n'),
        hints: [
          '判断身高是否达标：can_ride = height >= 120',
          '判断是不是 VIP 票要写两个等号：is_vip = ticket == "VIP票"',
          '最后分别写 print(can_ride) 和 print(is_vip)。',
        ],
        solution: [
          'height = 138',
          'ticket = "儿童票"',
          'can_ride = height >= 120',
          'is_vip = ticket == "VIP票"',
          'print(can_ride)',
          'print(is_vip)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const cmpOps = meta.compareOps || [];
          const hasGteOrGt = cmpOps.includes('GtE') || cmpOps.includes('Gt');
          const hasEq = cmpOps.includes('Eq');
          const vRide = findVar(variables, 'can_ride');
          const vVip = findVar(variables, 'is_vip');
          const varsOk =
            vRide && vRide.rawType === 'bool' && vRide.value === 'True' &&
            vVip && vVip.rawType === 'bool' && vVip.value === 'False';
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === 'True' &&
            lines[1].trim() === 'False';

          const checks = [
            {
              label: '真正使用了大小比较 (>=) 和相等比较 (==)',
              passed: hasGteOrGt && hasEq,
              detail:
                hasGteOrGt && hasEq
                  ? '检测到 >= 和 == 比较运算，没有直接写死真假值。'
                  : '请使用 height >= 120 和 ticket == "VIP票" 让电脑自动判断。',
            },
            {
              label: 'can_ride 为 True，is_vip 为 False（真假值 bool）',
              passed: Boolean(varsOk),
              detail: varsOk
                ? '两个真假值变量类型与结果完全正确。'
                : `当前 can_ride=${vRide ? vRide.value : '未定义'}，is_vip=${vVip ? vVip.value : '未定义'}。`,
            },
            {
              label: '终端分两行输出 True 和 False',
              passed: outOk,
              detail: outOk
                ? '终端输出准确。'
                : `当前输出为：${lines.join(' / ') || '（无输出）'}，预期应分两行输出 True 和 False。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！电脑正是靠 True 和 False 这两个信号来决定接下来走哪条路。'
              : '还有几处细节没对上，对照下面提示调整：',
            checks,
          };
        },
      },
    },

    {
      id: '4-2',
      moduleId: 'module-4',
      code: '4.2',
      title: 'if 与 else 二选一（理解冒号和缩进的作用）',
      coreConcept:
        'if 表示“如果条件成立就做这件事”，else 表示“否则就做另一件事”。条件末尾必须加英文冒号 :，下面归它管的代码必须统一往右缩进 4 个空格。',
      exampleCode: [
        'battery = 15',
        'if battery < 20:',
        '    print("电量低，请立刻充电！")',
        'else:',
        '    print("电量充足，可以继续使用。")',
        'print("电量检查完成")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '设定当前手机电量为 15。',
        },
        {
          line: 2,
          text: '判断 battery < 20 是否成立（15 < 20 为 True）。注意末尾必须有英文冒号 :。',
        },
        {
          line: 3,
          text: '因为前面缩进了 4 个空格，这行归 if 管；条件成立所以会执行它。',
        },
        {
          line: 4,
          text: 'else 顶格写且末尾加冒号 :，表示“上面 if 不成立时的备选方案”。',
        },
        {
          line: 5,
          text: '这行归 else 管；因为上面的 if 已经成立了，电脑会直接跳过这一行。',
        },
        {
          line: 6,
          text: '这一行恢复顶格写，不属于 if 也不属于 else，无论电量多少都会执行。',
        },
      ],
      tweakTask: {
        instruction:
          '先点击「单步跟踪」看第 5 行是怎么被跳过的；再把第 1 行改成 battery = 80 单步跑一次；也可以故意删掉第 2 行的冒号试试「报错人话翻译卡」，然后补回。',
        observeQuestion:
          '单步执行时留意第 6 行：为什么 battery 是 15 或 80，第 6 行都会被执行？',
      },
      challenge: {
        title: '网购满 99 元免运费判断',
        scenario:
          '用 input() 接收订单金额并用 int() 转成整数存入变量 amount：如果 amount >= 99，打印「免运费」；否则打印「需付运费 8 元」。',
        requirements: [
          '用 int(input(...)) 获取整数金额存入 amount',
          '使用 if 和 else 二选一分支（注意英文冒号和 4 空格缩进）',
          '满 99 元（含 99）输出「免运费」，不满 99 元输出「需付运费 8 元」',
        ],
        starterCode: [
          'amount = int(input("请输入订单金额："))',
          '# 在下面写出 if 和 else 判断',
          '',
        ].join('\n'),
        hints: [
          'if 语句这样开头：if amount >= 99: （别忘了最后的英文冒号）',
          '下一行空 4 个空格写：print("免运费")',
          '再另起一行顶格写 else:，下一行空 4 个空格写 print("需付运费 8 元")。',
        ],
        solution: [
          'amount = int(input("请输入订单金额："))',
          'if amount >= 99:',
          '    print("免运费")',
          'else:',
          '    print("需付运费 8 元")',
        ].join('\n'),
        testInputsList: [
          { label: '订单 120 元（满额）', inputs: ['120'] },
          { label: '订单 99 元（刚好满额）', inputs: ['99'] },
          { label: '订单 50 元（未满额）', inputs: ['50'] },
        ],
        validator: ({ meta, runs }) => {
          const hasIfElse = Boolean(meta.hasIf && meta.hasElse);
          const usedInput = (meta.inputCalls || 0) >= 1;
          const expectedMap = {
            '120': '免运费',
            '99': '免运费',
            '50': '需付运费 8 元',
          };

          const runResults = (runs || []).map((r) => {
            const inp = r.inputs[0];
            const expected = expectedMap[inp];
            const actual = ((r.printLines || [])[0] || '').trim();
            const ok = (r.printLines || []).length === 1 && actual === expected;
            return { label: r.label, expected, actual, ok };
          });

          const checks = [
            {
              label: '使用 if / else 条件分支并读取用户输入',
              passed: hasIfElse && usedInput,
              detail:
                hasIfElse && usedInput
                  ? '已检测到 input() 与完整的 if / else 结构。'
                  : '请确保保留 input() 并同时使用了 if 和 else 分支。',
            },
            ...runResults.map((r) => ({
              label: `${r.label} → 应输出「${r.expected}」`,
              passed: r.ok,
              detail: r.ok
                ? `输出正确：${r.actual}`
                : `当前输出为「${r.actual || '（空）'}」，预期为「${r.expected}」（注意 99 元是否用了 >=）。`,
            })),
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你的程序已经能根据不同情况自动走不同路线了。'
              : '有测试场景未通过，按下面的逐项提示调整一下：',
            checks,
          };
        },
      },
    },

    {
      id: '4-3',
      moduleId: 'module-4',
      code: '4.3',
      title: 'elif 多重条件分支（如成绩分级、天气建议）',
      coreConcept:
        '当有 3 种及以上情况需要区分时，在 if 和 else 中间加上 elif（意思是“否则如果”）。电脑从上往下逐个检查，只要命中第一个成立的条件，就会跳过后面所有分支。',
      exampleCode: [
        'temp = 26',
        'if temp >= 30:',
        '    print("天气炎热，记得防晒")',
        'elif temp >= 18:',
        '    print("温度舒适，适合出门")',
        'else:',
        '    print("天气偏凉，记得加外套")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '设定当前气温为 26 度。',
        },
        {
          line: 2,
          text: '先检查第一档：26 >= 30 不成立，跳过第 3 行，继续往下看 elif。',
        },
        {
          line: 3,
          text: '高温分支的提示语，本题中因不满足 >= 30 而被跳过。',
        },
        {
          line: 4,
          text: '检查第二档 elif：26 >= 18 成立！马上进入第 5 行。',
        },
        {
          line: 5,
          text: '打印「温度舒适，适合出门」，随后直接跳过后面的 else 分支。',
        },
        {
          line: 6,
          text: '兜底分支 else：只有上面所有 if 和 elif 都不成立时才会走这里。',
        },
        {
          line: 7,
          text: '低于 18 度时的穿衣建议。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 1 行的 temp 分别改成 35 和 12，每次都点「单步跟踪」，亲眼看电脑是如何从上往下挑选唯一命中的那条分支的。',
        observeQuestion:
          '当 temp = 35 时，35 其实也满足 >= 18，为什么电脑只打印了「天气炎热」而没有打印第 5 行？',
      },
      challenge: {
        title: '考试成绩自动分级器',
        scenario:
          '用 int(input(...)) 接收考试分数存入 score，按三档标准输出评语：90 分及以上（>= 90）打印「优秀」；60 分及以上（>= 60）打印「及格」；60 分以下打印「继续加油」。',
        requirements: [
          '使用 if、elif、else 三路分支',
          '90 及以上输出「优秀」，60–89 输出「及格」，低于 60 输出「继续加油」',
          '系统会自动输入 95、75、48 三个分数检验全部三档分支',
        ],
        starterCode: [
          'score = int(input("请输入考试分数："))',
          '# 用 if / elif / else 输出对应的成绩评语',
          '',
        ].join('\n'),
        hints: [
          '先判断最高档：if score >= 90: 缩进写 print("优秀")。',
          '中间档用 elif：elif score >= 60: 缩进写 print("及格")。',
          '最后兜底用 else: 缩进写 print("继续加油")。',
        ],
        solution: [
          'score = int(input("请输入考试分数："))',
          'if score >= 90:',
          '    print("优秀")',
          'elif score >= 60:',
          '    print("及格")',
          'else:',
          '    print("继续加油")',
        ].join('\n'),
        testInputsList: [
          { label: '测试 95 分', inputs: ['95'] },
          { label: '测试 75 分', inputs: ['75'] },
          { label: '测试 48 分', inputs: ['48'] },
        ],
        validator: ({ meta, runs }) => {
          const hasAllBranches = Boolean(meta.hasIf && meta.hasElif && meta.hasElse);
          const expectedMap = { '95': '优秀', '75': '及格', '48': '继续加油' };

          const runResults = (runs || []).map((r) => {
            const inp = r.inputs[0];
            const expected = expectedMap[inp];
            const actual = ((r.printLines || [])[0] || '').trim();
            const ok = (r.printLines || []).length === 1 && actual === expected;
            return { label: r.label, expected, actual, ok };
          });

          const checks = [
            {
              label: '完整使用了 if / elif / else 三路分支',
              passed: hasAllBranches,
              detail: hasAllBranches
                ? '检测到完整的 if / elif / else 结构。'
                : '请使用 if、elif 和 else 三个分支来划分三档成绩。',
            },
            ...runResults.map((r) => ({
              label: `${r.label} → 应输出「${r.expected}」`,
              passed: r.ok,
              detail: r.ok
                ? `输出正确：${r.actual}`
                : `当前输出为「${r.actual || '（空）'}」，预期为「${r.expected}」。`,
            })),
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 4！你已经掌握了程序做决策的全部核心语法。'
              : '还有分支没对上，查看下面提示调整：',
            checks,
          };
        },
      },
    },
  ],
};
