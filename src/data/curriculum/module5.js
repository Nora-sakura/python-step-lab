/**
 * 模块 5：让电脑自动重复干活（5.1 – 5.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module5 = {
  id: 'module-5',
  order: 5,
  title: '模块 5：让电脑自动重复干活',
  summary: '掌握 for 计数循环、循环中累加计算，以及 while 条件循环与防死循环。',
  lessons: [
    {
      id: '5-1',
      moduleId: 'module-5',
      code: '5.1',
      title: 'for 循环与 range()（指定次数的重复）',
      coreConcept:
        '想让同一段代码重复执行固定次数，就写 for 变量 in range(次数):。range(3) 会按顺序吐出 0、1、2 一共 3 个数，每吐一个数，下面缩进的代码就跑一圈。',
      exampleCode: [
        'for i in range(3):',
        '    print(f"第 {i + 1} 次敲门：有人在家吗？")',
        'print("敲门结束")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '开启重复 3 圈的循环：变量 i 会依次拿到 0、1、2，每拿到一个新值就执行下面缩进的代码。',
        },
        {
          line: 2,
          text: '归循环管的缩进代码，会被重复执行 3 次。用 i + 1 把 0、1、2 变成更符合日常习惯的 1、2、3。',
        },
        {
          line: 3,
          text: '顶格写表示循环之外：等上面 3 圈全部跑完之后，才会执行这一行（只打印 1 次）。',
        },
      ],
      tweakTask: {
        instruction:
          '先点击「单步跟踪」，观察变量监视器里的 i 如何依次变成 0、1、2，以及黄色高亮行如何循环跳回第 1 行；再把 range(3) 改成 range(5) 运行看看。',
        observeQuestion:
          '如果把第 3 行的 print("敲门结束") 前面加上 4 个空格缩进，它会被打印几次？为什么？',
      },
      challenge: {
        title: '健身深蹲自动报数器',
        scenario:
          '请用 for 循环和 range() 帮自己数 4 个深蹲，只写 1 行 print()，让程序依次输出 4 行：「深蹲第 1 个」到「深蹲第 4 个」。',
        requirements: [
          '使用 for 循环配合 range()',
          '代码里只允许写 1 次 print()（靠循环重复输出 4 行，不能复制粘贴 4 行 print）',
          '依次输出：深蹲第 1 个、深蹲第 2 个、深蹲第 3 个、深蹲第 4 个',
        ],
        starterCode: '# 用 for 循环和 range() 打印 4 行深蹲报数\n',
        hints: [
          '循环头可以写 for i in range(4): （或 for n in range(1, 5):）。',
          '如果用了 range(4)，i 会是 0、1、2、3，所以用 f"深蹲第 {i + 1} 个" 就能从 1 数到 4。',
          '注意 print 这一行前面必须缩进 4 个空格。',
        ],
        solution: [
          'for i in range(4):',
          '    print(f"深蹲第 {i + 1} 个")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const usedForRange = Boolean(meta.hasFor && (meta.callNames || []).includes('range'));
          const singlePrint = (meta.printCalls || 0) === 1;
          const expected = ['深蹲第 1 个', '深蹲第 2 个', '深蹲第 3 个', '深蹲第 4 个'];
          const outOk =
            lines.length === 4 &&
            expected.every((exp, idx) => (lines[idx] || '').trim() === exp);

          const checks = [
            {
              label: '使用 for 循环配合 range()',
              passed: usedForRange,
              detail: usedForRange
                ? '检测到 for ... in range(...) 循环结构。'
                : '请使用 for 循环和 range() 来完成重复打印。',
            },
            {
              label: '只用 1 次 print() 靠循环完成（未复制粘贴 4 行）',
              passed: singlePrint,
              detail: singlePrint
                ? '结构精炼，仅用了 1 次 print()。'
                : `检测到 ${meta.printCalls || 0} 次 print()，请只保留循环体里的 1 个 print()。`,
            },
            {
              label: '准确输出 4 行「深蹲第 1 个」到「深蹲第 4 个」',
              passed: outOk,
              detail: outOk
                ? '4 行报数输出完全正确！'
                : `当前输出了 ${lines.length} 行（${lines.join(' / ') || '无输出'}），请核对空格和数字。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后重复几十甚至几千次的工作，2 行代码就能轻松搞定。'
              : '还有几处没对上，对照下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '5-2',
      moduleId: 'module-5',
      code: '5.2',
      title: '在循环中累加计算（观察变量每轮的变化）',
      coreConcept:
        '想把循环里每一轮产生的数字全部累加起来，只要记住两步：先在循环外准备一个初始为 0 的总和盒子（total = 0），再在循环里每跑一圈把新数字加进 total。',
      exampleCode: [
        'total = 0',
        'for day in range(1, 5):',
        '    total = total + day',
        '    print(f"第 {day} 天累计存钱：{total} 元")',
        'print(f"最终总计：{total} 元")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '在循环开始前准备一个“存钱罐” total，一开始里面是 0 元。',
        },
        {
          line: 2,
          text: 'range(1, 5) 会按顺序产生 1、2、3、4（包含开头 1，不包含结尾 5）。',
        },
        {
          line: 3,
          text: '每轮取出存钱罐原来的 total，加上今天存的 day，再放回 total 盒子里。',
        },
        {
          line: 4,
          text: '打印当天累加完之后的阶段总金额，方便看清每一步变化。',
        },
        {
          line: 5,
          text: '4 天循环全部结束后，打印最终总金额 10 元。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」，紧盯右侧变量监视器里的 total 盒子如何从 0 → 1 → 3 → 6 → 10 一步步增长；然后把 range(1, 5) 改成 range(1, 8) 算出一周 7 天的存钱总额。',
        observeQuestion:
          '如果把第 1 行的 total = 0 错写进了循环体里面（第 2 行下方缩进），最后 total 会变成什么？为什么初始化必须放在循环外面？',
      },
      challenge: {
        title: '10 天阶梯存钱总账',
        scenario:
          '第 1 天存 1 元，第 2 天存 2 元……一直到第 10 天存 10 元。请先创建 total = 0，用 for 循环把 1 到 10 全部累加进 total，循环结束后打印最终总金额（应输出 55）。',
        requirements: [
          '在循环外初始化变量 total = 0',
          '用 for 循环和加法把 1 到 10 依次累加到 total（不要直接写死 total = 55）',
          '在循环结束后打印 total，终端输出 55',
        ],
        starterCode: [
          'total = 0',
          '# 用 for 循环把 1 到 10 累加到 total，并在循环结束后打印 total',
          '',
        ].join('\n'),
        hints: [
          '要生成 1 到 10（包含 10），range 的结尾要比 10 多 1，写作 range(1, 11)。',
          '在循环体里缩进 4 空格写：total = total + n（或 total += n）。',
          '循环结束后顶格写 print(total)，不要缩进在循环里面。',
        ],
        solution: [
          'total = 0',
          'for n in range(1, 11):',
          '    total = total + n',
          'print(total)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedLoopAdd = Boolean(meta.hasFor && (meta.binOps || []).includes('Add'));
          const vTotal = findVar(variables, 'total');
          const varOk = vTotal && vTotal.rawType === 'int' && vTotal.value === '55';
          const outOk = lines.length >= 1 && lines[lines.length - 1].trim() === '55';

          const checks = [
            {
              label: '使用 for 循环与加法 (+) 逐步累加',
              passed: usedLoopAdd,
              detail: usedLoopAdd
                ? '检测到 for 循环内的加法累加逻辑。'
                : '请用 for 循环配合 total = total + ... 来累加，不要直接写死 55。',
            },
            {
              label: '最终变量 total 等于整数 55',
              passed: Boolean(varOk),
              detail: varOk
                ? 'total 最终等于 55（1+2+...+10），计算精准！'
                : `当前 total=${vTotal ? vTotal.value : '未定义'}。提示：range(1, 10) 只算到 9，算到 10 需要写 range(1, 11)。`,
            },
            {
              label: '终端打印出最终总金额 55',
              passed: outOk,
              detail: outOk
                ? '终端已准确输出 55。'
                : `当前最后一行输出为「${lines[lines.length - 1] ?? '（空）'}」，请用 print(total) 输出结果。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！“循环外初始化 + 循环内累加”是统计汇总最经典的编程套路。'
              : '离通过只差一步，看看下面的具体提示：',
            checks,
          };
        },
      },
    },

    {
      id: '5-3',
      moduleId: 'module-5',
      code: '5.3',
      title: 'while 条件循环（满足条件就一直跑，以及防死循环）',
      coreConcept:
        'while 条件: 表示“只要条件还成立，就继续重复执行”。写 while 时有一条铁律：循环体里必须让条件变量朝着“结束”变化，否则条件永远为 True，就会陷入死循环。',
      exampleCode: [
        'count = 3',
        'while count > 0:',
        '    print(f"倒计时：{count}")',
        '    count = count - 1',
        'print("发射！")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '设定倒计时起点 count = 3。',
        },
        {
          line: 2,
          text: '每次准备跑下一圈前都问一次：count > 0 还成立吗？成立就进去跑，不成立就跳出循环。',
        },
        {
          line: 3,
          text: '打印当前倒计时数字。',
        },
        {
          line: 4,
          text: '防死循环的关键一行！每跑一圈把 count 减 1（3 → 2 → 1 → 0），最终让 count > 0 变为 False 停下来。',
        },
        {
          line: 5,
          text: '当 count 变成 0、跳出 while 循环后，执行这行顶格代码打印「发射！」。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」看 count 降到 0 时如何跳出循环；也可以试试在第 4 行最前面加上 # 临时关掉 count = count - 1 再运行，体验一下本工作台的「死循环自动刹车」，测完把 # 删掉。',
        observeQuestion:
          '为什么去掉第 4 行会导致死循环？当 count 刚好减到 0 时，第 3 行还会再执行吗？',
      },
      challenge: {
        title: '快充手机直到 100%',
        scenario:
          '手机当前电量 battery = 60。请写一个 while 循环：只要 battery < 100，就每次给 battery 加 20 并打印「当前电量：XX%」；跳出循环后打印「已充满电！」。',
        requirements: [
          '使用 while 循环判断 battery < 100',
          '每轮循环将 battery 增加 20，并打印「当前电量：XX%」',
          '充满退出循环后打印「已充满电！」（共输出 3 行：80%、100%、已充满电！）',
        ],
        starterCode: [
          'battery = 60',
          '# 用 while 循环每次充 20 电并打印，充满后打印“已充满电！”',
          '',
        ].join('\n'),
        hints: [
          '循环条件写：while battery < 100:',
          '循环体里先更新电量 battery = battery + 20，再写 print(f"当前电量：{battery}%")。',
          '最后顶格写 print("已充满电！")，它只会在 battery 达到 100 跳出循环后运行一次。',
        ],
        solution: [
          'battery = 60',
          'while battery < 100:',
          '    battery = battery + 20',
          '    print(f"当前电量：{battery}%")',
          'print("已充满电！")',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedWhile = Boolean(meta.hasWhile);
          const vBat = findVar(variables, 'battery');
          const batOk = vBat && vBat.rawType === 'int' && vBat.value === '100';
          const expected = ['当前电量：80%', '当前电量：100%', '已充满电！'];
          const outOk =
            lines.length === 3 &&
            (lines[0].trim() === expected[0] || lines[0].trim() === '当前电量:80%') &&
            (lines[1].trim() === expected[1] || lines[1].trim() === '当前电量:100%') &&
            (lines[2].trim() === expected[2] || lines[2].trim() === '已充满电!');

          const checks = [
            {
              label: '使用 while 条件循环控制充电过程',
              passed: usedWhile,
              detail: usedWhile
                ? '已检测到 while 循环结构。'
                : '请使用 while battery < 100: 来控制循环充电。',
            },
            {
              label: '循环结束后 battery 恰好达到 100',
              passed: Boolean(batOk),
              detail: batOk
                ? 'battery 最终值为 100，停机条件准确。'
                : `当前 battery=${vBat ? vBat.value : '未定义'}，预期应为 100。`,
            },
            {
              label: '依次输出「当前电量：80%」「当前电量：100%」「已充满电！」',
              passed: outOk,
              detail: outOk
                ? '3 行输出全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，检查一下是不是先 print 再加 20 导致打印成了 60% 和 80%。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 5！你已经同时掌握了 for 计数循环和 while 条件循环。'
              : '还有一点小偏差，按下面提示微调后再提交：',
            checks,
          };
        },
      },
    },
  ],
};
