/**
 * 模块 16：实用标准库——时间与正则表达式（16.1 – 16.3）
 * 进阶课程约束：coreConcept ≤ 160 字，exampleCode ≤ 15 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module16 = {
  id: 'module-16',
  order: 16,
  title: '模块 16：实用标准库——时间与正则表达式',
  summary: '掌握 datetime 日期推算与格式化、re.findall 正则提取，以及 re.search/re.sub 校验脱敏。',
  lessons: [
    {
      id: '16-1',
      moduleId: 'module-16',
      code: '16.1',
      title: '日期时间计算 datetime（格式化与加减天数）',
      coreConcept:
        '导入 datetime 和 timedelta 后：用 strftime("%Y年%m月%d日") 可把日期转成易读的中文格式；用 日期 + timedelta(days=7) 可自动跨月跨年推算几天后的截止日期，两日期相减还能算倒计时天数。',
      exampleCode: [
        'from datetime import datetime, timedelta',
        '',
        'now = datetime.now()',
        'print(now.strftime("%Y年%m月%d日"))',
        'start = datetime(2026, 5, 1)',
        'deadline = start + timedelta(days=7)',
        'print(f"截止日期：{deadline.strftime(\'%Y-%m-%d\')}")',
        'print(f"相差天数：{(deadline - start).days}天")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '从 datetime 标准库借来 datetime（日期时间）和 timedelta（时间间隔）两个工具。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: 'datetime.now() 获取电脑此刻的年月日与时分秒。' },
        { line: 4, text: 'strftime 按格式模版转成中文文字：%Y 是 4 位年份、%m 是两位月份、%d 是两位日期。' },
        { line: 5, text: '手动构造一个指定日期：2026 年 5 月 1 日。' },
        { line: 6, text: '给 start 加上 7 天时间间隔，算出 5 月 8 日。' },
        { line: 7, text: '格式化打印截止日期 2026-05-08。' },
        { line: 8, text: '两个日期直接相减会得到一个时间差，取 .days 属性就是相差的整天数 7。' },
      ],
      tweakTask: {
        instruction:
          '把第 6 行的 timedelta(days=7) 改成 timedelta(days=35) 再运行，观察 datetime 是如何自动跨过 5 月（31 天）精准算到 6 月的。',
        observeQuestion:
          '日期相减 (deadline - start) 得到的变量是什么类型？为什么后面要加 .days 才能拿到纯数字天数？',
      },
      challenge: {
        title: '会员 30 天到期日与倒计时计算',
        scenario:
          '用户开通会员日期为 join_day = datetime(2026, 3, 20)。请用 timedelta(days=30) 算出到期日 expire_day：① 第 1 行用 strftime("%Y年%m月%d日") 打印到期日；② 第 2 行计算并打印从 datetime(2026, 4, 1) 到 expire_day 还剩多少天（只输出整数天数 18）。',
        requirements: [
          '使用 datetime 与 timedelta(days=30) 推算 expire_day（不要手算日期）',
          '使用 strftime("%Y年%m月%d日") 格式化输出第 1 行：2026年04月19日',
          '第 2 行用日期相减 .days 输出倒计时天数 18',
        ],
        starterCode: [
          'from datetime import datetime, timedelta',
          'join_day = datetime(2026, 3, 20)',
          'today = datetime(2026, 4, 1)',
          '# 1. 用 timedelta(days=30) 算出 expire_day 并格式化打印 "YYYY年MM月DD日"',
          '# 2. 打印 (expire_day - today).days',
          '',
        ].join('\n'),
        hints: [
          '推算 30 天后：expire_day = join_day + timedelta(days=30)。',
          '中文格式化：print(expire_day.strftime("%Y年%m月%d日"))。',
          '剩余天数：print((expire_day - today).days)。',
        ],
        solution: [
          'from datetime import datetime, timedelta',
          'join_day = datetime(2026, 3, 20)',
          'today = datetime(2026, 4, 1)',
          'expire_day = join_day + timedelta(days=30)',
          'print(expire_day.strftime("%Y年%m月%d日"))',
          'print((expire_day - today).days)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const usedDt =
            (meta.imports || []).includes('datetime') &&
            calls.includes('timedelta') &&
            calls.includes('strftime');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '2026年04月19日' &&
            lines[1].trim() === '18';

          const checks = [
            {
              label: '使用 datetime、timedelta 和 strftime 计算并格式化日期',
              passed: usedDt,
              detail: usedDt
                ? '已检测到 timedelta 推算与 strftime 格式化。'
                : '请使用 timedelta(days=30) 计算到期日并用 .strftime() 格式化。',
            },
            {
              label: '第 1 行输出「2026年04月19日」，第 2 行输出「18」',
              passed: outOk,
              detail: outOk
                ? '跨月推算与倒计时天数全部精准！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后遇到到期提醒、活动倒计时再也不用自己翻日历数大小月了。'
              : '还有一点小偏差，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '16-2',
      moduleId: 'module-16',
      code: '16.2',
      title: '正则提取 re.findall（从杂乱文本里精准抓数字）',
      coreConcept:
        '正则表达式是一套按“长相”找文字的模板。导入 re 模块后，re.findall(r"规则", 原文) 会把所有符合长相的片段装进列表返回：记住最常用的 \\d+ 就代表“连续的一串数字”。',
      exampleCode: [
        'import re',
        '',
        'msg = "今天买了苹果28元，牛奶15元，停车费8元。"',
        'nums = re.findall(r"\\d+", msg)',
        'print(nums)',
        'total = sum(int(x) for x in nums)',
        'print(f"合计：{total}元")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 Python 内置的正则表达式库 re。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '一段夹杂着中文、标点和金额的杂乱消费记录。' },
        { line: 4, text: 'r"\\d+" 里 \\d 代表单个数字，+ 代表连续 1 个以上；前面的 r 表示原样字符串。findall 返回 ["28", "15", "8"]。' },
        { line: 5, text: '打印抓出来的所有数字文字列表。' },
        { line: 6, text: '把抓出来的文字数字逐个用 int() 转成整数再求总和。' },
        { line: 7, text: '打印自动汇总后的消费总金额 51 元。' },
      ],
      tweakTask: {
        instruction:
          '在第 3 行的 msg 末尾加上 "，打车32元" 再点击「运行代码」，观察 nums 和合计金额如何自动更新；也可以试试把规则改成 r"\\d"（去掉 + 号）看抓出来的数字变成什么样，再改回 r"\\d+"。',
        observeQuestion:
          '去掉 + 号只写 r"\\d" 后，"28" 为什么被拆成了 "2" 和 "8"？+ 号起什么作用？',
      },
      challenge: {
        title: '从外卖短信抓取全部金额并汇总',
        scenario:
          '收到外卖短信 sms = "【外卖】您的订单包含：汉堡35元、薯条12元、可乐8元，配送费5元。"。请用 re.findall(r"\\d+", sms) 抓取所有金额存入列表 prices，第 1 行打印 prices，第 2 行把它们转整数求和并打印总金额 60。',
        requirements: [
          '导入 re 并使用 re.findall(r"\\d+", sms) 提取所有金额存入 prices',
          '第 1 行输出 [\'35\', \'12\', \'8\', \'5\']',
          '第 2 行计算并输出总金额 60（不要手算写死）',
        ],
        starterCode: [
          'import re',
          'sms = "【外卖】您的订单包含：汉堡35元、薯条12元、可乐8元，配送费5元。"',
          '# 1. 用 re.findall(r"\\d+", sms) 提取全部金额存入 prices 并打印',
          '# 2. 将 prices 转整数求和并打印总价',
          '',
        ].join('\n'),
        hints: [
          '提取所有数字：prices = re.findall(r"\\d+", sms)，然后 print(prices)。',
          '求和写法：total = sum(int(x) for x in prices)（或用 for 循环把 int(x) 累加进 total）。',
          '最后一行打印 print(total)。',
        ],
        solution: [
          'import re',
          'sms = "【外卖】您的订单包含：汉堡35元、薯条12元、可乐8元，配送费5元。"',
          'prices = re.findall(r"\\d+", sms)',
          'print(prices)',
          'total = sum(int(x) for x in prices)',
          'print(total)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedRe =
            (meta.imports || []).includes('re') &&
            (meta.callNames || []).includes('findall');
          const vPrices = findVar(variables, 'prices');
          const varOk =
            vPrices &&
            vPrices.rawType === 'list' &&
            vPrices.value === "['35', '12', '8', '5']";
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['35', '12', '8', '5']" &&
            lines[1].trim() === '60';

          const checks = [
            {
              label: '使用 re.findall() 正则提取短信中的全部金额',
              passed: usedRe && Boolean(varOk),
              detail:
                usedRe && varOk
                  ? '成功通过 re.findall() 提取出 4 笔金额！'
                  : `请用 prices = re.findall(r"\\d+", sms) 提取（当前 prices=${vPrices ? vPrices.value : '未定义'}）。`,
            },
            {
              label: '第 1 行输出金额列表，第 2 行输出汇总总价 60',
              passed: outOk,
              detail: outOk
                ? '抓取与汇总结果全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！只记住 r"\\d+" 这一招，就已经能搞定一大半日常文本数字提取工作。'
              : '还有几处没对上，对照提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '16-3',
      moduleId: 'module-16',
      code: '16.3',
      title: '正则校验与脱敏（re.search 查格式，re.sub 替隐私）',
      coreConcept:
        're.search(规则, 原文) 用来检查文字里有没有匹配项（找到返回 Match，找不到返回 None）；re.sub(规则, 替换成, 原文) 则能把匹配到的敏感信息（如手机号中间 4 位）一键替换脱敏。',
      exampleCode: [
        'import re',
        '',
        'phone = "13812345678"',
        'if re.search(r"^1\\d{10}$", phone):',
        '    print("手机号格式合法")',
        'text = "联系小王：13812345678，备用：13987654321"',
        'safe = re.sub(r"(\\d{3})\\d{4}(\\d{4})", r"\\1****\\2", text)',
        'print(safe)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入正则表达式模块 re。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '待校验的 11 位手机号字符串。' },
        { line: 4, text: '^ 表示开头，$ 表示结尾，^1\\d{10}$ 精准要求“以 1 开头、紧跟 10 位数字、没有多余字符”。' },
        { line: 5, text: 're.search 找到匹配（相当于 True），打印格式合法。' },
        { line: 6, text: '包含两个明文手机号的客服文本。' },
        { line: 7, text: '用两组小括号记住前 3 位(\\1)和后 4 位(\\2)，把中间 4 位替换成 ****，两条手机号一次全部打码！' },
        { line: 8, text: '打印打码脱敏后的安全文本。' },
      ],
      tweakTask: {
        instruction:
          '把第 3 行的 phone 改成 "138123"（位数不够）再运行，观察第 5 行会不会打印；再把第 7 行的 r"\\1****\\2" 改成 r"\\1----\\2" 看看替换效果。',
        observeQuestion:
          '为什么第 4 行规则前后要加上 ^ 和 $？如果去掉它们，只写 r"1\\d{10}"，遇到 15 位数字字符串会误判为合法吗？',
      },
      challenge: {
        title: '客服记录手机号校验与一键打码',
        scenario:
          '给定待校验号码 user_phone = "15900001234" 与客服文本 chat = "客户电话18655559999，请回电"。请：① 用 re.search(r"^1\\d{10}$", user_phone) 校验，合法打印「合法」，否则打印「非法」；② 用 re.sub() 把 chat 中的手机号中间 4 位打码成 **** 存入 masked 并打印。',
        requirements: [
          '使用 re.search() 校验 user_phone 是否满足 ^1\\d{10}$',
          '使用 re.sub() 将 chat 中的手机号中间 4 位替换为 ****',
          '第 1 行输出「合法」，第 2 行输出「客户电话186****9999，请回电」',
        ],
        starterCode: [
          'import re',
          'user_phone = "15900001234"',
          'chat = "客户电话18655559999，请回电"',
          '# 1. 用 re.search 校验 user_phone，打印 "合法" 或 "非法"',
          '# 2. 用 re.sub 对 chat 打码存入 masked 并打印',
          '',
        ].join('\n'),
        hints: [
          '格式校验：if re.search(r"^1\\d{10}$", user_phone): print("合法") else: print("非法")。',
          '打码替换：masked = re.sub(r"(\\d{3})\\d{4}(\\d{4})", r"\\1****\\2", chat)。',
          '最后一行写 print(masked)。',
        ],
        solution: [
          'import re',
          'user_phone = "15900001234"',
          'chat = "客户电话18655559999，请回电"',
          'if re.search(r"^1\\d{10}$", user_phone):',
          '    print("合法")',
          'else:',
          '    print("非法")',
          'masked = re.sub(r"(\\d{3})\\d{4}(\\d{4})", r"\\1****\\2", chat)',
          'print(masked)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const usedSearchSub =
            (meta.imports || []).includes('re') &&
            calls.includes('search') &&
            calls.includes('sub');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === '合法' &&
            lines[1].trim() === '客户电话186****9999，请回电';

          const checks = [
            {
              label: '使用 re.search() 校验格式并使用 re.sub() 脱敏替换',
              passed: usedSearchSub,
              detail: usedSearchSub
                ? '检测到 re.search() 与 re.sub() 组合使用。'
                : '请同时使用 re.search() 校验手机号和 re.sub() 替换中间 4 位。',
            },
            {
              label: '第 1 行输出「合法」，第 2 行输出「客户电话186****9999，请回电」',
              passed: outOk,
              detail: outOk
                ? '格式校验与隐私打码全部准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 16！时间推算与正则处理是日常自动化脚本里最高频的两大工具。'
              : '还有一点小偏差，对照提示微调一下：',
            checks,
          };
        },
      },
    },
  ],
};
