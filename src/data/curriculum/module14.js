/**
 * 模块 14：生成器与装饰器（读懂高级 Python 的核心）（14.1 – 14.3）
 * 进阶课程约束：coreConcept ≤ 160 字，exampleCode ≤ 15 行
 */

export const module14 = {
  id: 'module-14',
  order: 14,
  title: '模块 14：生成器与装饰器（读懂高级 Python）',
  summary: '掌握 yield 按需产出生成器、高阶函数与闭包，以及 @decorator 装饰器。',
  lessons: [
    {
      id: '14-1',
      moduleId: 'module-14',
      code: '14.1',
      title: '生成器 yield 与按需产出（暂停并记住进度）',
      coreConcept:
        '列表会一次性把所有数据塞进内存，而把函数里的 return 换成 yield，就变成了「生成器」：每次调用 next() 只产出 1 个值并原地暂停，记住上次停在哪，下次调用再继续跑，极省内存。',
      exampleCode: [
        'def ticket_machine():',
        '    yield "A001"',
        '    yield "A002"',
        '    yield "A003"',
        '',
        'gen = ticket_machine()',
        'print(next(gen))',
        'print(next(gen))',
        'print(next(gen))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义一个叫号机生成器函数（只要里面出现了 yield，它就是生成器函数）。' },
        { line: 2, text: '第 1 次被 next() 唤醒时，吐出 "A001" 然后原地冻结暂停。' },
        { line: 3, text: '第 2 次被 next() 唤醒时，从上次暂停处接着跑，吐出 "A002" 再暂停。' },
        { line: 4, text: '第 3 次吐出 "A003"；之后如果再要就会耗尽。' },
        { line: 5, text: '空行分隔。' },
        { line: 6, text: '注意！这行只是造出一个待产出的生成器对象 gen，并不会立刻运行第 2 行！' },
        { line: 7, text: '第 1 次调用 next(gen) 触发叫号机，拿到并打印 A001。' },
        { line: 8, text: '第 2 次调用 next(gen) 从第 2 行继续，拿到并打印 A002。' },
        { line: 9, text: '第 3 次调用 next(gen) 拿到并打印 A003。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」重点看右侧变量监视器中 gen 的状态变化（从「Generator (待产出)」一路推进）；再试试在第 9 行后再多加一行 print(next(gen))，体验新加入的「生成器已取完 (StopIteration)」翻译卡，看完删掉。',
        observeQuestion:
          '单步执行第 6 行 gen = ticket_machine() 时，为什么没有马上跳进第 2 行执行？',
      },
      challenge: {
        title: '偶数按需发号生成器',
        scenario:
          '请定义生成器函数 even_nums(limit)：用循环和 yield 依次按需产出 2 到 limit 之间的所有偶数（例如 limit=6 时依次产出 2、4、6）。创建生成器 g = even_nums(6)，并用 next(g) 依次取出并打印 2、4、6 三行。',
        requirements: [
          '定义生成器函数 even_nums(limit)，内部必须使用 yield 按需产出（不要建列表 return）',
          '创建 g = even_nums(6) 并通过 next(g) 取出结果打印',
          '依次输出 3 行：2、4、6',
        ],
        starterCode: [
          '# 1. 定义生成器函数 def even_nums(limit): 用循环和 yield 产出 2, 4, 6...',
          '# 2. 创建 g = even_nums(6)，用 next(g) 取出并打印 3 次',
          '',
        ].join('\n'),
        hints: [
          '用 range(2, limit + 1, 2) 可以按步长 2 生成 2, 4, 6：for n in range(2, limit + 1, 2): yield n。',
          '创建生成器：g = even_nums(6)。',
          '连续打印 3 次：print(next(g)) 写 3 行（或循环 3 次调用 next(g)）。',
        ],
        solution: [
          'def even_nums(limit):',
          '    for n in range(2, limit + 1, 2):',
          '        yield n',
          '',
          'g = even_nums(6)',
          'print(next(g))',
          'print(next(g))',
          'print(next(g))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const hasGenFn = Boolean(
            meta.hasDef && (meta.funcDefs || []).includes('even_nums') && meta.hasYield
          );
          const usedNext = (meta.callNames || []).includes('next');
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '2' &&
            lines[1].trim() === '4' &&
            lines[2].trim() === '6';

          const checks = [
            {
              label: '定义包含 yield 的生成器函数 even_nums(limit)',
              passed: hasGenFn,
              detail: hasGenFn
                ? '已检测到生成器函数 even_nums 与 yield 语句。'
                : '请定义 def even_nums(limit): 并在内部使用 yield 产出偶数。',
            },
            {
              label: '使用 next() 按需从生成器取出数据',
              passed: usedNext,
              detail: usedNext
                ? '已检测到 next() 唤醒调用。'
                : '请使用 next(g) 逐个唤醒生成器取出数值。',
            },
            {
              label: '依次输出 2、4、6 三行偶数',
              passed: outOk,
              detail: outOk
                ? '生成器按需产出结果全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经真正理解了生成器「按需计算、随时暂停」的核心魅力。'
              : '还有一点小偏差，对照提示调整一下：',
            checks,
          };
        },
      },
    },

    {
      id: '14-2',
      moduleId: 'module-14',
      code: '14.2',
      title: '函数也是数据（高阶函数与闭包铺垫）',
      coreConcept:
        '在 Python 里，函数名不加括号就是一个普通数据：既能存进变量、也能当参数或返回值传来传去。函数里面再套一个小函数（闭包），小函数能牢牢记住外层传进来的配置参数。',
      exampleCode: [
        'def make_discount(rate):',
        '    def apply(price):',
        '        return int(price * rate)',
        '    return apply',
        '',
        'vip_calc = make_discount(0.8)',
        'svip_calc = make_discount(0.5)',
        'print(vip_calc(100))',
        'print(svip_calc(100))',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '外层“造工具工厂”函数：接收折扣率 rate。' },
        { line: 2, text: '在工厂里现造一个小函数 apply，它记住了外层的 rate。' },
        { line: 3, text: '算折后价并转成整数返回。' },
        { line: 4, text: '注意这里 return apply 没加括号！意思是把小函数工具本身交出去，不是立刻运行它。' },
        { line: 5, text: '空行分隔。' },
        { line: 6, text: '造出一个专门打 8 折的计算工具，存进变量 vip_calc。' },
        { line: 7, text: '再造出一个专门打 5 折的计算工具，存进变量 svip_calc。' },
        { line: 8, text: '调用 8 折工具算 100 元折后价，输出 80。' },
        { line: 9, text: '调用 5 折工具算 100 元折后价，输出 50。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」看第 6、7 行执行后，右侧变量监视器里的 vip_calc 和 svip_calc 都是 <函数 apply()>；接着新增一行 print(vip_calc(200)) 运行验证它记住了 0.8。',
        observeQuestion:
          '第 4 行的 return apply 为什么不能写成 return apply()？vip_calc 和 svip_calc 明明都是 apply，为什么算出的结果不同？',
      },
      challenge: {
        title: '定制前缀日志生成器（闭包工厂）',
        scenario:
          '请编写闭包工厂函数 make_tagger(tag)：内部定义小函数 format_msg(text) 返回 f"[{tag}] {text}"，外层返回 format_msg（不加括号）。外部用 info = make_tagger("INFO") 和 warn = make_tagger("WARN") 造出两个工具，并分两行打印 info("启动成功") 和 warn("电量偏低")。',
        requirements: [
          '定义外层函数 make_tagger(tag) 并在内部嵌套小函数返回格式化文字',
          '外层返回内层函数本身（不加括号），分别造出 info 和 warn 两个工具',
          '第 1 行输出 [INFO] 启动成功，第 2 行输出 [WARN] 电量偏低',
        ],
        starterCode: [
          '# 1. 定义闭包工厂 make_tagger(tag)，内部嵌套小函数返回 "[tag] text"',
          '# 2. 造出 info = make_tagger("INFO") 和 warn = make_tagger("WARN")',
          '# 3. 分两行打印 info("启动成功") 和 warn("电量偏低")',
          '',
        ].join('\n'),
        hints: [
          '外层写 def make_tagger(tag):，里面缩进 4 空格写 def format_msg(text):。',
          '内层写 return f"[{tag}] {text}"，外层最后写 return format_msg（千万别加括号）。',
          '外部调用：info = make_tagger("INFO")、warn = make_tagger("WARN")，再 print(info("启动成功")) 与 print(warn("电量偏低"))。',
        ],
        solution: [
          'def make_tagger(tag):',
          '    def format_msg(text):',
          '        return f"[{tag}] {text}"',
          '    return format_msg',
          '',
          'info = make_tagger("INFO")',
          'warn = make_tagger("WARN")',
          'print(info("启动成功"))',
          'print(warn("电量偏低"))',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const defs = meta.funcDefs || [];
          const hasClosure = defs.includes('make_tagger') && defs.length >= 2 && Boolean(meta.hasReturn);
          const factoryCalls = (meta.callNames || []).filter((n) => n === 'make_tagger').length;
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '[INFO] 启动成功' &&
            lines[1].trim() === '[WARN] 电量偏低';

          const checks = [
            {
              label: '定义了嵌套闭包工厂 make_tagger(tag) 并返回内层函数',
              passed: hasClosure,
              detail: hasClosure
                ? '已检测到外层 make_tagger 与嵌套内层函数定义。'
                : '请在 make_tagger(tag) 内部再定义一个小函数并返回它。',
            },
            {
              label: '调用 make_tagger 至少 2 次定制不同标签工具',
              passed: factoryCalls >= 2,
              detail:
                factoryCalls >= 2
                  ? `检测到 ${factoryCalls} 次 make_tagger() 定制调用。`
                  : '请分别调用 make_tagger("INFO") 和 make_tagger("WARN")。',
            },
            {
              label: '分两行输出「[INFO] 启动成功」和「[WARN] 电量偏低」',
              passed: outOk,
              detail: outOk
                ? '闭包定制输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！看懂了闭包，下一节的 @装饰器 对你来说就是顺水推舟。'
              : '还有几处没对上，按提示微调后再提交：',
            checks,
          };
        },
      },
    },

    {
      id: '14-3',
      moduleId: 'module-14',
      code: '14.3',
      title: '装饰器 @decorator 入门（给函数无痛套外衣）',
      coreConcept:
        '想给多个函数统一加上“执行前打印日志”功能，又不想挨个改原函数内部代码？写一个接收函数并返回包装函数的装饰器，用 @装饰器名 戴在原函数头上即可自动生效。',
      exampleCode: [
        'def log_call(func):',
        '    def wrapper():',
        '        print("【日志】开始执行")',
        '        func()',
        '        print("【日志】执行结束")',
        '    return wrapper',
        '',
        '@log_call',
        'def backup():',
        '    print("正在备份数据...")',
        '',
        'backup()',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '定义装饰器 log_call，接收准备被包装的原函数 func。' },
        { line: 2, text: '定义一个新外衣函数 wrapper，负责在原函数前后插队干活。' },
        { line: 3, text: '原函数跑之前，先自动打印一条开始日志。' },
        { line: 4, text: '真正调用传进来的原函数 func()。' },
        { line: 5, text: '原函数跑完后，再自动打印一条结束日志。' },
        { line: 6, text: '把这件带日志功能的新外衣 wrapper 交出去替换原函数。' },
        { line: 7, text: '空行分隔。' },
        { line: 8, text: '魔法语法 @log_call！它等价于在定义完后自动执行 backup = log_call(backup)。' },
        { line: 9, text: '原函数 backup 本身只需专注写备份逻辑，一行日志代码都不用掺杂。' },
        { line: 10, text: '备份核心业务代码。' },
        { line: 11, text: '空行分隔。' },
        { line: 12, text: '调用 backup() 时，实际跑的是套了外衣的 wrapper()，自动输出 3 行。' },
      ],
      tweakTask: {
        instruction:
          '点「单步跟踪」走完第 12 行 backup()，亲眼看执行顺序如何进入 wrapper → 跳进 backup → 回到 wrapper 收尾；再给另外一个新函数戴上 @log_call 复用一次。',
        observeQuestion:
          '如果不使用装饰器，想给 10 个函数都加上开始/结束日志会多麻烦？@log_call 的本质其实就是哪一行赋值？',
      },
      challenge: {
        title: '自动加分隔线的标题装饰器',
        scenario:
          '请编写装饰器 add_border(func)：内部 wrapper() 先打印 "==="，再调用 func()，最后再打印 "==="。用 @add_border 装饰函数 show_title()（内部只打印「每日工作简报」），最后调用 show_title()。',
        requirements: [
          '定义装饰器函数 add_border(func) 并返回内层 wrapper 函数',
          '使用 @add_border 语法糖装饰 show_title() 函数',
          '调用 show_title() 后依次输出 3 行：===、每日工作简报、===',
        ],
        starterCode: [
          '# 1. 定义装饰器 def add_border(func): 在原函数前后各打印一行 "==="',
          '# 2. 用 @add_border 装饰 show_title()（只打印“每日工作简报”）',
          '# 3. 调用 show_title()',
          '',
        ].join('\n'),
        hints: [
          '装饰器骨架：def add_border(func): 里写 def wrapper():，依次 print("===")、func()、print("===")，最后 return wrapper。',
          '在 def show_title(): 正上方紧贴着写 @add_border。',
          '最后顶格调用 show_title()。',
        ],
        solution: [
          'def add_border(func):',
          '    def wrapper():',
          '        print("===")',
          '        func()',
          '        print("===")',
          '    return wrapper',
          '',
          '@add_border',
          'def show_title():',
          '    print("每日工作简报")',
          '',
          'show_title()',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const defs = meta.funcDefs || [];
          const hasDec = Boolean(
            meta.hasDecorator && defs.includes('add_border') && defs.includes('show_title')
          );
          const outOk =
            lines.length === 3 &&
            lines[0].trim() === '===' &&
            lines[1].trim() === '每日工作简报' &&
            lines[2].trim() === '===';

          const checks = [
            {
              label: '定义 add_border 装饰器并用 @add_border 装饰 show_title',
              passed: hasDec,
              detail: hasDec
                ? '已检测到 add_border 装饰器与 @ 语法应用。'
                : '请定义 add_border(func) 并在 def show_title(): 上方使用 @add_border。',
            },
            {
              label: '依次输出「===」「每日工作简报」「===」',
              passed: outOk,
              detail: outOk
                ? '装饰器上下包边效果完美达成！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 14！生成器和装饰器是读懂 Flask/FastAPI 等高级框架的两把金钥匙。'
              : '还有一点小偏差，按提示微调后再提交：',
            checks,
          };
        },
      },
    },
  ],
};
