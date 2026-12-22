/**
 * 自由练习（Playground）内置 4 套一键切换实验模板
 * 100% 浏览器 Pyodide 原生兼容，支持直接运行与单步跟踪
 */

export const PLAYGROUND_TEMPLATES = [
  {
    id: 'blank',
    label: '空白画布',
    code: [
      '# 自由练习（Playground）：在这里随意写 Python 代码、运行或单步跟踪！',
      '# 修改内容会自动保存到浏览器本地，刷新页面不丢失。',
      '',
      'name = "Python 实验员"',
      'print(f"你好，{name}！开始你的自由实验吧！")',
    ].join('\n'),
  },
  {
    id: 'algo',
    label: '算法与指针演示',
    code: [
      '# 对撞双指针演示：点「单步跟踪」观察右侧数组格子与彩色指针移动！',
      'nums = [2, 5, 7, 11, 15, 20]',
      'target = 18',
      'left, right = 0, len(nums) - 1',
      '',
      'while left < right:',
      '    total = nums[left] + nums[right]',
      '    if total == target:',
      '        print(f"找到目标组合：下标 [{left}, {right}] -> {nums[left]} + {nums[right]} = {target}")',
      '        break',
      '    elif total < target:',
      '        left += 1',
      '    else:',
      '        right -= 1',
    ].join('\n'),
  },
  {
    id: 'sqlite',
    label: 'SQLite 数据库实验',
    code: [
      '# 浏览器原生 SQLite 内存数据库实验（首次运行将自动加载 sqlite3 模块）',
      'import sqlite3',
      '',
      'conn = sqlite3.connect(":memory:")',
      'cur = conn.cursor()',
      'cur.execute("CREATE TABLE books (id INTEGER PRIMARY KEY, title TEXT, price REAL)")',
      'cur.executemany(',
      '    "INSERT INTO books (title, price) VALUES (?, ?)",',
      '    [("Python 入门", 49.0), ("算法图解", 59.5), ("SQL 实战", 68.0)],',
      ')',
      'conn.commit()',
      '',
      'cur.execute("SELECT title, price FROM books WHERE price >= 50 ORDER BY price DESC")',
      'for title, price in cur.fetchall():',
      '    print(f"《{title}》 - ¥{price:.1f}")',
      'conn.close()',
    ].join('\n'),
  },
  {
    id: 'files',
    label: '虚拟文件读写实验',
    code: [
      '# 虚拟文件沙盒实验：运行后看右侧「虚拟文件沙盒 (Files)」实时生成的文件！',
      'import json',
      '',
      'with open("notes.txt", "w", encoding="utf-8") as f:',
      '    f.write("第 1 条实验记录\\n第 2 条实验记录\\n")',
      '',
      'profile = {"player": "Alex", "level": 3, "coins": 120}',
      'with open("profile.json", "w", encoding="utf-8") as f:',
      '    json.dump(profile, f, ensure_ascii=False, indent=2)',
      '',
      'with open("profile.json", "r", encoding="utf-8") as f:',
      '    loaded = json.load(f)',
      'print("读取存档成功：", loaded)',
    ].join('\n'),
  },
];

export function getPlaygroundTemplateById(id) {
  return PLAYGROUND_TEMPLATES.find((t) => t.id === id) || PLAYGROUND_TEMPLATES[0];
}
