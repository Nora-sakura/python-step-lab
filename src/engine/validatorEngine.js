/**
 * 举一反三自动化判题执行器
 * 结合真实 Pyodide 运行结果 + Python AST/Token 元数据校验，杜绝写死输出蒙混过关
 */

/**
 * 运行某节课程的 challenge.validator
 * @param {object} lesson
 * @param {string} userCode
 * @param {import('./pythonRunner.js').PythonRunner} runner
 */
export async function runChallengeValidation(lesson, userCode, runner) {
  const challenge = lesson?.challenge;
  if (!challenge || typeof challenge.validator !== 'function') {
    return {
      passed: false,
      summary: '当前小节未配置判题规则。',
      checks: [],
      executionResult: null,
    };
  }

  const trimmed = (userCode || '').trim();
  if (!trimmed) {
    return {
      passed: false,
      summary: '代码区还是空的，先写一点代码再提交吧。',
      checks: [
        {
          label: '编写非空代码',
          passed: false,
          detail: '请在下方编辑器中写下你的解题代码。',
        },
      ],
      executionResult: null,
    };
  }

  const testCases = Array.isArray(challenge.testInputsList) && challenge.testInputsList.length > 0
    ? challenge.testInputsList
    : [{ label: '标准运行测试', inputs: challenge.testInputs || [] }];

  const runs = [];
  const lessonPresets = lesson.presetFiles || {};
  for (const tc of testCases) {
    const res = await runner.execute(userCode, {
      inputs: tc.inputs || [],
      enableTrace: false,
      presetFiles: tc.presetFiles !== undefined ? tc.presetFiles : lessonPresets,
    });
    runs.push({ label: tc.label, inputs: tc.inputs || [], result: res });

    if (res.status === 'error') {
      return {
        passed: false,
        summary: '代码运行时报错了，请先根据右侧“报错人话翻译卡”修好错误再提交。',
        checks: [
          {
            label: '代码能够正常无报错运行',
            passed: false,
            detail: `出现 ${res.error?.type || 'Error'}：${res.error?.message || '请查看控制台报错卡'}`,
          },
        ],
        executionResult: res,
      };
    }

    if (res.status === 'need_input') {
      return {
        passed: false,
        summary: '你的代码调用了过多次 input()，超出了题目需要的输入次数。',
        checks: [
          {
            label: '输入次数符合题目要求',
            passed: false,
            detail: `判题时额外触发了 input("${res.prompt || ''}")，请检查是否多写了 input()。`,
          },
        ],
        executionResult: res,
      };
    }
  }

  const primaryResult = runs[0].result;
  const splitLines = (text) =>
    (text || '')
      .replace(/\r\n/g, '\n')
      .split('\n')
      .filter((ln, idx, arr) => !(idx === arr.length - 1 && ln === ''));

  const enrichedRuns = runs.map((r) => {
    const pureStdout = r.result.printStdout !== undefined ? r.result.printStdout : (r.result.stdout || '');
    const fileMap = {};
    for (const f of r.result.files || []) {
      fileMap[f.name] = f.content;
    }
    return {
      ...r,
      printStdout: pureStdout,
      printLines: splitLines(pureStdout),
      lines: splitLines(r.result.stdout || ''),
      files: r.result.files || [],
      fileMap,
    };
  });

  const primaryPrintStdout =
    primaryResult.printStdout !== undefined ? primaryResult.printStdout : (primaryResult.stdout || '');
  const primaryFileMap = enrichedRuns[0]?.fileMap || {};

  const evalOutcome = challenge.validator({
    code: userCode,
    stdout: primaryResult.stdout || '',
    printStdout: primaryPrintStdout,
    lines: splitLines(primaryPrintStdout),
    rawLines: splitLines(primaryResult.stdout || ''),
    variables: primaryResult.variables || [],
    files: primaryResult.files || [],
    fileMap: primaryFileMap,
    meta: primaryResult.meta || {},
    runs: enrichedRuns,
  });

  const checks = Array.isArray(evalOutcome.checks) ? evalOutcome.checks : [];
  const allPassed = Boolean(evalOutcome.passed) && checks.every((c) => c.passed);

  return {
    passed: allPassed,
    summary: evalOutcome.summary || (allPassed ? '太棒了！所有检查项全部通过！' : '还差一点点，看看下面哪一条没有满足：'),
    checks,
    executionResult: primaryResult,
  };
}
