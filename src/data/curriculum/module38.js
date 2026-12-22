/**
 * 模块 38：带存档的文字策略小游戏（状态机与综合封装）（38.1 – 38.3）
 * 经典小游戏与规则引擎大分类：coreConcept ≤ 160 字，exampleCode ≤ 28 行，零阻塞 input()
 */

export const module38 = {
  id: 'module-38',
  order: 38,
  title: '模块 38：文字策略小游戏与 JSON 存档系统',
  summary: '综合运用面向对象、字典与 JSON 虚拟文件沙盒：搭建角色状态机、道具背包校验，并实现真正落盘的 /workspace/save.json 存读档系统。',
  lessons: [
    {
      id: '38-1',
      moduleId: 'module-38',
      code: '38.1',
      title: '角色状态与日程循环引擎（class 状态机）',
      coreConcept:
        '经营与生存类文字游戏的底层都是一个「状态机类」：用 class 管住角色的天数、体力和金币，把每个动作（打工/休息/探险）的消耗与收益写成清晰规则，并严守体力不能变负、也不能超过上限 100 的数值边界！',
      exampleCode: [
        'class Hero:',
        '    def __init__(self, name):',
        '        self.name = name',
        '        self.day = 1',
        '        self.energy = 60',
        '        self.gold = 20',
        '',
        '    def act(self, cmd):',
        '        if cmd == "work":',
        '            if self.energy < 30:',
        '                return "体力不足"',
        '            self.energy -= 30',
        '            self.gold += 40',
        '        elif cmd == "rest":',
        '            self.energy = min(100, self.energy + 45)',
        '        elif cmd == "explore":',
        '            if self.energy < 40:',
        '                return "体力不足"',
        '            self.energy -= 40',
        '            self.gold += 65',
        '        self.day += 1',
        '        return f"第{self.day - 1}天执行 {cmd} -> 体力:{self.energy} 金币:{self.gold}"',
        '',
        'hero = Hero("阿乐")',
        'for cmd in ["work", "explore", "rest", "explore"]:',
        '    print(hero.act(cmd))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义角色状态机类 Hero。' },
        { line: 2, text: '初始化新角色的开局属性。' },
        { line: 3, text: '记录角色昵称。' },
        { line: 4, text: '游戏从第 1 天开始。' },
        { line: 5, text: '初始体力 60（上限 100）。' },
        { line: 6, text: '初始启动资金 20 金币。' },
        { line: 7, text: '空行分隔核心行动引擎。' },
        { line: 8, text: '定义日程行动方法 act(cmd)：根据指令推进状态。' },
        { line: 9, text: '分支 1：打工赚钱（耗 30 体力赚 40 金币）。' },
        { line: 10, text: '先校验体力是否够扣，防止体力掉成负数。' },
        { line: 11, text: '体力不够直接拦截并返回提示（不推进天数）。' },
        { line: 12, text: '扣除 30 体力。' },
        { line: 13, text: '入账 40 金币。' },
        { line: 14, text: '分支 2：休息回血。' },
        { line: 15, text: '用 min(100, ...) 给体力封顶，绝不超过 100 上限！' },
        { line: 16, text: '分支 3：高风险高回报探险（耗 40 体力赚 65 金币）。' },
        { line: 17, text: '同样先检查体力底线。' },
        { line: 18, text: '体力不足直接拦住。' },
        { line: 19, text: '扣除 40 体力。' },
        { line: 20, text: '收获 65 金币。' },
        { line: 21, text: '合法行动顺利完成，日程推进到下一天！' },
        { line: 22, text: '返回当天结算日志。' },
        { line: 23, text: '空行分隔测试脚本。' },
        { line: 24, text: '创建角色“阿乐”。' },
        { line: 25, text: '按四条行动指令自动推演（先打工、再试探险被拦、休息后成功探险！）。' },
        { line: 26, text: '打印每日状态演变。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」盯住右侧变量监视器里的 hero 对象卡片：看 day、energy、gold 三个属性如何随着每条指令实时跳动，尤其观察第 2 条 explore 被体力底线拦住时 day 保持不变！',
        observeQuestion:
          '为什么在 act() 里把“体力不足 return”写在 self.day += 1 前面？如果放反了会导致什么体验 Bug？',
      },
      challenge: {
        title: '封装冒险者状态机类 Adventurer',
        scenario:
          '请补全类 Adventurer(name)（初始 day=1, energy=50, gold=10）的方法 do_action(cmd)：① "work" 需体力>=25，扣25体+35金、天数+1返回"OK"（不足返回"NO_ENERGY"）；② "rest" 恢复40体（上限100）、天数+1返回"OK"；③ "train" 需体力>=30，扣30体+50金、天数+1返回"OK"（不足返回"NO_ENERGY"）。',
        requirements: [
          '定义类 Adventurer 与方法 do_action(cmd)，严格校验体力下限与 100 上限',
          '禁止调用 input()',
          '第 1 行输出 [\'OK\', \'NO_ENERGY\', \'OK\', \'OK\', \'OK\', \'OK\']，第 2 行输出 (6, 100, 95)',
        ],
        starterCode: [
          'class Adventurer:',
          '    def __init__(self, name):',
          '        self.name = name',
          '        self.day = 1',
          '        self.energy = 50',
          '        self.gold = 10',
          '',
          '    def do_action(self, cmd):',
          '        # 实现 work(-25体/+35金)、rest(+40体封顶100)、train(-30体/+50金) 规则与体力不足拦截',
          '        return "NO_ENERGY"',
          '',
          'hero = Adventurer("小勇")',
          'log = [hero.do_action(c) for c in ["work", "train", "rest", "train", "rest", "rest"]]',
          'print(log)',
          'print((hero.day, hero.energy, hero.gold))',
        ].join('\n'),
        hints: [
          'work 分支：if self.energy < 25: return "NO_ENERGY"，否则 self.energy -= 25; self.gold += 35。',
          'train 分支：if self.energy < 30: return "NO_ENERGY"，否则 self.energy -= 30; self.gold += 50。',
          'rest 分支：self.energy = min(100, self.energy + 40)；三条合法分支最后都执行 self.day += 1 并 return "OK"。',
        ],
        solution: [
          'class Adventurer:',
          '    def __init__(self, name):',
          '        self.name = name',
          '        self.day = 1',
          '        self.energy = 50',
          '        self.gold = 10',
          '',
          '    def do_action(self, cmd):',
          '        if cmd == "work":',
          '            if self.energy < 25:',
          '                return "NO_ENERGY"',
          '            self.energy -= 25',
          '            self.gold += 35',
          '        elif cmd == "rest":',
          '            self.energy = min(100, self.energy + 40)',
          '        elif cmd == "train":',
          '            if self.energy < 30:',
          '                return "NO_ENERGY"',
          '            self.energy -= 30',
          '            self.gold += 50',
          '        self.day += 1',
          '        return "OK"',
          '',
          'hero = Adventurer("小勇")',
          'log = [hero.do_action(c) for c in ["work", "train", "rest", "train", "rest", "rest"]]',
          'print(log)',
          'print((hero.day, hero.energy, hero.gold))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.classDefs || []).includes('Adventurer') &&
            (meta.methodDefs || []).includes('do_action') &&
            !calls.includes('input');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['OK', 'NO_ENERGY', 'OK', 'OK', 'OK', 'OK']" &&
            lines[1].trim() === '(6, 100, 95)';

          const checks = [
            {
              label: '使用面向对象封装 Adventurer 类与 do_action 状态机（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '角色状态机类封装结构规范！'
                : '请定义 Adventurer 类及其 do_action 方法，不要使用阻塞式 input()。',
            },
            {
              label: '6 步行动日志与最终状态 (6, 100, 95) 全部精准匹配',
              passed: outOk,
              detail: outOk
                ? '体力底线拦截、休息封顶 100 与天数金币结算全部通过！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经搭好了文字策略游戏最核心的角色日程状态机！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '38-2',
      moduleId: 'module-38',
      code: '38.2',
      title: '背包与道具系统（字典管理 + 购买/回血防呆校验）',
      coreConcept:
        '用字典 bag = {"小红药": 2} 存游戏背包既直观又省代码！写商店与道具逻辑时要牢记三道防呆关卡：买东西先看金币够不够、用道具先看数量是不是大于 0、回血先看血量是不是已经满格（满血绝不白白浪费药水！）。',
      exampleCode: [
        'class Player:',
        '    def __init__(self):',
        '        self.hp = 60',
        '        self.max_hp = 100',
        '        self.gold = 50',
        '        self.bag = {}',
        '',
        '    def buy(self, item, price):',
        '        if self.gold < price:',
        '            return "金币不足"',
        '        self.gold -= price',
        '        self.bag[item] = self.bag.get(item, 0) + 1',
        '        return f"购入 {item}，剩余金币 {self.gold}"',
        '',
        '    def use_potion(self, item, heal):',
        '        if self.bag.get(item, 0) <= 0:',
        '            return "背包数量不足"',
        '        if self.hp >= self.max_hp:',
        '            return "血量已满无需使用"',
        '        self.bag[item] -= 1',
        '        self.hp = min(self.max_hp, self.hp + heal)',
        '        return f"恢复至 {self.hp} HP，剩余 {item} x{self.bag[item]}"',
        '',
        'p = Player()',
        'print(p.buy("小红药", 30))',
        'print(p.buy("大红药", 40))',
        'print(p.use_potion("小红药", 50))',
        'print(p.use_potion("小红药", 50))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义带背包与商店功能的玩家类 Player。' },
        { line: 2, text: '初始化玩家基础属性。' },
        { line: 3, text: '当前血量 60。' },
        { line: 4, text: '血量上限 100。' },
        { line: 5, text: '初始金币 50。' },
        { line: 6, text: '空字典 bag 用来记录 {道具名: 数量}。' },
        { line: 7, text: '空行分隔。' },
        { line: 8, text: '定义商店购买方法 buy(item, price)。' },
        { line: 9, text: '防呆关卡 1：钱不够绝不能赊账买成负金币！' },
        { line: 10, text: '金币不足直接拒绝。' },
        { line: 11, text: '扣掉对应金币。' },
        { line: 12, text: '用 .get(item, 0) + 1 优雅完成“首次入包或叠加数量”。' },
        { line: 13, text: '返回购入成功日志。' },
        { line: 14, text: '空行分隔。' },
        { line: 15, text: '定义使用回血道具方法 use_potion(item, heal)。' },
        { line: 16, text: '防呆关卡 2：背包里没有这件道具（或已用光为 0）时立刻拦住。' },
        { line: 17, text: '返回数量不足提示。' },
        { line: 18, text: '防呆关卡 3：已经满血时不要白白消耗玩家珍贵的药水！' },
        { line: 19, text: '返回血量已满提示。' },
        { line: 20, text: '两关通过，消耗 1 瓶药水。' },
        { line: 21, text: '用 min(self.max_hp, ...) 回血且不超出上限。' },
        { line: 22, text: '返回最新血量与剩余库存。' },
        { line: 23, text: '空行分隔测试。' },
        { line: 24, text: '创建玩家对象。' },
        { line: 25, text: '花 30 金买 1 瓶小红药（剩 20 金）。' },
        { line: 26, text: '再想买 40 金大红药 -> 金币不足被拦！' },
        { line: 27, text: '喝掉小红药回满至 100 HP（剩 0 瓶）。' },
        { line: 28, text: '再喝一次 -> 背包数量不足被拦！' },
      ],
      tweakTask: {
        instruction:
          '把第 5 行初始金币改成 80，再多买一瓶小红药，观察第 28 行连续喝第二瓶时如何触发“血量已满无需使用”并且药水库存完好保留 1 瓶！',
        observeQuestion:
          '为什么第 12 行与第 16 行都要用 self.bag.get(item, 0) 而不是直接写 self.bag[item]？',
      },
      challenge: {
        title: '实现带三重防呆校验的背包商店类 ShopPlayer',
        scenario:
          '请补全 ShopPlayer 类的 buy(item, price) 与 drink(item, heal) 方法：① buy 金币不足返回 "NO_GOLD"，足够则扣钱、bag[item]+1 返回 "BOUGHT"；② drink 道具<=0 返回 "NO_ITEM"，血量>=max_hp 返回 "FULL_HP"（不扣道具），否则扣 1 瓶、回血不超上限返回 "HEALED"。',
        requirements: [
          '补全 ShopPlayer 的 buy 与 drink 方法，完整实现金币、库存与满血三重防呆校验',
          '禁止调用 input()',
          '第 1 行输出 [\'BOUGHT\', \'BOUGHT\', \'NO_GOLD\', \'HEALED\', \'FULL_HP\', \'NO_ITEM\']，第 2 行输出 (100, 10, 1)',
        ],
        starterCode: [
          'class ShopPlayer:',
          '    def __init__(self, hp=70, max_hp=100, gold=40):',
          '        self.hp = hp',
          '        self.max_hp = max_hp',
          '        self.gold = gold',
          '        self.bag = {}',
          '',
          '    def buy(self, item, price):',
          '        # 金币不足返回 "NO_GOLD"，否则扣钱入包返回 "BOUGHT"',
          '        return "NO_GOLD"',
          '',
          '    def drink(self, item, heal):',
          '        # 数量<=0返回 "NO_ITEM"，满血返回 "FULL_HP"，否则消耗回血(封顶max_hp)返回 "HEALED"',
          '        return "NO_ITEM"',
          '',
          'p = ShopPlayer()',
          'res = [',
          '    p.buy("药水", 15), p.buy("药水", 15), p.buy("药水", 15),',
          '    p.drink("药水", 40), p.drink("药水", 40), p.drink("面包", 20),',
          ']',
          'print(res)',
          'print((p.hp, p.gold, p.bag.get("药水", 0)))',
        ].join('\n'),
        hints: [
          'buy：if self.gold < price: return "NO_GOLD"；否则 self.gold -= price；self.bag[item] = self.bag.get(item, 0) + 1；return "BOUGHT"。',
          'drink 先查库存：if self.bag.get(item, 0) <= 0: return "NO_ITEM"。',
          'drink 再查满血：if self.hp >= self.max_hp: return "FULL_HP"；否则扣 1 并 self.hp = min(self.max_hp, self.hp + heal) 返回 "HEALED"。',
        ],
        solution: [
          'class ShopPlayer:',
          '    def __init__(self, hp=70, max_hp=100, gold=40):',
          '        self.hp = hp',
          '        self.max_hp = max_hp',
          '        self.gold = gold',
          '        self.bag = {}',
          '',
          '    def buy(self, item, price):',
          '        if self.gold < price:',
          '            return "NO_GOLD"',
          '        self.gold -= price',
          '        self.bag[item] = self.bag.get(item, 0) + 1',
          '        return "BOUGHT"',
          '',
          '    def drink(self, item, heal):',
          '        if self.bag.get(item, 0) <= 0:',
          '            return "NO_ITEM"',
          '        if self.hp >= self.max_hp:',
          '            return "FULL_HP"',
          '        self.bag[item] -= 1',
          '        self.hp = min(self.max_hp, self.hp + heal)',
          '        return "HEALED"',
          '',
          'p = ShopPlayer()',
          'res = [',
          '    p.buy("药水", 15), p.buy("药水", 15), p.buy("药水", 15),',
          '    p.drink("药水", 40), p.drink("药水", 40), p.drink("面包", 20),',
          ']',
          'print(res)',
          'print((p.hp, p.gold, p.bag.get("药水", 0)))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const structOk =
            (meta.classDefs || []).includes('ShopPlayer') &&
            (meta.methodDefs || []).includes('buy') &&
            (meta.methodDefs || []).includes('drink') &&
            !calls.includes('input');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['BOUGHT', 'BOUGHT', 'NO_GOLD', 'HEALED', 'FULL_HP', 'NO_ITEM']" &&
            lines[1].trim() === '(100, 10, 1)';

          const checks = [
            {
              label: '封装 ShopPlayer 类的 buy 与 drink 方法（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? '背包与商店类封装结构规范！'
                : '请完整实现 ShopPlayer 的 buy 与 drink 方法，不要调用 input()。',
            },
            {
              label: '6 步购入/消耗状态与最终数值 (100, 10, 1) 全部精准匹配',
              passed: outOk,
              detail: outOk
                ? '金币不足、满血不耗药、缺货拦截全部完美生效！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！商店与背包系统滴水不漏，离完整 RPG 游戏只差最后一步存档系统！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '38-3',
      moduleId: 'module-38',
      code: '38.3',
      title: '完整存档与读档系统（JSON + /workspace/save.json）',
      coreConcept:
        '游戏关掉再打开还能接着玩，靠的就是把内存里的角色属性和背包字典序列化成 JSON 文本写进硬盘文件！用 json.dump() 存进 /workspace/save.json，下次用 json.load() 读回来，所有天数、血量、金币和道具瞬间原样复活！',
      exampleCode: [
        'import json',
        '',
        'class GameState:',
        '    def __init__(self, name, day=1, hp=100, gold=0, bag=None):',
        '        self.name = name',
        '        self.day = day',
        '        self.hp = hp',
        '        self.gold = gold',
        '        self.bag = bag if bag is not None else {}',
        '',
        '    def save(self, path="/workspace/save.json"):',
        '        data = {"name": self.name, "day": self.day, "hp": self.hp, "gold": self.gold, "bag": self.bag}',
        '        with open(path, "w", encoding="utf-8") as f:',
        '            json.dump(data, f, ensure_ascii=False, indent=2)',
        '',
        '    @classmethod',
        '    def load(cls, path="/workspace/save.json"):',
        '        with open(path, "r", encoding="utf-8") as f:',
        '            d = json.load(f)',
        '        return cls(d["name"], d["day"], d["hp"], d["gold"], d["bag"])',
        '',
        'g1 = GameState("冒险家小星", day=5, hp=85, gold=180, bag={"药水": 3, "火把": 2})',
        'g1.save()',
        'g2 = GameState.load()',
        'print(f"读档成功：{g2.name} | 第{g2.day}天 | HP:{g2.hp} | 金币:{g2.gold}")',
        'print("背包恢复：", g2.bag)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入标准库 json 负责把字典和文本文件互相转换。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '定义完整游戏状态类 GameState。' },
        { line: 4, text: '构造方法接收角色属性与背包字典（用 bag=None 避开可变默认参数坑！）。' },
        { line: 5, text: '保存角色名字。' },
        { line: 6, text: '保存当前游戏天数。' },
        { line: 7, text: '保存当前血量。' },
        { line: 8, text: '保存当前金币。' },
        { line: 9, text: '若未传背包则初始化全新空字典。' },
        { line: 10, text: '空行分隔。' },
        { line: 11, text: '定义存档方法 save：默认写到虚拟工作区的 /workspace/save.json。' },
        { line: 12, text: '把对象的全部核心状态打包成一个标准 Python 字典。' },
        { line: 13, text: '用 with open(..., "w") 安全打开存档文件准备写入。' },
        { line: 14, text: 'json.dump 写入格式化 JSON（ensure_ascii=False 让中文直接可读！）。' },
        { line: 15, text: '空行分隔。' },
        { line: 16, text: '用 @classmethod 定义类方法 load，直接从存档文件复活一个新对象。' },
        { line: 17, text: '定义读档方法 load。' },
        { line: 18, text: '以只读模式打开 save.json。' },
        { line: 19, text: '用 json.load 把 JSON 文本解析回字典 d。' },
        { line: 20, text: '用读出来的字段创建并返回一个全新的 GameState 对象！' },
        { line: 21, text: '空行分隔测试。' },
        { line: 22, text: '创建一个已经冒险到第 5 天的角色 g1。' },
        { line: 23, text: '一键存档到 /workspace/save.json！' },
        { line: 24, text: '从磁盘文件读档复活出全新对象 g2。' },
        { line: 25, text: '打印读档后的核心属性。' },
        { line: 26, text: '打印完美恢复的背包字典！' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」后立刻看右侧「虚拟文件沙盒 (Files)」：点击新出现的 save.json 文件，亲眼看看里面漂亮缩进的中文 JSON 存档内容！试着把 ensure_ascii=False 去掉再预览一次对比区别。',
        observeQuestion:
          '为什么很多单机游戏把存档设计成 JSON 文本而不是神秘的二进制乱码？对开发者调试有什么好处？',
      },
      challenge: {
        title: '封装 /workspace/save.json 真实存读档系统',
        scenario:
          '请使用标准库 json 实现 save_game(state, path="/workspace/save.json") 和 load_game(path="/workspace/save.json") 两个函数。下方测试会先存档 hero_data，再故意把内存里的 hero_data["gold"] 清零，最后从磁盘文件读档验证能否原样恢复全部属性与背包！',
        requirements: [
          '导入 json，实现 save_game 与 load_game，真实生成 /workspace/save.json',
          '禁止调用 input()',
          '第 1 行输出 勇者林克 7 260，第 2 行输出 {\'药水\': 2, \'盾牌\': 1}',
        ],
        starterCode: [
          'import json',
          '',
          'def save_game(state, path="/workspace/save.json"):',
          '    # 使用 with open(..., "w", encoding="utf-8") 与 json.dump 保存 state',
          '    pass',
          '',
          'def load_game(path="/workspace/save.json"):',
          '    # 使用 with open(..., "r", encoding="utf-8") 与 json.load 读取并返回字典',
          '    return {}',
          '',
          'hero_data = {"name": "勇者林克", "day": 7, "hp": 90, "gold": 260, "bag": {"药水": 2, "盾牌": 1}}',
          'save_game(hero_data)',
          'hero_data["gold"] = 0  # 模拟内存被清空，验证读档确实来自磁盘文件',
          'restored = load_game()',
          'print(restored["name"], restored["day"], restored["gold"])',
          'print(restored["bag"])',
        ].join('\n'),
        hints: [
          'save_game 中写：with open(path, "w", encoding="utf-8") as f: json.dump(state, f, ensure_ascii=False, indent=2)。',
          'load_game 中写：with open(path, "r", encoding="utf-8") as f: return json.load(f)。',
          '运行后可以在右侧「虚拟文件沙盒」点开 save.json 直观检查写入的内容。',
        ],
        solution: [
          'import json',
          '',
          'def save_game(state, path="/workspace/save.json"):',
          '    with open(path, "w", encoding="utf-8") as f:',
          '        json.dump(state, f, ensure_ascii=False, indent=2)',
          '',
          'def load_game(path="/workspace/save.json"):',
          '    with open(path, "r", encoding="utf-8") as f:',
          '        return json.load(f)',
          '',
          'hero_data = {"name": "勇者林克", "day": 7, "hp": 90, "gold": 260, "bag": {"药水": 2, "盾牌": 1}}',
          'save_game(hero_data)',
          'hero_data["gold"] = 0  # 模拟内存被清空，验证读档确实来自磁盘文件',
          'restored = load_game()',
          'print(restored["name"], restored["day"], restored["gold"])',
          'print(restored["bag"])',
        ].join('\n'),
        validator: ({ lines, fileMap, meta }) => {
          const calls = meta.callNames || [];
          const defs = meta.funcDefs || [];
          const structOk =
            (meta.imports || []).includes('json') &&
            defs.includes('save_game') &&
            defs.includes('load_game') &&
            !calls.includes('input');

          let fileOk = false;
          if (fileMap && typeof fileMap['save.json'] === 'string') {
            try {
              const parsed = JSON.parse(fileMap['save.json']);
              fileOk =
                parsed.name === '勇者林克' &&
                parsed.day === 7 &&
                parsed.gold === 260 &&
                parsed.bag?.['药水'] === 2 &&
                parsed.bag?.['盾牌'] === 1;
            } catch {
              fileOk = false;
            }
          }

          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '勇者林克 7 260' &&
            lines[1].trim() === "{'药水': 2, '盾牌': 1}";

          const checks = [
            {
              label: '导入 json 并实现 save_game / load_game 函数（未依赖 input()）',
              passed: structOk,
              detail: structOk
                ? 'JSON 存读档函数封装清晰！'
                : '请导入 json 并实现 save_game 与 load_game。',
            },
            {
              label: '在虚拟文件沙盒中真实写入合法的 /workspace/save.json 存档文件',
              passed: fileOk,
              detail: fileOk
                ? 'save.json 存档文件内容完整合法，可在右侧文件沙盒直接查看！'
                : '请用 json.dump 将完整角色状态与背包写入 /workspace/save.json。',
            },
            {
              label: '读档恢复输出 勇者林克 7 260 与 {\'药水\': 2, \'盾牌\': 1}',
              passed: outOk,
              detail: outOk
                ? '内存清空后依然从磁盘文件完美恢复角色属性与背包！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '盛大收官！你已经走完从零基础语法、数据结构、经典算法、数据库 SQL 到小游戏引擎的全部 38 模块 114 节课程！'
              : '还有一点小偏差，按提示微调：',
            checks,
          };
        },
      },
    },
  ],
};
