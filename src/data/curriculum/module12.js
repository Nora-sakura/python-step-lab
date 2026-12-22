/**
 * 模块 12：面向对象入门（看懂大型代码的钥匙）（12.1 – 12.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

function getObjectAttr(varItem, key) {
  const attrs = varItem?.objectMeta?.attrs || [];
  return attrs.find((a) => a.key === key) || null;
}

export const module12 = {
  id: 'module-12',
  order: 12,
  title: '模块 12：面向对象入门（看懂大型代码的钥匙）',
  summary: '学会用 class 画蓝图、用方法与 self 给对象加技能，以及用继承复用父类代码。',
  lessons: [
    {
      id: '12-1',
      moduleId: 'module-12',
      code: '12.1',
      title: '用 class 画蓝图（类、对象与 __init__ 初始化）',
      coreConcept:
        '类（class）像一张设计蓝图，对象是按蓝图造出的具体实物。按蓝图创建对象时，里面的 __init__ 会自动运行，把名字、血量等初始属性贴到 self（刚造好的对象自己）身上。',
      exampleCode: [
        'class Pet:',
        '    def __init__(self, name, hp):',
        '        self.name = name',
        '        self.hp = hp',
        '',
        'dog = Pet("旺财", 100)',
        'cat = Pet("咪咪", 80)',
        'print(dog.name, dog.hp)',
        'print(cat.name, cat.hp)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '用 class 画一张叫 Pet（宠物）的蓝图，类名习惯首字母大写。',
        },
        {
          line: 2,
          text: '__init__（两边各两条下划线）是出生初始化函数：每造一只新宠物，它就会自动跑一遍。',
        },
        {
          line: 3,
          text: '把传进来的 name 贴到这只宠物（self）的 .name 属性上。',
        },
        {
          line: 4,
          text: '把传进来的 hp 贴到这只宠物的 .hp 属性上。',
        },
        {
          line: 5,
          text: '空行分隔蓝图定义与实际造对象。',
        },
        {
          line: 6,
          text: '按 Pet 蓝图造出第一只具体宠物 dog（调用时只需传 name 和 hp，self 由电脑自动填入）。',
        },
        {
          line: 7,
          text: '用同一张蓝图再造出第二只宠物 cat，两只宠物的属性各自独立互不干扰。',
        },
        {
          line: 8,
          text: '用点号 . 读取 dog 身上贴的属性 .name 和 .hp。',
        },
        {
          line: 9,
          text: '读取 cat 的属性，打印 咪咪 80。',
        },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」和「单步跟踪」，重点看右侧变量监视器如何把 dog 和 cat 展开成清晰的「🧩 Pet 实例属性」卡片；再仿照第 7 行再造一只新宠物并打印它的属性。',
        observeQuestion:
          '调用 Pet("旺财", 100) 时明明只传了 2 个参数，为什么 __init__(self, name, hp) 括号里却写了 3 个参数？',
      },
      challenge: {
        title: '设计游戏英雄蓝图 Hero',
        scenario:
          '请定义类 class Hero:，在 __init__(self, name, level) 中保存 self.name 和 self.level；然后按蓝图创建一个英雄对象 h1 = Hero("亚瑟", 5)，并打印「亚瑟 等级：5」。',
        requirements: [
          '定义类 Hero 并编写 __init__(self, name, level) 初始化 self.name 和 self.level',
          '创建对象 h1 = Hero("亚瑟", 5)',
          '通过 h1.name 和 h1.level 打印输出「亚瑟 等级：5」',
        ],
        starterCode: [
          '# 1. 定义 class Hero: 并在 __init__ 里保存 name 和 level',
          '# 2. 创建对象 h1 = Hero("亚瑟", 5)',
          '# 3. 打印 "亚瑟 等级：5"',
          '',
        ].join('\n'),
        hints: [
          '类定义：class Hero: 下面缩进写 def __init__(self, name, level):（注意前后各 2 条下划线）。',
          '在 __init__ 里缩进 8 空格写 self.name = name 和 self.level = level。',
          '类外面顶格写 h1 = Hero("亚瑟", 5) 和 print(f"{h1.name} 等级：{h1.level}")。',
        ],
        solution: [
          'class Hero:',
          '    def __init__(self, name, level):',
          '        self.name = name',
          '        self.level = level',
          '',
          'h1 = Hero("亚瑟", 5)',
          'print(f"{h1.name} 等级：{h1.level}")',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasHeroClass = (meta.classDefs || []).some((c) => c.name === 'Hero');
          const hasInit = (meta.methodDefs || []).includes('__init__');
          const vH1 = findVar(variables, 'h1');
          const attrName = getObjectAttr(vH1, 'name');
          const attrLevel = getObjectAttr(vH1, 'level');
          const objOk =
            vH1?.objectMeta?.className === 'Hero' &&
            attrName?.value === "'亚瑟'" &&
            attrLevel?.value === '5';
          const outOk =
            lines.length === 1 &&
            (lines[0].trim() === '亚瑟 等级：5' || lines[0].trim() === '亚瑟 等级:5');

          const checks = [
            {
              label: '定义了类 Hero 并编写了 __init__ 初始化方法',
              passed: hasHeroClass && hasInit,
              detail:
                hasHeroClass && hasInit
                  ? '已检测到 class Hero 与 __init__ 方法。'
                  : '请定义 class Hero: 并在其中写 def __init__(self, name, level):。',
            },
            {
              label: '成功创建 Hero 对象 h1，且包含属性 .name="亚瑟" 和 .level=5',
              passed: Boolean(objOk),
              detail: objOk
                ? '对象 h1 的类名与两个实例属性全部正确！'
                : `当前 h1=${vH1 ? vH1.value : '未定义'}，请检查 __init__ 中是否写了 self.name 和 self.level。`,
            },
            {
              label: '终端输出「亚瑟 等级：5」',
              passed: outOk,
              detail: outOk
                ? '输出准确无误！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经亲手画出第一张类蓝图并造出了自己的对象。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '12-2',
      moduleId: 'module-12',
      code: '12.2',
      title: '给对象加技能（类方法与看懂 self）',
      coreConcept:
        '写在 class 里面的函数叫「方法」，相当于给对象装上专属技能。方法第一个参数写 self，当你调用 对象.方法() 时，Python 会自动把这个对象自己传给 self，方便改它自己的属性。',
      exampleCode: [
        'class Pet:',
        '    def __init__(self, name, hp):',
        '        self.name = name',
        '        self.hp = hp',
        '',
        '    def eat(self, food_hp):',
        '        self.hp = self.hp + food_hp',
        '',
        'dog = Pet("旺财", 80)',
        'dog.eat(15)',
        'print(f"{dog.name} 血量：{dog.hp}")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '定义 Pet 宠物蓝图。',
        },
        {
          line: 2,
          text: '初始化方法：记住名字和初始血量。',
        },
        {
          line: 3,
          text: '把名字存进当前对象的 .name 属性。',
        },
        {
          line: 4,
          text: '把血量存进当前对象的 .hp 属性。',
        },
        {
          line: 5,
          text: '空行分隔两个方法。',
        },
        {
          line: 6,
          text: '给宠物新增技能 eat（吃东西回血），第一个参数必须是 self。',
        },
        {
          line: 7,
          text: '把“自己当前的血量”加上 food_hp 再存回 self.hp。',
        },
        {
          line: 8,
          text: '空行分隔类定义与使用。',
        },
        {
          line: 9,
          text: '造出一只初始血量 80 的旺财。',
        },
        {
          line: 10,
          text: '让旺财发动 eat 技能补 15 血：此时 eat 里的 self 就是 dog 自己！',
        },
        {
          line: 11,
          text: '打印回血后的最新状态：旺财 血量：95。',
        },
      ],
      tweakTask: {
        instruction:
          '点击「单步跟踪」走进第 7 行 Pet.eat 内部！看右侧变量监视器里的 self 带着「当前对象」标签，以及 .hp 属性如何闪着「更新」从 80 变成 95；再多写一行 dog.eat(10) 跑一次。',
        observeQuestion:
          '为什么调用 dog.eat(15) 不会改动另一只猫的血量？方法里的 self 到底代表谁？',
      },
      challenge: {
        title: '电子钱包消费技能',
        scenario:
          '下方已写好电子钱包类 Wallet 的初始化。请你给 Wallet 类补充一个消费方法 spend(self, amount)，让它从 self.balance 中扣掉 amount；然后创建钱包 w = Wallet("小明", 100)，调用 w.spend(35)，并打印「小明余额：65」。',
        requirements: [
          '在 Wallet 类中定义方法 spend(self, amount)，扣减 self.balance',
          '创建对象 w = Wallet("小明", 100) 并调用 w.spend(35)',
          '最终 w.balance 变为 65，终端输出「小明余额：65」',
        ],
        starterCode: [
          'class Wallet:',
          '    def __init__(self, owner, balance):',
          '        self.owner = owner',
          '        self.balance = balance',
          '',
          '    # 在这里添加 spend(self, amount) 方法',
          '',
          '# 在下面创建 w = Wallet("小明", 100)，调用 w.spend(35) 并打印余额',
          '',
        ].join('\n'),
        hints: [
          '在 Wallet 类里缩进 4 空格写：def spend(self, amount):',
          '方法体缩进 8 空格写：self.balance = self.balance - amount',
          '类外面顶格写 w = Wallet("小明", 100)、w.spend(35) 和 print(f"{w.owner}余额：{w.balance}")。',
        ],
        solution: [
          'class Wallet:',
          '    def __init__(self, owner, balance):',
          '        self.owner = owner',
          '        self.balance = balance',
          '',
          '    def spend(self, amount):',
          '        self.balance = self.balance - amount',
          '',
          'w = Wallet("小明", 100)',
          'w.spend(35)',
          'print(f"{w.owner}余额：{w.balance}")',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const hasWallet = (meta.classDefs || []).some((c) => c.name === 'Wallet');
          const hasSpendMethod = (meta.methodDefs || []).includes('spend');
          const calledSpend = (meta.callNames || []).includes('spend');
          const vW = findVar(variables, 'w');
          const attrOwner = getObjectAttr(vW, 'owner');
          const attrBal = getObjectAttr(vW, 'balance');
          const objOk =
            vW?.objectMeta?.className === 'Wallet' &&
            attrOwner?.value === "'小明'" &&
            attrBal?.value === '65';
          const outOk =
            lines.length === 1 &&
            (lines[0].trim() === '小明余额：65' || lines[0].trim() === '小明余额:65');

          const checks = [
            {
              label: '在 Wallet 类中定义了 spend(self, amount) 方法并调用了它',
              passed: hasWallet && hasSpendMethod && calledSpend,
              detail:
                hasWallet && hasSpendMethod && calledSpend
                  ? '已检测到 Wallet.spend 方法定义与调用。'
                  : '请在 Wallet 类中定义 def spend(self, amount): 并在外部调用 w.spend(35)。',
            },
            {
              label: '钱包对象 w 的余额正确更新为 65',
              passed: Boolean(objOk),
              detail: objOk
                ? 'w.owner="小明"、w.balance=65，对象状态更新准确！'
                : `当前 w=${vW ? vW.value : '未定义'}。`,
            },
            {
              label: '终端输出「小明余额：65」',
              passed: outOk,
              detail: outOk
                ? '终端输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！通过单步跟踪和 self，面向对象最难懂的那层窗户纸已经被你捅破了。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '12-3',
      moduleId: 'module-12',
      code: '12.3',
      title: '继承入门（复用父类能力 + 添加子类专属技能）',
      coreConcept:
        '如果新类拥有旧类的全部属性和技能，只要写 class 子类(父类): 就能直接「继承」父类的一切，不用复制粘贴旧代码，只需专注写子类自己独有的新技能。',
      exampleCode: [
        'class Animal:',
        '    def __init__(self, name):',
        '        self.name = name',
        '    def sleep(self):',
        '        print(f"{self.name}正在睡觉")',
        'class Dog(Animal):',
        '    def bark(self):',
        '        print(f"{self.name}：汪汪！")',
        'd = Dog("大黄")',
        'd.sleep()',
        'd.bark()',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '定义通用的父类 Animal（动物），存放所有动物共有的属性和技能。',
        },
        {
          line: 2,
          text: '父类的初始化方法，给动物起名字。',
        },
        {
          line: 3,
          text: '保存动物名字到 self.name。',
        },
        {
          line: 4,
          text: '定义所有动物都会的公共技能 sleep（睡觉）。',
        },
        {
          line: 5,
          text: '打印「XX正在睡觉」。',
        },
        {
          line: 6,
          text: '关键语法！括号里写上 Animal，表示 Dog（小狗）继承自 Animal，自动拥有 __init__ 和 sleep。',
        },
        {
          line: 7,
          text: '给 Dog 单独添加专属技能 bark（汪汪叫）。',
        },
        {
          line: 8,
          text: '可以直接使用继承来的 self.name 打印叫声。',
        },
        {
          line: 9,
          text: '虽然 Dog 里没写 __init__，但它自动借用了父类 Animal 的 __init__ 完成起名。',
        },
        {
          line: 10,
          text: '调用继承自父类的 sleep() 技能，输出「大黄正在睡觉」。',
        },
        {
          line: 11,
          text: '调用 Dog 自己独有的 bark() 技能，输出「大黄：汪汪！」。',
        },
      ],
      tweakTask: {
        instruction:
          '在代码里再仿照 Dog 新增一个子类 class Cat(Animal):，给它写一个专属方法 meow(self) 打印「喵喵！」，造一只猫同时调用 .sleep() 和 .meow() 试试。',
        observeQuestion:
          'Dog 和 Cat 都没有自己写 __init__ 和 sleep，为什么它们都能正常起名并睡觉？继承帮我们省去了什么麻烦？',
      },
      challenge: {
        title: '交通工具与电动车继承',
        scenario:
          '下方已有父类 Vehicle（交通工具），自带品牌初始化和 drive() 驾驶方法。请定义子类 class ElectricCar(Vehicle): 继承 Vehicle，并只给它添加一个专属方法 charge(self) 打印「XX正在充电」；然后创建 car = ElectricCar("比亚迪")，依次调用 car.drive() 和 car.charge()。',
        requirements: [
          '定义继承自 Vehicle 的子类 class ElectricCar(Vehicle):',
          '为 ElectricCar 添加专属方法 charge(self) 打印 f"{self.brand}正在充电"',
          '创建 car = ElectricCar("比亚迪")，依次调用 car.drive() 和 car.charge() 输出 2 行结果',
        ],
        starterCode: [
          'class Vehicle:',
          '    def __init__(self, brand):',
          '        self.brand = brand',
          '    def drive(self):',
          '        print(f"{self.brand}出发了")',
          '',
          '# 1. 定义继承自 Vehicle 的子类 ElectricCar，并添加 charge(self) 方法',
          '# 2. 创建 car = ElectricCar("比亚迪")，依次调用 car.drive() 和 car.charge()',
          '',
        ].join('\n'),
        hints: [
          '继承语法：class ElectricCar(Vehicle):',
          '在子类里缩进 4 空格写 def charge(self):，方法体写 print(f"{self.brand}正在充电")。',
          '最后顶格写 car = ElectricCar("比亚迪")、car.drive() 和 car.charge()。',
        ],
        solution: [
          'class Vehicle:',
          '    def __init__(self, brand):',
          '        self.brand = brand',
          '    def drive(self):',
          '        print(f"{self.brand}出发了")',
          '',
          'class ElectricCar(Vehicle):',
          '    def charge(self):',
          '        print(f"{self.brand}正在充电")',
          '',
          'car = ElectricCar("比亚迪")',
          'car.drive()',
          'car.charge()',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const ecDef = (meta.classDefs || []).find((c) => c.name === 'ElectricCar');
          const inheritsVehicle = Boolean(ecDef && (ecDef.bases || []).includes('Vehicle'));
          const hasCharge = (meta.methodDefs || []).includes('charge');
          const vCar = findVar(variables, 'car');
          const brandAttr = getObjectAttr(vCar, 'brand');
          const objOk =
            vCar?.objectMeta?.className === 'ElectricCar' && brandAttr?.value === "'比亚迪'";
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '比亚迪出发了' &&
            lines[1].trim() === '比亚迪正在充电';

          const checks = [
            {
              label: '正确定义了继承自 Vehicle 的子类 ElectricCar',
              passed: inheritsVehicle,
              detail: inheritsVehicle
                ? '已检测到 class ElectricCar(Vehicle): 继承关系。'
                : '请写 class ElectricCar(Vehicle): 让 ElectricCar 继承父类 Vehicle。',
            },
            {
              label: '为子类添加了专属技能 charge(self)，并创建了 ElectricCar 对象 car',
              passed: hasCharge && Boolean(objOk),
              detail:
                hasCharge && objOk
                  ? '子类专属方法 charge 与对象 car（brand="比亚迪"）全部正确！'
                  : `charge 方法=${hasCharge ? '已定义' : '缺失'}，car=${vCar ? vCar.value : '未定义'}。`,
            },
            {
              label: '依次输出「比亚迪出发了」和「比亚迪正在充电」',
              passed: outOk,
              detail: outOk
                ? '父类继承能力与子类专属能力全部触发成功！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '🎉 恭喜通关全部 12 大模块 36 节课程！你已系统掌握从零基础到面向对象的 Python 核心语法！'
              : '就差最后一点点了，对照提示调整一下：',
            checks,
          };
        },
      },
    },
  ],
};
