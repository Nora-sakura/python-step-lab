/**
 * 模块 2：用变量存东西（2.1 – 2.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module2 = {
  id: 'module-2',
  order: 2,
  title: '模块 2：用变量存东西',
  summary: '学会用变量盒子存放、修改数据，并用 input 接收键盘输入。',
  lessons: [
    {
      id: '2-1',
      moduleId: 'module-2',
      code: '2.1',
      title: '创建变量（把数据装进贴了标签的盒子）',
      coreConcept:
        '变量就像一个贴了名字标签的收纳盒。用单个等号 = 可以把文字或数字装进盒子里，后面只要写标签名，电脑就会自动取出里面的东西。',
      exampleCode: [
        'city = "杭州"',
        'temp = 24',
        'print(city)',
        'print(temp)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '创建一个叫 city 的变量盒子，把文字 "杭州" 装进去。单个等号 = 在编程里读作“放进去”，不是数学里的相等。',
        },
        {
          line: 2,
          text: '再创建一个叫 temp 的变量盒子，把整数 24 装进去。数字不需要加引号。',
        },
        {
          line: 3,
          text: '打印 city 盒子里装的内容。注意这里 city 不能加引号，加了引号就会打印字母 city 而不是杭州。',
        },
        {
          line: 4,
          text: '打印 temp 盒子里装的数字 24。右侧“变量监视器”会同时展示这两个盒子和它们的类型。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 1 行的 "杭州" 改成你所在的城市，把第 2 行的 24 改成你那里的气温，然后点击「单步跟踪」一步步执行。',
        observeQuestion:
          '单步执行第 1 行和第 2 行时，观察右侧「变量与执行状态监视器」：两个盒子分别是什么通俗类型？如果把第 3 行改成 print("city") 会输出什么？',
      },
      challenge: {
        title: '宠物档案卡',
        scenario:
          '请你为一只宠物建立档案：创建变量 pet_name 存入文字 "橘猫"，创建变量 pet_age 存入整数 3，再用两行 print() 分别打印这两个变量。',
        requirements: [
          '创建变量 pet_name 并赋值为文字 "橘猫"',
          '创建变量 pet_age 并赋值为整数 3（不要加引号）',
          '分两行分别打印 pet_name 和 pet_age 的值',
        ],
        starterCode: '# 1. 创建 pet_name 和 pet_age 两个变量\n# 2. 用 print() 分别把它们打印出来\n',
        hints: [
          '创建文字变量：pet_name = "橘猫"，注意等号和英文双引号。',
          '创建整数变量：pet_age = 3，数字 3 外面不要加引号。',
          '最后写两行：print(pet_name) 和 print(pet_age)，括号里的变量名不要加引号。',
        ],
        solution: [
          'pet_name = "橘猫"',
          'pet_age = 3',
          'print(pet_name)',
          'print(pet_age)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const targets = meta.assignTargets || [];
          const hasVarsDeclared = targets.includes('pet_name') && targets.includes('pet_age');
          const vName = findVar(variables, 'pet_name');
          const vAge = findVar(variables, 'pet_age');
          const nameOk = vName && vName.rawType === 'str' && vName.value === "'橘猫'";
          const ageOk = vAge && vAge.rawType === 'int' && vAge.value === '3';
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '橘猫' &&
            lines[1].trim() === '3';

          const checks = [
            {
              label: '正确创建了 pet_name 和 pet_age 两个变量',
              passed: hasVarsDeclared,
              detail: hasVarsDeclared
                ? '已检测到变量 pet_name 和 pet_age。'
                : `当前只检测到变量：${targets.join(', ') || '无'}，请确认变量名拼写完全一致。`,
            },
            {
              label: 'pet_name 为文字 "橘猫"，pet_age 为整数 3',
              passed: Boolean(nameOk && ageOk),
              detail:
                nameOk && ageOk
                  ? '两个变量的值和类型（文字 str / 整数 int）全部准确。'
                  : `当前变量值：pet_name=${vName ? `${vName.value}(${vName.rawType})` : '未定义'}，pet_age=${vAge ? `${vAge.value}(${vAge.rawType})` : '未定义'}。`,
            },
            {
              label: '终端分两行输出「橘猫」和「3」',
              passed: outOk,
              detail: outOk
                ? '终端输出完全符合要求。'
                : `当前输出为：${lines.join(' / ') || '（无输出）'}，请用 print(pet_name) 和 print(pet_age) 分两行打印。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经学会把不同类型的数据装进变量盒子并随时取用。'
              : '还有几处没对上，对照下面提示修改后再提交：',
            checks,
          };
        },
      },
    },

    {
      id: '2-2',
      moduleId: 'module-2',
      code: '2.2',
      title: '修改与覆盖变量（观察盒子里的值如何变化）',
      coreConcept:
        '一个变量盒子同一时间只能装一样东西。对同一个变量名再次用 = 赋值，新值会把旧值覆盖掉；也可以取出盒子里的旧值算完再放回去。',
      exampleCode: [
        'score = 10',
        'print(score)',
        'score = 25',
        'score = score + 5',
        'print(score)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '新建盒子 score，把初始分数 10 装进去。',
        },
        {
          line: 2,
          text: '此时打印 score，终端输出 10。',
        },
        {
          line: 3,
          text: '把新数字 25 放进同一个 score 盒子，原来的 10 会被直接覆盖掉。',
        },
        {
          line: 4,
          text: '先算等号右边：取出 score 里的旧值 25 加上 5 得到 30；再把 30 放回 score 盒子里。',
        },
        {
          line: 5,
          text: '再次打印 score，这时输出的是最新值 30。',
        },
      ],
      tweakTask: {
        instruction:
          '先直接点击「单步跟踪」，逐行观察右侧 score 盒子是如何从 10 变成 25 再变成 30 的；接着把第 4 行改成 score = score + 15 再单步跑一次。',
        observeQuestion:
          '第 4 行执行完时，右侧变量监视器里的 score 卡片为什么会闪烁？旧值 25 去哪了？',
      },
      challenge: {
        title: '地铁交通卡余额变动',
        scenario:
          '你的交通卡里原本有 50 元（创建变量 balance = 50）。先刷卡坐地铁花掉 4 元（更新 balance 减 4），之后充值 20 元（更新 balance 加 20），最后打印 balance 的最新余额。',
        requirements: [
          '先创建变量 balance = 50',
          '通过修改 balance 完成扣费 4 元和充值 20 元（必须使用 - 和 + 运算，不要直接写 balance = 66）',
          '最后打印 balance，输出最终余额 66',
        ],
        starterCode: [
          'balance = 50',
          '# 在下面写出“扣掉 4 元”和“充值 20 元”两步，并打印最终的 balance',
          '',
        ].join('\n'),
        hints: [
          '扣掉 4 元就是取出原来的 balance 减 4 再存回去：balance = balance - 4',
          '充值 20 元同理：balance = balance + 20',
          '最后一行用 print(balance) 打印出最新余额。',
        ],
        solution: [
          'balance = 50',
          'balance = balance - 4',
          'balance = balance + 20',
          'print(balance)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const vBal = findVar(variables, 'balance');
          const ops = meta.binOps || [];
          const hasSubAndAdd = ops.includes('Sub') && ops.includes('Add');
          const balOk = vBal && vBal.rawType === 'int' && vBal.value === '66';
          const outOk = lines.length >= 1 && lines[lines.length - 1].trim() === '66';

          const checks = [
            {
              label: '使用变量 balance 记录余额，最终值为整数 66',
              passed: Boolean(balOk),
              detail: balOk
                ? 'balance 最终值为 66，完全正确。'
                : `当前 balance 的值为 ${vBal ? vBal.value : '未定义'}，预期应为 66。`,
            },
            {
              label: '真正用减法 (-) 和加法 (+) 更新余额，而非直接写死 66',
              passed: hasSubAndAdd,
              detail: hasSubAndAdd
                ? '检测到你使用减法和加法动态更新了余额。'
                : '未检测到同时包含 - 和 + 的运算，请写 balance = balance - 4 和 balance = balance + 20。',
            },
            {
              label: '最后打印出最新余额 66',
              passed: outOk,
              detail: outOk
                ? '终端已准确打印 66。'
                : `当前最后一行输出为「${lines[lines.length - 1] ?? '（空）'}」，请用 print(balance) 输出结果。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经理解了变量覆盖与「基于旧值更新新值」的核心逻辑。'
              : '离通过只差一步，看看下面哪一条还没满足：',
            checks,
          };
        },
      },
    },

    {
      id: '2-3',
      moduleId: 'module-2',
      code: '2.3',
      title: '用 input 接收用户输入（让程序和你对话）',
      coreConcept:
        'input() 会让程序暂时停下来等你打字。你在右侧终端输入内容并按回车后，input() 会把你打的字原样装进左边的变量盒子（一律存成文字 str）。',
      exampleCode: [
        'nickname = input("请输入你的昵称：")',
        'print("你好，很高兴认识你！")',
        'print(nickname)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '向终端显示提示语「请输入你的昵称：」并暂停等待。你输入文字按回车后，内容就会被存进 nickname 盒子。',
        },
        {
          line: 2,
          text: '收到你的输入后程序继续往下跑，先打印一句欢迎语。',
        },
        {
          line: 3,
          text: '把刚才存进 nickname 盒子里的名字打印出来，实现“一问一答”。',
        },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」，在右侧终端出现的输入框里输入你的名字并回车；然后再运行一次，这次故意输入纯数字 100 并回车。',
        observeQuestion:
          '输入数字 100 之后，立刻看右侧「变量监视器」里 nickname 的类型标签：它是「整数 (int)」还是「文字 (str)」？记住这个现象，模块 3 会用到它！',
      },
      challenge: {
        title: '图书馆借书登记',
        scenario:
          '写一个借书登记小程序：用 input() 接收用户输入的书名并存进变量 book，然后分两行打印：第 1 行打印「已借阅图书：」，第 2 行打印用户刚才输入的书名。',
        requirements: [
          '使用 input() 接收书名并存入变量 book',
          '第 1 行打印文字：已借阅图书：',
          '第 2 行打印变量 book（系统会自动用《三体》和《小王子》两本书各测一次）',
        ],
        starterCode: '# 1. 用 input() 获取书名存入变量 book\n# 2. 打印“已借阅图书：”以及 book\n',
        hints: [
          '第 1 行写：book = input("请输入书名：")，引号里的提示语可以按你喜好写。',
          '第 2 行打印固定提示文字：print("已借阅图书：")。',
          '第 3 行打印变量里的书名：print(book)，注意不要写死成具体某本书的名字。',
        ],
        solution: [
          'book = input("请输入书名：")',
          'print("已借阅图书：")',
          'print(book)',
        ].join('\n'),
        testInputsList: [
          { label: '测试借阅《三体》', inputs: ['三体'] },
          { label: '测试借阅《小王子》', inputs: ['小王子'] },
        ],
        validator: ({ meta, runs }) => {
          const usedInput = (meta.inputCalls || 0) >= 1;
          const declaredBook = (meta.assignTargets || []).includes('book');

          const runResults = (runs || []).map((r) => {
            const pLines = r.printLines || [];
            const expectedBook = r.inputs[0];
            const headerOk =
              (pLines[0] || '').trim() === '已借阅图书：' ||
              (pLines[0] || '').trim() === '已借阅图书:';
            const bookOk = (pLines[1] || '').trim() === expectedBook;
            return {
              label: r.label,
              expectedBook,
              actual: pLines,
              ok: pLines.length === 2 && headerOk && bookOk,
            };
          });

          const allRunsOk = runResults.length >= 2 && runResults.every((x) => x.ok);

          const checks = [
            {
              label: '使用 input() 接收用户输入并存入变量 book',
              passed: usedInput && declaredBook,
              detail:
                usedInput && declaredBook
                  ? '已检测到 book = input(...) 结构。'
                  : '请确保调用了 input() 并把结果赋值给变量 book。',
            },
            ...runResults.map((r) => ({
              label: `${r.label}（自动输入「${r.expectedBook}」）`,
              passed: r.ok,
              detail: r.ok
                ? `成功输出「已借阅图书：」和「${r.expectedBook}」。`
                : `实际 print 输出为 [${r.actual.join(' / ') || '无输出'}]，应分两行输出「已借阅图书：」和「${r.expectedBook}」。`,
            })),
          ];

          const passed = usedInput && declaredBook && allRunsOk;
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 2！你的程序已经能听懂用户输入并动态回应了。'
              : '测试未全部通过，看看下面的具体反馈：',
            checks,
          };
        },
      },
    },
  ],
};
