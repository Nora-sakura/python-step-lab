/* global importScripts, loadPyodide */

const SELF_HOSTED_PYODIDE_URL =
  typeof self !== 'undefined' && self.location && self.location.href
    ? new URL('../../pyodide-cdn/', self.location.href).href
    : '/pyodide-cdn/';

const EXTERNAL_MIRRORS = [
  { name: 'Fastly 镜像', url: 'https://fastly.jsdelivr.net/pyodide/v0.26.4/full/' },
  { name: 'unpkg 独立镜像', url: 'https://unpkg.com/pyodide@0.26.4/' },
  { name: 'jsDelivr 主镜像', url: 'https://cdn.jsdelivr.net/pyodide/v0.26.4/full/' },
  { name: 'Gcore 镜像', url: 'https://gcore.jsdelivr.net/pyodide/v0.26.4/full/' },
];

const PYODIDE_MIRRORS = [
  { name: '本站自托管节点', url: SELF_HOSTED_PYODIDE_URL },
  ...EXTERNAL_MIRRORS,
];

let pyodide = null;
let activeMirror = PYODIDE_MIRRORS[0];
let initStarted = false;
let sqliteLoaded = false;
let sqliteLoadingPromise = null;

function postProgress(percent, message) {
  self.postMessage({ type: 'progress', percent, message });
}

function postPackageStatus(pkg, state, message = '') {
  self.postMessage({ type: 'package_status', pkg, state, message });
}

