/**
 * 模块 1：让电脑开口说话（1.1 – 1.3）
 * 严格遵循“1 节 = 1 个原子知识点”、正文 ≤ 150 字、示例 ≤ 12 行
 */

export const module1 = {
  id: 'module-1',
  order: 1,
  title: '模块 1：让电脑开口说话',
  summary: '学会用 print 输出文字和算术结果，并用 # 给代码写笔记。',
  lessons: [
    {
      id: '1-1',
      moduleId: 'module-1',
      code: '1.1',
      title: '用 print 打印一句话（认识引号与括号）',
      coreConcept:
        '想让电脑把一句话显示在屏幕上，就写 print()。把想说的话放进英文小括号里，并用一对英文引号（双引号或单引号都行）包起来。',
      exampleCode: [
        'print("你好，世界！")',
        "print('我正在学 Python')",
        'print("写完一行，电脑会自动换下一行")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '让电脑在右侧终端显示「你好，世界！」。英文双引号告诉电脑里面是普通文字，小括号用来把要打印的内容装起来。',
        },
        {
          line: 2,
          text: '用英文单引号包住文字也能正常打印。只要开头和结尾用的引号种类一致，单引号和双引号效果完全相同。',
        },
        {
          line: 3,
          text: '每次调用 print()，打印完都会自动换行，所以这三句话会整整齐齐地分成三行显示。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 1 行双引号里的「你好，世界！」改成一句你自己的打招呼语，再把第 2 行改成你最喜欢的食物，然后点击「运行代码」。',
        observeQuestion:
          '试试把第 1 行末尾的英文引号删掉（或换成中文引号“”）再运行，看看右侧「报错人话翻译卡」会怎么提醒你，然后把它修好。',
      },
      challenge: {
        title: '早餐店欢迎牌',
        scenario:
          '请你用 print() 帮「阳光早餐铺」打印两行迎客信息：第 1 行打印「欢迎光临阳光早餐铺」，第 2 行打印「今日招牌：热豆浆配油条」。',
        requirements: [
          '至少使用 2 次 print()，分两行输出',
          '第 1 行输出：欢迎光临阳光早餐铺',
          '第 2 行输出：今日招牌：热豆浆配油条',
        ],
        starterCode: '# 在下面写两行 print 代码，分别打印迎客语和今日招牌\n',
        hints: [
          '每行都要写成 print("要显示的话") 的样子，括号和引号都必须是英文符号。',
          '第 1 行可以写：print("欢迎光临阳光早餐铺")',
          '第 2 行再另起一行写：print("今日招牌：热豆浆配油条")，注意不要漏字。',
        ],
        solution: 'print("欢迎光临阳光早餐铺")\nprint("今日招牌：热豆浆配油条")',
        validator: ({ lines, meta }) => {
          const usedTwoPrints = (meta.printCalls || 0) >= 2;
          const line1Ok = (lines[0] || '').trim() === '欢迎光临阳光早餐铺';
          const line2Ok = (lines[1] || '').trim() === '今日招牌：热豆浆配油条' ||
            (lines[1] || '').trim() === '今日招牌:热豆浆配油条';
          const exactTwoLines = lines.length === 2;

          const checks = [
            {
              label: '使用至少 2 次 print() 分别打印',
              passed: usedTwoPrints,
              detail: usedTwoPrints
                ? `检测到 ${meta.printCalls} 次 print() 调用。`
                : `当前只检测到 ${meta.printCalls || 0} 次 print()，请分两行各写一个 print()。`,
            },
            {
              label: '第 1 行准确打印「欢迎光临阳光早餐铺」',
              passed: line1Ok,
              detail: line1Ok
                ? '第 1 行内容完全正确。'
                : `当前第 1 行输出为「${lines[0] ?? '（空）'}」，请核对文字是否一致。`,
            },
            {
              label: '第 2 行准确打印「今日招牌：热豆浆配油条」',
              passed: line2Ok,
              detail: line2Ok
                ? '第 2 行内容完全正确。'
                : `当前第 2 行输出为「${lines[1] ?? '（空）'}」，请核对文字是否一致。`,
            },
            {
              label: '总共只输出这 2 行内容',
              passed: exactTwoLines,
              detail: exactTwoLines
                ? '输出行数刚好是 2 行。'
                : `当前一共输出了 ${lines.length} 行，请去掉多余的 print()。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经掌握了用 print() 和英文引号让电脑分多行说话。'
              : '还有几处细节没对上，对照下面的逐项提示微调一下再提交：',
            checks,
          };
        },
      },
    },

    {
      id: '1-2',
      moduleId: 'module-1',
      code: '1.2',
      title: '打印数字与简单计算（区分文字和数字）',
      coreConcept:
        '包在引号里的内容，电脑只当成普通文字原样照抄；不加引号的数字，电脑才会把它当成真正的数来算加（+）、减（-）、乘（*）、除（/）。',
      exampleCode: [
        'print("12 + 8")',
        'print(12 + 8)',
        'print(15 * 3)',
        'print(100 - 25)',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '因为 12 + 8 外面套了双引号，电脑把它当成一串文字，原封不动打印出 12 + 8，不会真的去算加法。',
        },
        {
          line: 2,
          text: '去掉引号后，电脑认出这是两个数字在做加法，先算出结果 20，再把 20 打印出来。',
        },
        {
          line: 3,
          text: '在编程里，乘号写作星号 *（不是 ×）。电脑先算出 15 乘以 3 等于 45，再显示结果。',
        },
        {
          line: 4,
          text: '减法直接用减号 -，电脑算出 100 减 25 等于 75 并打印。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 1 行和第 2 行里的 12 + 8 都改成 20 + 5，再把第 3 行改成计算一周 7 天、每天 24 小时一共多少小时（7 * 24），然后点击「运行代码」。',
        observeQuestion:
          '对比第 1 行和第 2 行的输出：同样都写了 20 + 5，为什么一个只显示算式，另一个算出了 25？',
      },
      challenge: {
        title: '超市买水果结账',
        scenario:
          '苹果每斤 6 元你买了 3 斤，香蕉每斤 4 元你买了 2 斤。请用两行 print() 输出结账单：第 1 行打印文字「水果总价：」，第 2 行写出算式让电脑自己算出总价（不能自己心算直接写死 26）。',
        requirements: [
          '第 1 行打印提示文字：水果总价：',
          '第 2 行让电脑用算式算出结果 26（必须用到 * 和 +）',
          '总价不能直接手写 print(26)',
        ],
        starterCode: '# 第 1 行：打印提示文字“水果总价：”\n# 第 2 行：写算式算出 3 斤苹果(6元/斤) + 2 斤香蕉(4元/斤) 的总价\n',
        hints: [
          '第 1 行要打印文字，记得加英文双引号：print("水果总价：")。',
          '第 2 行要做数学计算，不要给算式加引号！3 斤苹果是 6 * 3，2 斤香蕉是 4 * 2。',
          '把两部分加起来放进括号里：print(6 * 3 + 4 * 2)。',
        ],
        solution: 'print("水果总价：")\nprint(6 * 3 + 4 * 2)',
        validator: ({ lines, meta }) => {
          const line1 = (lines[0] || '').trim();
          const line2 = (lines[1] || '').trim();
          const line1Ok = line1 === '水果总价：' || line1 === '水果总价:';
          const line2Ok = line2 === '26';
          const ops = meta.binOps || [];
          const usedMath = ops.includes('Mult') && ops.includes('Add');

          const checks = [
            {
              label: '第 1 行打印提示文字「水果总价：」',
              passed: line1Ok,
              detail: line1Ok
                ? '第 1 行文字输出正确。'
                : `当前第 1 行输出为「${line1 || '（空）'}」，应为「水果总价：」。`,
            },
            {
              label: '第 2 行计算结果等于 26',
              passed: line2Ok,
              detail: line2Ok
                ? '计算结果正确，为 26 元。'
                : `当前第 2 行输出为「${line2 || '（空）'}」，检查一下是不是不小心加了引号或算式写错了。`,
            },
            {
              label: '真正让电脑执行乘法 (*) 和加法 (+) 计算，而不是写死 26',
              passed: usedMath,
              detail: usedMath
                ? '检测到你使用了乘法和加法算式让电脑自动计算。'
                : '没有检测到 * 和 + 运算，请写类似 6 * 3 + 4 * 2 的算式，不要直接写 print(26)。',
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！你已经清楚分清了“带引号的文字”和“不带引号的数字计算”。'
              : '离通过只差一步，看看下面未通过的检查项：',
            checks,
          };
        },
      },
    },

    {
      id: '1-3',
      moduleId: 'module-1',
      code: '1.3',
      title: '用 # 写注释（给代码留笔记，电脑会跳过它）',
      coreConcept:
        '在代码里写上 #，这一行 # 后面的所有内容都是给人看的笔记（注释），电脑运行到它时会直接跳过。用 # 还可以临时“关掉”某行不想执行的代码。',
      exampleCode: [
        '# 这是一条整行注释，电脑会自动忽略',
        'print("第 1 步：把水烧开")',
        '# print("这行被注释关掉了，不会显示")',
        'print("第 2 步：放入茶叶")  # 行尾也可以写短笔记',
        'print("泡茶完成！")',
      ].join('\n'),
      lineExplanations: [
        {
          line: 1,
          text: '以 # 开头的整行都是注释，用来说明这段程序是干嘛的。电脑不会执行它，也不会报错。',
        },
        {
          line: 2,
          text: '这是一行正常的 print 代码，电脑会执行并在右侧打印「第 1 步：把水烧开」。',
        },
        {
          line: 3,
          text: '原本是一行 print 代码，但前面加了 # 之后就被临时“关机”了，保留在代码里但不会被运行。',
        },
        {
          line: 4,
          text: '代码后面空两格再写 #，叫行尾注释。前面的 print 照常运行，# 后面的说明文字会被电脑跳过。',
        },
        {
          line: 5,
          text: '正常执行的最后一行代码，打印「泡茶完成！」。',
        },
      ],
      tweakTask: {
        instruction:
          '把第 3 行最前面的「# 」删掉让它重新生效，同时在第 5 行最前面加上「# 」把它暂时关掉，然后点「单步跟踪」一步步看执行顺序。',
        observeQuestion:
          '单步跟踪时仔细看黄色高亮行：被 # 注释掉的行，电脑会停在上面执行吗？',
      },
      challenge: {
        title: '关掉多余的地铁调试播报',
        scenario:
          '下面是一段地铁播报代码，但不小心混进了第 1 行测试用的调试信息。请不要删掉任何一行代码，完成两件事：① 在最顶部新加一行 # 注释说明程序用途；② 在「调试信息」那一行前面加上 # 把它关掉。',
        requirements: [
          '在代码最上方新增至少 1 行说明用途的 # 注释',
          '用 # 注释掉「调试信息：系统测试中...」这一行（保留原代码，不要直接删除）',
          '运行后只输出 2 行正式地铁播报',
        ],
        starterCode: [
          'print("调试信息：系统测试中...")',
          'print("欢迎乘坐地铁 1 号线")',
          'print("下一站：人民广场")',
        ].join('\n'),
        hints: [
          '在第 1 行上方按回车空出一行，写一句比如：# 地铁 1 号线播报程序',
          '在 print("调试信息：系统测试中...") 的最左边加上一个 # 号，变成 # print("调试信息：系统测试中...")',
          '不要改动另外两行正式播报的 print，运行后终端应该只出现 2 行文字。',
        ],
        solution: [
          '# 地铁 1 号线到站播报程序',
          '# print("调试信息：系统测试中...")',
          'print("欢迎乘坐地铁 1 号线")',
          'print("下一站：人民广场")',
        ].join('\n'),
        validator: ({ lines, meta }) => {
          const comments = meta.commentLines || [];
          const hasCommentedOutDebug = comments.some(
            (c) => c.text.includes('调试信息') && c.text.includes('print')
          );
          const hasPurposeComment = comments.some(
            (c) => !c.text.includes('调试信息') && c.text.replace(/^#\s*/, '').length >= 2
          );
          const outputOk =
            lines.length === 2 &&
            lines[0].trim() === '欢迎乘坐地铁 1 号线' &&
            lines[1].trim() === '下一站：人民广场';

          const checks = [
            {
              label: '新增了一行说明程序用途的 # 注释',
              passed: hasPurposeComment,
              detail: hasPurposeComment
                ? '已检测到你的说明注释。'
                : '请在代码顶部用 # 写一句简短注释，说明这段代码是干什么的（例如 # 地铁播报程序）。',
            },
            {
              label: '用 # 注释掉（而非删除）调试信息那一行',
              passed: hasCommentedOutDebug,
              detail: hasCommentedOutDebug
                ? '做得好！你保留了原代码并用 # 临时关闭了它。'
                : '未检测到被 # 注释掉的调试信息代码行，请保留 print("调试信息：系统测试中...") 并在它前面加上 #。',
            },
            {
              label: '最终终端只输出 2 行正式地铁播报',
              passed: outputOk,
              detail: outputOk
                ? '终端输出干净准确，调试信息已隐藏。'
                : `当前输出了 ${lines.length} 行（${lines.join(' / ') || '无输出'}），应只输出「欢迎乘坐地铁 1 号线」和「下一站：人民广场」。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 1！你已经能熟练用 print() 输出文字与计算，并用 # 管理注释了。'
              : '还差一点点，按下面的提示检查一下：',
            checks,
          };
        },
      },
    },
  ],
};
