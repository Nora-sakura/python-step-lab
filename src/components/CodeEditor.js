/**
 * 交互式代码编辑器组件 (基于 CodeMirror 6，支持离线降级)
 * 具备行号、Python 语法高亮、4 空格自动缩进、Ctrl+Enter 快捷运行、单步执行行高亮
 */

export class CodeEditor {
  constructor(container, { onChange, onRunShortcut } = {}) {
    this.container = container;
    this.onChange = onChange || (() => {});
    this.onRunShortcut = onRunShortcut || (() => {});
    this.view = null;
    this.fallbackTextarea = null;
    this.setTraceLineEffect = null;
    this.currentValue = '';
    this.suppressChange = false;
  }

  init(initialCode = '') {
    this.currentValue = initialCode;
    // 同步挂载立即可写的本地编辑器，保证页面 0ms 即可渲染和输入
    this._mountFallback(initialCode);
    // 后台异步升级为 CodeMirror 6，不阻塞页面渲染与 Pyodide 启动
    this._upgradeToCodeMirror();
  }

  async _upgradeToCodeMirror() {
    try {
      const loadModules = Promise.all([
        import('@codemirror/view'),
        import('@codemirror/state'),
        import('@codemirror/language'),
        import('@codemirror/commands'),
        import('@codemirror/lang-python'),
        import('@lezer/highlight'),
      ]);
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('CodeMirror CDN 加载超时')), 5000)
      );
      const [
        cmView,
        cmState,
        cmLanguage,
        cmCommands,
        cmPython,
        lezerHighlight,
      ] = await Promise.race([loadModules, timeoutPromise]);

      const {
        EditorView,
        keymap,
        lineNumbers,
        highlightActiveLine,
        highlightActiveLineGutter,
        Decoration,
        drawSelection,
      } = cmView;
      const { EditorState, StateEffect, StateField } = cmState;
      const {
        syntaxHighlighting,
        HighlightStyle,
        indentUnit,
        bracketMatching,
      } = cmLanguage;
      const {
        defaultKeymap,
        history,
        historyKeymap,
        indentWithTab,
      } = cmCommands;
      const { python } = cmPython;
      const { tags } = lezerHighlight;

      // 单步跟踪高亮行状态字段
      const setTraceLine = StateEffect.define();
      this.setTraceLineEffect = setTraceLine;

      const traceLineDeco = Decoration.line({ class: 'cm-trace-active-line' });
      const traceLineField = StateField.define({
        create() {
          return Decoration.none;
        },
        update(deco, tr) {
          for (const ef of tr.effects) {
            if (ef.is(setTraceLine)) {
              const lineNo = ef.value;
              if (!lineNo || lineNo < 1 || lineNo > tr.state.doc.lines) {
                return Decoration.none;
              }
              const line = tr.state.doc.line(lineNo);
              return Decoration.set([traceLineDeco.range(line.from)]);
            }
          }
          return deco.map(tr.changes);
        },
        provide: (f) => EditorView.decorations.from(f),
      });

      // 护眼浅色 Python 语法配色
      const lightPythonHighlight = HighlightStyle.define([
        { tag: tags.keyword, color: '#7c3aed', fontWeight: '600' },
        { tag: [tags.name, tags.deleted, tags.character, tags.macroName], color: '#1e293b' },
        { tag: [tags.function(tags.variableName), tags.labelName], color: '#2563eb' },
        { tag: [tags.string, tags.special(tags.string)], color: '#059669' },
        { tag: [tags.number, tags.bool], color: '#d97706' },
        { tag: [tags.operator, tags.punctuation], color: '#475569' },
        { tag: tags.comment, color: '#94a3b8', fontStyle: 'italic' },
      ]);

      const runKeymap = keymap.of([
        {
          key: 'Mod-Enter',
          run: () => {
            this.onRunShortcut();
            return true;
          },
        },
      ]);

      const latestDoc = this.getValue();
      const state = EditorState.create({
        doc: latestDoc,
        extensions: [
          EditorView.editable.of(true),
          lineNumbers(),
          highlightActiveLineGutter(),
          highlightActiveLine(),
          history(),
          drawSelection(),
          bracketMatching(),
          indentUnit.of('    '),
          python(),
          syntaxHighlighting(lightPythonHighlight),
          traceLineField,
          runKeymap,
          keymap.of([indentWithTab, ...defaultKeymap, ...historyKeymap]),
          EditorView.updateListener.of((update) => {
            if (update.docChanged) {
              this.currentValue = update.state.doc.toString();
              if (!this.suppressChange) {
                this.onChange(this.currentValue);
              }
            }
          }),
        ],
      });

      this.fallbackTextarea = null;
      this.container.innerHTML = '';
      this.view = new EditorView({ state, parent: this.container });

      // 点击编辑器容器空白处也能稳定聚焦并允许输入
      this.container.addEventListener('mousedown', (e) => {
        if (this.view && e.target === this.container) {
          e.preventDefault();
          this.focusAtEnd();
        }
      });
    } catch (err) {
      console.warn('CodeMirror 6 CDN 加载失败，保持本地代码编辑器运行:', err);
      if (!this.fallbackTextarea) {
        this._mountFallback(this.currentValue);
      }
    }
  }

  _mountFallback(initialCode) {
    this.container.innerHTML = '';
    const ta = document.createElement('textarea');
    ta.className = 'fallback-code-editor';
    ta.spellcheck = false;
    ta.value = initialCode;
    ta.addEventListener('input', () => {
      this.currentValue = ta.value;
      if (!this.suppressChange) {
        this.onChange(this.currentValue);
      }
    });
    ta.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
        e.preventDefault();
        this.onRunShortcut();
        return;
      }
      if (e.key === 'Tab') {
        e.preventDefault();
        const start = ta.selectionStart;
        const end = ta.selectionEnd;
        ta.value = ta.value.slice(0, start) + '    ' + ta.value.slice(end);
        ta.selectionStart = ta.selectionEnd = start + 4;
        this.currentValue = ta.value;
        this.onChange(this.currentValue);
      }
    });
    this.container.appendChild(ta);
    this.fallbackTextarea = ta;
  }

  getValue() {
    if (this.view) return this.view.state.doc.toString();
    if (this.fallbackTextarea) return this.fallbackTextarea.value;
    return this.currentValue;
  }

  setValue(code) {
    this.currentValue = code;
    this.suppressChange = true;
    try {
      if (this.view) {
        this.view.dispatch({
          changes: { from: 0, to: this.view.state.doc.length, insert: code },
          selection: { anchor: code.length },
        });
      } else if (this.fallbackTextarea) {
        this.fallbackTextarea.value = code;
        this.fallbackTextarea.selectionStart = code.length;
        this.fallbackTextarea.selectionEnd = code.length;
      }
    } finally {
      this.suppressChange = false;
    }
  }

  highlightTraceLine(lineNo) {
    if (!this.view || !this.setTraceLineEffect) return;
    const totalLines = this.view.state.doc.lines;
    const validLine = lineNo && lineNo >= 1 && lineNo <= totalLines ? lineNo : null;
    const effects = [this.setTraceLineEffect.of(validLine)];
    const dispatchSpec = { effects };
    if (validLine) {
      const lineObj = this.view.state.doc.line(validLine);
      dispatchSpec.scrollIntoView = true;
      dispatchSpec.selection = { anchor: lineObj.from };
    }
    this.view.dispatch(dispatchSpec);
  }

  focus() {
    if (this.view) this.view.focus();
    else if (this.fallbackTextarea) this.fallbackTextarea.focus();
  }

  focusAtEnd() {
    if (this.view) {
      const end = this.view.state.doc.length;
      this.view.dispatch({ selection: { anchor: end }, scrollIntoView: true });
      this.view.focus();
    } else if (this.fallbackTextarea) {
      const end = this.fallbackTextarea.value.length;
      this.fallbackTextarea.focus();
      this.fallbackTextarea.selectionStart = end;
      this.fallbackTextarea.selectionEnd = end;
    }
  }
}
