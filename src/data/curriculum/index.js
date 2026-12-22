import { module1 } from './module1.js';
import { module2 } from './module2.js';
import { module3 } from './module3.js';
import { module4 } from './module4.js';
import { module5 } from './module5.js';
import { module6 } from './module6.js';
import { module7 } from './module7.js';
import { module8 } from './module8.js';
import { module9 } from './module9.js';
import { module10 } from './module10.js';
import { module11 } from './module11.js';
import { module12 } from './module12.js';
import { module13 } from './module13.js';
import { module14 } from './module14.js';
import { module15 } from './module15.js';
import { module16 } from './module16.js';
import { module17 } from './module17.js';
import { module18 } from './module18.js';
import { module19 } from './module19.js';
import { module20 } from './module20.js';
import { module21 } from './module21.js';
import { module22 } from './module22.js';
import { module23 } from './module23.js';
import { module24 } from './module24.js';
import { module25 } from './module25.js';
import { module26 } from './module26.js';
import { module27 } from './module27.js';
import { module28 } from './module28.js';
import { module29 } from './module29.js';
import { module30 } from './module30.js';
import { module31 } from './module31.js';
import { module32 } from './module32.js';
import { module33 } from './module33.js';
import { module34 } from './module34.js';
import { module35 } from './module35.js';
import { module36 } from './module36.js';
import { module37 } from './module37.js';
import { module38 } from './module38.js';
import { validateLessonSchema } from './schema.js';

/**
 * 可扩展三级分类数据源（大分类 Category → 模块 Module → 原子小节 Lesson）
 * 当前完整覆盖 7 大分类、38 个模块、114 个原子小节：
 * 基础入门 (1–6) → 核心语法 (7–12) → 进阶实战 (13–18) → 数据结构 (19–24)
 * → 经典算法入门 (25–30) → 数据库与 SQL 实战 (31–34) → 经典小游戏与规则引擎 (35–38)
 */
export const curriculumCategories = [
  {
    id: 'basic-intro',
    title: '基础入门',
    rangeLabel: '模块 1–6',
    badgeClass: 'bg-sky-100 text-sky-800',
    barClass: 'bg-sky-500',
    modules: [module1, module2, module3, module4, module5, module6],
  },
  {
    id: 'core-syntax',
    title: '核心语法',
    rangeLabel: '模块 7–12',
    badgeClass: 'bg-indigo-100 text-indigo-800',
    barClass: 'bg-indigo-500',
    modules: [module7, module8, module9, module10, module11, module12],
  },
  {
    id: 'advanced-syntax',
    title: '进阶实战',
    rangeLabel: '模块 13–18',
    badgeClass: 'bg-emerald-100 text-emerald-800',
    barClass: 'bg-emerald-500',
    modules: [module13, module14, module15, module16, module17, module18],
  },
  {
    id: 'data-structures',
    title: '数据结构',
    rangeLabel: '模块 19–24',
    badgeClass: 'bg-violet-100 text-violet-800',
    barClass: 'bg-violet-500',
    modules: [module19, module20, module21, module22, module23, module24],
  },
  {
    id: 'algorithms',
    title: '经典算法入门',
    rangeLabel: '模块 25–30',
    badgeClass: 'bg-rose-100 text-rose-800',
    barClass: 'bg-rose-500',
    modules: [module25, module26, module27, module28, module29, module30],
  },
  {
    id: 'sql-database',
    title: '数据库与 SQL 实战',
    rangeLabel: '模块 31–34',
    badgeClass: 'bg-cyan-100 text-cyan-800',
    barClass: 'bg-cyan-500',
    modules: [module31, module32, module33, module34],
  },
  {
    id: 'mini-games',
    title: '经典小游戏与规则引擎',
    rangeLabel: '模块 35–38',
    badgeClass: 'bg-amber-100 text-amber-800',
    barClass: 'bg-amber-500',
    modules: [module35, module36, module37, module38],
  },
];

export const curriculumModules = curriculumCategories.flatMap((cat) => cat.modules);

// 启动时自动自检所有课程字段是否符合 Schema 规范
for (const mod of curriculumModules) {
  for (const lesson of mod.lessons) {
    const issues = validateLessonSchema(lesson);
    if (issues.length > 0) {
      console.warn(`[Curriculum Schema Warning] ${lesson.id}:`, issues);
    }
  }
}

export function getAllLessons() {
  return curriculumModules.flatMap((mod) => mod.lessons);
}

export function getLessonById(lessonId) {
  return getAllLessons().find((l) => l.id === lessonId) || null;
}

export function getModuleById(moduleId) {
  return curriculumModules.find((m) => m.id === moduleId) || null;
}

export function getCategoryByModuleId(moduleId) {
  return curriculumCategories.find((c) => c.modules.some((m) => m.id === moduleId)) || null;
}

export function getNextLesson(currentLessonId) {
  const all = getAllLessons();
  const idx = all.findIndex((l) => l.id === currentLessonId);
  if (idx === -1 || idx + 1 >= all.length) return null;
  return all[idx + 1];
}