function withTimeout(promise, ms, timeoutMessage) {
  let timer = null;
  const timeoutPromise = new Promise((_, reject) => {
    timer = setTimeout(() => {
      const err = new Error(timeoutMessage);
      err.isTimeout = true;
      reject(err);
    }, ms);
  });
  return Promise.race([promise, timeoutPromise]).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

async function fetchTextWithTimeout(url, ms) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    const resp = await fetch(url, { signal: controller.signal, cache: 'default' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    return await resp.text();
  } finally {
    clearTimeout(timer);
  }
}

async function loadScriptFromText(scriptText, fallbackUrl) {
  if (typeof self.loadPyodide === 'function') return;
  try {
    const blob = new Blob([scriptText], { type: 'application/javascript' });
    const blobUrl = URL.createObjectURL(blob);
    try {
      importScripts(blobUrl);
    } finally {
      URL.revokeObjectURL(blobUrl);
    }
  } catch {
    importScripts(fallbackUrl);
  }
}

async function raceLoadPyodideScript(mirrorOffset = 0) {
  const ordered = PYODIDE_MIRRORS.map(
    (_, idx) => PYODIDE_MIRRORS[(idx + mirrorOffset) % PYODIDE_MIRRORS.length]
  );

  // 首次启动始终优先直连「本站自托管节点」（同源静态资源，免外部 CDN 阻塞）
  if (mirrorOffset === 0) {
    const primary = PYODIDE_MIRRORS[0];
    try {
      const scriptText = await fetchTextWithTimeout(primary.url + 'pyodide.js', 10000);
      if (scriptText && scriptText.includes('loadPyodide')) {
        await loadScriptFromText(scriptText, primary.url + 'pyodide.js');
        return primary;
      }
    } catch {
      // 自托管节点不可用时自动降级到多 CDN 竞速
    }
  }

  // 若指定了重试偏移（mirrorOffset > 0），优先直连目标备用节点
  const candidates = mirrorOffset > 0 ? [ordered[0]] : ordered.slice(1);
  const controllers = candidates.map(() => new AbortController());

  const tasks = candidates.map((mirror, idx) =>
    (async () => {
      const timer = setTimeout(() => controllers[idx].abort(), 10000);
      try {
        const resp = await fetch(mirror.url + 'pyodide.js', {
          signal: controllers[idx].signal,
          cache: 'default',
        });
        if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
        const scriptText = await resp.text();
        if (!scriptText || !scriptText.includes('loadPyodide')) {
          throw new Error('无效的 pyodide.js 响应');
        }
        controllers.forEach((ctrl, j) => {
          if (j !== idx) {
            try { ctrl.abort(); } catch { /* ignore */ }
          }
        });
        return { mirror, scriptText };
      } finally {
        clearTimeout(timer);
      }
    })()
  );

  try {
    const winner = await Promise.any(tasks);
    await loadScriptFromText(winner.scriptText, winner.mirror.url + 'pyodide.js');
    return winner.mirror;
  } catch {
    for (const mirror of ordered) {
      try {
        const text = await fetchTextWithTimeout(mirror.url + 'pyodide.js', 9000);
        if (!text || !text.includes('loadPyodide')) continue;
        await loadScriptFromText(text, mirror.url + 'pyodide.js');
        return mirror;
      } catch {
        // 继续尝试下一个节点
      }
    }
    const err = new Error('所有镜像节点均无法下载 pyodide.js，请检查网络连接');
    err.isTimeout = true;
    throw err;
  }
}

async function ensureSqliteLoaded() {
  if (!pyodide) return false;
  if (sqliteLoaded) return true;
  if (sqliteLoadingPromise) return sqliteLoadingPromise;

  sqliteLoadingPromise = (async () => {
    try {
      postPackageStatus('sqlite3', 'loading', `正在加载 SQLite 模块 (${activeMirror.name})...`);
      await withTimeout(pyodide.loadPackage('sqlite3'), 25000, 'SQLite 模块加载超时');
      pyodide.runPython('import sqlite3');
      sqliteLoaded = true;
      postPackageStatus('sqlite3', 'ready', 'SQLite 模块已就绪');
      return true;
    } catch (err) {
      // 某些环境若已内置 sqlite3，验证是否可直接导入
      try {
        pyodide.runPython('import sqlite3');
        sqliteLoaded = true;
        postPackageStatus('sqlite3', 'ready', 'SQLite 模块已就绪');
        return true;
      } catch {
        postPackageStatus('sqlite3', 'error', err?.message || 'SQLite 模块加载失败');
        throw err;
      }
    } finally {
      sqliteLoadingPromise = null;
    }
  })();

  return sqliteLoadingPromise;
}

const PYTHON_HARNESS = `
import ast
import collections
import datetime
import io
import json
import os
import re
import shutil
import sys
import tokenize
import traceback
import types

WORKSPACE_DIR = "/workspace"
MAX_TRACE_RECORD_STEPS = 500
MAX_TOTAL_EXEC_STEPS = 15000
MAX_INSPECT_DEPTH = 5

class _NeedInputInterrupt(BaseException):
    def __init__(self, prompt_text):
        self.prompt_text = prompt_text

class _InfiniteLoopInterrupt(BaseException):
    def __init__(self, limit):
        self.limit = limit

def _ensure_workspace():
    os.makedirs(WORKSPACE_DIR, exist_ok=True)
    os.chdir(WORKSPACE_DIR)

def _pystep_sync_files(preset_json):
    _ensure_workspace()
    # 清空上一节残留文件与子目录
    for name in os.listdir(WORKSPACE_DIR):
        full = os.path.join(WORKSPACE_DIR, name)
        try:
            if os.path.isdir(full):
                shutil.rmtree(full)
            else:
                os.remove(full)
        except Exception:
            pass

    preset = json.loads(preset_json) if preset_json else {}
    for fname, content in preset.items():
        safe_name = os.path.basename(str(fname))
        if not safe_name:
            continue
        target = os.path.join(WORKSPACE_DIR, safe_name)
        with open(target, "w", encoding="utf-8") as f:
            f.write(str(content))

    return json.dumps(_list_workspace_files(set(preset.keys())), ensure_ascii=False)

def _describe_sqlite_file(full_path, size):
    summary = [f"[SQLite 数据库文件 · {size} 字节]"]
    if "sqlite3" in sys.modules:
        try:
            sq = sys.modules["sqlite3"]
            c = sq.connect(full_path)
            cur = c.cursor()
            cur.execute("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name")
            tables = [row[0] for row in cur.fetchall() if not str(row[0]).startswith("sqlite_")]
            if tables:
                summary.append("包含数据表：")
                for tbl in tables[:12]:
                    cur.execute(f'SELECT COUNT(*) FROM "{tbl}"')
                    cnt = cur.fetchone()[0]
                    summary.append(f"  - {tbl}（共 {cnt} 条记录）")
            else:
                summary.append("当前库内暂无用户数据表。")
            c.close()
        except Exception:
            summary.append("可使用 sqlite3.connect() 读取或查询此数据库。")
    else:
        summary.append("可使用 sqlite3.connect() 读取或查询此数据库。")
    return "\\n".join(summary)

def _list_workspace_files(preset_names=None):
    _ensure_workspace()
    preset_set = preset_names or set()
    entries = []
    for name in sorted(os.listdir(WORKSPACE_DIR)):
        full = os.path.join(WORKSPACE_DIR, name)
        if not os.path.isfile(full):
            continue
        try:
            size = os.path.getsize(full)
            lower_name = name.lower()
            if lower_name.endswith((".db", ".sqlite", ".sqlite3")):
                content = _describe_sqlite_file(full, size)
            else:
                with open(full, "r", encoding="utf-8", errors="replace") as f:
                    content = f.read(16000)
            entries.append({
                "name": name,
                "size": size,
                "content": content,
                "isPreset": name in preset_set,
            })
        except Exception:
            entries.append({
                "name": name,
                "size": 0,
                "content": "<无法以文本方式读取该文件>",
                "isPreset": name in preset_set,
            })
    return entries

def _is_custom_instance(val):
    if val is None or isinstance(
        val,
        (
            bool, int, float, str, bytes,
            list, tuple, dict, set, frozenset,
            collections.deque, collections.Counter, collections.defaultdict, collections.OrderedDict,
            type, types.ModuleType, types.FunctionType,
            types.MethodType, types.BuiltinFunctionType,
            types.GeneratorType, io.IOBase,
            datetime.date, datetime.datetime, datetime.timedelta,
            re.Pattern, re.Match,
        ),
    ):
        return False
    if callable(val):
        return False
    return hasattr(val, "__dict__") and getattr(type(val), "__module__", "") != "builtins"

def _get_node_val_key(val):
    if not _is_custom_instance(val):
        return None
    if "val" in val.__dict__:
        return "val"
    if "value" in val.__dict__:
        return "value"
    return None

def _friendly_type(val):
    if val is None:
        return "空值 (None)"
    if isinstance(val, bool):
        return "真假值 (bool)"
    if isinstance(val, int):
        return "整数 (int)"
    if isinstance(val, float):
        return "小数 (float)"
    if isinstance(val, str):
        return "文字 (str)"
    if isinstance(val, collections.deque):
        return "双端队列 (deque)"
    if isinstance(val, collections.Counter):
        return "计数器 (Counter)"
    if isinstance(val, collections.defaultdict):
        return "默认字典 (defaultdict)"
    if isinstance(val, list):
        return "列表 (list)"
    if isinstance(val, tuple):
        return "元组 (tuple)"
    if isinstance(val, dict):
        return "字典 (dict)"
    if isinstance(val, set):
        return "集合 (set)"
    if isinstance(val, types.GeneratorType):
        return "生成器 (generator)"
    if isinstance(val, datetime.datetime):
        return "日期时间 (datetime)"
    if isinstance(val, datetime.date):
        return "日期 (date)"
    if isinstance(val, datetime.timedelta):
        return "时间差 (timedelta)"
    if isinstance(val, re.Match):
        return "正则匹配 (Match)"
    if isinstance(val, io.IOBase):
        return "文件句柄 (file)"
    if getattr(type(val), "__module__", "") == "sqlite3":
        cname = type(val).__name__
        if cname == "Connection":
            return "数据库连接 (sqlite3.Connection)"
        if cname == "Cursor":
            return "数据库游标 (sqlite3.Cursor)"
    if isinstance(val, types.ModuleType):
        return "工具库 (module)"
    if isinstance(val, type):
        return "类蓝图 (class)"
    if callable(val):
        return "函数 (function)"
    if _is_custom_instance(val):
        return f"对象 ({type(val).__name__})"
    return type(val).__name__

def _format_value(val, depth=0, seen=None):
    try:
        if seen is None:
            seen = set()
        if isinstance(val, str):
            text = repr(val)
        elif isinstance(val, (int, float, bool)) or val is None:
            text = repr(val)
        elif isinstance(val, types.GeneratorType):
            if val.gi_frame is None:
                text = "Generator (已耗尽)"
            else:
                text = f"Generator (待产出 · 第 {val.gi_frame.f_lineno} 行)"
        elif isinstance(val, datetime.datetime):
            text = val.strftime("%Y-%m-%d %H:%M:%S")
        elif isinstance(val, datetime.date):
            text = val.strftime("%Y-%m-%d")
        elif isinstance(val, datetime.timedelta):
            text = f"{val.days} 天 {val.seconds} 秒"
        elif isinstance(val, re.Match):
            text = f"Match({val.group(0)!r})"
        elif isinstance(val, io.IOBase):
            fname = getattr(val, "name", "file")
            state = "已关闭" if val.closed else "打开中"
            text = f"<文件 {os.path.basename(str(fname))} ({state})>"
        elif getattr(type(val), "__module__", "") == "sqlite3":
            cname = type(val).__name__
            if cname == "Connection":
                text = "<SQLite 数据库连接>"
            elif cname == "Cursor":
                text = "<SQLite 游标对象>"
            else:
                text = repr(val)
        elif isinstance(val, types.ModuleType):
            text = f"<标准库 {val.__name__}>"
        elif isinstance(val, type):
            text = f"<类 {val.__name__}>"
        elif callable(val):
            name = getattr(val, "__name__", "函数")
            text = f"<函数 {name}()>"
        else:
            obj_id = id(val)
            if obj_id in seen:
                return "(循环引用)"
            if depth >= MAX_INSPECT_DEPTH:
                return "..."
            next_seen = seen | {obj_id}

            if isinstance(val, collections.deque):
                items = [_format_value(x, depth + 1, next_seen) for x in list(val)[:12]]
                if len(val) > 12:
                    items.append("...")
                inner = "[" + ", ".join(items) + "]"
                text = f"deque({inner}, maxlen={val.maxlen})" if val.maxlen is not None else f"deque({inner})"
            elif isinstance(val, collections.Counter):
                pairs = [f"{_format_value(k, depth + 1, next_seen)}: {_format_value(v, depth + 1, next_seen)}" for k, v in list(val.items())[:12]]
                if len(val) > 12:
                    pairs.append("...")
                text = "Counter({" + ", ".join(pairs) + "})"
            elif isinstance(val, collections.defaultdict):
                pairs = [f"{_format_value(k, depth + 1, next_seen)}: {_format_value(v, depth + 1, next_seen)}" for k, v in list(val.items())[:12]]
                if len(val) > 12:
                    pairs.append("...")
                text = "defaultdict({" + ", ".join(pairs) + "})"
            elif isinstance(val, list):
                items = [_format_value(x, depth + 1, next_seen) for x in val[:15]]
                if len(val) > 15:
                    items.append("...")
                text = "[" + ", ".join(items) + "]"
            elif isinstance(val, tuple):
                items = [_format_value(x, depth + 1, next_seen) for x in val[:15]]
                if len(val) > 15:
                    items.append("...")
                text = "(" + ", ".join(items) + ("," if len(val) == 1 else "") + ")"
            elif isinstance(val, dict):
                pairs = [f"{_format_value(k, depth + 1, next_seen)}: {_format_value(v, depth + 1, next_seen)}" for k, v in list(val.items())[:15]]
                if len(val) > 15:
                    pairs.append("...")
                text = "{" + ", ".join(pairs) + "}"
            elif isinstance(val, set):
                items = [_format_value(x, depth + 1, next_seen) for x in list(val)[:15]]
                if len(val) > 15:
                    items.append("...")
                text = "{" + ", ".join(items) + "}" if items else "set()"
            elif _is_custom_instance(val):
                cls_name = type(val).__name__
                pairs = []
                for ak, av in val.__dict__.items():
                    if not ak.startswith("__"):
                        pairs.append(f"{ak}: {_format_value(av, depth + 1, next_seen)}")
                text = f"{cls_name} {{ {', '.join(pairs)} }}" if pairs else f"{cls_name} {{}}"
            else:
                text = repr(val)
        if len(text) > 160:
            text = text[:157] + "..."
        return text
    except Exception:
        return "<无法显示的值>"

def _extract_structure_meta(val):
    val_key = _get_node_val_key(val)
    if not val_key:
        return None
    d = val.__dict__
    # 1. 二叉树节点：包含 val/value 以及 left/right
    if "left" in d or "right" in d:
        lines = []
        has_cycle = [False]

        def _walk_tree(node, prefix, label, depth, path_seen):
            if node is None:
                return
            node_id = id(node)
            if node_id in path_seen:
                has_cycle[0] = True
                lines.append(f"{prefix}{label}(循环引用)")
                return
            if depth >= MAX_INSPECT_DEPTH:
                lines.append(f"{prefix}{label}...")
                return
            vk = _get_node_val_key(node)
            n_val = _format_value(node.__dict__.get(vk), 1, path_seen | {node_id}) if vk else _format_value(node, 1, path_seen)
            lines.append(f"{prefix}{label}{n_val}")
            next_seen = path_seen | {node_id}
            left_child = node.__dict__.get("left") if _is_custom_instance(node) else None
            right_child = node.__dict__.get("right") if _is_custom_instance(node) else None
            children = []
            if left_child is not None:
                children.append(("L: ", left_child))
            if right_child is not None:
                children.append(("R: ", right_child))
            for idx, (c_label, child) in enumerate(children):
                is_last = idx == len(children) - 1
                branch = "└── " if is_last else "├── "
                next_prefix = prefix + ("    " if is_last else "│   ")
                if depth + 1 >= MAX_INSPECT_DEPTH:
                    lines.append(f"{prefix}{branch}{c_label}...")
                else:
                    sub_start = len(lines)
                    _walk_tree(child, next_prefix, c_label, depth + 1, next_seen)
                    if sub_start < len(lines):
                        lines[sub_start] = f"{prefix}{branch}" + lines[sub_start][len(next_prefix):]

        _walk_tree(val, "", "根: ", 0, set())
        return {
            "kind": "binary_tree",
            "treeLines": lines,
            "hasCycle": has_cycle[0],
        }

    # 2. 链表节点：包含 val/value 以及 next
    if "next" in d:
        parts = []
        visited = set()
        curr = val
        has_cycle = False
        steps = 0
        max_chain = 12
        while curr is not None and steps < max_chain:
            cid = id(curr)
            vk = _get_node_val_key(curr)
            c_val = _format_value(curr.__dict__.get(vk), 1, visited) if vk else _format_value(curr, 1, visited)
            if cid in visited:
                has_cycle = True
                parts.append(f"{c_val} (循环引用)")
                break
            visited.add(cid)
            parts.append(str(c_val))
            curr = curr.__dict__.get("next") if _is_custom_instance(curr) else None
            steps += 1
        if not has_cycle:
            if curr is None:
                parts.append("None")
            else:
                parts.append("...")
        return {
            "kind": "linked_list",
            "chainText": " → ".join(parts),
            "hasCycle": has_cycle,
        }

    return None

def _inspect_object_meta(val):
    if not _is_custom_instance(val):
        return None
    root_seen = {id(val)}
    attrs = []
    for ak, av in val.__dict__.items():
        if ak.startswith("__"):
            continue
        attrs.append({
            "key": ak,
            "value": _format_value(av, 1, root_seen),
            "rawType": type(av).__name__,
            "friendlyType": _friendly_type(av),
        })
    return {
        "className": type(val).__name__,
        "attrs": attrs,
        "structureMeta": _extract_structure_meta(val),
    }

def _inspect_array_meta(val, prev_items=None):
    if not isinstance(val, list) or len(val) == 0 or len(val) > 15:
        return None
    items = []
    for elem in val:
        if elem is None or isinstance(elem, (bool, int, float)):
            items.append(str(elem))
        elif isinstance(elem, str) and len(elem) <= 8:
            items.append(repr(elem))
        else:
            return None
    changed_indices = []
    if prev_items is not None:
        for idx, disp in enumerate(items):
            if idx >= len(prev_items) or prev_items[idx] != disp:
                changed_indices.append(idx)
    return {
        "items": items,
        "changedIndices": changed_indices,
    }

def _build_var_entries(ns, scope_label, scope_name, prev_map, curr_map):
    entries = []
    mutable_types = (list, dict, set, collections.deque, collections.Counter, collections.defaultdict)
    for k, v in ns.items():
        if k.startswith("__") or k in ("_pystep_input",):
            continue
        val_repr = _format_value(v)
        raw_type = type(v).__name__
        obj_meta = _inspect_object_meta(v)
        struct_sig = None
        if obj_meta and obj_meta.get("structureMeta"):
            sm = obj_meta["structureMeta"]
            struct_sig = sm.get("chainText") if sm.get("kind") == "linked_list" else tuple(sm.get("treeLines", []))
        attr_sig = tuple((a["key"], a["value"]) for a in obj_meta["attrs"]) if obj_meta else None
        key_id = (scope_label, scope_name or "", k)

        prev_entry = prev_map.get(key_id)
        prev_array_items = prev_entry[4] if (prev_entry and len(prev_entry) > 4) else None
        array_meta = _inspect_array_meta(v, prev_array_items)
        curr_array_items = tuple(array_meta["items"]) if array_meta else None

        curr_map[key_id] = (raw_type, val_repr, attr_sig, struct_sig, curr_array_items)

        is_new = prev_entry is None
        changed = (
            is_new
            or (prev_entry[0] != raw_type)
            or (prev_entry[1] != val_repr)
            or (prev_entry[3] != struct_sig)
        )

        changed_attrs = []
        if obj_meta:
            prev_attrs_dict = dict(prev_entry[2]) if (prev_entry and prev_entry[2] is not None) else {}
            for a in obj_meta["attrs"]:
                if a["key"] not in prev_attrs_dict or prev_attrs_dict[a["key"]] != a["value"]:
                    changed_attrs.append(a["key"])
            obj_meta["changedAttrs"] = changed_attrs

        obj_id = id(v) if (isinstance(v, mutable_types) or obj_meta is not None) else None
        int_val = v if (type(v) is int) else None

        entries.append({
            "name": k,
            "rawType": raw_type,
            "friendlyType": _friendly_type(v),
            "value": val_repr,
            "intValue": int_val,
            "changed": changed,
            "isNew": is_new,
            "scope": scope_label,
            "scopeName": scope_name,
            "objId": obj_id,
            "objectMeta": obj_meta,
            "arrayMeta": array_meta,
        })
    return entries

def _snapshot_scoped_vars(global_ns, local_ns, scope_name, prev_map):
    curr_map = {}
    items = []
    if local_ns is not None and scope_name:
        items.extend(_build_var_entries(local_ns, "local", scope_name, prev_map, curr_map))
    items.extend(_build_var_entries(global_ns, "global", None, prev_map, curr_map))
    return items, curr_map

def _extract_code_metadata(code):
    meta = {
        "printCalls": 0,
        "inputCalls": 0,
        "assignTargets": [],
        "binOps": [],
        "compareOps": [],
        "boolOps": [],
        "unaryOps": [],
        "callNames": [],
        "funcDefs": [],
        "classDefs": [],
        "methodDefs": [],
        "imports": [],
        "exceptTypes": [],
        "hasFString": False,
        "hasIf": False,
        "hasElif": False,
        "hasElse": False,
        "hasFor": False,
        "hasWhile": False,
        "hasBreak": False,
        "hasContinue": False,
        "hasDef": False,
        "hasReturn": False,
        "hasDefaultArgs": False,
        "hasVarArgs": False,
        "hasKwArgs": False,
        "hasLambda": False,
        "hasYield": False,
        "hasDecorator": False,
        "hasWith": False,
        "hasRaise": False,
        "hasFinally": False,
        "hasList": False,
        "hasDict": False,
        "hasTuple": False,
        "hasSet": False,
        "hasSlice": False,
        "hasListComp": False,
        "hasDictComp": False,
        "hasTry": False,
        "commentLines": [],
        "codeLines": 0,
    }
    try:
        tokens = list(tokenize.generate_tokens(io.StringIO(code).readline))
        for tok in tokens:
            if tok.type == tokenize.COMMENT:
                meta["commentLines"].append({
                    "lineno": tok.start[0],
                    "text": tok.string,
                })
    except Exception:
        pass

    try:
        tree = ast.parse(code, filename="<user_code>")
    except SyntaxError:
        return meta

    assign_set = []
    binop_set = []
    cmp_set = []
    bool_set = []
    unary_set = []
    call_set = []
    import_set = []
    except_set = []

    def _collect_target_names(target):
        if isinstance(target, ast.Name):
            if target.id not in assign_set:
                assign_set.append(target.id)
        elif isinstance(target, (ast.Tuple, ast.List)):
            for elt in target.elts:
                _collect_target_names(elt)

    for node in ast.walk(tree):
        if isinstance(node, ast.Call):
            fn_name = None
            if isinstance(node.func, ast.Name):
                fn_name = node.func.id
            elif isinstance(node.func, ast.Attribute):
                fn_name = node.func.attr
            if fn_name:
                call_set.append(fn_name)
                if fn_name == "print":
                    meta["printCalls"] += 1
                elif fn_name == "input":
                    meta["inputCalls"] += 1
        elif isinstance(node, ast.Assign):
            for target in node.targets:
                _collect_target_names(target)
        elif isinstance(node, ast.AugAssign):
            _collect_target_names(node.target)
            op_name = type(node.op).__name__
            if op_name not in binop_set:
                binop_set.append(op_name)
        elif isinstance(node, ast.BinOp):
            op_name = type(node.op).__name__
            if op_name not in binop_set:
                binop_set.append(op_name)
        elif isinstance(node, ast.Compare):
            for op in node.ops:
                op_name = type(op).__name__
                if op_name not in cmp_set:
                    cmp_set.append(op_name)
        elif isinstance(node, ast.BoolOp):
            op_name = type(node.op).__name__
            if op_name not in bool_set:
                bool_set.append(op_name)
        elif isinstance(node, ast.UnaryOp):
            op_name = type(node.op).__name__
            if op_name not in unary_set:
                unary_set.append(op_name)
        elif isinstance(node, ast.JoinedStr):
            meta["hasFString"] = True
        elif isinstance(node, ast.If):
            meta["hasIf"] = True
            if node.orelse:
                if len(node.orelse) == 1 and isinstance(node.orelse[0], ast.If):
                    meta["hasElif"] = True
                else:
                    meta["hasElse"] = True
        elif isinstance(node, ast.For):
            meta["hasFor"] = True
        elif isinstance(node, ast.While):
            meta["hasWhile"] = True
        elif isinstance(node, ast.Break):
            meta["hasBreak"] = True
        elif isinstance(node, ast.Continue):
            meta["hasContinue"] = True
        elif isinstance(node, ast.FunctionDef):
            meta["hasDef"] = True
            meta["funcDefs"].append(node.name)
            if node.args:
                if node.args.defaults:
                    meta["hasDefaultArgs"] = True
                if node.args.vararg is not None:
                    meta["hasVarArgs"] = True
                if node.args.kwarg is not None:
                    meta["hasKwArgs"] = True
            if node.decorator_list:
                meta["hasDecorator"] = True
        elif isinstance(node, ast.Lambda):
            meta["hasLambda"] = True
        elif isinstance(node, (ast.Yield, ast.YieldFrom)):
            meta["hasYield"] = True
        elif isinstance(node, ast.With):
            meta["hasWith"] = True
        elif isinstance(node, ast.Raise):
            meta["hasRaise"] = True
        elif isinstance(node, ast.Return):
            meta["hasReturn"] = True
        elif isinstance(node, ast.List):
            meta["hasList"] = True
        elif isinstance(node, ast.Dict):
            meta["hasDict"] = True
        elif isinstance(node, ast.Tuple):
            meta["hasTuple"] = True
        elif isinstance(node, ast.Set):
            meta["hasSet"] = True
        elif isinstance(node, ast.Slice):
            meta["hasSlice"] = True
        elif isinstance(node, ast.ListComp):
            meta["hasListComp"] = True
        elif isinstance(node, ast.DictComp):
            meta["hasDictComp"] = True
        elif isinstance(node, ast.Try):
            meta["hasTry"] = True
            if node.finalbody:
                meta["hasFinally"] = True
            for h in node.handlers:
                if h.type is None:
                    if "Exception" not in except_set:
                        except_set.append("Exception")
                elif isinstance(h.type, ast.Name):
                    if h.type.id not in except_set:
                        except_set.append(h.type.id)
                elif isinstance(h.type, ast.Attribute):
                    full_name = f"{getattr(h.type.value, 'id', '')}.{h.type.attr}".lstrip(".")
                    if full_name not in except_set:
                        except_set.append(full_name)
                elif isinstance(h.type, ast.Tuple):
                    for elt in h.type.elts:
                        if isinstance(elt, ast.Name) and elt.id not in except_set:
                            except_set.append(elt.id)
        elif isinstance(node, ast.Import):
            for alias in node.names:
                if alias.name not in import_set:
                    import_set.append(alias.name)
        elif isinstance(node, ast.ImportFrom):
            if node.module and node.module not in import_set:
                import_set.append(node.module)
        elif isinstance(node, ast.ClassDef):
            bases = []
            for b in node.bases:
                if isinstance(b, ast.Name):
                    bases.append(b.id)
            meta["classDefs"].append({"name": node.name, "bases": bases})
            for item in node.body:
                if isinstance(item, ast.FunctionDef):
                    meta["methodDefs"].append(item.name)

    meta["assignTargets"] = assign_set
    meta["binOps"] = binop_set
    meta["compareOps"] = cmp_set
    meta["boolOps"] = bool_set
    meta["unaryOps"] = unary_set
    meta["callNames"] = call_set
    meta["imports"] = import_set
    meta["exceptTypes"] = except_set
    meta["codeLines"] = len([ln for ln in code.splitlines() if ln.strip() and not ln.strip().startswith("#")])
    return meta

def _pystep_execute(code, inputs_json, enable_trace, preset_names_json):
    _ensure_workspace()
    provided_inputs = json.loads(inputs_json)
    preset_names = set(json.loads(preset_names_json)) if preset_names_json else set()
    input_cursor = [0]
    stdout_buf = io.StringIO()
    print_only_buf = io.StringIO()
    meta = _extract_code_metadata(code)

    class _DualWriter:
        def write(self, text):
            stdout_buf.write(text)
            print_only_buf.write(text)
            return len(text)
        def flush(self):
            pass

    def _custom_input(prompt=""):
        prompt_str = str(prompt) if prompt is not None else ""
        if input_cursor[0] < len(provided_inputs):
            val = str(provided_inputs[input_cursor[0]])
            input_cursor[0] += 1
            stdout_buf.write(prompt_str + val + "\\n")
            return val
        raise _NeedInputInterrupt(prompt_str)

    # 先编译，提前捕获语法错误
    try:
        compiled = compile(code, "<user_code>", "exec")
    except SyntaxError as exc:
        tb_str = traceback.format_exc()
        return json.dumps({
            "status": "error",
            "stdout": "",
            "printStdout": "",
            "variables": [],
            "trace": [],
            "traceTruncated": False,
            "files": _list_workspace_files(preset_names),
            "meta": meta,
            "error": {
                "type": type(exc).__name__,
                "message": str(exc.msg) if hasattr(exc, "msg") else str(exc),
                "lineno": exc.lineno,
                "offset": exc.offset,
                "text": exc.text or "",
                "traceback": tb_str,
            }
        }, ensure_ascii=False)

    user_globals = {
        "__name__": "__main__",
        "__builtins__": __builtins__,
        "input": _custom_input,
    }

    trace_steps = []
    trace_truncated = [False]
    prev_var_map = {}
    pending_state = {"lineno": None, "frame": None}
    exec_step_count = [0]

    def _collect_scoped_ns(frame):
        g_ns = {
            k: v for k, v in user_globals.items()
            if k not in ("__name__", "__builtins__", "input") and not k.startswith("__")
        }
        l_ns = None
        scope_name = None
        if frame is not None and frame.f_locals is not user_globals:
            co_name = frame.f_code.co_name
            is_class_body = "__qualname__" in frame.f_locals
            if not is_class_body and co_name not in ("<module>", "<listcomp>", "<dictcomp>", "<setcomp>", "<genexpr>"):
                l_ns = {k: v for k, v in frame.f_locals.items() if not k.startswith("__")}
                if "self" in frame.f_locals and _is_custom_instance(frame.f_locals["self"]):
                    scope_name = f"{type(frame.f_locals['self']).__name__}.{co_name}"
                else:
                    scope_name = co_name
        return g_ns, l_ns, scope_name

    def _flush_pending(event_label="line"):
        nonlocal prev_var_map
        if pending_state["lineno"] is None:
            return
        if enable_trace:
            if len(trace_steps) >= MAX_TRACE_RECORD_STEPS:
                trace_truncated[0] = True
                pending_state["lineno"] = None
                pending_state["frame"] = None
                return
            g_ns, l_ns, scope_name = _collect_scoped_ns(pending_state["frame"])
            vars_list, prev_var_map = _snapshot_scoped_vars(g_ns, l_ns, scope_name, prev_var_map)
            trace_steps.append({
                "step": len(trace_steps) + 1,
                "lineno": pending_state["lineno"],
                "event": event_label,
                "activeScope": scope_name,
                "stdout": stdout_buf.getvalue(),
                "variables": vars_list,
            })
        pending_state["lineno"] = None
        pending_state["frame"] = None

    def _tracer(frame, event, arg):
        # 严格过滤：只追踪用户源码帧，绝不钻入标准库 (re/csv/json/datetime 等)
        if frame.f_code.co_filename != "<user_code>":
            return None
        if event == "call":
            return _tracer
        if event == "line":
            _flush_pending("line")
            exec_step_count[0] += 1
            if exec_step_count[0] > MAX_TOTAL_EXEC_STEPS:
                raise _InfiniteLoopInterrupt(MAX_TOTAL_EXEC_STEPS)
            pending_state["lineno"] = frame.f_lineno
            pending_state["frame"] = frame
            return _tracer
        if event == "return":
            _flush_pending("return")
            return _tracer
        if event == "exception":
            # 异常若被用户 try/except 捕获，先落盘当前行，后续 except 行会继续正常记录
            _flush_pending("exception")
            return _tracer
        return _tracer

    old_stdout = sys.stdout
    old_stderr = sys.stderr
    dual_writer = _DualWriter()
    sys.stdout = dual_writer
    sys.stderr = dual_writer

    try:
        sys.settrace(_tracer)
        exec(compiled, user_globals, user_globals)
        sys.settrace(None)
        _flush_pending("done")

        final_global_ns = {
            k: v for k, v in user_globals.items()
            if k not in ("__name__", "__builtins__", "input") and not k.startswith("__")
        }
        final_vars, _ = _snapshot_scoped_vars(final_global_ns, None, None, {})
        for item in final_vars:
            item["changed"] = False
            item["isNew"] = False
            if item.get("objectMeta"):
                item["objectMeta"]["changedAttrs"] = []
            if item.get("arrayMeta"):
                item["arrayMeta"]["changedIndices"] = []

        return json.dumps({
            "status": "ok",
            "stdout": stdout_buf.getvalue(),
            "printStdout": print_only_buf.getvalue(),
            "variables": final_vars,
            "trace": trace_steps if enable_trace else [],
            "traceTruncated": trace_truncated[0] if enable_trace else False,
            "files": _list_workspace_files(preset_names),
            "meta": meta,
            "error": None,
        }, ensure_ascii=False)

    except _NeedInputInterrupt as need_in:
        sys.settrace(None)
        return json.dumps({
            "status": "need_input",
            "prompt": need_in.prompt_text,
            "partialStdout": stdout_buf.getvalue(),
            "inputIndex": input_cursor[0],
            "files": _list_workspace_files(preset_names),
            "meta": meta,
        }, ensure_ascii=False)

    except _InfiniteLoopInterrupt as loop_err:
        sys.settrace(None)
        _flush_pending("error")
        return json.dumps({
            "status": "error",
            "stdout": stdout_buf.getvalue(),
            "printStdout": print_only_buf.getvalue(),
            "variables": trace_steps[-1]["variables"] if trace_steps else [],
            "trace": trace_steps if enable_trace else [],
            "traceTruncated": True,
            "files": _list_workspace_files(preset_names),
            "meta": meta,
            "error": {
                "type": "InfiniteLoopError",
                "message": f"代码连续执行超过 {loop_err.limit} 步，已自动中止以防止页面卡死。",
                "lineno": pending_state["lineno"] or (trace_steps[-1]["lineno"] if trace_steps else 1),
                "offset": None,
                "text": "",
                "traceback": f"InfiniteLoopError: 执行步数超过安全上限 ({loop_err.limit} 步)",
            }
        }, ensure_ascii=False)

    except Exception as exc:
        sys.settrace(None)
        exc_type, exc_val, exc_tb = sys.exc_info()
        user_lineno = None
        tb_cursor = exc_tb
        while tb_cursor is not None:
            if tb_cursor.tb_frame.f_code.co_filename == "<user_code>":
                user_lineno = tb_cursor.tb_lineno
            tb_cursor = tb_cursor.tb_next

        formatted_tb = "".join(traceback.format_exception(exc_type, exc_val, exc_tb))
        err_global_ns = {
            k: v for k, v in user_globals.items()
            if k not in ("__name__", "__builtins__", "input") and not k.startswith("__")
        }
        final_vars, _ = _snapshot_scoped_vars(err_global_ns, None, None, prev_var_map)
        exc_type_name = type(exc).__name__
        exc_module = getattr(type(exc), "__module__", "")
        if exc_module == "re" and exc_type_name in ("error", "PatternError"):
            exc_type_name = "re.error"
        elif exc_module == "sqlite3" and exc_type_name in (
            "OperationalError",
            "IntegrityError",
            "ProgrammingError",
            "DatabaseError",
        ):
            exc_type_name = f"sqlite3.{exc_type_name}"
        return json.dumps({
            "status": "error",
            "stdout": stdout_buf.getvalue(),
            "printStdout": print_only_buf.getvalue(),
            "variables": final_vars,
            "trace": trace_steps if enable_trace else [],
            "traceTruncated": trace_truncated[0] if enable_trace else False,
            "files": _list_workspace_files(preset_names),
            "meta": meta,
            "error": {
                "type": exc_type_name,
                "message": str(exc),
                "lineno": user_lineno,
                "offset": None,
                "text": "",
                "traceback": formatted_tb,
            }
        }, ensure_ascii=False)
    finally:
        sys.settrace(None)
        sys.stdout = old_stdout
        sys.stderr = old_stderr
`;

async function initEngine(mirrorOffset = 0) {
  if (initStarted) return;
  initStarted = true;

  let progressTimer = null;
  try {
    postProgress(12, mirrorOffset > 0 ? '正在切换备用节点连接 Pyodide...' : '正在优选最快的 Python 镜像节点...');
    activeMirror = await raceLoadPyodideScript(mirrorOffset);

    const startTs = Date.now();
    postProgress(38, `已连上 ${activeMirror.name}，正在下载 Python 内核 (WASM)...`);

    // 下载 10MB WASM 期间每 1.2 秒更新一次进度心跳，避免界面看似假死
    progressTimer = setInterval(() => {
      const elapsedSec = Math.max(1, Math.round((Date.now() - startTs) / 1000));
      const smoothPct = Math.min(82, 38 + elapsedSec * 2);
      postProgress(smoothPct, `正在加载 Python 内核 (${activeMirror.name} · ${elapsedSec}s)...`);
    }, 1200);

    // 关键保护：Pyodide 0.26.4 的 instantiateWasm 断流时可能永不 reject，用 45 秒超时兼顾弱网下载与防挂起
    pyodide = await withTimeout(
      loadPyodide({ indexURL: activeMirror.url }),
      45000,
      `${activeMirror.name} 下载 Python 内核超时`
    );

    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }

    postProgress(88, '正在装载单步追踪器、变量监视器与虚拟文件沙盒...');
    await pyodide.runPythonAsync(PYTHON_HARNESS);
    pyodide.runPython('_ensure_workspace()');

    const pyVersion = pyodide.runPython('f"{sys.version_info.major}.{sys.version_info.minor}"');
    postProgress(100, `Python ${pyVersion} 就绪 (${activeMirror.name})`);
    self.postMessage({ type: 'ready', version: pyVersion, mirror: activeMirror.name });
  } catch (err) {
    if (progressTimer) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
    self.postMessage({
      type: err?.isTimeout ? 'init_timeout' : 'init_error',
      message: err?.message || String(err),
      mirror: activeMirror?.name || '',
    });
  }
}

