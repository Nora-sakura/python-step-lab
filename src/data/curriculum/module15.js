/**
 * 模块 15：文件读写与数据持久化（15.1 – 15.3）
 * 联动右侧「虚拟文件沙盒 (Files)」，支持 presetFiles 自动注入与产出文件校验
 */

export const module15 = {
  id: 'module-15',
  order: 15,
  title: '模块 15：文件读写与数据持久化',
  summary: '掌握 with open 文本读写、csv 表格处理与 json 文件持久化存盘，并在右侧沙盒实时预览。',
  lessons: [
    {
      id: '15-1',
      moduleId: 'module-15',
      code: '15.1',
      title: '读写文本文件 with open()（覆盖、追加与读取）',
      coreConcept:
        '用 with open("文件名", 模式, encoding="utf-8") as f: 可以安全打开文件并在结束后自动关闭。模式 "w" 会清空覆盖写入，"a" 在末尾追加新内容，"r" 则用来读取文字。',
      exampleCode: [
        'with open("diary.txt", "w", encoding="utf-8") as f:',
        '    f.write("第 1 天：学会写文件\\n")',
        '',
        'with open("diary.txt", "a", encoding="utf-8") as f:',
        '    f.write("第 2 天：学会追加内容\\n")',
        '',
        'with open("diary.txt", "r", encoding="utf-8") as f:',
        '    content = f.read()',
        'print(content)',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '以写入模式 "w" 打开 diary.txt（文件不存在会自动新建，存在则会清空重写），encoding="utf-8" 防止中文乱码。' },
        { line: 2, text: '往文件写入第一行文字，末尾的 \\n 表示换行符。走出缩进块后 with 会自动帮你关闭文件。' },
        { line: 3, text: '空行分隔。' },
        { line: 4, text: '以追加模式 "a" 打开同一个文件，保留原有内容，把光标放到文件最末尾。' },
        { line: 5, text: '在文件末尾追加第二行日记。' },
        { line: 6, text: '空行分隔。' },
        { line: 7, text: '以只读模式 "r" 打开 diary.txt。' },
        { line: 8, text: '用 f.read() 把文件里的全部文字一次性读进变量 content。' },
        { line: 9, text: '在终端打印读到的两行内容；同时右侧「虚拟文件沙盒」会出现 diary.txt 供点击预览！' },
      ],
      tweakTask: {
        instruction:
          '点「运行代码」后，点击右侧「虚拟文件沙盒 (Files)」里的 diary.txt 预览真实文件内容；接着把第 4 行的 "a" 改成 "w" 再运行一次，观察文件内容的变化。',
        observeQuestion:
          '把 "a" 改成 "w" 后，第 1 天的日记去哪了？如果尝试读取一个不存在的文件名会触发什么报错？',
      },
      challenge: {
        title: '创建并追加学习打卡日志',
        scenario:
          '请使用 with open() 操作文件 log.txt：① 先用 "w" 模式写入「打卡1：变量与循环\\n」；② 再用 "a" 模式追加「打卡2：文件读写\\n」；③ 最后用 "r" 模式读取全部内容并 print() 打印。',
        requirements: [
          '使用 with open("log.txt", ...) 依次完成 "w" 写入、"a" 追加、"r" 读取',
          '右侧虚拟文件沙盒中生成 log.txt，包含两行打卡记录',
          '终端打印出这两行打卡记录',
        ],
        starterCode: [
          '# 1. 用 "w" 模式向 log.txt 写入 "打卡1：变量与循环\\n"',
          '# 2. 用 "a" 模式向 log.txt 追加 "打卡2：文件读写\\n"',
          '# 3. 用 "r" 模式读取 log.txt 全文并打印',
          '',
        ].join('\n'),
        hints: [
          '第 1 步写入：with open("log.txt", "w", encoding="utf-8") as f: 缩进写 f.write("打卡1：变量与循环\\n")。',
          '第 2 步追加：把模式换成 "a"，写 f.write("打卡2：文件读写\\n")。',
          '第 3 步读取：with open("log.txt", "r", encoding="utf-8") as f: 缩进写 text = f.read()，再 print(text)。',
        ],
        solution: [
          'with open("log.txt", "w", encoding="utf-8") as f:',
          '    f.write("打卡1：变量与循环\\n")',
          'with open("log.txt", "a", encoding="utf-8") as f:',
          '    f.write("打卡2：文件读写\\n")',
          'with open("log.txt", "r", encoding="utf-8") as f:',
          '    text = f.read()',
          'print(text)',
        ].join('\n'),
        validator: ({ lines, fileMap, meta }) => {
          const calls = meta.callNames || [];
          const usedWithOpen =
            Boolean(meta.hasWith) &&
            calls.includes('open') &&
            calls.includes('write') &&
            calls.includes('read');
          const logContent = (fileMap || {})['log.txt'] || '';
          const fileOk =
            logContent.includes('打卡1：变量与循环') &&
            logContent.includes('打卡2：文件读写');
          const outText = lines.join('\n');
          const outOk =
            outText.includes('打卡1：变量与循环') &&
            outText.includes('打卡2：文件读写');

          const checks = [
            {
              label: '使用 with open() 完成写入、追加与读取',
              passed: usedWithOpen,
              detail: usedWithOpen
                ? '已检测到 with open() + write() + read() 完整流程。'
                : '请使用 with open("log.txt", ...) 配合 f.write() 和 f.read()。',
            },
            {
              label: '虚拟文件沙盒中已生成包含两行记录的 log.txt',
              passed: fileOk,
              detail: fileOk
                ? '已校验 /workspace/log.txt 真实包含两条打卡记录！'
                : `当前 log.txt 内容为：${logContent ? JSON.stringify(logContent) : '（未找到 log.txt）'}。`,
            },
            {
              label: '终端正确打印出两条打卡记录',
              passed: outOk,
              detail: outOk
                ? '终端读取输出完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '通关成功！快点右侧「虚拟文件沙盒」里的 log.txt 欣赏你亲手写出的文件吧。'
              : '还有几处细节没对上，按下面提示微调：',
            checks,
          };
        },
      },
    },

    {
      id: '15-2',
      moduleId: 'module-15',
      code: '15.2',
      title: '读写表格数据 csv 模块（按列名读取并筛选写出）',
      coreConcept:
        '表格软件导出的 .csv 文件本质是逗号分隔的纯文本。导入 csv 库后，用 csv.DictReader(f) 可按首行表头把每行自动变成字典，再用 csv.writer(f) 把筛选结果写进新表格文件。',
      presetFiles: {
        'scores.csv': 'name,score\n小明,92\n小红,74\n小刚,88\n小美,65\n',
      },
      exampleCode: [
        'import csv',
        '',
        'passed = []',
        'with open("scores.csv", "r", encoding="utf-8") as f:',
        '    for row in csv.DictReader(f):',
        '        if int(row["score"]) >= 80:',
        '            passed.append([row["name"], row["score"]])',
        '',
        'with open("passed.csv", "w", encoding="utf-8", newline="") as f:',
        '    writer = csv.writer(f)',
        '    writer.writerow(["name", "score"])',
        '    writer.writerows(passed)',
        'print(f"已筛选出 {len(passed)} 名优秀同学")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入 Python 内置的 csv 表格处理库。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '准备空列表 passed 收集达标同学的记录。' },
        { line: 4, text: '打开本节预置在右侧沙盒中的 scores.csv 文件。' },
        { line: 5, text: 'csv.DictReader(f) 自动把第一行 name,score 当表头，每行读成 {"name": "小明", "score": "92"} 这样的字典。' },
        { line: 6, text: '注意！CSV 读出来的全都是文字，必须先用 int() 转成整数才能和 80 比大小。' },
        { line: 7, text: '把达标同学的姓名和分数装进 passed 列表。' },
        { line: 8, text: '空行分隔。' },
        { line: 9, text: '新建 passed.csv 准备写出（newline="" 是官方固定写法，防止写 CSV 时多出多余空行）。' },
        { line: 10, text: '创建 CSV 写入器 writer。' },
        { line: 11, text: '先写出第一行表头 name,score。' },
        { line: 12, text: '把 passed 里的所有行一次性写入 passed.csv。' },
        { line: 13, text: '打印筛选人数；运行后可在右侧沙盒点击预览新生成的 passed.csv！' },
      ],
      tweakTask: {
        instruction:
          '先点击右侧沙盒里的预置文件 scores.csv 看原数据，运行代码后再点新生成的 passed.csv 对比；把第 6 行的 >= 80 改成 >= 70 再跑一次，观察 passed.csv 多了谁。',
        observeQuestion:
          '为什么第 6 行不能直接写 row["score"] >= 80，必须套一层 int()？',
      },
      challenge: {
        title: '导出 85 分以上荣誉榜 honor.csv',
        scenario:
          '右侧沙盒已预置 scores.csv（含小明 92、小红 74、小刚 88、小美 65）。请用 csv.DictReader 读取它，筛选出分数 >= 85 的同学，写入新文件 honor.csv（第一行表头仍为 name,score），最后打印入选人数（应输出 2）。',
        requirements: [
          '导入 csv，使用 csv.DictReader 读取预置文件 scores.csv',
          '筛选 int(row["score"]) >= 85 的同学，写出带表头的 honor.csv',
          'honor.csv 包含小明(92)和小刚(88)，终端输出入选人数 2',
        ],
        starterCode: [
          'import csv',
          '# 1. 用 csv.DictReader 读取 scores.csv，筛选 score >= 85 的记录',
          '# 2. 写出带表头 ["name", "score"] 的 honor.csv',
          '# 3. 打印入选人数',
          '',
        ].join('\n'),
        hints: [
          '读取筛选：with open("scores.csv", "r", encoding="utf-8") as f: 遍历 csv.DictReader(f)，判断 int(row["score"]) >= 85。',
          '写出文件：with open("honor.csv", "w", encoding="utf-8", newline="") as f: 用 csv.writer(f) 先 writerow(["name", "score"]) 再 writerows(selected)。',
          '最后一行写 print(len(selected))。',
        ],
        solution: [
          'import csv',
          'selected = []',
          'with open("scores.csv", "r", encoding="utf-8") as f:',
          '    for row in csv.DictReader(f):',
          '        if int(row["score"]) >= 85:',
          '            selected.append([row["name"], row["score"]])',
          'with open("honor.csv", "w", encoding="utf-8", newline="") as f:',
          '    writer = csv.writer(f)',
          '    writer.writerow(["name", "score"])',
          '    writer.writerows(selected)',
          'print(len(selected))',
        ].join('\n'),
        validator: ({ lines, fileMap, meta }) => {
          const usedCsv =
            (meta.imports || []).includes('csv') &&
            (meta.callNames || []).includes('DictReader') &&
            Boolean(meta.hasWith);
          const honorRaw = ((fileMap || {})['honor.csv'] || '').replace(/\r\n/g, '\n').trim();
          const honorLines = honorRaw ? honorRaw.split('\n').map((s) => s.trim()) : [];
          const fileOk =
            honorLines.length === 3 &&
            honorLines[0] === 'name,score' &&
            honorRaw.includes('小明,92') &&
            honorRaw.includes('小刚,88') &&
            !honorRaw.includes('小红') &&
            !honorRaw.includes('小美');
          const outOk = lines.length >= 1 && lines[lines.length - 1].trim() === '2';

          const checks = [
            {
              label: '使用 csv.DictReader 与 with open() 读取表格',
              passed: usedCsv,
              detail: usedCsv
                ? '已检测到 csv.DictReader 与安全文件操作。'
                : '请导入 csv 并使用 with open("scores.csv") 配合 csv.DictReader 读取。',
            },
            {
              label: '成功生成带表头的 honor.csv（仅含小明 92 与小刚 88）',
              passed: fileOk,
              detail: fileOk
                ? '已校验 /workspace/honor.csv 表头与筛选行全部准确！'
                : `当前 honor.csv 内容为：${honorRaw ? JSON.stringify(honorRaw) : '（未找到 honor.csv）'}。`,
            },
            {
              label: '终端输出入选人数 2',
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
              ? '通关成功！你已经能用 Python 批量清洗和导出 Excel/CSV 表格数据了。'
              : '还有一点小偏差，按下面提示检查一下：',
            checks,
          };
        },
      },
    },

    {
      id: '15-3',
      moduleId: 'module-15',
      code: '15.3',
      title: '用 json 文件保存程序状态（json.dump 与 json.load）',
      coreConcept:
        '之前学的 dumps/loads 是处理字符串；去掉末尾字母 s 的 json.dump(数据, f) 与 json.load(f) 则直接读写磁盘上的 .json 文件，是保存游戏存档和软件配置的首选方案。',
      presetFiles: {
        'config.json': '{\n  "theme": "light",\n  "volume": 60\n}\n',
      },
      exampleCode: [
        'import json',
        '',
        'with open("config.json", "r", encoding="utf-8") as f:',
        '    cfg = json.load(f)',
        '',
        'cfg["volume"] = 85',
        'with open("config.json", "w", encoding="utf-8") as f:',
        '    json.dump(cfg, f, ensure_ascii=False, indent=2)',
        '',
        'print(f"最新音量：{cfg[\'volume\']}")',
      ].join('\n'),
      lineExplanations: [
        { line: 1, text: '导入内置 json 模块。' },
        { line: 2, text: '空行分隔。' },
        { line: 3, text: '打开本节预置在右侧沙盒中的配置文件 config.json。' },
        { line: 4, text: 'json.load(f) 直接从文件句柄读出内容并自动还原成 Python 字典 cfg。' },
        { line: 5, text: '空行分隔。' },
        { line: 6, text: '像修改普通字典一样，把音量从 60 调大到 85。' },
        { line: 7, text: '以写入模式 "w" 重新打开 config.json 准备保存最新配置。' },
        { line: 8, text: 'json.dump() 直接把字典写进文件；ensure_ascii=False 保留中文，indent=2 让文件缩进整齐易读。' },
        { line: 9, text: '空行分隔。' },
        { line: 10, text: '打印最新音量；点右侧沙盒里的 config.json 可以看到磁盘内容已经变成 85！' },
      ],
      tweakTask: {
        instruction:
          '运行代码后点右侧沙盒里的 config.json 确认 volume 变成了 85，接着点击沙盒右上角「↺ 重置预置文件」按钮，观察 config.json 如何立刻恢复成初始的 60。',
        observeQuestion:
          'json.dump() 和之前模块 11 学的 json.dumps() 名字只差一个字母 s，用途有什么区别？',
      },
      challenge: {
        title: '保存并读回游戏进度存档 save.json',
        scenario:
          '请先创建玩家字典 save = {"player": "阿星", "level": 3, "coins": 250}，用 json.dump(..., ensure_ascii=False, indent=2) 把它写入 save.json；然后再以 "r" 模式打开 save.json，用 json.load() 读回变量 loaded，并打印「阿星 Lv.3」。',
        requirements: [
          '使用 json.dump() 将字典 save 持久化写入 save.json（支持中文）',
          '使用 json.load() 重新从 save.json 读取到变量 loaded',
          '终端输出「阿星 Lv.3」，且沙盒中存在内容正确的 save.json',
        ],
        starterCode: [
          'import json',
          'save = {"player": "阿星", "level": 3, "coins": 250}',
          '# 1. 用 with open("save.json", "w", ...) + json.dump() 存盘',
          '# 2. 用 with open("save.json", "r", ...) + json.load() 读回 loaded',
          '# 3. 打印 f"{loaded[\'player\']} Lv.{loaded[\'level\']}"',
          '',
        ].join('\n'),
        hints: [
          '存盘：with open("save.json", "w", encoding="utf-8") as f: 缩进写 json.dump(save, f, ensure_ascii=False, indent=2)。',
          '读盘：with open("save.json", "r", encoding="utf-8") as f: 缩进写 loaded = json.load(f)。',
          '打印：print(f"{loaded[\'player\']} Lv.{loaded[\'level\']}")。',
        ],
        solution: [
          'import json',
          'save = {"player": "阿星", "level": 3, "coins": 250}',
          'with open("save.json", "w", encoding="utf-8") as f:',
          '    json.dump(save, f, ensure_ascii=False, indent=2)',
          'with open("save.json", "r", encoding="utf-8") as f:',
          '    loaded = json.load(f)',
          'print(f"{loaded[\'player\']} Lv.{loaded[\'level\']}")',
        ].join('\n'),
        validator: ({ lines, fileMap, meta }) => {
          const calls = meta.callNames || [];
          const usedJsonFile =
            (meta.imports || []).includes('json') &&
            calls.includes('dump') &&
            calls.includes('load') &&
            Boolean(meta.hasWith);
          const rawFile = (fileMap || {})['save.json'] || '';
          let fileOk = false;
          try {
            const parsed = JSON.parse(rawFile);
            fileOk =
              parsed.player === '阿星' &&
              parsed.level === 3 &&
              parsed.coins === 250;
          } catch {
            fileOk = false;
          }
          const outOk = lines.length === 1 && lines[0].trim() === '阿星 Lv.3';

          const checks = [
            {
              label: '使用 with open() 搭配 json.dump() 和 json.load()',
              passed: usedJsonFile,
              detail: usedJsonFile
                ? '检测到完整的 JSON 文件存取流程。'
                : '请使用 json.dump(save, f, ...) 写入并用 json.load(f) 读回。',
            },
            {
              label: '虚拟文件沙盒中存在合法的 save.json 存档文件',
              passed: fileOk,
              detail: fileOk
                ? '已校验 /workspace/save.json 字段与数值全部正确！'
                : `save.json 校验未通过，当前内容：${rawFile ? rawFile.slice(0, 80) : '（未找到 save.json）'}。`,
            },
            {
              label: '终端输出「阿星 Lv.3」',
              passed: outOk,
              detail: outOk
                ? '读盘后展示完全准确！'
                : `当前输出为：[${lines.join(' / ') || '无输出'}]。`,
            },
          ];

          const passed = checks.every((c) => c.passed);
          return {
            passed,
            summary: passed
              ? '恭喜通关模块 15！你的程序现在拥有了“永久记忆”，关掉重启也能接着干活。'
              : '离通过只差一步，对照提示检查一下：',
            checks,
          };
        },
      },
    },
  ],
};
