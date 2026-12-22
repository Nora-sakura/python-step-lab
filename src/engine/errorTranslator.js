/**
 * 报错人话翻译层
 * 针对零基础常见 Python 错误给出客观、直白、可立即修复的中文诊断卡
 * 完整覆盖：中文标点、缺冒号、缩进错误、NameError、TypeError、
 * IndexError、KeyError、ValueError / JSONDecodeError、AttributeError、ZeroDivisionError、死循环保护
 */

const CHINESE_PUNCTUATION_MAP = [
  { char: '“', name: '中文左双引号 “', fix: '英文双引号 "' },
  { char: '”', name: '中文右双引号 ”', fix: '英文双引号 "' },
  { char: '‘', name: '中文左单引号 ‘', fix: "英文单引号 '" },
  { char: '’', name: '中文右单引号 ’', fix: "英文单引号 '" },
  { char: '（', name: '中文左括号 （', fix: '英文左括号 (' },
  { char: '）', name: '中文右括号 ）', fix: '英文右括号 )' },
  { char: '：', name: '中文冒号 ：', fix: '英文冒号 :' },
  { char: '，', name: '中文逗号 ，', fix: '英文逗号 ,' },
];

const COMMON_KEYWORDS_AND_BUILTINS = [
  'print', 'input', 'int', 'str', 'float', 'len', 'range', 'list',
  'dict', 'tuple', 'set', 'enumerate', 'round', 'sum', 'max', 'min',
  'True', 'False', 'None', 'if', 'elif', 'else', 'for', 'while', 'def', 'return', 'class',
];

const COMMON_METHODS_BY_TYPE = {
  str: ['strip', 'lstrip', 'rstrip', 'lower', 'upper', 'replace', 'split', 'join', 'startswith', 'endswith', 'find'],
  list: ['append', 'remove', 'pop', 'insert', 'sort', 'reverse', 'extend', 'clear', 'count', 'index'],
  dict: ['get', 'keys', 'values', 'items', 'pop', 'update', 'clear'],
  set: ['add', 'remove', 'discard', 'union', 'intersection'],
};

const FRIENDLY_TYPE_LABELS = {
  str: '文字 (str)',
  int: '整数 (int)',
  float: '小数 (float)',
  list: '列表 (list)',
  tuple: '元组 (tuple)',
  dict: '字典 (dict)',
  set: '集合 (set)',
  bool: '真假值 (bool)',
  NoneType: '空值 (None)',
};

/**
 * 计算两个单词的编辑距离，用于拼错变量/函数/方法名时的猜测提示
 */
function levenshtein(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

/**
 * 检测某行代码字符串之外是否存在中文全角标点
 */
function detectChinesePunctuation(lineText) {
  if (!lineText) return null;
  let inSingle = false;
  let inDouble = false;

  for (let i = 0; i < lineText.length; i++) {
    const ch = lineText[i];
    if (ch === '#' && !inSingle && !inDouble) break;
    if (ch === "'" && !inDouble && lineText[i - 1] !== '\\') {
      inSingle = !inSingle;
      continue;
    }
    if (ch === '"' && !inSingle && lineText[i - 1] !== '\\') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble) {
      const hit = CHINESE_PUNCTUATION_MAP.find((item) => item.char === ch);
      if (hit) return hit;
    }
  }
  return null;
}

/**
 * 从源码中收集已赋值或定义的标识符，辅助 NameError 纠错
 */
