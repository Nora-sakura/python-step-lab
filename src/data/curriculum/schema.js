/**
 * 课程数据 Schema 校验器
 * - 模块 1–12（基础/核心语法）：coreConcept ≤ 150 字，exampleCode ≤ 12 行
 * - 模块 13–17（进阶语法）：coreConcept ≤ 160 字，exampleCode ≤ 15 行
 * - 模块 18（综合实战项目）：coreConcept ≤ 180 字，exampleCode ≤ 38 行
 * - 模块 19–24（数据结构）：coreConcept ≤ 160 字，exampleCode ≤ 18 行
 * - 模块 25–30（经典算法入门）：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 * - 模块 31–34（数据库与 SQL 实战）：coreConcept ≤ 160 字，exampleCode ≤ 20 行
 * - 模块 35–38（经典小游戏与规则引擎）：coreConcept ≤ 160 字，exampleCode ≤ 28 行
 * - 可选字段 presetFiles?: Record<string, string>
 */

function getLimitsForLesson(lesson) {
  const modMatch = String(lesson?.moduleId || '').match(/^module-(\d+)$/);
  const modNum = modMatch ? Number(modMatch[1]) : 1;
  if (modNum >= 35) {
    return { maxConcept: 160, maxLines: 28 };
  }
  if (modNum >= 25) {
    return { maxConcept: 160, maxLines: 20 };
  }
  if (modNum >= 19) {
    return { maxConcept: 160, maxLines: 18 };
  }
  if (modNum === 18) {
    return { maxConcept: 180, maxLines: 38 };
  }
  if (modNum >= 13) {
    return { maxConcept: 160, maxLines: 15 };
  }
  return { maxConcept: 150, maxLines: 12 };
}

export function validateLessonSchema(lesson) {
  const errors = [];
  if (!lesson || typeof lesson !== 'object') {
    return ['课程对象不能为空'];
  }

  const requiredStrings = ['id', 'moduleId', 'title', 'coreConcept', 'exampleCode'];
  for (const field of requiredStrings) {
    if (typeof lesson[field] !== 'string' || !lesson[field].trim()) {
      errors.push(`缺少必填字符串字段: ${field}`);
    }
  }

  const { maxConcept, maxLines } = getLimitsForLesson(lesson);

  if (lesson.coreConcept && lesson.coreConcept.length > maxConcept) {
    errors.push(`coreConcept 超过 ${maxConcept} 字限制 (当前 ${lesson.coreConcept.length} 字)`);
  }

  const exampleLines = (lesson.exampleCode || '').split('\n');
  if (exampleLines.length > maxLines) {
    errors.push(`exampleCode 超过 ${maxLines} 行限制 (当前 ${exampleLines.length} 行)`);
  }

  if (!Array.isArray(lesson.lineExplanations) || lesson.lineExplanations.length !== exampleLines.length) {
    errors.push(`lineExplanations 数量 (${lesson.lineExplanations?.length || 0}) 必须与 exampleCode 行数 (${exampleLines.length}) 一致`);
  }

  if (!lesson.tweakTask || !lesson.tweakTask.instruction || !lesson.tweakTask.observeQuestion) {
    errors.push('tweakTask 必须包含 instruction 和 observeQuestion');
  }

  if (lesson.presetFiles !== undefined) {
    if (typeof lesson.presetFiles !== 'object' || lesson.presetFiles === null || Array.isArray(lesson.presetFiles)) {
      errors.push('presetFiles 必须为 { 文件名: 内容字符串 } 对象');
    } else {
      for (const [fname, content] of Object.entries(lesson.presetFiles)) {
        if (!fname || typeof content !== 'string') {
          errors.push(`presetFiles 条目无效: ${fname}`);
        }
      }
    }
  }

  const ch = lesson.challenge;
  if (!ch || !ch.scenario || typeof ch.starterCode !== 'string' || !Array.isArray(ch.hints) || ch.hints.length < 2 || !ch.solution || typeof ch.validator !== 'function') {
    errors.push('challenge 必须完整包含 scenario、starterCode、hints(≥2)、solution 和 validator 函数');
  }

  return errors;
}