// 兼容直接启动（若主线程 250ms 内未发 init 指令则自动从默认节点启动）
const autoInitTimer = setTimeout(() => {
  if (!initStarted) initEngine(0);
}, 250);

self.onmessage = async (event) => {
  const { id, type, code, inputs = [], enableTrace = false, presetFiles = null, presetNames = [], mirrorOffset = 0 } = event.data || {};

  if (type === 'init') {
    clearTimeout(autoInitTimer);
    initEngine(Number(mirrorOffset) || 0);
    return;
  }

  if (!pyodide) {
    self.postMessage({
      id,
      type: 'result',
      payload: {
        status: 'error',
        stdout: '',
        printStdout: '',
        variables: [],
        trace: [],
        traceTruncated: false,
        files: [],
        meta: {},
        error: {
          type: 'RuntimeNotReadyError',
          message: 'Python 运行环境尚未初始化完成，请稍候片刻再试。',
          lineno: null,
          traceback: '',
        },
      },
    });
    return;
  }

  if (type === 'sync_files') {
    let syncFn = null;
    try {
      syncFn = pyodide.globals.get('_pystep_sync_files');
      const rawJson = syncFn(JSON.stringify(presetFiles || {}));
      self.postMessage({ id, type: 'result', payload: { status: 'ok', files: JSON.parse(rawJson) } });
    } catch (err) {
      self.postMessage({ id, type: 'result', payload: { status: 'error', files: [], error: String(err) } });
    } finally {
      if (syncFn && typeof syncFn.destroy === 'function') syncFn.destroy();
    }
    return;
  }

  if (type === 'ensure_package') {
    const pkg = event.data?.pkg;
    try {
      if (pkg === 'sqlite3') {
        await ensureSqliteLoaded();
      }
      self.postMessage({ id, type: 'result', payload: { status: 'ok', pkg } });
    } catch (err) {
      self.postMessage({
        id,
        type: 'result',
        payload: { status: 'error', pkg, error: err?.message || String(err) },
      });
    }
    return;
  }

  if (type !== 'execute') return;

  let execFn = null;
  let syncFn = null;
  try {
    if (/\bsqlite3\b/.test(code || '') && !sqliteLoaded) {
      await ensureSqliteLoaded();
    }
    if (presetFiles !== null) {
      syncFn = pyodide.globals.get('_pystep_sync_files');
      syncFn(JSON.stringify(presetFiles));
    }
    const pNames = presetFiles !== null ? Object.keys(presetFiles) : presetNames;
    execFn = pyodide.globals.get('_pystep_execute');
    const rawJson = execFn(code, JSON.stringify(inputs), Boolean(enableTrace), JSON.stringify(pNames));
    const payload = JSON.parse(rawJson);
    self.postMessage({ id, type: 'result', payload });
  } catch (err) {
    self.postMessage({
      id,
      type: 'result',
      payload: {
        status: 'error',
        stdout: '',
        printStdout: '',
        variables: [],
        trace: [],
        traceTruncated: false,
        files: [],
        meta: {},
        error: {
          type: 'EngineError',
          message: err?.message || String(err),
          lineno: null,
          traceback: err?.stack || String(err),
        },
      },
    });
  } finally {
    if (syncFn && typeof syncFn.destroy === 'function') syncFn.destroy();
    if (execFn && typeof execFn.destroy === 'function') execFn.destroy();
  }
};
