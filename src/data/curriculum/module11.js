/**
 * 模块 11：让程序不崩溃 & 借用标准库（11.1 – 11.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module11 = {
  id: 'module-11',
  order: 11,
  title: '模块 11：让程序不崩溃 & 借用标准库',
  summary: '掌握 try/except 优雅拦截异常、import 使用 math/random 标准库，以及 json 数据互转。',
  lessons: [
    {
      id: '11-1',
      moduleId: 'module-11',
      code: '11.1',
      title: 'try / except 捕获异常（让程序遇错不崩溃）',
      coreConcept:
        '把可能出错的代码放进 try: 里；万一真的报错，程序不会直接红字崩溃，而是自动跳进对应的 except 错误类型: 执行备用提示，然后继续把后面的代码跑完。',
      exampleCode: [
        'text = "abc"',
        'try:',
        '    num = int(text)',
        '    print(f"转换成功：{num}")',
        'except ValueError:',
        '    print("输入的不是纯数字，已安全拦截！")',
        'print("程序继续正常运行")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '模拟用户输入了一段非数字文字 "abc"。',
        },
        {
          line: 2,
          text: 'try: 表示“下面缩进的代码可能会出意外，请帮我盯着点”。',
        },
        {
          line: 3,
          text: '尝试把 "abc" 转成整数：这里会立刻触发 ValueError，并跳过第 4 行直接去找 except。',
        },
        {
          line: 4,
          text: '只有第 3 行转换成功时才会执行这一行；本例中被跳过。',
        },
        {
          line: 5,
          text: '精准接住 ValueError（数值转换失败），防止程序崩溃中断。',
        },
        {
          line: 6,
          text: '给用户打印一句友好的中文提醒，代替冰冷报错。',
        },
        {
          line: 7,
          text: '因为错误已被安全拦截，后面的代码照常继续运行！',
        },
      ],
      tweakTask: {
        instruction:
          '先点击「单步跟踪」看第 3 行出错后如何直接跳进第 6 行；接着把第 1 行的 "abc" 改成 "42" 再运行一次，观察第 6 行还会不会执行。',
        observeQuestion:
          '为什么把错误关进 try / except 后，第 7 行的「程序继续正常运行」依然会被打印出来？',
      },
      challenge: {
        title: '防崩溃聚餐 AA 制计算器',
        scenario:
          '一顿聚餐共 120 元，用 input() 读取参与人数并用 int() 转整数、用 120 // people 算人均。请用 try / except 保护它：① 正常人数（如 4）打印「每人应付：30元」；② 输入非数字（ValueError）打印「请输入数字人数」；③ 输入 0（ZeroDivisionError）打印「人数不能为 0」。',
        requirements: [
          '使用 try 块包裹 int(input(...)) 和 120 // people',
          '分别使用 except ValueError: 和 except ZeroDivisionError: 拦截两类错误',
          '系统会自动用 "4"、"abc"、"0" 三组输入测试所有分支',
        ],
        starterCode: [
          'try:',
          '    people = int(input("请输入聚餐人数："))',
          '    per_person = 120 // people',
          '    print(f"每人应付：{per_person}元")',
          '# 在下面补全两个 except 分支，分别拦截 ValueError 和 ZeroDivisionError',
          '',
        ].join('\n'),
        hints: [
          '在 try 块外面顶格写：except ValueError:，下一行缩进写 print("请输入数字人数")。',
          '再另起一行顶格写：except ZeroDivisionError:，下一行缩进写 print("人数不能为 0")。',
          '注意两个错误名大小写必须完全准确：ValueError 和 ZeroDivisionError。',
        ],
        solution: [
          'try:',
          '    people = int(input("请输入聚餐人数："))',
          '    per_person = 120 // people',
          '    print(f"每人应付：{per_person}元")',
          'except ValueError:',
          '    print("请输入数字人数")',
          'except ZeroDivisionError:',
          '    print("人数不能为 0")',
        ].join('\n'),
        testInputsList: [
          { label: '正常输入 4 人', inputs: ['4'] },
          { label: '异常输入文字 abc', inputs: ['abc'] },
          { label: '异常输入人数 0', inputs: ['0'] },
        ],
        validator: ({ meta, runs }) => {
          const excTypes = meta.exceptTypes || [];
          const hasTryAndBoth =
            Boolean(meta.hasTry) &&
            excTypes.includes('ValueError') &&
            excTypes.includes('ZeroDivisionError');
          const expectedByRun = ['每人应付：30元', '请输入数字人数', '人数不能为 0'];

          const runResults = (runs || []).map((r, idx) => {
            const expected = expectedByRun[idx];
            const actual = ((r.printLines || [])[0] || '').trim();
            const ok =
              (r.printLines || []).length === 1 &&
              (actual === expected || actual === expected.replace('：', ':'));
            return { label: r.label, expected, actual, ok };
          });

          const checks = [
            {
              label: '使用 try 并精准捕获 ValueError 与 ZeroDivisionError',
              passed: hasTryAndBoth,
              detail: hasTryAndBoth
                ? '已检测到完整的 try / except ValueError / except ZeroDivisionError 结构。'
                : `当前捕获到的异常类型：${excTypes.join(', ') || '无'}，请同时捕获 ValueError 和 ZeroDivisionError。`,
            },
            ...runResults.map((r) => ({
              label: `${r.label} → 应输出「${r.expected}」`,
              passed: r.ok,
              detail: r.ok
                ? `成功输出：${r.actual}`
                : `当前输出为「${r.actual || '（空）'}」，预期为「${r.expected}」。`,
            })),
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！加上 try / except 防护罩后，再刁钻的用户输入也弄不崩你的程序了。'
              : '还有场景没通过，对照下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '11-2',
      moduleId: 'module-11',
      code: '11.2',
      title: '导入工具箱 import（实操标准库 math 与 random）',
      coreConcept:
        'Python 内置了大量现成的「标准工具箱」（模块），写 import 模块名 借进来就能直接用。比如 math 擅长向上/向下取整与开方，random 擅长抽签和生成随机数。',
      exampleCode: [
        'import math',
        'import random',
        '',
        'print(math.ceil(4.2))',
        'print(math.sqrt(16))',
        'lucky = random.choice(["奶茶", "咖啡", "果汁"])',
        'print(f"今天抽中：{lucky}")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '导入数学工具箱 math，之后就能用 math.xxx 调用里面的数学功能。',
        },
        {
          line: 2,
          text: '导入随机工具箱 random，用来做抽奖、掷骰子等随机操作。',
        },
        {
          line: 3,
          text: '空行分隔导入区与业务代码。',
        },
        {
          line: 4,
          text: 'math.ceil(4.2) 向上取整（天花板），只要有小数点就进 1，输出 5。',
        },
        {
          line: 5,
          text: 'math.sqrt(16) 计算平方根，输出 4.0。',
        },
        {
          line: 6,
          text: 'random.choice(列表) 从列表中随机挑出 1 项存入 lucky。',
        },
        {
          line: 7,
          text: '打印今天随机抽中的饮品，多点几次「运行代码」会看到不同结果。',
        },
      ],
      tweakTask: {
        instruction:
          '连续点击 3 次「运行代码」，看看第 7 行抽中的饮品怎么变；再把第 4 行的 math.ceil(4.2) 改成 math.floor(4.9)（向下取整）运行对比。',
        observeQuestion:
          '同样面对小数，math.ceil(4.2) 和 math.floor(4.9) 的结果分别是什么？实际生活中哪些场景需要向上取整？',
      },
      challenge: {
        title: '团建包车数量与随机抽领队',
        scenario:
          '25 名同学去团建，每辆车最多坐 4 人。请导入 math 和 random：① 用 math.ceil(25 / 4) 向上取整算出最少需要几辆车存入 cars 并打印；② 从 members = ["小王", "小李", "小张"] 中用 random.choice(members) 随机抽一位领队存入 leader 并打印。',
        requirements: [
          '导入标准库 math 和 random',
          '使用 math.ceil(25 / 4) 计算 cars 并打印（第 1 行输出 7）',
          '使用 random.choice(members) 随机抽取 leader 并打印（第 2 行输出 3 位成员之一）',
        ],
        starterCode: [
          '# 1. 导入 math 和 random 模块',
          'members = ["小王", "小李", "小张"]',
          '# 2. 用 math.ceil() 算 25 人坐 4 座车需要几辆存入 cars 并打印',
          '# 3. 用 random.choice() 抽领队存入 leader 并打印',
          '',
        ].join('\n'),
        hints: [
          '顶部先写两行导入：import math 和 import random。',
          '算车数：cars = math.ceil(25 / 4)，然后 print(cars)。',
          '抽领队：leader = random.choice(members)，然后 print(leader)。',
        ],
        solution: [
          'import math',
          'import random',
          'members = ["小王", "小李", "小张"]',
          'cars = math.ceil(25 / 4)',
          'leader = random.choice(members)',
          'print(cars)',
          'print(leader)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const imports = meta.imports || [];
          const calls = meta.callNames || [];
          const importedBoth = imports.includes('math') && imports.includes('random');
          const calledBoth = calls.includes('ceil') && calls.includes('choice');
          const line1Ok = (lines[0] || '').trim() === '7';
          const allowedLeaders = ['小王', '小李', '小张'];
          const line2Ok = lines.length === 2 && allowedLeaders.includes((lines[1] || '').trim());

          const checks = [
            {
              label: '正确导入了 math 与 random 两个标准库',
              passed: importedBoth,
              detail: importedBoth
                ? '已检测到 math 和 random 导入。'
                : `当前已导入：${imports.join(', ') || '无'}，请使用 import math 和 import random。`,
            },
            {
              label: '调用了 ceil() 向上取整与 choice() 随机抽签',
              passed: calledBoth,
              detail: calledBoth
                ? '检测到 math.ceil() 与 random.choice() 调用。'
                : '请使用 math.ceil(25 / 4) 和 random.choice(members)，不要直接手写结果。',
            },
            {
              label: '第 1 行输出车辆数 7，第 2 行输出随机抽中的领队姓名',
              passed: line1Ok && line2Ok,
              detail:
                line1Ok && line2Ok
                  ? `计算准确（7 辆车），本次抽中领队：${lines[1].trim()}！`
                  : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！学会借用标准库，很多复杂功能一行代码就能直接拿下。'
              : '还有一点小偏差，对照下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '11-3',
      moduleId: 'module-11',
      code: '11.3',
      title: '用 json 处理结构化数据（字典与 JSON 文本互转）',
      coreConcept:
        '网页、App 和服务器之间交换数据最通用的格式叫 JSON 文本。导入内置 json 库后，json.loads(文字) 把 JSON 文本变成 Python 字典，json.dumps(字典) 则把字典重新打包成 JSON 文本。',
      exampleCode: [
        'import json',
        '',
        'raw = \'{"city": "上海", "temp": 23}\'',
        'data = json.loads(raw)',
        'print(data["city"])',
        'text = json.dumps(data, ensure_ascii=False)',
        'print(text)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '导入 Python 内置的 json 标准库。',
        },
        {
          line: 2,
          text: '空行分隔。',
        },
        {
          line: 3,
          text: '一段标准的 JSON 字符串（外层用单引号，里面键和文字必须用双引号）。',
        },
        {
          line: 4,
          text: 'json.loads(raw) 把 JSON 文字“解包”成真正的 Python 字典 data。',
        },
        {
          line: 5,
          text: '解包成字典后，就能用 data["city"] 轻松读出 "上海"。',
        },
        {
          line: 6,
          text: 'json.dumps() 把字典重新“打包”回 JSON 文本；加 ensure_ascii=False 让中文原样显示而不变成乱码编码。',
        },
        {
          line: 7,
          text: '打印打包好的 JSON 字符串，随时可以发给其他系统。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察右侧变量监视器：raw（文字 str）如何在第 4 行变成 data（字典 dict），又在第 6 行变回 text（文字 str）；也可以试试把第 6 行的 ensure_ascii=False 删掉看看中文变成什么样，再恢复回来。',
        observeQuestion:
          '同样看起来像 {"city": "上海"}，raw（文字）和 data（字典）在使用上有什么区别？',
      },
      challenge: {
        title: '解析订单 JSON 并更新付款状态',
        scenario:
          '收到接口传来的订单文本 order_json = \'{"item": "机械键盘", "price": 299}\'。请导入 json：① 用 json.loads(order_json) 解析成字典 order；② 往 order 新增 "paid": True；③ 第 1 行打印 order["item"]，第 2 行用 json.dumps(order, ensure_ascii=False) 打包成 new_json 并打印。',
        requirements: [
          '导入 json 并使用 json.loads() 与 json.dumps()',
          '向解析后的字典 order 添加键值对 "paid": True',
          '第 1 行输出「机械键盘」，第 2 行输出包含 paid: true 的合法 JSON 文本',
        ],
        starterCode: [
          'import json',
          'order_json = \'{"item": "机械键盘", "price": 299}\'',
          '# 1. 用 json.loads() 解析成字典 order，并添加 "paid": True',
          '# 2. 第 1 行打印 order["item"]',
          '# 3. 第 2 行用 json.dumps(..., ensure_ascii=False) 打包并打印',
          '',
        ].join('\n'),
        hints: [
          '解包并添加付款状态：order = json.loads(order_json) 以及 order["paid"] = True。',
          '第 1 行输出商品名：print(order["item"])。',
          '打包并输出：new_json = json.dumps(order, ensure_ascii=False) 和 print(new_json)。',
        ],
        solution: [
          'import json',
          'order_json = \'{"item": "机械键盘", "price": 299}\'',
          'order = json.loads(order_json)',
          'order["paid"] = True',
          'print(order["item"])',
          'new_json = json.dumps(order, ensure_ascii=False)',
          'print(new_json)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const imports = meta.imports || [];
          const calls = meta.callNames || [];
          const usedJson =
            imports.includes('json') && calls.includes('loads') && calls.includes('dumps');
          const vOrder = findVar(variables, 'order');
          const orderOk = vOrder && vOrder.rawType === 'dict';

          const line1Ok = (lines[0] || '').trim() === '机械键盘';
          let parsedLine2 = null;
          let line2Ok = false;
          try {
            parsedLine2 = JSON.parse((lines[1] || '').trim());
            line2Ok =
              lines.length === 2 &&
              parsedLine2.item === '机械键盘' &&
              parsedLine2.price === 299 &&
              parsedLine2.paid === true;
          } catch {
            line2Ok = false;
          }

          const checks = [
            {
              label: '导入 json 并使用 json.loads() 与 json.dumps()',
              passed: usedJson && Boolean(orderOk),
              detail:
                usedJson && orderOk
                  ? '已检测到完整的 JSON 解析与序列化流程。'
                  : '请使用 json.loads(order_json) 解析为字典 order，再用 json.dumps(...) 打包。',
            },
            {
              label: '第 1 行正确读出商品名「机械键盘」',
              passed: line1Ok,
              detail: line1Ok
                ? '第 1 行输出准确。'
                : `当前第 1 行输出为「${lines[0] ?? '（空）'}」。`,
            },
            {
              label: '第 2 行输出包含 "paid": true 的合法 JSON 文本',
              passed: line2Ok,
              detail: line2Ok
                ? 'JSON 结构校验通过（注意 Python 的 True 在 JSON 里自动变成了小写 true）！'
                : `当前第 2 行输出为「${lines[1] ?? '（空）'}」，请确认新增了 order["paid"] = True 并用 json.dumps(order, ensure_ascii=False) 输出。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 11！你已经具备异常处理与调用 Python 标准库的实战能力。'
              : '离通过只差一步，按下面提示检查一下：',
            checks,
          };
        },
      },
    },
  ],
};
