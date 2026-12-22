/**
 * 模块 8：字典与集合（更聪明的收纳方式）（8.1 – 8.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module8 = {
  id: 'module-8',
  order: 8,
  title: '模块 8：字典与集合（更聪明的收纳方式）',
  summary: '掌握键值对字典 dict、安全读取 .get() 与遍历，以及不可变元组与去重集合。',
  lessons: [
    {
      id: '8-1',
      moduleId: 'module-8',
      code: '8.1',
      title: '字典 dict 入门（用名字找数据，而不是靠编号猜）',
      coreConcept:
        '列表靠数字编号找东西，字典则靠“名字（键）”找“内容（值）”。用花括号 {键: 值} 创建字典，取值时写 字典[键]，就像查通讯录一样，不用死记第 0 项是什么。',
      exampleCode: [
        'user = {',
        '    "name": "小周",',
        '    "age": 22,',
        '    "city": "成都"',
        '}',
        'print(user["name"])',
        'print(user["city"])',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '用英文左花括号 { 开始创建一个字典变量 user。',
        },
        {
          line: 2,
          text: '第一条记录：键是 "name"，值是 "小周"，中间用英文冒号隔开，行尾用英文逗号分隔下一条。',
        },
        {
          line: 3,
          text: '第二条记录：键 "age" 对应整数值 22。字典里的值可以是文字、数字甚至列表。',
        },
        {
          line: 4,
          text: '第三条记录：键 "city" 对应 "成都"。',
        },
        {
          line: 5,
          text: '英文右花括号 } 表示字典定义结束。',
        },
        {
          line: 6,
          text: '通过键名 "name" 精准取出对应的值 "小周" 并打印。',
        },
        {
          line: 7,
          text: '通过键名 "city" 取出 "成都" 并打印。',
        },
      ],
      tweakTask: {
        instruction:
          '把 "成都" 改成你喜欢的城市运行一次；接着试试在第 8 行加一句 print(user["phone"]) 体验右侧「报错人话翻译卡」对 KeyError 的诊断，看完后把这行删掉。',
        observeQuestion:
          '相比列表 ["小周", 22, "成都"]，用字典存放用户信息最大的好处是什么？直接查一个不存在的键会发生什么？',
      },
      challenge: {
        title: '制作商品价签字典',
        scenario:
          '请创建一个名为 product 的字典，包含 3 组键值对："title" 为 "保温杯"、"price" 为整数 89、"stock" 为整数 15；然后分两行分别打印 product["title"] 和 product["price"]。',
        requirements: [
          '创建字典变量 product，包含 "title"、"price"、"stock" 三个键',
          '"title" 对应 "保温杯"，"price" 对应 89，"stock" 对应 15',
          '分两行输出 保温杯 和 89',
        ],
        starterCode: [
          '# 1. 创建包含 title、price、stock 的字典 product',
          '# 2. 分别打印 product["title"] 和 product["price"]',
          '',
        ].join('\n'),
        hints: [
          '字典写法：product = {"title": "保温杯", "price": 89, "stock": 15}',
          '注意每个键都是英文双引号字符串，数字 89 和 15 不要加引号。',
          '取值打印：print(product["title"]) 和 print(product["price"])。',
        ],
        solution: [
          'product = {',
          '    "title": "保温杯",',
          '    "price": 89,',
          '    "stock": 15',
          '}',
          'print(product["title"])',
          'print(product["price"])',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasDict = Boolean(meta.hasDict);
          const vProd = findVar(variables, 'product');
          const dictOk =
            vProd &&
            vProd.rawType === 'dict' &&
            vProd.value.includes("'title': '保温杯'") &&
            vProd.value.includes("'price': 89") &&
            vProd.value.includes("'stock': 15");
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '保温杯' &&
            lines[1].trim() === '89';

          const checks = [
            {
              label: '创建了字典变量 product',
              passed: hasDict && Boolean(vProd && vProd.rawType === 'dict'),
              detail:
                hasDict && vProd?.rawType === 'dict'
                  ? '已检测到字典变量 product。'
                  : '请用花括号 { } 创建字典并赋值给变量 product。',
            },
            {
              label: '包含正确的 title / price / stock 三组键值',
              passed: Boolean(dictOk),
              detail: dictOk
                ? '三组键值对全部准确无误。'
                : `当前 product=${vProd ? vProd.value : '未定义'}，请检查键名与数值类型。`,
            },
            {
              label: '分两行输出「保温杯」和「89」',
              passed: outOk,
              detail: outOk
                ? '终端输出准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后只要遇到“有属性名字的对象数据”，第一反应就可以用字典。'
              : '还有几处没对上，对照下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '8-2',
      moduleId: 'module-8',
      code: '8.2',
      title: '字典的增删改与安全读取（.get() 与 .items() 遍历）',
      coreConcept:
        '写 d[键] = 值 可以往字典新增或修改数据；不确定键存不存在时，用 d.get(键, 默认值) 读取不会报错；用 for k, v in d.items(): 可以一次成对遍历所有键和值。',
      exampleCode: [
        'scores = {"语文": 88, "数学": 92}',
        'scores["英语"] = 95',
        'scores["语文"] = 90',
        'print(scores.get("物理", "未选修"))',
        'for subject, num in scores.items():',
        '    print(f"{subject}：{num}分")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '创建初始成绩字典，包含语文和数学两门课。',
        },
        {
          line: 2,
          text: '原本没有 "英语" 这个键，赋值后自动新增一条记录 "英语": 95。',
        },
        {
          line: 3,
          text: '"语文" 已经存在，再次赋值会把原来的 88 覆盖更新成 90。',
        },
        {
          line: 4,
          text: '用 .get() 查找 "物理"：找不到时不会报 KeyError，而是安全返回备用的 "未选修"。',
        },
        {
          line: 5,
          text: 'scores.items() 会把字典里每一对（键, 值）成对吐出来，分别装进 subject 和 num。',
        },
        {
          line: 6,
          text: '每轮循环打印一门课的成绩。',
        },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」观察右侧监视器中 scores 字典在第 2、3 行的变化；再把第 4 行的 "物理" 改成 "数学" 运行一次，看 .get() 返回什么。',
        observeQuestion:
          '当键存在时，.get("数学", "未选修") 为什么没有返回 "未选修"？',
      },
      challenge: {
        title: '小卖部饮料库存盘点',
        scenario:
          '初始库存 stock = {"可乐": 5, "雪碧": 3}。请完成 3 步：① 新增 "矿泉水": 10，并把 "可乐" 改成 8；② 用 stock.get("橙汁", 0) 查询并打印结果；③ 用 for name, count in stock.items(): 逐行打印「XX剩Y瓶」。',
        requirements: [
          '往 stock 新增 "矿泉水": 10，并将 "可乐" 更新为 8',
          '调用 stock.get("橙汁", 0) 并打印（第 1 行输出 0）',
          '使用 for ... in stock.items(): 遍历并依次打印：可乐剩8瓶、雪碧剩3瓶、矿泉水剩10瓶',
        ],
        starterCode: [
          'stock = {"可乐": 5, "雪碧": 3}',
          '# 1. 新增 "矿泉水": 10，修改 "可乐" 为 8',
          '# 2. 用 .get() 安全读取 "橙汁"（默认 0）并打印',
          '# 3. 用 .items() 遍历并打印“XX剩Y瓶”',
          '',
        ].join('\n'),
        hints: [
          '新增和修改：stock["矿泉水"] = 10 以及 stock["可乐"] = 8。',
          '安全读取：print(stock.get("橙汁", 0))。',
          '成对遍历：for name, count in stock.items(): 缩进写 print(f"{name}剩{count}瓶")。',
        ],
        solution: [
          'stock = {"可乐": 5, "雪碧": 3}',
          'stock["矿泉水"] = 10',
          'stock["可乐"] = 8',
          'print(stock.get("橙汁", 0))',
          'for name, count in stock.items():',
          '    print(f"{name}剩{count}瓶")',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedApis = calls.includes('get') && calls.includes('items') && Boolean(meta.hasFor);
          const vStock = findVar(variables, 'stock');
          const stockOk =
            vStock &&
            vStock.rawType === 'dict' &&
            vStock.value.includes("'可乐': 8") &&
            vStock.value.includes("'雪碧': 3") &&
            vStock.value.includes("'矿泉水': 10");
          const expected = ['0', '可乐剩8瓶', '雪碧剩3瓶', '矿泉水剩10瓶'];
          const outOk =
            lines.length === 4 &&
            expected.every((exp, idx) => (lines[idx] || '').trim() === exp);

          const checks = [
            {
              label: '使用 .get() 安全读取，并用 for + .items() 遍历字典',
              passed: usedApis,
              detail: usedApis
                ? '已检测到 .get()、for 与 .items() 的完整用法。'
                : '请确保同时使用了 stock.get(...) 与 for ... in stock.items():。',
            },
            {
              label: '字典 stock 已正确更新为 可乐:8、雪碧:3、矿泉水:10',
              passed: Boolean(stockOk),
              detail: stockOk
                ? '库存字典更新完全正确。'
                : `当前 stock=${vStock ? vStock.value : '未定义'}。`,
            },
            {
              label: '准确输出 4 行盘点结果',
              passed: outOk,
              detail: outOk
                ? '4 行盘点输出一字不差！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！.get() 和 .items() 是写项目时最常用、最省心的字典技巧。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '8-3',
      moduleId: 'module-8',
      code: '8.3',
      title: '元组 tuple 与集合 set（不可变数据与一键去重）',
      coreConcept:
        '用小括号 () 建的元组像“上了锁的列表”，建好就不能改，适合放固定配置或坐标；用 set() 建的集合天生不存重复元素，把列表扔进 set() 就能一键去重。',
      exampleCode: [
        'point = (120, 30)',
        'print(point[0])',
        'names = ["小明", "小红", "小明", "阿强", "小红"]',
        'unique_names = set(names)',
        'print(len(unique_names))',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '用小括号 () 创建一个元组 point 存经纬度坐标，防止后面代码不小心改坏它。',
        },
        {
          line: 2,
          text: '元组和列表一样，可以用编号 [0] 正常读取里面的数据，输出 120。',
        },
        {
          line: 3,
          text: '一个带有重复名字的签到列表，一共有 5 条记录。',
        },
        {
          line: 4,
          text: '用 set(names) 把列表转成集合，重复出现的 "小明" 和 "小红" 会被自动去掉，只保留 3 个不重复的人名。',
        },
        {
          line: 5,
          text: '用 len(unique_names) 数出去重后的实际人数，输出 3。',
        },
      ],
      tweakTask: {
        instruction:
          '试试在第 2 行后面加一句 point[0] = 200 并点「运行代码」，看看「报错人话翻译卡」怎么提醒元组不能修改，看完把那行删掉；再往 names 里多加一个 "小明"，观察去重后的长度变不变。',
        observeQuestion:
          '什么场景该用元组 () 而不是列表 []？为什么 set() 可以帮我们瞬间完成去重？',
      },
      challenge: {
        title: '活动场地配置与签到去重',
        scenario:
          '签到表 sign_ins = ["张三", "李四", "张三", "王五", "李四", "赵六"] 里有重复刷卡记录。请：① 创建元组 location = ("一楼大厅", 101) 保存固定场地信息；② 用 set(sign_ins) 去重存入 unique_guests；③ 第 1 行打印 location[0]，第 2 行打印 len(unique_guests)。',
        requirements: [
          '用小括号创建元组 location = ("一楼大厅", 101)',
          '用 set(sign_ins) 去重并存入变量 unique_guests',
          '第 1 行输出「一楼大厅」，第 2 行输出实际到场人数 4',
        ],
        starterCode: [
          'sign_ins = ["张三", "李四", "张三", "王五", "李四", "赵六"]',
          '# 1. 创建元组 location = ("一楼大厅", 101)',
          '# 2. 用 set() 给 sign_ins 去重存入 unique_guests',
          '# 3. 分两行打印 location[0] 和 len(unique_guests)',
          '',
        ].join('\n'),
        hints: [
          '创建不可变元组用小括号：location = ("一楼大厅", 101)',
          '一键去重：unique_guests = set(sign_ins)',
          '最后写 print(location[0]) 和 print(len(unique_guests))。',
        ],
        solution: [
          'sign_ins = ["张三", "李四", "张三", "王五", "李四", "赵六"]',
          'location = ("一楼大厅", 101)',
          'unique_guests = set(sign_ins)',
          'print(location[0])',
          'print(len(unique_guests))',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const hasTuple = Boolean(meta.hasTuple);
          const usedSetLen = calls.includes('set') && calls.includes('len');
          const vLoc = findVar(variables, 'location');
          const vGuests = findVar(variables, 'unique_guests');
          const varsOk =
            vLoc && vLoc.rawType === 'tuple' && vLoc.value === "('一楼大厅', 101)" &&
            vGuests && vGuests.rawType === 'set';
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '一楼大厅' &&
            lines[1].trim() === '4';

          const checks = [
            {
              label: '使用小括号创建元组 location = ("一楼大厅", 101)',
              passed: hasTuple && Boolean(vLoc && vLoc.rawType === 'tuple'),
              detail:
                vLoc?.rawType === 'tuple'
                  ? 'location 已正确创建为元组 (tuple)。'
                  : `当前 location=${vLoc ? `${vLoc.value}(${vLoc.rawType})` : '未定义'}，请用小括号 () 创建元组。`,
            },
            {
              label: '使用 set() 去重并存入集合 unique_guests，再用 len() 统计人数',
              passed: usedSetLen && Boolean(vGuests && vGuests.rawType === 'set'),
              detail:
                usedSetLen && vGuests?.rawType === 'set'
                  ? '已检测到 set() 去重与 len() 统计。'
                  : '请用 unique_guests = set(sign_ins) 去重并用 len(unique_guests) 计算人数。',
            },
            {
              label: '分两行输出「一楼大厅」和「4」',
              passed: outOk,
              detail: outOk
                ? '输出结果完全正确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 8！列表、字典、元组、集合四大 Python 容器你已全部拿下。'
              : '还有几处没对上，对照下面提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
