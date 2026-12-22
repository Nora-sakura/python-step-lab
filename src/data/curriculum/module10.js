/**
 * 模块 10：函数进阶与变量作用域（10.1 – 10.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module10 = {
  id: 'module-10',
  order: 10,
  title: '模块 10：函数进阶与变量作用域',
  summary: '彻底分清 return 与 print，掌握默认参数、多返回值拆包与局部/全局变量作用域。',
  lessons: [
    {
      id: '10-1',
      moduleId: 'module-10',
      code: '10.1',
      title: 'return 返回值 vs print 打印（彻底解决 None 困惑）',
      coreConcept:
        'print() 只是把结果“贴在屏幕上给人看”，函数本身交出来的是空值 None；只有写 return 结果，函数才会把算好的值真正“递出来”，让外部变量接住继续计算。',
      exampleCode: [
        'def only_print(x):',
        '    print(x * 2)',
        '',
        'def calc_double(x):',
        '    return x * 2',
        '',
        'a = only_print(5)',
        'b = calc_double(5)',
        'print(a, b + 1)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '定义只做打印、不写 return 的函数 only_print。',
        },
        {
          line: 2,
          text: '把 10 打印到屏幕上，但函数结束后没有把 10 交出来。',
        },
        {
          line: 3,
          text: '空行分隔两个函数定义。',
        },
        {
          line: 4,
          text: '定义带返回值的函数 calc_double。',
        },
        {
          line: 5,
          text: '用 return 把算出的 10 真正交还给调用方，同时立即结束该函数。',
        },
        {
          line: 6,
          text: '空行分隔定义与调用。',
        },
        {
          line: 7,
          text: '调用 only_print(5)：屏幕上会出现 10，但变量 a 实际接到的却是空值 None！',
        },
        {
          line: 8,
          text: '调用 calc_double(5)：变量 b 实实在在接到了整数 10。',
        },
        {
          line: 9,
          text: '打印 a 和 b + 1：可以看到 a 是 None，而 b 能继续做加法得到 11。',
        },
      ],
      tweakTask: {
        instruction:
          '点击「单步跟踪」仔细看第 7 行和第 8 行执行完后，右侧变量监视器里 a（空值 None）和 b（整数 10）的对比；再试试把第 9 行改成 print(a + 1) 看看会报什么错，然后改回。',
        observeQuestion:
          '为什么 only_print(5) 明明在屏幕上打印了 10，但 a 里面装的却是 None？以后什么情况必须用 return？',
      },
      challenge: {
        title: '房间面积与装修总价计算',
        scenario:
          '请定义函数 calc_area(width, height)，在函数里用 return 返回 width * height（不要在函数里写 print）。在函数外部调用 area = calc_area(4, 5) 接住面积，再算出总装修费 cost = area * 200 并打印 cost。',
        requirements: [
          '定义函数 calc_area(width, height)，使用 return 返回面积',
          '在函数外用变量 area 接收 calc_area(4, 5) 的返回值（应为 20）',
          '用 area * 200 算出 cost 并打印（终端只输出 1 行：4000）',
        ],
        starterCode: [
          '# 1. 定义函数 calc_area(width, height)，用 return 返回面积',
          '# 2. 外部调用 area = calc_area(4, 5)，计算 cost = area * 200 并打印',
          '',
        ].join('\n'),
        hints: [
          '函数定义：def calc_area(width, height): 缩进写 return width * height。',
          '函数外部接住返回值：area = calc_area(4, 5)。',
          '接着算装修费并打印：cost = area * 200 和 print(cost)。',
        ],
        solution: [
          'def calc_area(width, height):',
          '    return width * height',
          '',
          'area = calc_area(4, 5)',
          'cost = area * 200',
          'print(cost)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasFnReturn = Boolean(
            meta.hasDef && (meta.funcDefs || []).includes('calc_area') && meta.hasReturn
          );
          const vArea = findVar(variables, 'area');
          const vCost = findVar(variables, 'cost');
          const varsOk =
            vArea && vArea.rawType === 'int' && vArea.value === '20' &&
            vCost && vCost.rawType === 'int' && vCost.value === '4000';
          const outOk = lines.length === 1 && lines[0].trim() === '4000';

          const checks = [
            {
              label: '定义函数 calc_area 并使用 return 返回结果',
              passed: hasFnReturn,
              detail: hasFnReturn
                ? '已检测到带 return 的 calc_area 函数。'
                : '请定义 def calc_area(width, height): 并用 return 返回 width * height。',
            },
            {
              label: '外部成功接住 area = 20 并继续算出 cost = 4000',
              passed: Boolean(varsOk),
              detail: varsOk
                ? 'area=20、cost=4000，返回值接力计算完全正确！'
                : `当前 area=${vArea ? vArea.value : '未定义'}，cost=${vCost ? vCost.value : '未定义'}。`,
            },
            {
              label: '终端只输出最终装修总价 4000',
              passed: outOk,
              detail: outOk
                ? '输出干净准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，注意不要在函数内部多写 print()。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经彻底分清了「展示给人看的 print」与「交给程序继续算的 return」。'
              : '还有几处细节没对上，对照下面提示调整：',
            checks,
          };
        },
      },
    },

    {
      id: '10-2',
      moduleId: 'module-10',
      code: '10.2',
      title: '默认参数与多返回值（减少重复传参 + 拆包接收）',
      coreConcept:
        '在 def 参数后写 = 默认值，调用时省略它就会自动用默认值；在 return 后用英文逗号隔开多个值，就能一次返回多个结果，外面用同样数量的变量拆包接住。',
      exampleCode: [
        'def buy(price, count=1):',
        '    total = price * count',
        '    return total, count',
        '',
        'money, qty = buy(15)',
        'money2, qty2 = buy(15, 3)',
        'print(money, qty, money2, qty2)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '给第二个参数 count 设置默认值 1：买 1 件时可以懒得传 count，买多件时再传具体数量。',
        },
        {
          line: 2,
          text: '在函数内部计算总价 total。',
        },
        {
          line: 3,
          text: '用逗号隔开一次返回两个值（总价和件数），Python 会自动把它们打成一个元组返回。',
        },
        {
          line: 4,
          text: '空行分隔定义与调用。',
        },
        {
          line: 5,
          text: '只传了 15，count 自动取默认值 1；左边用 money, qty 两个变量同时拆包接住两个返回值。',
        },
        {
          line: 6,
          text: '显式传入 3，覆盖默认值 1，拆包接住 45 和 3。',
        },
        {
          line: 7,
          text: '打印两次购买的金额与件数：15 1 45 3。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」，分别观察进入第 5 行 buy(15) 和第 6 行 buy(15, 3) 时，右侧「当前函数内变量」里 count 各自的值；再把第 1 行默认值改成 count=2 运行看看。',
        observeQuestion:
          '为什么 buy(15) 只传了 1 个参数却没有报错？如果左边只写 1 个变量 res = buy(15) 去接，res 会是什么类型？',
      },
      challenge: {
        title: '快递运费与配送方式返回器',
        scenario:
          '定义函数 ship(weight, express=False)：基础运费为 weight * 5；若 express 为 True，运费多加 10 元且方式文字为 "加急"，否则方式文字为 "普通"，最后用 return fee, mode 一次返回两个值。外部用 fee1, mode1 = ship(2) 和 fee2, mode2 = ship(2, True) 拆包接收，并分两行打印「普通：10元」和「加急：20元」。',
        requirements: [
          '定义带默认参数的函数 ship(weight, express=False)',
          '函数使用 return 返回 (运费, 方式文字) 两个值',
          '外部不传第 2 个参数调用一次、传 True 调用一次，并输出「普通：10元」和「加急：20元」',
        ],
        starterCode: [
          '# 1. 定义 def ship(weight, express=False): 并返回 fee, mode',
          '# 2. 分别拆包调用 ship(2) 和 ship(2, True) 并打印两行结果',
          '',
        ].join('\n'),
        hints: [
          '函数框架：def ship(weight, express=False):，先算 fee = weight * 5。',
          '判断加急：if express: 则 fee = fee + 10 且 mode = "加急"，else: mode = "普通"，最后 return fee, mode。',
          '外部拆包：fee1, mode1 = ship(2) 和 fee2, mode2 = ship(2, True)，再用 f"{mode1}：{fee1}元" 打印。',
        ],
        solution: [
          'def ship(weight, express=False):',
          '    fee = weight * 5',
          '    if express:',
          '        return fee + 10, "加急"',
          '    return fee, "普通"',
          '',
          'fee1, mode1 = ship(2)',
          'fee2, mode2 = ship(2, True)',
          'print(f"{mode1}：{fee1}元")',
          'print(f"{mode2}：{fee2}元")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const fnOk = Boolean(
            meta.hasDef &&
            (meta.funcDefs || []).includes('ship') &&
            meta.hasDefaultArgs &&
            meta.hasReturn
          );
          const shipCalls = (meta.callNames || []).filter((n) => n === 'ship').length;
          const outOk =
            lines.length === 2 &&
            (lines[0].trim() === '普通：10元' || lines[0].trim() === '普通:10元') &&
            (lines[1].trim() === '加急：20元' || lines[1].trim() === '加急:20元');

          const checks = [
            {
              label: '定义带默认参数与 return 的函数 ship(weight, express=False)',
              passed: fnOk,
              detail: fnOk
                ? '检测到默认参数与 return 语句。'
                : '请定义 def ship(weight, express=False): 并用 return 返回费用和方式。',
            },
            {
              label: '至少调用 2 次 ship() 分别测试默认模式与加急模式',
              passed: shipCalls >= 2,
              detail:
                shipCalls >= 2
                  ? `检测到 ${shipCalls} 次 ship() 调用。`
                  : `当前只检测到 ${shipCalls} 次 ship() 调用，请分别调用 ship(2) 和 ship(2, True)。`,
            },
            {
              label: '分两行输出「普通：10元」和「加急：20元」',
              passed: outOk,
              detail: outOk
                ? '默认参数与多返回值拆包输出全部正确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！默认参数和多返回值拆包能让你的函数既好用又干净。'
              : '还有一点小偏差，对照提示调整后再提交：',
            checks,
          };
        },
      },
    },

    {
      id: '10-3',
      moduleId: 'module-10',
      code: '10.3',
      title: '局部变量与全局变量（看懂函数内外的隔离墙）',
      coreConcept:
        '函数像一间有隔音墙的独立房间：在里面赋值的变量叫「局部变量」，函数跑完就会消失，不会改动外面的「全局变量」。想把新值带出房间，正确做法是用 return 传出来接住。',
      exampleCode: [
        'score = 10',
        '',
        'def try_add(x):',
        '    score = x + 5',
        '    return score',
        '',
        'new_score = try_add(score)',
        'print(f"外部原值：{score}")',
        'print(f"接收新值：{new_score}")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '在函数外面创建全局变量 score = 10。',
        },
        {
          line: 2,
          text: '空行分隔。',
        },
        {
          line: 3,
          text: '定义函数 try_add，参数 x 也是该函数内部的局部变量。',
        },
        {
          line: 4,
          text: '在房间里新建一个同名局部变量 score = 15，它和外面的 score 互不干扰！（单步跟踪可在右侧同时看到两个 score）。',
        },
        {
          line: 5,
          text: '把算好的局部结果 15 通过 return 递出房间。',
        },
        {
          line: 6,
          text: '空行分隔。',
        },
        {
          line: 7,
          text: '把外部 score 传进去算，并用新变量 new_score 接住返回值 15。',
        },
        {
          line: 8,
          text: '打印外部全局变量 score：它仍然是 10，完全没有被函数内部改坏。',
        },
        {
          line: 9,
          text: '打印接住的新值 new_score：成功拿到了 15。',
        },
      ],
      tweakTask: {
        instruction:
          '务必点击「单步跟踪」走到第 4 行！重点观察右侧变量监视器自动分出的「📦 当前函数内变量（try_add）」与「🌐 全局变量（函数外部）」两个区域里同名 score 的值；再试试把第 7 行改成 score = try_add(score) 看全局 score 如何被安全更新。',
        observeQuestion:
          '单步走到第 4 行时，为什么右侧同时出现了两个叫 score 的盒子？函数跑完返回第 7 行后，局部 score 去哪了？',
      },
      challenge: {
        title: '用 return 安全更新游戏金币',
        scenario:
          '全局变量 coins = 100。请定义函数 reward(current, bonus)，在函数内算出局部变量 updated = current + bonus 并 return 返回；然后在函数外部写 coins = reward(coins, 50) 来更新全局金币，最后打印 coins（应输出 150）。',
        requirements: [
          '保留外部全局变量 coins = 100，不要在函数里使用 global 关键字',
          '定义函数 reward(current, bonus)，通过 return 返回加完后的金币数',
          '在外部用 coins = reward(coins, 50) 接收返回值并打印 150',
        ],
        starterCode: [
          'coins = 100',
          '# 1. 定义函数 reward(current, bonus)，计算并返回新金币数',
          '# 2. 在外部用 coins = reward(coins, 50) 更新并打印 coins',
          '',
        ].join('\n'),
        hints: [
          '定义函数：def reward(current, bonus): 缩进写 updated = current + bonus 和 return updated。',
          '函数外面接收返回值覆盖旧的全局 coins：coins = reward(coins, 50)。',
          '最后顶格写 print(coins)。',
        ],
        solution: [
          'coins = 100',
          'def reward(current, bonus):',
          '    updated = current + bonus',
          '    return updated',
          '',
          'coins = reward(coins, 50)',
          'print(coins)',
        ].join('\n'),
        validator: ({ code, lines, variables, meta }) => {
          const fnOk = Boolean(
            meta.hasDef && (meta.funcDefs || []).includes('reward') && meta.hasReturn
          );
          const noGlobalKw = !/^\s*global\b/m.test(code);
          const vCoins = findVar(variables, 'coins');
          const coinsOk = vCoins && vCoins.rawType === 'int' && vCoins.value === '150';
          const outOk = lines.length === 1 && lines[0].trim() === '150';

          const checks = [
            {
              label: '定义函数 reward(current, bonus) 并用 return 传出结果',
              passed: fnOk,
              detail: fnOk
                ? '已检测到 reward 函数与 return 返回值。'
                : '请定义 def reward(current, bonus): 并使用 return 返回最新金币数。',
            },
            {
              label: '采用参数传入 + return 传出的清晰做法（未使用 global）',
              passed: noGlobalKw,
              detail: noGlobalKw
                ? '作用域隔离规范，没有强行修改全局变量。'
                : '本节练习通过 return 传出结果来更新外部变量，请去掉 global 关键字。',
            },
            {
              label: '外部全局 coins 成功更新为 150 并打印',
              passed: Boolean(coinsOk && outOk),
              detail:
                coinsOk && outOk
                  ? '全局 coins 已安全更新为 150 并准确输出！'
                  : `当前 coins=${vCoins ? vCoins.value : '未定义'}，输出=[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 10！你已经真正理解了函数返回值、默认参数与作用域隔离。'
              : '离通过只差一步，看看下面哪一条还没满足：',
            checks,
          };
        },
      },
    },
  ],
};
