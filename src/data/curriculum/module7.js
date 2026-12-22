/**
 * 模块 7：玩转字符串与切片（7.1 – 7.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

function findVar(variables, name) {
  return (variables || []).find((v) => v.name === name) || null;
}

export const module7 = {
  id: 'module-7',
  order: 7,
  title: '模块 7：玩转字符串与切片',
  summary: '掌握字符串索引与切片、文本清理替换查找，以及拆分与拼接。',
  lessons: [
    {
      id: '7-1',
      moduleId: 'module-7',
      code: '7.1',
      title: '索引与切片（精准截取字符串或列表的某一段）',
      coreConcept:
        '字符串和列表一样，每个字符都有从 0 开始的编号；负数表示从末尾倒着数（-1 就是最后一个）。写 [开始:结束] 能切出一段内容，口诀是「含头不含尾」（包含开始，不包含结束）。',
      exampleCode: [
        'phone = "13812345678"',
        'print(phone[0])',
        'print(phone[-1])',
        'print(phone[0:3])',
        'print(phone[-4:])',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '存入一个 11 位手机号字符串，正向编号为 0 到 10，倒数编号为 -1 到 -11。',
        },
        {
          line: 2,
          text: 'phone[0] 取出第 1 个字符 "1"。',
        },
        {
          line: 3,
          text: 'phone[-1] 从后往前数，直接取出最后一个字符 "8"。',
        },
        {
          line: 4,
          text: '切片 [0:3] 遵循“含头不含尾”，取出编号 0、1、2 共 3 个字符，得到号段 "138"。',
        },
        {
          line: 5,
          text: '冒号右边留空表示“一直切到末尾”：[-4:] 精准取出手机尾号后 4 位 "5678"。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 4 行的 phone[0:3] 改成 phone[3:7] 截取中间 4 位；再试试写 print(phone[20]) 故意越界一次，观察右侧「报错人话翻译卡」对 IndexError 的解释，然后删掉越界那行。',
        observeQuestion:
          '为什么 phone[0:3] 切出来的是 3 个字符而不是 4 个？如果写成 phone[:3]（省略开头的 0），结果一样吗？',
      },
      challenge: {
        title: '快递单号脱敏提取',
        scenario:
          '下方给出了快递单号 order = "SF2026091888"。请用切片语法提取：开头的 2 位快递公司代码存入 prefix，末尾的 4 位数字存入 tail，最后分两行打印 prefix 和 tail。',
        requirements: [
          '使用切片语法（如 [0:2] 和 [-4:]）提取，不要直接手写字符串 "SF" 和 "1888"',
          '变量 prefix 的值为 "SF"，变量 tail 的值为 "1888"',
          '终端分两行输出 SF 和 1888',
        ],
        starterCode: [
          'order = "SF2026091888"',
          '# 1. 用切片取出前 2 位存入 prefix，取出后 4 位存入 tail',
          '# 2. 分两行打印 prefix 和 tail',
          '',
        ].join('\n'),
        hints: [
          '取前 2 位字符（编号 0 和 1）：prefix = order[0:2]（也可以简写成 order[:2]）。',
          '取最后 4 位字符：tail = order[-4:]。',
          '最后两行分别写 print(prefix) 和 print(tail)。',
        ],
        solution: [
          'order = "SF2026091888"',
          'prefix = order[0:2]',
          'tail = order[-4:]',
          'print(prefix)',
          'print(tail)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const usedSlice = Boolean(meta.hasSlice);
          const vPre = findVar(variables, 'prefix');
          const vTail = findVar(variables, 'tail');
          const varsOk =
            vPre && vPre.rawType === 'str' && vPre.value === "'SF'" &&
            vTail && vTail.rawType === 'str' && vTail.value === "'1888'";
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === 'SF' &&
            lines[1].trim() === '1888';

          const checks = [
            {
              label: '使用切片语法 [开始:结束] 截取字符串',
              passed: usedSlice,
              detail: usedSlice
                ? '已检测到切片操作，不是直接写死结果。'
                : '请用 order[0:2] 和 order[-4:] 这样的切片语法来截取。',
            },
            {
              label: 'prefix 为 "SF"，tail 为 "1888"',
              passed: Boolean(varsOk),
              detail: varsOk
                ? '两个切片结果全部准确。'
                : `当前 prefix=${vPre ? vPre.value : '未定义'}，tail=${vTail ? vTail.value : '未定义'}。`,
            },
            {
              label: '分两行输出 SF 和 1888',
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
              ? '通关成功！你已经掌握了 Python 最优雅的切片与负数索引。'
              : '还有几处细节没对上，对照下面提示调整：',
            checks,
          };
        },
      },
    },

    {
      id: '7-2',
      moduleId: 'module-7',
      code: '7.2',
      title: '文本清理与查找（strip、lower/upper、replace 与 in）',
      coreConcept:
        '字符串自带一套清理工具：.strip() 去掉两头空格，.lower()/.upper() 统一大小写，.replace(旧, 新) 替换文字；用 关键词 in 字符串 可以直接判断是否包含某段字。',
      exampleCode: [
        'raw = "  PyThon-入门  "',
        'clean = raw.strip().lower()',
        'fixed = clean.replace("-", " ")',
        'print(fixed)',
        'print("python" in fixed)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '模拟用户输入的一段带多余空格、大小写混乱的原始文字。',
        },
        {
          line: 2,
          text: '先用 .strip() 砍掉前后空格，再紧接着 .lower() 把所有英文字母统一转成小写，得到 "python-入门"。',
        },
        {
          line: 3,
          text: '用 .replace("-", " ") 把短横线替换成空格，得到干净的 "python 入门"。',
        },
        {
          line: 4,
          text: '打印整理好的文本。',
        },
        {
          line: 5,
          text: '用 in 检查 "python" 是否出现在 fixed 里面，结果为真假值 True。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 2 行的 .lower() 改成 .upper() 并点击「运行代码」，同时观察第 4 行和第 5 行的输出变化。',
        observeQuestion:
          '改成 .upper() 后，为什么第 5 行的 "python" in fixed 会变成 False？说明 in 判断大小写敏感吗？',
      },
      challenge: {
        title: '清洗用户注册邮箱',
        scenario:
          '下方收到一个格式凌乱的邮箱 raw_email = "  Alice_2026@QQ.COM  "。请先用 .strip() 和 .lower() 清洗后存入 email，再用 .replace() 把 "qq.com" 替换成 "foxmail.com" 存入 new_email；第 1 行打印 new_email，第 2 行用 in 判断并打印 "@" 是否在 new_email 中。',
        requirements: [
          '依次使用 .strip()、.lower() 和 .replace() 清理与替换',
          '使用 "@" in new_email 判断是否包含 @ 符号',
          '第 1 行输出 alice_2026@foxmail.com，第 2 行输出 True',
        ],
        starterCode: [
          'raw_email = "  Alice_2026@QQ.COM  "',
          '# 1. 去空格并转小写存入 email',
          '# 2. 把 qq.com 替换为 foxmail.com 存入 new_email',
          '# 3. 分两行打印 new_email 和 "@" in new_email',
          '',
        ].join('\n'),
        hints: [
          '第 1 步去空格转小写：email = raw_email.strip().lower()',
          '第 2 步替换域名：new_email = email.replace("qq.com", "foxmail.com")',
          '第 3 步打印两行：print(new_email) 和 print("@" in new_email)。',
        ],
        solution: [
          'raw_email = "  Alice_2026@QQ.COM  "',
          'email = raw_email.strip().lower()',
          'new_email = email.replace("qq.com", "foxmail.com")',
          'print(new_email)',
          'print("@" in new_email)',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const calls = meta.callNames || [];
          const usedTools =
            calls.includes('strip') && calls.includes('lower') && calls.includes('replace');
          const usedIn = (meta.compareOps || []).includes('In');
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === 'alice_2026@foxmail.com' &&
            lines[1].trim() === 'True';

          const checks = [
            {
              label: '调用了 .strip()、.lower() 和 .replace() 清洗文本',
              passed: usedTools,
              detail: usedTools
                ? '三个字符串清理工具全部用到。'
                : '请确保同时使用 .strip()、.lower() 和 .replace() 处理 raw_email。',
            },
            {
              label: '使用 in 关键字检查 "@" 是否存在',
              passed: usedIn,
              detail: usedIn
                ? '已检测到 in 包含判断。'
                : '第 2 行请使用 print("@" in new_email)，不要直接写 print(True)。',
            },
            {
              label: '输出 alice_2026@foxmail.com 与 True',
              passed: outOk,
              detail: outOk
                ? '邮箱清洗与校验结果完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！以后处理表单输入、杂乱数据时，这一套清洗组合拳非常实用。'
              : '离通过只差一步，对照下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '7-3',
      moduleId: 'module-7',
      code: '7.3',
      title: '拆分与拼接（.split() 切列表，.join() 粘成句子）',
      coreConcept:
        '.split(分隔符) 能按指定符号把一段文字切成列表；反过来，连接符.join(列表) 能把文字列表重新粘成一句话。一拆一拼，是处理标签、表格文本的常用招式。',
      exampleCode: [
        'tags_text = "编程,阅读,跑步"',
        'tag_list = tags_text.split(",")',
        'print(tag_list)',
        'pretty = " / ".join(tag_list)',
        'print(pretty)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '一整串用英文逗号连起来的兴趣标签文字。',
        },
        {
          line: 2,
          text: '用 .split(",") 按逗号把文字切开，变成装有 3 个元素的列表 ["编程", "阅读", "跑步"]。',
        },
        {
          line: 3,
          text: '打印切出来的列表，可以在右侧监视器看到 tag_list 类型变成了列表 (list)。',
        },
        {
          line: 4,
          text: '用 " / " 当胶水，调用 .join(tag_list) 把列表里的文字重新粘成 "编程 / 阅读 / 跑步"。',
        },
        {
          line: 5,
          text: '打印拼接后的漂亮字符串。',
        },
      ],
      tweakTask: {
        instruction:
          '点击「单步跟踪」观察变量监视器中数据如何从文字 → 列表 → 文字变换；然后把第 4 行的 " / " 改成 " -> " 再运行看看效果。',
        observeQuestion:
          '注意第 4 行的写法：" / ".join(tag_list) 中，连接符写在前面还是括号里面？列表写在前面还是括号里面？',
      },
      challenge: {
        title: '点餐单拆分与小票重排',
        scenario:
          '系统传来的点餐记录是用竖线隔开的：menu_text = "豆浆|油条|茶叶蛋"。请用 .split("|") 把它拆成列表 items，再用 " + ".join(items) 拼成小票文字 receipt，最后分两行打印 items 和 receipt。',
        requirements: [
          '使用 .split("|") 将 menu_text 拆分为列表 items',
          '使用 " + ".join(items) 将列表拼接为文字 receipt',
          '第 1 行输出列表 [\'豆浆\', \'油条\', \'茶叶蛋\']，第 2 行输出 豆浆 + 油条 + 茶叶蛋',
        ],
        starterCode: [
          'menu_text = "豆浆|油条|茶叶蛋"',
          '# 1. 用 .split("|") 拆分成列表 items',
          '# 2. 用 " + ".join(items) 拼接成 receipt',
          '# 3. 分两行打印 items 和 receipt',
          '',
        ].join('\n'),
        hints: [
          '拆分列表：items = menu_text.split("|")',
          '注意 " + " 两边各有一个空格：receipt = " + ".join(items)',
          '最后写 print(items) 和 print(receipt)。',
        ],
        solution: [
          'menu_text = "豆浆|油条|茶叶蛋"',
          'items = menu_text.split("|")',
          'receipt = " + ".join(items)',
          'print(items)',
          'print(receipt)',
        ].join('\n'),
        validator: ({ lines, variables, meta }) => {
          const calls = meta.callNames || [];
          const usedBoth = calls.includes('split') && calls.includes('join');
          const vItems = findVar(variables, 'items');
          const itemsOk =
            vItems &&
            vItems.rawType === 'list' &&
            vItems.value === "['豆浆', '油条', '茶叶蛋']";
          const outOk =
            lines.length === 2 &&
            lines[0].trim() === "['豆浆', '油条', '茶叶蛋']" &&
            lines[1].trim() === '豆浆 + 油条 + 茶叶蛋';

          const checks = [
            {
              label: '使用 .split() 拆分并使用 .join() 拼接',
              passed: usedBoth,
              detail: usedBoth
                ? '已检测到 .split() 和 .join() 组合调用。'
                : '请同时使用 .split("|") 和 " + ".join(items)。',
            },
            {
              label: "列表 items 等于 ['豆浆', '油条', '茶叶蛋']",
              passed: Boolean(itemsOk),
              detail: itemsOk
                ? '列表拆分结果完全正确。'
                : `当前 items=${vItems ? vItems.value : '未定义'}。`,
            },
            {
              label: '分两行准确输出列表与「豆浆 + 油条 + 茶叶蛋」',
              passed: outOk,
              detail: outOk
                ? '两行输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]，注意 + 号两边是否留了空格。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 7！你已经熟练掌握了字符串切片、清理、拆分与拼接全套技能。'
              : '还有一点小偏差，按下面提示检查：',
            checks,
          };
        },
      },
    },
  ],
};