function extractDefinedNames(sourceCode) {
  const names = new Set();
  const assignRegex = /^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=/gm;
  const defRegex = /^\s*def\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(/gm;
  const classRegex = /^\s*class\s+([A-Za-z_][A-Za-z0-9_]*)\b/gm;
  const forRegex = /^\s*for\s+([A-Za-z_][A-Za-z0-9_]*)\s+in\b/gm;
  let m;
  while ((m = assignRegex.exec(sourceCode)) !== null) names.add(m[1]);
  while ((m = defRegex.exec(sourceCode)) !== null) names.add(m[1]);
  while ((m = classRegex.exec(sourceCode)) !== null) names.add(m[1]);
  while ((m = forRegex.exec(sourceCode)) !== null) names.add(m[1]);
  return Array.from(names);
}

function findClosestName(badName, candidates) {
  if (!badName) return null;
  const lowerBad = badName.toLowerCase();
  let best = null;
  let bestDist = Infinity;

  for (const cand of candidates) {
    if (cand === badName) continue;
    if (cand.toLowerCase() === lowerBad) return cand;
    const dist = levenshtein(lowerBad, cand.toLowerCase());
    if (dist <= 2 && dist < bestDist) {
      bestDist = dist;
      best = cand;
    }
  }
  return best;
}

/**
 * 将 Pyodide 返回的错误对象翻译成小白友好诊断卡
 * @param {{ type: string, message: string, lineno?: number|null, text?: string, traceback?: string }} error
 * @param {string} sourceCode
 */
export function translatePythonError(error, sourceCode = '') {
  if (!error) return null;

  const lines = sourceCode.split('\n');
  const lineNo = error.lineno || null;
  const offendingLine = lineNo && lines[lineNo - 1] !== undefined ? lines[lineNo - 1] : (error.text || '');
  const errType = error.type || 'Error';
  const errMsg = error.message || '';

  const base = {
    errorType: errType,
    lineNo,
    offendingLine: offendingLine.trimEnd(),
    rawTraceback: error.traceback || `${errType}: ${errMsg}`,
  };

  // 1. 无限循环保护
  if (errType === 'InfiniteLoopError') {
    return {
      ...base,
      badge: '死循环保护',
      title: '代码一直停不下来，已帮你自动按下刹车',
      reason: '循环的条件一直满足，电脑重复跑了一千多步也没停。通常是忘记在循环里修改计数变量（例如忘了写 i = i + 1）。',
      fixTip: '检查 while 循环里的条件：确保每跑一圈，变量都在朝着“停止条件”靠近。',
    };
  }

  // 2. 语法错误（优先检查中文标点、缺冒号、引号/括号未闭合等）
  if (errType === 'SyntaxError') {
    const cnHit = detectChinesePunctuation(offendingLine) ||
      lines.map((ln, idx) => ({ hit: detectChinesePunctuation(ln), idx: idx + 1 })).find((x) => x.hit)?.hit;

    if (cnHit) {
      return {
        ...base,
        badge: '中文符号踩坑',
        title: `这里混入了${cnHit.name}，Python 看不懂`,
        reason: `写 Python 代码时，引号、括号、冒号和逗号都必须用英文输入法。你代码里用到了${cnHit.name}。`,
        fixTip: `把键盘切换到英文输入法，把 ${cnHit.char} 改成 ${cnHit.fix}，再点一次“运行代码”。`,
      };
    }

    if (/expected ':'/i.test(errMsg) || /^\s*(if|elif|else|for|while|def|class|try|except)\b.*[^:]\s*$/.test(offendingLine.replace(/#.*$/, ''))) {
      return {
        ...base,
        badge: '少了冒号 :',
        title: '这一行末尾少写了一个英文冒号 :',
        reason: '在 Python 里，if、else、elif、for、while、def、class、try 和 except 语句的最后，必须加一个英文冒号 :，用来告诉电脑“下面缩进的代码都归我管”。',
        fixTip: '在这一行代码的最后补上一个英文冒号 : （注意切换英文输入法）。',
      };
    }

    if (/unterminated string literal|EOL while scanning string literal/i.test(errMsg)) {
      return {
        ...base,
        badge: '引号没关上',
        title: '文字两边的引号没有成对出现',
        reason: '文字必须被一对相同的英文引号包起来（比如 "你好" 或 \'你好\'）。这一行只有开头引号，或者一头用单引号、另一头用了双引号。',
        fixTip: '检查这一行文字的开头和结尾，确保两边都是英文双引号 " "，或者两边都是英文单引号 \' \'。',
      };
    }

    if (/was never closed|unexpected EOF|unmatched '\)'/i.test(errMsg)) {
      return {
        ...base,
        badge: '括号没配对',
        title: '括号 () / [] / {} 没有成对写完整',
        reason: '就像开门要关门一样，写了一个左括号，后面就必须有一个同类型的右括号和它配对。',
        fixTip: '数一数这一行（或上一行）的左右括号数量是否一样多，补齐漏掉的那个。',
      };
    }

    if (/cannot assign to|maybe you meant '=='/i.test(errMsg) || (/^\s*(if|elif|while)\b/.test(offendingLine) && /[^=!<>]=[^=]/.test(offendingLine))) {
      return {
        ...base,
        badge: '= 和 == 混用',
        title: '做条件判断时，判断是否相等要写两个等号 ==',
        reason: '在 Python 里，单个等号 = 是“把右边放进左边的盒子”，两个等号 == 才是“问电脑两边是不是一样”。',
        fixTip: '把条件里的单个 = 改成两个连续的 == 再试试。',
      };
    }

    if (/Missing parentheses in call to 'print'/i.test(errMsg)) {
      return {
        ...base,
        badge: '缺少括号',
        title: 'print 后面必须加上英文小括号 ()',
        reason: '在 Python 3 里，想让电脑打印内容，必须把内容放进 print(...) 的括号里面。',
        fixTip: '把 print "内容" 改成 print("内容")。',
      };
    }

    return {
      ...base,
      badge: '语法格式有误',
      title: `第 ${lineNo || '?'} 行写法不符合 Python 规则`,
      reason: `电脑读到这一行时卡住了（原提示：${errMsg}）。常见原因是拼错了关键字、漏写了符号，或误用了中文标点。`,
      fixTip: '对照上方示例代码，逐字检查第 ' + (lineNo || '报错') + ' 行的符号、引号和括号是否完全一致。',
    };
  }

  // 3. 缩进错误
  if (errType === 'IndentationError' || errType === 'TabError') {
    if (/expected an indented block/i.test(errMsg)) {
      return {
        ...base,
        badge: '缩进错误',
        title: '冒号 : 下面这一行没有往右缩进',
        reason: 'Python 靠行首的空格来判断“哪些代码属于上面的 if / for / while / def / class”。冒号后面的下一行必须空出 4 个空格。',
        fixTip: `把光标放到第 ${lineNo || ''} 行最前面，按一下 Tab 键（或敲 4 个空格）让它往右缩进。`,
      };
    }
    if (/unexpected indent/i.test(errMsg)) {
      return {
        ...base,
        badge: '多出了空格',
        title: `第 ${lineNo || '?'} 行开头多打了不需要的空格`,
        reason: '普通代码应该顶格写，前面不能随便多出空格，否则电脑会以为它属于某段特殊代码块。',
        fixTip: `删掉第 ${lineNo || ''} 行最左边的多余空格，让它和上一行对齐。`,
      };
    }
    return {
      ...base,
      badge: '缩进不对齐',
      title: '代码行首的空格没有对齐',
      reason: '同一组代码块里的每一行，前面空出的空格数量必须完全一致（推荐统一用 4 个空格，不要混用空格和 Tab）。',
      fixTip: `检查第 ${lineNo || ''} 行和它上一行的左边是否整齐对齐。`,
    };
  }

  // 4. NameError / UnboundLocalError 变量名拼错 / 未定义 / 作用域冲突
  if (errType === 'NameError' || errType === 'UnboundLocalError') {
    if (errType === 'UnboundLocalError') {
      const m = errMsg.match(/local variable '([^']+)'/);
      const varName = m ? m[1] : '该变量';
      return {
        ...base,
        badge: '作用域冲突',
        title: `函数里想先读再用「${varName}」，但又对它做了赋值`,
        reason: `只要函数内部写了 ${varName} = ...，Python 就会把 ${varName} 当成函数内部的局部变量，不再去外面找同名的全局变量。`,
        fixTip: `推荐把外部数据作为参数传进函数，算完后用 return 返回新值，再在函数外接收结果。`,
      };
    }

    const match = errMsg.match(/name '([^']+)' is not defined/);
    const badName = match ? match[1] : '';
    const candidates = [...COMMON_KEYWORDS_AND_BUILTINS, ...extractDefinedNames(sourceCode)];
    const suggestion = findClosestName(badName, candidates);

    let reason = `电脑不认识“${badName || '这个名字'}”。常见有两种可能：① 你把名字拼错了（Python 严格区分大小写）；② 你想打印一段普通文字，但忘了给它加上引号。`;
    let fixTip = suggestion
      ? `你是不是想写「${suggestion}」？把它改对后再运行试试。`
      : `如果“${badName}”是变量，请先在前面用 ${badName} = ... 创建它；如果它是一段普通文字，请给它加上双引号 "${badName}"。`;

    if (badName === 'true' || badName === 'false') {
      const fixed = badName === 'true' ? 'True' : 'False';
      reason = `Python 里的真假值首字母必须大写，不能写成全小写的 ${badName}。`;
      fixTip = `把 ${badName} 改成首字母大写的 ${fixed}。`;
    }

    return {
      ...base,
      badge: '名字不认识',
      title: `电脑不认识「${badName || '这个名字'}」(NameError)`,
      reason,
      fixTip,
    };
  }

  // 5. TypeError 文字和数字直接相加 / 元组不可修改 / 漏传参数等
  if (errType === 'TypeError') {
    if (/can only concatenate str|unsupported operand type\(s\) for \+: .*'str'|unsupported operand type\(s\) for \+: 'str'/i.test(errMsg)) {
      return {
        ...base,
        badge: '文字不能加数字',
        title: '文字 (str) 和数字 (int/float) 不能直接用 + 相加',
        reason: '在 Python 里，"18" 是文字，18 是数字。把文字和数字直接用 + 拼在一起时，电脑不知道你是要做数学加法，还是要拼句子。',
        fixTip: '想做数学加法：用 int() 把文字转成数字；想拼句子：用 str() 把数字转成文字，或直接用 f"年龄：{age}"。',
      };
    }
    if (/'tuple' object does not support item assignment/i.test(errMsg)) {
      return {
        ...base,
        badge: '元组不能修改',
        title: '元组 (tuple) 创建后就被“锁住”了，不能修改里面的值',
        reason: '用小括号 () 创建的元组专门用来存放不希望被改动的数据，所以不能写 t[0] = ... 去改它。',
        fixTip: '如果这份数据后面需要修改，请改用方括号 [] 创建成列表 (list)。',
      };
    }
    if (/missing \d+ required positional argument/i.test(errMsg)) {
      return {
        ...base,
        badge: '参数没传够',
        title: '调用函数或创建对象时，漏传了必需的参数',
        reason: `函数/类定义时要求传入的数据没有给全（原提示：${errMsg}）。`,
        fixTip: '对照 def 定义的括号里写了几个参数（类方法里的 self 不用自己传），把漏掉的值补进调用的括号里。',
      };
    }
    if (/not callable/i.test(errMsg)) {
      return {
        ...base,
        badge: '括号用错了',
        title: '不能像调用函数一样给普通数据加小括号 ()',
        reason: '你可能把某个变量名字取成了和内置命令一样的名字（比如写过 print = ...），或者把列表/字典取值的方括号 [] 误写成了小括号 ()。',
        fixTip: '检查这一行：取列表或字典元素请用方括号 []；如果之前给变量取名成了 print 或 str，请换个变量名。',
      };
    }
    return {
      ...base,
      badge: '数据类型不匹配',
      title: '参与运算的两种数据不能这样搭配使用 (TypeError)',
      reason: `电脑无法对这两种不同类型的数据执行当前操作（原提示：${errMsg}）。`,
      fixTip: '看一眼右侧“变量监视器”里每个变量的类型标签（文字/整数/列表/字典），确认它们是否需要用 int() 或 str() 转换。',
    };
  }

  // 6. IndexError（扩容重点 1：列表/字符串编号超出范围）
  if (errType === 'IndexError') {
    const isString = /string index/i.test(errMsg);
    const targetName = isString ? '字符串' : '列表/序列';
    return {
      ...base,
      badge: '编号超出范围',
      title: `你取的${targetName}编号超出了实际长度 (IndexError)`,
      reason: `Python 里的${targetName}永远是从 0 开始编号的！比如共有 3 项，合法编号只有 0、1、2（倒着数是 -1、-2、-3），去取第 3 号就会越界。`,
      fixTip: '先用 len(...) 确认总长度，记住最后一项的编号是「长度 - 1」，或者直接用 [-1] 取最后一个元素。',
    };
  }

  // 7. KeyError（扩容重点 2：字典里找不到对应的键）
  if (errType === 'KeyError') {
    const missingKey = errMsg.trim();
    return {
      ...base,
      badge: '字典找不到键',
      title: `字典里没有名叫 ${missingKey || '这个名字'} 的键 (KeyError)`,
      reason: `用 字典[键] 读取数据时，如果字典里压根没有这个键（或者拼写、大小写、引号多打了一个空格），Python 就会立刻报错中断。`,
      fixTip: `① 检查键名 ${missingKey || ''} 的拼写与大小写是否和字典里一模一样；② 推荐改用 字典.get(${missingKey || '"键名"'}, "默认值")，查不到时会自动返回默认值而不报错。`,
    };
  }

  // 8. ValueError / JSONDecodeError（扩容重点 3：数值转换失败等）
  if (errType === 'ValueError' || errType === 'JSONDecodeError') {
    if (errType === 'JSONDecodeError') {
      return {
        ...base,
        badge: 'JSON 格式有误',
        title: '这段文字不是合法的 JSON 格式，无法解析',
        reason: `json.loads() 要求严格的 JSON 语法：所有的键和文字都必须用英文双引号 " " 包裹（不能用单引号），且末尾不能多出逗号。`,
        fixTip: '检查传入 json.loads() 的字符串，把里面的单引号改成双引号，并核对花括号 {} 和冒号是否配对。',
      };
    }
    if (/invalid literal for int\(\)|could not convert string to float/i.test(errMsg)) {
      const targetFn = /float/i.test(errMsg) ? 'float()' : 'int()';
      return {
        ...base,
        badge: '数值转换失败',
        title: `${targetFn} 无法把这段非数字文字转成数字 (ValueError)`,
        reason: `你传给 ${targetFn} 的文字里包含了中文、字母、标点或空内容，电脑没办法把它变成真正的数字来计算。`,
        fixTip: `确保传入 ${targetFn} 的文字是纯数字（如 "25"）；如果是用户输入的内容，建议包一层 try / except ValueError 来友好拦截错误输入。`,
      };
    }
    if (/not in list/i.test(errMsg)) {
      return {
        ...base,
        badge: '列表里找不到',
        title: '想删除的元素并不在列表里 (ValueError)',
        reason: '使用 .remove() 删除列表内容时，如果列表里根本没有这个值，Python 就会报错提醒你。',
        fixTip: '先检查要删的值和列表里的文字是否完全一致（包括大小写与空格），或先用 if 值 in 列表: 判断是否存在。',
      };
    }
    if (/values to unpack/i.test(errMsg)) {
      return {
        ...base,
        badge: '拆包数量不匹配',
        title: '等号左边变量的个数和右边返回的数据个数对不上',
        reason: '比如函数返回了 2 个值，但左边写了 3 个变量去接（或只写了 1 个变量但想拆开），数量不一致就会报 ValueError。',
        fixTip: '数一数等号右边一共返回了几个值，让等号左边用逗号隔开的变量数量和它保持完全一致。',
      };
    }
    return {
      ...base,
      badge: '数据值不合法',
      title: `传入的值不符合该功能的要求 (ValueError)`,
      reason: `虽然数据类型可能没错，但具体的数值或内容无法处理（原提示：${errMsg}）。`,
      fixTip: '打印或通过变量监视器检查传入函数的值，确认没有空字符串、非法字符或超出范围的数值。',
    };
  }

  // 9. AttributeError（扩容重点 4：该数据没有这个功能/属性）
  if (errType === 'AttributeError') {
    const attrMatch = errMsg.match(/'([^']+)' object has no attribute '([^']+)'/);
    if (attrMatch) {
      const [, objType, badAttr] = attrMatch;
      const friendlyType = FRIENDLY_TYPE_LABELS[objType] || `${objType} 类型`;
      const knownMethods = COMMON_METHODS_BY_TYPE[objType] || [];
      const suggestion = findClosestName(badAttr, knownMethods);

      let fixTip = suggestion
        ? `你是不是把方法名拼错了？${friendlyType} 上有类似功能「.${suggestion}()」，改对后再试试。`
        : `① 检查「.${badAttr}」的英文拼写和大小写；② 看右侧变量监视器确认这个变量真的是你以为的类型（当前它是 ${friendlyType}）。`;

      if (objType === 'NoneType') {
        fixTip = '这个变量当前的值是空值 None！常见原因是某个函数忘记写 return，或者把 list.append() 的结果赋给了变量（append 本身返回 None）。';
      }

      return {
        ...base,
        badge: '没有这个功能',
        title: `${friendlyType} 没有「.${badAttr}」这个功能或属性 (AttributeError)`,
        reason: `你试图对一个 ${friendlyType} 调用 .${badAttr}，但这种类型并不具备这个名字的方法或属性。`,
        fixTip,
      };
    }

    return {
      ...base,
      badge: '没有这个功能',
      title: '该数据或对象没有你调用的属性/方法 (AttributeError)',
      reason: `电脑在这个对象上找不到你写的功能名（原提示：${errMsg}）。`,
      fixTip: '检查点号 . 后面的名字是否拼写正确，以及点号前面的变量是不是预期的数据类型。',
    };
  }

  // 10. ZeroDivisionError（不能用 0 做除数）
  if (errType === 'ZeroDivisionError') {
    return {
      ...base,
      badge: '不能除以 0',
      title: '数学错误：任何数都不能除以 0 (ZeroDivisionError)',
      reason: '代码里出现了用 0 做除数的运算（/、// 或 % 的右边算出来等于 0），电脑无法得出数学结果。',
      fixTip: '检查除号右边的数字或变量（看看变量监视器里它是不是 0）；如果除数来自用户输入，可以用 if 除数 == 0: 或 try / except ZeroDivisionError 提前拦住。',
    };
  }

  // 11. FileNotFoundError（找不到文件）
  if (errType === 'FileNotFoundError') {
    const fileMatch = errMsg.match(/'([^']+)'/);
    const missingFile = fileMatch ? fileMatch[1] : '';
    return {
      ...base,
      badge: '找不到文件',
      title: `工作目录里找不到文件${missingFile ? `「${missingFile}」` : ''} (FileNotFoundError)`,
      reason: `你试图用读取模式 ("r") 打开一个目前不存在的文件。常见原因是文件名或后缀拼错了、大小写不一致，或者还没先创建它。`,
      fixTip: '看一眼右侧「虚拟文件沙盒 (Files)」确认准确文件名；如果要新建文件请改用 "w" 模式打开，若误删了预置文件可点「↺ 重置预置文件」。',
    };
  }

  // 12. StopIteration（生成器已耗尽）
  if (errType === 'StopIteration') {
    return {
      ...base,
      badge: '生成器已取完',
      title: '生成器里的数据已经全部取完了 (StopIteration)',
      reason: '每次调用 next(生成器) 都会向下产出一条数据；当所有 yield 都已经产出完毕后再继续调用 next()，Python 就会抛出 StopIteration 通知你没货了。',
      fixTip: '不要再多写超出产出次数的 next()；如果不确定一共有多少条，改用 for x in 生成器: 遍历，它会在取完时自动停下不会报错。',
    };
  }

  // 13. re.error / PatternError（正则表达式写法有误）
  if (errType === 're.error' || errType === 'PatternError' || errType === 'error') {
    return {
      ...base,
      badge: '正则写法有误',
      title: '正则表达式的规则语法写错了 (re.error)',
      reason: `正则引擎看不懂你写的匹配规则（原提示：${errMsg}）。常见原因是圆括号 ()、方括号 [] 或花括号 {} 没有成对闭合，或者量词 * / + / ? 前面缺少目标字符。`,
      fixTip: '① 在正则字符串前面加上 r（例如 r"\\d+"）防止反斜杠被转义；② 逐个核对 ()、[]、{} 是否成对写完整。',
    };
  }

  // 14. RecursionError（递归层数过深）
  if (errType === 'RecursionError') {
    return {
      ...base,
      badge: '递归过深',
      title: '函数自己调用自己停不下来了 (RecursionError)',
      reason: '递归调用超过了 Python 允许的最大深度（约 1000 层）。最常见的原因是：① 忘记写“停止条件”（什么时候该直接 return 停下）；② 每次递归传进去的参数没有变小，导致永远碰不到停止条件。',
      fixTip: '检查函数最开头有没有写 if 停止条件: return ...，并确认每次自己调用自己时，参数都在朝着停止条件靠近（例如传 n - 1 而不是原样传 n）。',
    };
  }

  // 15. sqlite3.OperationalError（SQL 语法错误或表/列不存在）
  if (errType === 'sqlite3.OperationalError' || errType === 'OperationalError') {
    const noTable = errMsg.match(/no such table:\s*([^\s]+)/i);
    if (noTable) {
      return {
        ...base,
        badge: '找不到数据表',
        title: `数据库里找不到名为「${noTable[1]}」的表 (sqlite3.OperationalError)`,
        reason: `你查询或修改的数据表「${noTable[1]}」目前还不存在。常见原因：① 表名拼错了（或多了/少了字母 s）；② 还没先执行 CREATE TABLE 建表；③ 内存数据库 ":memory:" 每次运行都是全新空白的。`,
        fixTip: `核对 CREATE TABLE 里的表名和查询语句里的「${noTable[1]}」是否一字不差，并确认建表语句在查询之前执行。`,
      };
    }
    const noCol = errMsg.match(/no such column:\s*([^\s]+)/i);
    if (noCol) {
      return {
        ...base,
        badge: '找不到列名',
        title: `数据表里没有叫「${noCol[1]}」的列 (sqlite3.OperationalError)`,
        reason: `SQL 语句里写到了字段「${noCol[1]}」，但建表时没有定义这一列；也可能是把本该加引号的字符串文字忘了包单引号，被数据库当成了列名。`,
        fixTip: `对照 CREATE TABLE 检查列名拼写；如果「${noCol[1]}」其实是要查找的文字内容，请用 ? 占位符传参或用单引号包起来。`,
      };
    }
    const existsTable = errMsg.match(/table\s+([^\s]+)\s+already exists/i);
    if (existsTable) {
      return {
        ...base,
        badge: '表已存在',
        title: `数据表「${existsTable[1]}」已经建过了，不能重复创建`,
        reason: `持久化数据库文件里已经存在同名表「${existsTable[1]}」，再次执行普通 CREATE TABLE 会冲突报错。`,
        fixTip: `把建表语句改成 CREATE TABLE IF NOT EXISTS ${existsTable[1]} (...)，这样表存在时会自动跳过不报错。`,
      };
    }
    return {
      ...base,
      badge: 'SQL 语法有误',
      title: 'SQL 语句写错了或表/列名不存在 (sqlite3.OperationalError)',
      reason: `SQLite 数据库看不懂这条 SQL 指令（原提示：${errMsg}）。常见原因是少写了逗号或括号、关键字拼错（如 SELECT / WHERE / FROM）、或者表名/列名对不上。`,
      fixTip: '逐字核对 SQL 关键字拼写、字段之间的英文逗号、括号是否成对，以及表名和列名是否与建表语句一致。',
    };
  }

  // 16. sqlite3.IntegrityError（违反主键唯一 / 非空等数据约束）
  if (errType === 'sqlite3.IntegrityError' || errType === 'IntegrityError') {
    const uniqueMatch = errMsg.match(/UNIQUE constraint failed:\s*([^\n]+)/i);
    if (uniqueMatch) {
      return {
        ...base,
        badge: '主键/唯一值重复',
        title: `不能写入重复的值：${uniqueMatch[1].trim()} (sqlite3.IntegrityError)`,
        reason: `该列设置了 PRIMARY KEY（主键）或 UNIQUE（唯一约束），就像身份证号一样绝对不允许两条记录撞号，而你刚刚插入了已经存在的编号。`,
        fixTip: '检查插入的数据是否出现了重复 ID；如果希望自动编号，可以把主键设为 INTEGER PRIMARY KEY 且插入时不手动重复指定同一 ID。',
      };
    }
    const notNullMatch = errMsg.match(/NOT NULL constraint failed:\s*([^\n]+)/i);
    if (notNullMatch) {
      return {
        ...base,
        badge: '必填列为空',
        title: `字段「${notNullMatch[1].trim()}」不能为空 (sqlite3.IntegrityError)`,
        reason: `建表时给该列加了 NOT NULL（必填）约束，但你插入或更新时没有给它传值（或传入了 None）。`,
        fixTip: `在 INSERT / UPDATE 时为「${notNullMatch[1].trim()}」补上有效的非空值。`,
      };
    }
    return {
      ...base,
      badge: '违反数据库约束',
      title: '数据违反了表规则约束（如主键重复或必填项为空）(sqlite3.IntegrityError)',
      reason: `数据库为了保护数据整洁拒绝了本次写入（原提示：${errMsg}）。最常见原因是插入了重复的主键 ID。`,
      fixTip: '检查准备写入的主键 ID 是否已存在，并确认所有带 NOT NULL 的必填字段都已赋值。',
    };
  }

  // 17. 通用中文兜底
  return {
    ...base,
    badge: '运行出错',
    title: `第 ${lineNo || '?'} 行运行遇到问题 (${errType})`,
    reason: `Python 提示：${errMsg || '执行中断'}。`,
    fixTip: '对照上方示例代码和右侧变量监视器，检查这一行的变量名、符号和数据类型。',
  };
}
