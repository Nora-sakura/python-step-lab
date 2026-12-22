/**
 * 模块 17：面向对象进阶与代码健壮性（17.1 – 17.3）
 * 进阶课程约束：coreConcept ≤ 160 字，exampleCode ≤ 15 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

function getObjectAttr(varItem, key) {
  const attrs = varItem?.objectMeta?.attrs || [];
  return attrs.find((a) => a.key === key) || null;
}

export const module17 = {
  id: 'module-17',
  order: 17,
  title: '模块 17：面向对象进阶与代码健壮性',
  summary: '掌握魔术方法 __str__/__len__、用 super() 规范扩展父类，以及 raise 主动抛错与 finally 收尾。',
  lessons: [
    {
      id: '17-1',
      moduleId: 'module-17',
      code: '17.1',
      title: '魔术方法 __str__ 与 __len__（让对象更懂 Python）',
      coreConcept:
        '在类里写上两边带双下划线的魔术方法，就能让自定义对象接入 Python 内置命令：写了 __str__(self)，print(对象) 会输出你返回的易读说明；写了 __len__(self)，就能直接用 len(对象) 查数量。',
      exampleCode: [
        'class Playlist:',
        '    def __init__(self, title, songs):',
        '        self.title = title',
        '        self.songs = songs',
        '',
        '    def __str__(self):',
        '        return f"歌单《{self.title}》（共 {len(self.songs)} 首）"',
        '',
        '    def __len__(self):',
        '        return len(self.songs)',
        '',
        'p = Playlist("跑步精选", ["起风了", "夜曲", "晴天"])',
        'print(p)',
        'print(len(p))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义一个歌单类 Playlist。' },
        { line: 2, text: '初始化歌单标题与歌曲列表。' },
        { line: 3, text: '保存歌单名字。' },
        { line: 4, text: '保存歌曲列表。' },
        { line: 5, text: '空行分隔方法。' },
        { line: 6, text: '魔术方法 __str__：每当有人执行 print(p) 或 str(p) 时，Python 会自动调用它。' },
        { line: 7, text: '返回一段清晰易懂的文字说明，代替默认看不懂的对象地址。' },
        { line: 8, text: '空行分隔方法。' },
        { line: 9, text: '魔术方法 __len__：每当有人执行 len(p) 时，Python 会自动调用它。' },
        { line: 10, text: '返回内部歌曲列表的实际长度。' },
        { line: 11, text: '空行分隔定义与使用。' },
        { line: 12, text: '创建一个装有 3 首歌的歌单对象 p。' },
        { line: 13, text: '直接 print(p)，自动触发 __str__ 打印「歌单《跑步精选》（共 3 首）」。' },
        { line: 14, text: '直接 len(p)，自动触发 __len__ 输出 3。' },
      ],
      tweakTask: {
        instruction:
          '试试把第 6–7 行的 __str__ 方法前面加上 # 暂时注释掉，再点击「运行代码」，看看没有 __str__ 时 print(p) 会输出什么；看完把 # 去掉恢复。',
        observeQuestion:
          '为什么我们明明没有手写 p.__str__()，直接写 print(p) 却自动执行了第 7 行？',
      },
      challenge: {
        title: '会自我介绍的购物车类 Cart',
        scenario:
          '请定义类 Cart：__init__(self, items) 保存 self.items；实现 __len__(self) 返回商品件数；实现 __str__(self) 返回 f"购物车（共 {len(self.items)} 件）"。然后创建 c = Cart(["牛奶", "鸡蛋", "吐司", "咖啡"])，分两行执行 print(c) 和 print(len(c))。',
        requirements: [
          '在 Cart 类中实现 __init__、__str__ 和 __len__ 三个魔术方法',
          '创建对象 c = Cart(["牛奶", "鸡蛋", "吐司", "咖啡"])',
          '第 1 行输出「购物车（共 4 件）」，第 2 行输出 4',
        ],
        starterCode: [
          'class Cart:',
          '    def __init__(self, items):',
          '        self.items = items',
          '    # 在下面补充 __str__ 和 __len__ 两个魔术方法',
          '',
          '# 创建 c = Cart(["牛奶", "鸡蛋", "吐司", "咖啡"]) 并打印 c 和 len(c)',
          '',
        ].join('\n'),
        hints: [
          '__str__ 写法：def __str__(self): 缩进写 return f"购物车（共 {len(self.items)} 件）"。',
          '__len__ 写法：def __len__(self): 缩进写 return len(self.items)。',
          '类外面写 c = Cart(["牛奶", "鸡蛋", "吐司", "咖啡"])，再 print(c) 和 print(len(c))。',
        ],
        solution: [
          'class Cart:',
          '    def __init__(self, items):',
          '        self.items = items',
          '    def __str__(self):',
          '        return f"购物车（共 {len(self.items)} 件）"',
          '    def __len__(self):',
          '        return len(self.items)',
          '',
          'c = Cart(["牛奶", "鸡蛋", "吐司", "咖啡"])',
          'print(c)',
          'print(len(c))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const hasCart = (meta.classDefs || []).some((c) => c.name === 'Cart');
          const methods = meta.methodDefs || [];
          const hasMagic = methods.includes('__str__') && methods.includes('__len__');
          const outOk =
            lines.length === 2 &&
            (lines[0].trim() === '购物车（共 4 件）' || lines[0].trim() === '购物车(共 4 件)') &&
            lines[1].trim() === '4';

          const checks = [
            {
              label: '在 Cart 类中定义了 __str__ 和 __len__ 魔术方法',
              passed: hasCart && hasMagic,
              detail:
                hasCart && hasMagic
                  ? '已检测到 Cart 类的 __str__ 与 __len__ 实现。'
                  : '请在 Cart 类中同时实现 def __str__(self): 和 def __len__(self):。',
            },
            {
              label: 'print(c) 输出「购物车（共 4 件）」，len(c) 输出 4',
              passed: outOk,
              detail: outOk
                ? '两个魔术方法全部触发成功！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！魔术方法能让你的自定义对象像内置列表一样优雅好用。'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '17-2',
      moduleId: 'module-17',
      code: '17.2',
      title: '用 super() 规范扩展父类（复用父类初始化）',
      coreConcept:
        '当子类除了继承父类的属性，还要多加自己的专属属性时，不必把父类的 self.xxx = ... 重抄一遍：在子类 __init__ 里先写 super().__init__(...) 请父类干完老活，再接着补写新属性。',
      exampleCode: [
        'class User:',
        '    def __init__(self, name):',
        '        self.name = name',
        '',
        'class VipUser(User):',
        '    def __init__(self, name, level):',
        '        super().__init__(name)',
        '        self.level = level',
        '',
        'v = VipUser("小陈", 5)',
        'print(f"VIP {v.name} · 等级 {v.level}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义普通用户父类 User。' },
        { line: 2, text: '父类初始化只负责设置名字 name。' },
        { line: 3, text: '保存 self.name。' },
        { line: 4, text: '空行分隔。' },
        { line: 5, text: '定义子类 VipUser 继承自 User。' },
        { line: 6, text: 'VIP 用户除了 name，还需要多存一个会员等级 level。' },
        { line: 7, text: '关键一行！super().__init__(name) 自动调用父类 User 的初始化逻辑完成 self.name 赋值，避免重复写代码。' },
        { line: 8, text: '再补上子类独有的属性 self.level。' },
        { line: 9, text: '空行分隔。' },
        { line: 10, text: '创建 VIP 用户对象 v，同时拥有 .name 和 .level 两个属性。' },
        { line: 11, text: '打印结果：VIP 小陈 · 等级 5。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」走进 VipUser("小陈", 5)，亲眼观察第 7 行 super().__init__(name) 如何跳到第 3 行先贴上 .name，再回到第 8 行贴上 .level！',
        observeQuestion:
          '如果以后父类 User 的 __init__ 新增了一个注册日期属性，用了 super().__init__() 的子类需要改代码吗？',
      },
      challenge: {
        title: '员工与部门经理薪资扩展',
        scenario:
          '下方已有父类 Employee（含 name 与 salary）。请定义子类 Manager(Employee)：① 在 __init__(self, name, salary, bonus) 中先用 super().__init__(name, salary) 复用父类，再保存 self.bonus = bonus；② 新增方法 total_pay(self) 返回 self.salary + self.bonus；③ 创建 m = Manager("林总", 15000, 5000) 并打印「林总总薪资：20000」。',
        requirements: [
          '定义继承自 Employee 的子类 Manager，并在 __init__ 中调用 super().__init__(name, salary)',
          '新增 self.bonus 属性与 total_pay(self) 方法',
          '创建 m = Manager("林总", 15000, 5000) 并输出「林总总薪资：20000」',
        ],
        starterCode: [
          'class Employee:',
          '    def __init__(self, name, salary):',
          '        self.name = name',
          '        self.salary = salary',
          '',
          '# 1. 定义子类 Manager(Employee)，用 super().__init__() 复用父类并增加 bonus 与 total_pay()',
          '# 2. 创建 m = Manager("林总", 15000, 5000) 并打印 "林总总薪资：20000"',
          '',
        ].join('\n'),
        hints: [
          '子类初始化：def __init__(self, name, salary, bonus): 下面写 super().__init__(name, salary) 和 self.bonus = bonus。',
          '总薪资方法：def total_pay(self): return self.salary + self.bonus。',
          '外部调用：m = Manager("林总", 15000, 5000) 与 print(f"{m.name}总薪资：{m.total_pay()}")。',
        ],
        solution: [
          'class Employee:',
          '    def __init__(self, name, salary):',
          '        self.name = name',
          '        self.salary = salary',
          '',
          'class Manager(Employee):',
          '    def __init__(self, name, salary, bonus):',
          '        super().__init__(name, salary)',
          '        self.bonus = bonus',
          '    def total_pay(self):',
          '        return self.salary + self.bonus',
          '',
          'm = Manager("林总", 15000, 5000)',
          'print(f"{m.name}总薪资：{m.total_pay()}")',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const mgr = (meta.classDefs || []).find((c) => c.name === 'Manager');
          const inheritsEmp = Boolean(mgr && (mgr.bases || []).includes('Employee'));
          const usedSuper = (meta.callNames || []).includes('super');
          const vM = findVar(variables, 'm');
          const objOk =
            vM?.objectMeta?.className === 'Manager' &&
            getObjectAttr(vM, 'name')?.value === "'林总'" &&
            getObjectAttr(vM, 'salary')?.value === '15000' &&
            getObjectAttr(vM, 'bonus')?.value === '5000';
          const outOk =
            lines.length === 1 &&
            (lines[0].trim() === '林总总薪资：20000' || lines[0].trim() === '林总总薪资:20000');

          const checks = [
            {
              label: '定义继承自 Employee 的 Manager 并使用 super().__init__()',
              passed: inheritsEmp && usedSuper,
              detail:
                inheritsEmp && usedSuper
                  ? '检测到规范的继承与 super().__init__() 复用。'
                  : '请让 Manager 继承 Employee，并在 __init__ 中调用 super().__init__(name, salary)。',
            },
            {
              label: 'Manager 实例 m 正确具备 name、salary、bonus 三个属性',
              passed: Boolean(objOk),
              detail: objOk
                ? 'm 对象属性完整准确！'
                : `当前 m=${vM ? vM.value : '未定义'}。`,
            },
            {
              label: '终端输出「林总总薪资：20000」',
              passed: outOk,
              detail: outOk
                ? '薪资汇总输出准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！super() 是大型面向对象项目里保持代码零重复的关键写法。'
              : '还有几处没对上，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '17-3',
      moduleId: 'module-17',
      code: '17.3',
      title: '主动抛错 raise 与 finally（守住业务边界与必然收尾）',
      coreConcept:
        '遇到违反业务规则的数据（比如取款填负数），可用 raise ValueError("原因") 主动亮红牌叫停，防止坏数据混进来；finally: 里的代码无论是否报错都必然执行，用来做安全收尾。',
      exampleCode: [
        'def withdraw(balance, amount):',
        '    if amount <= 0:',
        '        raise ValueError("取款金额必须大于 0")',
        '    return balance - amount',
        '',
        'try:',
        '    left = withdraw(100, -20)',
        '    print(f"余额：{left}")',
        'except ValueError as e:',
        '    print(f"操作被拒绝：{e}")',
        'finally:',
        '    print("本次交易审计已记录")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义取款函数 withdraw。' },
        { line: 2, text: '先检查业务边界：取款金额不能小于等于 0。' },
        { line: 3, text: '主动用 raise 抛出一个带中文原因的 ValueError，立刻中断扣款。' },
        { line: 4, text: '只有合法金额才会走到这里返回扣款后的余额。' },
        { line: 5, text: '空行分隔。' },
        { line: 6, text: '用 try 包住取款调用。' },
        { line: 7, text: '故意传入非法负数 -20，触发第 3 行的 raise。' },
        { line: 8, text: '因上一行抛出异常，这行打印余额会被跳过。' },
        { line: 9, text: 'as e 把刚才抛出的异常对象接进变量 e，里面装着你写的中文提示。' },
        { line: 10, text: '打印「操作被拒绝：取款金额必须大于 0」。' },
        { line: 11, text: 'finally: 是“铁打的收尾块”，不管上面成没成功、报没报错，都会执行。' },
        { line: 12, text: '打印收尾审计日志。' },
      ],
      tweakTask: {
        instruction:
          '把第 7 行的 -20 改成合法金额 30 再运行一次，重点观察第 12 行的「本次交易审计已记录」是不是依然被打印了出来。',
        observeQuestion:
          '为什么不直接用 print("金额不对") 而要主动 raise ValueError？finally 适合放哪些代码？',
      },
      challenge: {
        title: '带主动抛错与收尾的年龄登记器',
        scenario:
          '定义函数 check_age(age)：如果 age < 0，主动 raise ValueError("年龄不能为负数")，否则 return age。再用 try / except ValueError as e / finally 包裹调用：① 合法时打印「登记年龄：XX」；② 抛错时打印「错误：{e}」；③ 无论成败，finally 里都打印「校验结束」。',
        requirements: [
          '在 check_age(age) 中用 raise ValueError("年龄不能为负数") 拦截负数',
          '使用完整的 try / except ValueError / finally 结构',
          '系统会自动测试输入 25 与 -5 两组数据，两组结尾都必须输出「校验结束」',
        ],
        starterCode: [
          'def check_age(age):',
          '    # 如果 age < 0 主动 raise ValueError("年龄不能为负数")，否则 return age',
          '    pass',
          '',
          'val = int(input("请输入年龄："))',
          '# 在下面用 try / except ValueError as e / finally 调用 check_age(val)',
          '',
        ].join('\n'),
        hints: [
          '函数内写：if age < 0: raise ValueError("年龄不能为负数")，然后 return age。',
          'try 块里写 res = check_age(val) 和 print(f"登记年龄：{res}")；except ValueError as e: 写 print(f"错误：{e}")。',
          '最后顶格写 finally: 缩进 4 空格写 print("校验结束")。',
        ],
        solution: [
          'def check_age(age):',
          '    if age < 0:',
          '        raise ValueError("年龄不能为负数")',
          '    return age',
          '',
          'val = int(input("请输入年龄："))',
          'try:',
          '    res = check_age(val)',
          '    print(f"登记年龄：{res}")',
          'except ValueError as e:',
          '    print(f"错误：{e}")',
          'finally:',
          '    print("校验结束")',
        ].join('\n'),
        testInputsList: [
          { label: '合法年龄 25', inputs: ['25'] },
          { label: '非法负数年龄 -5', inputs: ['-5'] },
        ],
        validator: ({ meta, runs }) => {
          const hasStructure = Boolean(meta.hasRaise && meta.hasTry && meta.hasFinally);
          const expectedRuns = [
            ['登记年龄：25', '校验结束'],
            ['错误：年龄不能为负数', '校验结束'],
          ];

          const runResults = (runs || []).map((r, idx) => {
            const exp = expectedRuns[idx];
            const actual = r.printLines || [];
            const ok =
              actual.length === 2 &&
              (actual[0].trim() === exp[0] || actual[0].trim() === exp[0].replace('：', ':')) &&
              actual[1].trim() === exp[1];
            return { label: r.label, exp, actual, ok };
          });

          const checks = [
            {
              label: '完整使用了 raise、try/except 与 finally',
              passed: hasStructure,
              detail: hasStructure
                ? '已检测到 raise 主动抛错、try 捕获与 finally 收尾结构。'
                : '请确保同时使用了 raise ValueError(...)、try/except 与 finally。',
            },
            ...runResults.map((r) => ({
              label: `${r.label} → 应输出「${r.exp.join(' / ')}」`,
              passed: r.ok,
              detail: r.ok
                ? '该测试分支及 finally 收尾全部准确！'
                : `当前输出为：[${r.actual.join(' / ') || '无输出'}]。`,
            })),
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 17！现在你已经集齐全部知识点，准备好进入模块 18 综合实战了！'
              : '还有分支没通过，对照提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
