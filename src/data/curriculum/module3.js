/**
 * 模块 3：加工与拼接数据（3.1 – 3.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module3 = {
  id: 'module-3',
  order: 3,
  title: '模块 3：加工与拼接数据',
  summary: '掌握整除与取余运算、f-string 拼接句子，以及 int() 与 str() 类型转换。',
  lessons: [
    {
      id: '3-1',
      moduleId: 'module-3',
      code: '3.1',
      title: '基础算术运算（+ - * / 与取整、取余）',
      coreConcept:
        '除了常见的 + - * 之外，普通除法 / 会算出带小数的结果；两个斜杠 // 只保留整数商（取整）；百分号 % 专门用来算除完剩下的余数（取余）。',
      exampleCode: [
        'apples = 17',
        'people = 5',
        'print(apples / people)',
        'print(apples // people)',
        'print(apples % people)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '一共有 17 个苹果，存进变量 apples。',
        },
        {
          line: 2,
          text: '分给 5 个人，把人数 5 存进变量 people。',
        },
        {
          line: 3,
          text: '普通除法 /：17 除以 5 等于 3.4（就算能整除，/ 也会带小数点，变成小数 float）。',
        },
        {
          line: 4,
          text: '整除 //：17 除以 5 商 3 余 2，// 只取整数商 3，表示每人最多分到 3 个完整苹果。',
        },
        {
          line: 5,
          text: '取余 %：算出分完之后还剩下 2 个苹果不够再分一轮。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 1 行的 apples 改成 20，把第 2 行的 people 改成 6，然后点击「运行代码」对比三行除法结果。',
        observeQuestion:
          '如果把 apples 改成 15、people 保持 5（刚好整除），第 3 行 apples / people 会输出 3 还是 3.0？第 5 行 apples % people 会变成多少？',
      },
      challenge: {
        title: '电影时长换算器',
        scenario:
          '一部电影总时长 total_minutes = 135 分钟。请用 // 和 % 算出它等于几小时几分钟：把整小时数存入变量 hours，把剩余分钟数存入变量 minutes，最后分两行打印 hours 和 minutes。',
        requirements: [
          '使用 // 计算 hours（1 小时 = 60 分钟）',
          '使用 % 计算 minutes（剩余不足 1 小时的分钟数）',
          '分两行打印 hours 和 minutes（应输出 2 和 15，不要手算写死）',
        ],
        starterCode: [
          'total_minutes = 135',
          '# 用 // 和 % 算出 hours 和 minutes，再分两行打印',
          '',
        ].join('\n'),
        hints: [
          '1 小时是 60 分钟，用总分钟数整除 60 就能得到小时数：hours = total_minutes // 60',
          '用总分钟数对 60 取余，就能得到剩下的分钟数：minutes = total_minutes % 60',
          '最后分两行写 print(hours) 和 print(minutes)。',
        ],
        solution: [
          'total_minutes = 135',
          'hours = total_minutes // 60',
          'minutes = total_minutes % 60',
          'print(hours)',
          'print(minutes)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const ops = meta.binOps || [];
          const usedFloorAndMod = ops.includes('FloorDiv') && ops.includes('Mod');
          const vH = findVar(variables, 'hours');
          const vM = findVar(variables, 'minutes');
          const varsOk =
            vH && vH.value === '2' && vH.rawType === 'int' &&
            vM && vM.value === '15' && vM.rawType === 'int';
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '2' &&
            lines[1].trim() === '15';

          const checks = [
            {
              label: '真正使用了整除 (//) 和取余 (%) 运算符',
              passed: usedFloorAndMod,
              detail: usedFloorAndMod
                ? '检测到 // 和 % 运算，没有直接手算写死。'
                : '请使用 total_minutes // 60 和 total_minutes % 60 来计算，不要直接写 hours = 2。',
            },
            {
              label: '变量 hours 等于 2，minutes 等于 15',
              passed: Boolean(varsOk),
              detail: varsOk
                ? 'hours 和 minutes 的计算结果全部正确。'
                : `当前 hours=${vH ? vH.value : '未定义'}，minutes=${vM ? vM.value : '未定义'}。`,
            },
            {
              label: '终端分两行输出 2 和 15',
              passed: outOk,
              detail: outOk
                ? '输出结果完全正确（2 小时 15 分钟）。'
                : `当前输出为：${lines.join(' / ') || '（无输出）'}，预期应分两行输出 2 和 15。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后遇到分组、换算时间或判断奇偶数，都可以立刻想到 // 和 %。'
              : '还有一点小偏差，查看下面的具体提示：',
            checks,
          };
        },
      },
    },

    {
      id: '3-2',
      moduleId: 'module-3',
      code: '3.2',
      title: '用 f-string 优雅拼接文字与变量',
      coreConcept:
        '在引号前面紧贴着写一个小写字母 f，就能在文字里用花括号 {变量名} 直接把变量的值嵌进去，文字和数字都能自动拼好，读起来像填空题一样直观。',
      exampleCode: [
        'name = "小林"',
        'cups = 2',
        'price = 18',
        'print(f"{name}点了 {cups} 杯咖啡，一共 {cups * price} 元")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '把顾客名字 "小林" 存进变量 name。',
        },
        {
          line: 2,
          text: '把购买杯数 2 存进变量 cups。',
        },
        {
          line: 3,
          text: '把单价 18 存进变量 price。',
        },
        {
          line: 4,
          text: '引号前的 f 开启“填空模式”：电脑会自动把 {name}、{cups} 替换成盒子里的内容，甚至还能直接算出 {cups * price} 等于 36 填进去。',
        },
      ],
      tweakTask: {
        instruction:
          '把 name、cups 和 price 改成你自己想点单的数字并运行；接着故意删掉第 4 行引号前面的字母 f 再运行一次，看看输出变成什么样，最后把 f 加回来。',
        observeQuestion:
          '去掉引号前面的 f 后，花括号里的 {name} 为什么没有被替换成真正的人名？',
      },
      challenge: {
        title: '外卖取餐叫号通知',
        scenario:
          '下方已经准备好了三个变量：shop = "鲜果茶铺"、order_no = 108、item = "杨枝甘露"。请用一行 f-string 拼出并打印取餐通知：【鲜果茶铺】108号顾客，您的杨枝甘露已做好！',
        requirements: [
          '使用 f-string（即 f"..."）拼接三个变量',
          '不要把店名、号数、饮品名直接写死在文字里',
          '准确输出：【鲜果茶铺】108号顾客，您的杨枝甘露已做好！',
        ],
        starterCode: [
          'shop = "鲜果茶铺"',
          'order_no = 108',
          'item = "杨枝甘露"',
          '# 在下面用 f-string 打印取餐通知',
          '',
        ].join('\n'),
        hints: [
          '在 print() 括号里先写 f""，再把通知的固定文字放进去。',
          '把需要动态替换的三个地方分别写成 {shop}、{order_no}、{item}。',
          '完整写法：print(f"【{shop}】{order_no}号顾客，您的{item}已做好！")',
        ],
        solution: [
          'shop = "鲜果茶铺"',
          'order_no = 108',
          'item = "杨枝甘露"',
          'print(f"【{shop}】{order_no}号顾客，您的{item}已做好！")',
        ].join('\n'),
        validator: ({ code, lines, meta }) => {
          const hasF = Boolean(meta.hasFString);
          const usesAllVarsInBraces =
            code.includes('{shop}') && code.includes('{order_no}') && code.includes('{item}');
          const actual = (lines[0] || '').trim();
          const outOk =
            lines.length === 1 &&
            (actual === '【鲜果茶铺】108号顾客，您的杨枝甘露已做好！' ||
              actual === '【鲜果茶铺】108号顾客，您的杨枝甘露已做好!');

          const checks = [
            {
              label: '使用了 f-string (f"...") 语法',
              passed: hasF,
              detail: hasF
                ? '已检测到 f-string 模板。'
                : '没有检测到 f-string，请记得在引号前面加上小写字母 f。',
            },
            {
              label: '在花括号里动态嵌入了 {shop}、{order_no}、{item}',
              passed: usesAllVarsInBraces,
              detail: usesAllVarsInBraces
                ? '三个变量都已正确嵌入花括号中。'
                : '请把 {shop}、{order_no}、{item} 放进 f-string 的花括号里，不要直接把文字写死。',
            },
            {
              label: '输出完整的取餐通知句子',
              passed: outOk,
              detail: outOk
                ? '取餐通知一字不差！'
                : `当前输出为「${actual || '（空）'}」，请核对标点（【】、，、！）和空格是否与题目要求一致。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！f-string 是 Python 里最常用的句子拼接神器。'
              : '差一点就完美了，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '3-3',
      moduleId: 'module-3',
      code: '3.3',
      title: '类型转换 int() 与 str()（解决“文字不能加数字”的坑）',
      coreConcept:
        '文字和数字不能直接用 + 混着加。用 int() 能把纯数字文字转成整数用来算术（尤其在 input() 之后）；用 str() 能把数字转成文字，方便和其他文字用 + 拼成一句。',
      exampleCode: [
        'age_text = "18"',
        'age = int(age_text)',
        'next_age = age + 1',
        'msg = "明年我就 " + str(next_age) + " 岁了"',
        'print(msg)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '带引号的 "18" 是文字（str），就像 input() 收回来的内容一样，不能直接做数学加 1。',
        },
        {
          line: 2,
          text: '用 int() 把文字 "18" 转换成真正的整数 18，存进变量 age。',
        },
        {
          line: 3,
          text: '现在 age 是整数，可以正常加 1，算出 next_age 等于 19。',
        },
        {
          line: 4,
          text: '想用 + 把数字 19 和两边文字拼起来，必须先用 str(next_age) 把 19 转回文字 "19"，否则会报 TypeError。',
        },
        {
          line: 5,
          text: '打印拼好的完整句子「明年我就 19 岁了」。',
        },
      ],
      tweakTask: {
        instruction:
          '先点「单步跟踪」对比右侧监视器里 age_text（文字）和 age（整数）的类型变化；再试试把第 4 行的 str(next_age) 改成直接写 next_age 并运行，看看「报错人话翻译卡」怎么解释这个经典坑，然后改回来。',
        observeQuestion:
          '把 str(next_age) 去掉后为什么会触发 TypeError？什么时候该用 int()，什么时候该用 str()？',
      },
      challenge: {
        title: '快递加急运费计算器',
        scenario:
          '用 input() 接收用户输入的商品原价（文字），用 int() 把它转成整数后加上 12 元加急运费存进变量 total，再用 str(total) 和 + 号拼出并打印：「总费用：XX元」（例如输入 80 时输出「总费用：92元」）。',
        requirements: [
          '用 input() 接收商品原价',
          '用 int() 把输入转成整数并加 12，存入变量 total',
          '用 str() 把 total 转成文字并用 + 拼接打印「总费用：XX元」（系统会自动测试输入 80 和 100 两组数据）',
        ],
        starterCode: [
          '# 1. 用 input() 接收商品原价',
          '# 2. 用 int() 转成整数后 + 12 存入 total',
          '# 3. 用 str(total) 拼出“总费用：XX元”并打印',
          '',
        ].join('\n'),
        hints: [
          '第 1 步获取原价文字：price_text = input("请输入原价：")',
          '第 2 步转整数并加运费：total = int(price_text) + 12',
          '第 3 步转文字拼接并打印：print("总费用：" + str(total) + "元")',
        ],
        solution: [
          'price_text = input("请输入原价：")',
          'total = int(price_text) + 12',
          'print("总费用：" + str(total) + "元")',
        ].join('\n'),
        testInputsList: [
          { label: '测试原价 80 元', inputs: ['80'] },
          { label: '测试原价 100 元', inputs: ['100'] },
        ],
        validator: ({ meta, runs }) => {
          const calls = meta.callNames || [];
          const usedInput = (meta.inputCalls || 0) >= 1;
          const usedInt = calls.includes('int');
          const usedStr = calls.includes('str');

          const expectedMap = {
            '80': '总费用：92元',
            '100': '总费用：112元',
          };

          const runResults = (runs || []).map((r) => {
            const inp = r.inputs[0];
            const expected = expectedMap[inp];
            const expectedAlt = expected.replace('：', ':');
            const actual = ((r.printLines || [])[0] || '').trim();
            const ok = (r.printLines || []).length === 1 && (actual === expected || actual === expectedAlt);
            return { label: r.label, expected, actual, ok };
          });

          const checks = [
            {
              label: '使用 input() 接收原价，并用 int() 转成整数做加法',
              passed: usedInput && usedInt,
              detail:
                usedInput && usedInt
                  ? '已检测到 input() 与 int() 类型转换。'
                  : '请先用 input() 读取价格，再用 int(...) 把它转成整数后再加 12。',
            },
            {
              label: '使用 str() 把计算结果转回文字进行拼接',
              passed: usedStr,
              detail: usedStr
                ? '已检测到 str() 转换。'
                : '本节练习重点是 str()，请用 "总费用：" + str(total) + "元" 来拼接输出。',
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
              ? '恭喜通关模块 3！你已经彻底打通了算术运算、f-string 与类型转换三大基本功。'
              : '还差一点点，对照下面检查项微调后再提交：',
            checks,
          };
        },
      },
    },
  ],
};
