/**
 * 模块 6：收纳数据与复用代码（6.1 – 6.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module6 = {
  id: 'module-6',
  order: 6,
  title: '模块 6：收纳数据与复用代码',
  summary: '学会用列表 list 收纳一组数据、增删查长度，并用 def 封装可复用的函数。',
  lessons: [
    {
      id: '6-1',
      moduleId: 'module-6',
      code: '6.1',
      title: '列表 list 入门（创建、按编号取值、遍历）',
      coreConcept:
        '列表就像一排连在一起的储物格，用方括号 [ ] 把多个数据放进同一个变量里，中间用英文逗号隔开。注意：编号从 0 开始数，还能用 for 循环按顺序逐个拿出来。',
      exampleCode: [
        'fruits = ["苹果", "香蕉", "橙子"]',
        'print(fruits[0])',
        'print(fruits[2])',
        'for item in fruits:',
        '    print(f"买了：{item}")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '用方括号 [ ] 创建一个装了 3 种水果的列表，存入变量 fruits。编号依次是 0、1、2。',
        },
        {
          line: 2,
          text: '按编号取值：fruits[0] 取出第 1 格里的 "苹果"（Python 永远从 0 开始编号）。',
        },
        {
          line: 3,
          text: 'fruits[2] 取出编号为 2 的第 3 格元素 "橙子"。',
        },
        {
          line: 4,
          text: '遍历列表：for 循环自动把 fruits 里的元素从头到尾轮流放进变量 item。',
        },
        {
          line: 5,
          text: '每拿到一个水果，就打印一句「买了：XXX」，一共自动打印 3 行。',
        },
      ],
      tweakTask: {
        instruction:
          '往第 1 行的 fruits 列表末尾加一个 "西瓜"，把第 3 行改成 print(fruits[3])，然后点「单步跟踪」观察 item 是怎么挨个访问列表中每个元素的。',
        observeQuestion:
          '如果列表里只有 3 个元素，故意写 print(fruits[3]) 会触发什么报错？右侧「报错人话翻译卡」怎么提醒你的？',
      },
      challenge: {
        title: '今日待办清单播报',
        scenario:
          '创建一个列表变量 tasks = ["背单词", "写代码", "去跑步"]。先按编号打印第 1 项待办（tasks[0]），再用 for 循环遍历整个列表，逐行打印「待办：XXX」。',
        requirements: [
          '创建列表变量 tasks = ["背单词", "写代码", "去跑步"]',
          '第 1 行通过编号 [0] 打印第一项「背单词」',
          '用 for 循环遍历 tasks，依次输出「待办：背单词」「待办：写代码」「待办：去跑步」',
        ],
        starterCode: [
          'tasks = ["背单词", "写代码", "去跑步"]',
          '# 1. 打印第 1 项待办（用编号 0）',
          '# 2. 用 for 循环遍历 tasks，逐行打印“待办：XXX”',
          '',
        ].join('\n'),
        hints: [
          '取列表第 1 项要写编号 0：print(tasks[0])。',
          '遍历列表写：for task in tasks:',
          '循环体里缩进 4 个空格写：print(f"待办：{task}")。',
        ],
        solution: [
          'tasks = ["背单词", "写代码", "去跑步"]',
          'print(tasks[0])',
          'for task in tasks:',
          '    print(f"待办：{task}")',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasListAndFor = Boolean(meta.hasList && meta.hasFor);
          const vTasks = findVar(variables, 'tasks');
          const tasksOk =
            vTasks &&
            vTasks.rawType === 'list' &&
            vTasks.value === "['背单词', '写代码', '去跑步']";
          const expected = ['背单词', '待办：背单词', '待办：写代码', '待办：去跑步'];
          const outOk =
            lines.length === 4 &&
            expected.every(
              (exp, idx) =>
                (lines[idx] || '').trim() === exp ||
                (lines[idx] || '').trim() === exp.replace('：', ':')
            );

          const checks = [
            {
              label: '使用列表 list 并配合 for 循环遍历',
              passed: hasListAndFor,
              detail: hasListAndFor
                ? '已检测到列表定义与 for 循环遍历。'
                : '请保留列表 tasks 并使用 for 循环逐个打印待办事项。',
            },
            {
              label: '列表变量 tasks 包含 3 项指定待办',
              passed: Boolean(tasksOk),
              detail: tasksOk
                ? 'tasks 列表内容完整准确。'
                : `当前 tasks=${vTasks ? vTasks.value : '未定义'}，应为 ['背单词', '写代码', '去跑步']。`,
            },
            {
              label: '输出共 4 行（第 1 项 + 3 条“待办：XXX”）',
              passed: outOk,
              detail: outOk
                ? '4 行输出全部正确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，请核对输出内容和行数。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经能用列表收纳一组数据并批量处理了。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '6-2',
      moduleId: 'module-6',
      code: '6.2',
      title: '列表的增删改（append、remove、len）',
      coreConcept:
        '列表建好后随时能增删：列表.append(新东西) 往末尾追加一项，列表.remove(旧东西) 按值删掉一项，len(列表) 立刻数出里面现在一共有多少项。',
      exampleCode: [
        'cart = ["牛奶", "面包"]',
        'cart.append("鸡蛋")',
        'cart.remove("面包")',
        'print(cart)',
        'print(len(cart))',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '创建一个装有 "牛奶" 和 "面包" 的购物车列表 cart。',
        },
        {
          line: 2,
          text: '用 .append() 往 cart 末尾添加 "鸡蛋"，列表变成 ["牛奶", "面包", "鸡蛋"]。',
        },
        {
          line: 3,
          text: '用 .remove() 把 "面包" 从列表里拿掉，现在只剩 ["牛奶", "鸡蛋"]。',
        },
        {
          line: 4,
          text: '打印整理后的整个列表。',
        },
        {
          line: 5,
          text: '用 len(cart) 数出列表里目前的元素个数（2 个）并打印。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」，观察右侧监视器里的 cart 列表如何在第 2 行变长、第 3 行缩短；再试着多加一行 cart.append("酸奶")，看 len(cart) 变成多少。',
        observeQuestion:
          '如果尝试 cart.remove("咖啡")（一个列表里根本没有的东西），程序会报什么错？',
      },
      challenge: {
        title: '整理旅行行李清单',
        scenario:
          '初始行李列表 luggage = ["护照", "雨伞", "充电宝"]。请按顺序完成 3 步：① 用 append() 在末尾加入 "耳机"；② 用 remove() 删掉 "雨伞"；③ 第 1 行打印整理后的 luggage，第 2 行用 len() 打印行李总件数。',
        requirements: [
          '调用 luggage.append("耳机") 添加新物品',
          '调用 luggage.remove("雨伞") 移除不需要的物品',
          '分两行打印 luggage 和 len(luggage)（输出列表内容与数字 3）',
        ],
        starterCode: [
          'luggage = ["护照", "雨伞", "充电宝"]',
          '# 1. 用 append 添加 "耳机"',
          '# 2. 用 remove 删除 "雨伞"',
          '# 3. 打印 luggage 和 len(luggage)',
          '',
        ].join('\n'),
        hints: [
          '末尾添加耳机：luggage.append("耳机")',
          '删除雨伞：luggage.remove("雨伞")',
          '最后两行分别写 print(luggage) 和 print(len(luggage))。',
        ],
        solution: [
          'luggage = ["护照", "雨伞", "充电宝"]',
          'luggage.append("耳机")',
          'luggage.remove("雨伞")',
          'print(luggage)',
          'print(len(luggage))',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedAllApis =
            calls.includes('append') && calls.includes('remove') && calls.includes('len');
          const vLug = findVar(variables, 'luggage');
          const listOk =
            vLug &&
            vLug.rawType === 'list' &&
            vLug.value === "['护照', '充电宝', '耳机']";
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['护照', '充电宝', '耳机']" &&
            lines[1].trim() === '3';

          const checks = [
            {
              label: '使用了 append()、remove() 和 len() 三个常用操作',
              passed: usedAllApis,
              detail: usedAllApis
                ? '三个列表方法全部调用到位。'
                : '请不要手动改写初始列表，而是用 .append()、.remove() 和 len() 来操作。',
            },
            {
              label: "luggage 最终为 ['护照', '充电宝', '耳机']",
              passed: Boolean(listOk),
              detail: listOk
                ? '行李清单增删结果准确！'
                : `当前 luggage=${vLug ? vLug.value : '未定义'}。`,
            },
            {
              label: '分两行输出最新列表和总件数 3',
              passed: outOk,
              detail: outOk
                ? '终端输出完全正确。'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，预期第 1 行为列表、第 2 行为 3。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！append / remove / len 足以应对日常绝大多数列表管理场景。'
              : '还有几处细节没对上，对照提示微调一下：',
            checks,
          };
        },
      },
    },

    {
      id: '6-3',
      moduleId: 'module-6',
      code: '6.3',
      title: '自定义函数 def（把常用代码打包成可重复调用的工具）',
      coreConcept:
        '同一套逻辑要反复用时，可以用 def 函数名(参数): 把它打包成一个专属小工具。定义函数时代码不会马上执行，只有后面写 函数名(具体数据) 调用它时才会真正跑起来。',
      exampleCode: [
        'def greet(name):',
        '    print(f"欢迎回来，{name}！")',
        '',
        'greet("小李")',
        'greet("阿明")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '用 def 定义一个名叫 greet 的工具，括号里的 name 是“原料口”（参数），末尾别忘了英文冒号 :。',
        },
        {
          line: 2,
          text: '缩进 4 空格的代码是工具内部干的活：拿到谁的名字，就向谁打招呼。',
        },
        {
          line: 3,
          text: '空一行让定义和调用分得更清楚，方便阅读。',
        },
        {
          line: 4,
          text: '第 1 次调用工具，把 "小李" 传进 name，电脑会跳上去跑第 2 行打印欢迎语。',
        },
        {
          line: 5,
          text: '第 2 次复用同一个工具，传入 "阿明"，无需再把 print 逻辑重写一遍。',
        },
      ],
      tweakTask: {
        instruction:
          '先点击「单步跟踪」，亲眼看黄色高亮行是如何从第 4 行跳回第 2 行、再从第 5 行跳回第 2 行的；然后在最后新增一行 greet("你的名字") 运行试试。',
        observeQuestion:
          '如果把第 4 行和第 5 行都删掉，只留 def greet(name): 这两行定义并运行，终端会有任何输出吗？为什么？',
      },
      challenge: {
        title: '奶茶买单计算小工具',
        scenario:
          '每杯奶茶 15 元。请用 def 定义一个函数 show_bill(cups)：在函数里算出总价 cups * 15 并打印「买 X 杯，应付 Y 元」。定义完成后，依次调用 show_bill(2) 和 show_bill(4)。',
        requirements: [
          '用 def 定义函数 show_bill(cups)，内部计算 cups * 15 并打印结果',
          '调用 show_bill(2) 和 show_bill(4) 共 2 次',
          '依次输出：「买 2 杯，应付 30 元」和「买 4 杯，应付 60 元」',
        ],
        starterCode: [
          '# 1. 定义函数 show_bill(cups)，计算 cups * 15 并打印账单',
          '# 2. 分别调用 show_bill(2) 和 show_bill(4)',
          '',
        ].join('\n'),
        hints: [
          '函数头写：def show_bill(cups): （注意英文冒号）',
          '函数体缩进 4 空格写：total = cups * 15 和 print(f"买 {cups} 杯，应付 {total} 元")',
          '在函数外面顶格写两行调用：show_bill(2) 和 show_bill(4)。',
        ],
        solution: [
          'def show_bill(cups):',
          '    total = cups * 15',
          '    print(f"买 {cups} 杯，应付 {total} 元")',
          '',
          'show_bill(2)',
          'show_bill(4)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const definedFn = Boolean(meta.hasDef && (meta.funcDefs || []).includes('show_bill'));
          const callCount = (meta.callNames || []).filter((n) => n === 'show_bill').length;
          const usedMult = (meta.binOps || []).includes('Mult');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '买 2 杯，应付 30 元' &&
            lines[1].trim() === '买 4 杯，应付 60 元';

          const checks = [
            {
              label: '使用 def 定义了名为 show_bill 的函数',
              passed: definedFn,
              detail: definedFn
                ? '已检测到函数定义 def show_bill(...)。'
                : '请用 def show_bill(cups): 定义函数，注意函数名拼写一致。',
            },
            {
              label: '在函数内用乘法 (*) 算总价，并调用 show_bill 至少 2 次',
              passed: usedMult && callCount >= 2,
              detail:
                usedMult && callCount >= 2
                  ? `检测到乘法运算，且调用了 show_bill() ${callCount} 次。`
                  : `当前乘法检测=${usedMult ? '是' : '否'}，show_bill 调用次数=${callCount}，请分别调用 show_bill(2) 和 show_bill(4)。`,
            },
            {
              label: '准确输出「买 2 杯，应付 30 元」和「买 4 杯，应付 60 元」',
              passed: outOk,
              detail: outOk
                ? '两次调用的账单输出全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，请核对文字、空格和逗号。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '🎉 恭喜你通关全部 6 大模块 18 节课程！你已经具备独立编写实用 Python 小程序的完整基础。'
              : '就差最后临门一脚了，对照下面的提示调整一下：',
            checks,
          };
        },
      },
    },
  ],
};
