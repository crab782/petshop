/**
 * Vue SFC → React TSX 批量迁移转换器。
 * 基于 @vue/compiler-sfc 与 @vue/compiler-dom AST，生成使用 React hooks 兼容层的函数组件。
 * 用法：node scripts/migrate-vue-sfc.mjs [--dry-run] [--only <glob-substring>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath, pathToFileURL } from 'node:url'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const repo = path.resolve(root, '..')
const vueRoot = path.join(repo, 'petshop-vue/src')
const reactRoot = path.join(repo, 'petshop-react/src')

const { parse: parseSfc } = require(path.join(repo, 'petshop-vue/node_modules/@vue/compiler-sfc'))
const { parse: parseTemplate, NodeTypes } = require(path.join(repo, 'petshop-vue/node_modules/@vue/compiler-dom'))
const ts = require(path.join(root, 'node_modules/typescript'))

const args = process.argv.slice(2)
const dryRun = args.includes('--dry-run')
const onlyIdx = args.indexOf('--only')
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : null

// 扫描 React 侧已有组件文件名，用于解析 Vue 的 .vue 组件导入
const reactFiles = []
function walk(dir) {
  if (!fs.existsSync(dir)) return
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(tsx|ts)$/.test(entry.name)) reactFiles.push(full)
  }
}
walk(path.join(reactRoot, 'components'))
const componentByBasename = new Map()
for (const file of reactFiles) {
  const base = path.basename(file).replace(/\.(tsx|ts)$/, '')
  if (!componentByBasename.has(base)) componentByBasename.set(base, file)
}

const HTML_TAGS = new Set([
  'div', 'span', 'p', 'a', 'button', 'input', 'textarea', 'select', 'option', 'label', 'form',
  'img', 'video', 'audio', 'source', 'canvas', 'svg', 'path', 'circle', 'rect', 'line', 'polyline',
  'polygon', 'g', 'defs', 'linearGradient', 'stop', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'th', 'td',
  'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'header', 'footer', 'main',
  'section', 'article', 'aside', 'nav', 'figure', 'figcaption', 'strong', 'em', 'b', 'i', 'u', 's',
  'small', 'code', 'pre', 'br', 'hr', 'iframe', 'object', 'embed', 'details', 'summary', 'time',
  'progress', 'meter', 'fieldset', 'legend', 'optgroup', 'col', 'colgroup', 'caption', 'template',
])

const ATTR_MAP = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly',
  maxlength: 'maxLength', minlength: 'minLength', colspan: 'colSpan', rowspan: 'rowSpan',
  autocomplete: 'autoComplete', autofocus: 'autoFocus', srcset: 'srcSet', contenteditable: 'contentEditable',
  'stroke-width': 'strokeWidth', 'stroke-linecap': 'strokeLinecap', 'stroke-linejoin': 'strokeLinejoin',
  'stroke-dasharray': 'strokeDasharray', 'fill-rule': 'fillRule', 'clip-rule': 'clipRule',
  'stop-color': 'stopColor', 'stop-opacity': 'stopOpacity', 'fill-opacity': 'fillOpacity',
  'viewbox': 'viewBox', 'preserveaspectratio': 'preserveAspectRatio', 'xmlns:xlink': 'xmlnsXlink',
  'xlink:href': 'xlinkHref', 'aria-label': 'aria-label', 'data-testid': 'data-testid',
}

const EVENT_MAP = {
  click: 'onClick', dblclick: 'onDoubleClick', input: 'onInput', change: 'onChange',
  submit: 'onSubmit', keydown: 'onKeyDown', keyup: 'onKeyUp', keypress: 'onKeyPress',
  mousedown: 'onMouseDown', mouseup: 'onMouseUp', mousemove: 'onMouseMove',
  mouseenter: 'onMouseEnter', mouseleave: 'onMouseLeave', mouseover: 'onMouseOver', mouseout: 'onMouseOut',
  focus: 'onFocus', blur: 'onBlur', scroll: 'onScroll', wheel: 'onWheel',
  drag: 'onDrag', dragstart: 'onDragStart', dragover: 'onDragOver', dragenter: 'onDragEnter',
  dragleave: 'onDragLeave', drop: 'onDrop', dragend: 'onDragEnd',
  touchstart: 'onTouchStart', touchmove: 'onTouchMove', touchend: 'onTouchEnd',
  contextmenu: 'onContextMenu', copy: 'onCopy', paste: 'onPaste', load: 'onLoad', error: 'onError',
  close: 'onClose', select: 'onSelect', reset: 'onReset', animationend: 'onAnimationEnd',
  transitionend: 'onTransitionEnd', pointerdown: 'onPointerDown', pointermove: 'onPointerMove',
  pointerup: 'onPointerUp',
}

const ENTITIES = {
  '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&apos;': "'",
  '&nbsp;': ' ', '&times;': '×', '&middot;': '·', '&yen;': '¥', '&rarr;': '→', '&larr;': '←',
  '&hellip;': '…', '&mdash;': '—', '&ndash;': '–',
}

function decodeEntities(str) {
  let out = str.replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, (m, code) => {
    if (ENTITIES[m]) return ENTITIES[m]
    if (code.startsWith('#x')) return String.fromCodePoint(parseInt(code.slice(2), 16))
    if (code.startsWith('#')) return String.fromCodePoint(parseInt(code.slice(1), 10))
    return m
  })
  return out
}

function escapeJsxText(str) {
  return str.replace(/[{}<>]/g, (c) => ({ '{': '&#123;', '}': '&#125;', '<': '&#60;', '>': '&#62;' }[c]))
}

/** 将模板表达式中的 ref 标识符改写为 xxx.value，跳过字符串字面量与属性名 */
function rewriteExpr(expr, refNames) {
  if (!refNames.size) return expr
  const keys = []
  const masked = expr.replace(/([{,]\s*)([A-Za-z_$][\w$]*)(\s*:)/g, (match, prefix, key, suffix) => {
    keys.push(key)
    return `${prefix}__MIGRATED_KEY_${keys.length - 1}__${suffix}`
  })
  const parts = masked.split(/((?:'[^'\\]*(?:\\.[^'\\]*)*'|"[^"\\]*(?:\\.[^"\\]*)*"|`[^`\\]*(?:\\.[^`\\]*)*`))/g)
  const rewritten = parts.map((part, idx) => {
    if (idx % 2 === 1) return part
    return part.replace(/(^|[^.\w$'"`])([A-Za-z_$][\w$]*)/g, (match, prefix, name) => {
      if (refNames.has(name)) return `${prefix}${name}.value`
      return match
    })
  }).join('')
  return rewritten.replace(/__MIGRATED_KEY_(\d+)__/g, (_, idx) => keys[Number(idx)])
}

function pascal(str) {
  return str.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase())
}

/**
 * 复刻 fix-generated-handlers.mjs 对 JSX 的修复，使重新生成结果与既有文件一致：
 * 1. onUpdate:open/checked 嵌套处理器展开并改名为 onOpenChange/onCheckedChange
 * 2. (e) => { (e) => e.preventDefault() } 双层包裹修复
 * 3. $event → e
 */
function applyHandlerFixes(code) {
  const map = { open: 'onOpenChange', checked: 'onCheckedChange' }
  code = code.replace(
    /onUpdate:(open|checked)=\{\(e\) => \{ \((\w+)(?::[^)]*)?\) => ([^}]+) \}\}/g,
    (_, kind, param, body) => `${map[kind]}={(${param}) => { ${body} }}`
  )
  code = code.replace(/onUpdate:(open|checked)=/g, (_, kind) => `${map[kind]}=`)
  code = code.replace(/\(e\) => \{ \(e\) => e\.preventDefault\(\) \}/g, '(e) => { e.preventDefault() }')
  code = code.replace(/\$event/g, 'e')
  return code
}

/**
 * 复刻 guard-generated-jsx-access.mjs：为 JSX 表达式中的 ref.value.xxx 读取补充 ?.，
 * 仅处理 JSX 表达式（非事件处理器内部、非赋值目标），与既有文件口径一致。
 */
function applyJsxOptionalGuards(jsx) {
  const WRAP = 'const __compatGuardExpr = <CompatGuardWrap>'
  const wrapped = WRAP + jsx + '</CompatGuardWrap>'
  const sf = ts.createSourceFile('gen.tsx', wrapped, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const edits = []

  function isInsideHandler(node) {
    let current = node.parent
    while (current) {
      if ((ts.isArrowFunction(current) || ts.isFunctionExpression(current)) && ts.isJsxAttribute(current.parent)) return true
      current = current.parent
    }
    return false
  }

  function isAssignmentTarget(node) {
    let current = node
    while (current.parent && (ts.isPropertyAccessExpression(current.parent) || ts.isElementAccessExpression(current.parent))) {
      current = current.parent
    }
    const parent = current.parent
    if (ts.isBinaryExpression(parent) && parent.operatorToken.kind >= ts.SyntaxKind.FirstAssignment && parent.operatorToken.kind <= ts.SyntaxKind.LastAssignment) {
      return parent.left === current
    }
    if (ts.isPostfixUnaryExpression(parent) || ts.isPrefixUnaryExpression(parent) || ts.isDeleteExpression(parent)) return true
    return false
  }

  function visit(node) {
    if (ts.isJsxExpression(node) && node.expression && !isInsideHandler(node)) {
      const walkExpr = (expr) => {
        if (ts.isPropertyAccessExpression(expr) && !expr.questionDotToken) {
          const base = expr.expression
          if (ts.isPropertyAccessExpression(base) && base.name.text === 'value' && !isAssignmentTarget(expr)) {
            edits.push(base.getEnd())
          }
        }
        ts.forEachChild(expr, walkExpr)
      }
      walkExpr(node.expression)
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)

  if (!edits.length) return jsx
  const offset = WRAP.length
  let next = jsx
  for (const pos of [...new Set(edits)].sort((a, b) => b - a)) {
    const p = pos - offset
    if (p >= 0 && next[p] === '.') next = next.slice(0, p) + '?.' + next.slice(p + 1)
  }
  return next
}

function camel(str) {
  return str.replace(/[-_]([a-z])/g, (_, c) => c.toUpperCase())
}

function resolveVueImport(spec, currentFile) {
  if (spec === 'vue') return { spec: '@/migration/compat' }
  if (spec === 'vue-router') return { spec: '@/migration/compat/router' }
  if (spec === 'pinia') return { spec: '@/migration/compat/pinia' }
  if (spec === 'lucide-vue-next') return { spec: '@/migration/compat/icons' }
  if (spec === 'element-plus') return { spec: '@/migration/compat/element' }
  // 图标包：统一收敛为 ElementPlusIcons 兼容对象（与 normalize-migrated 口径一致，
  // 且不依赖 normalize 的 useCompatSetup 锚点——该锚点已因 __bindRef 合并导入而失效）
  if (spec === '@element-plus/icons-vue') return { spec: '@/migration/compat/vue-packages', elementPlusIcons: true }
  if (spec === 'radix-vue') return { spec: '@/migration/compat/vue-packages', radixCompat: true }
  // 组合式函数改用 compat 实现（基于 compat 响应式，可在 setup 闭包内安全调用，无 Rules-of-Hooks 问题）
  // 兼容子路径导入（@/composables/usePagination 等）统一归一到 compat barrel
  if (/^@\/composables(\/\w+)?$/.test(spec)) return { spec: '@/migration/compat/composables' }
  // Pinia store：React 侧 zustand hook 不可在 setup 闭包内调用（Rules-of-Hooks），改用 compat 的 getState 访问器
  const storeHook = spec.match(/^@\/stores\/(\w+)$/)
  if (storeHook) {
    const storeName = storeHook[1]
    const pascal = storeName.replace(/(^|[-_])(\w)/g, (_, __, c) => c.toUpperCase())
    return { spec: '@/migration/compat/stores', storeAccessor: `get${pascal}Store` }
  }
  if (/^@\/directives/.test(spec)) return { spec: '@/migration/compat' }
  if (!spec.endsWith('.vue')) return { spec }

  let base = path.basename(spec, '.vue')
  let target = null

  if (/\/components\/ui\//.test(spec)) {
    const dirMatch = spec.match(/components\/ui\/([^/]+)\//)
    if (dirMatch) {
      const dir = dirMatch[1].toLowerCase()
      target = `@/components/ui/${dir}`
    } else {
      target = `@/components/ui/${base.toLowerCase()}`
    }
    return { spec: target, barrel: true }
  }

  // 按文件名查找 React 组件
  const found = componentByBasename.get(base)
  if (found) {
    let rel = path.relative(reactRoot, found).replace(/\\/g, '/').replace(/\.(tsx|ts)$/, '')
    return { spec: `@/${rel}` }
  }

  // 相对路径 .vue 导入：映射到对应的迁移生成文件
  if (spec.startsWith('.')) {
    const resolvedAbs = path.resolve(path.dirname(currentFile), spec).replace(/\.vue$/, '')
    const relFromVue = path.relative(vueRoot, resolvedAbs).replace(/\\/g, '/')
    if (!relFromVue.startsWith('..')) return { spec: `@/migrated/${relFromVue}` }
    const found = componentByBasename.get(path.basename(resolvedAbs))
    if (found) return { spec: `@/${path.relative(reactRoot, found).replace(/\\/g, '/').replace(/\.(tsx|ts)$/, '')}` }
    return { spec: `@/migrated/components/${path.basename(resolvedAbs)}` }
  }
  return { spec: spec.replace(/\.vue$/, '') }
}

function rewriteImports(script, currentFile) {
  let out = script
  // 默认导入 Vue 组件改写为命名导入（React 组件以命名导出为主）
  out = out.replace(/import\s+(\w+)\s+from\s+['"]([^'"]+\.vue)['"]/g, (full, local, spec) => {
    const resolved = resolveVueImport(spec, currentFile)
    if (resolved.barrel || !resolved.spec.startsWith('@/migrated/')) return `import { ${local} } from '${resolved.spec}'`
    return `import ${local} from '${resolved.spec}'`
  })
  out = out.replace(/from\s+['"]([^'"]+\.vue)['"]/g, (full, spec) => {
    const resolved = resolveVueImport(spec, currentFile)
    return `from '${resolved.spec}'`
  })
  out = out.replace(/from\s+['"](vue|vue-router|pinia|lucide-vue-next|element-plus|@\/composables[^'"]*|@\/directives[^'"]*)['"]/g,
    (full, spec) => `from '${resolveVueImport(spec, currentFile).spec}'`)
  // 图标 / radix 兼容包：导入收敛为兼容对象 + 解构别名（与 normalize-migrated 产物一致）
  out = out.replace(/import\s+\{([^}]+)\}\s+from\s+['"]@element-plus\/icons-vue['"]/g, (_, names) => {
    return `import { ElementPlusIcons } from '@/migration/compat/vue-packages'\nconst { ${splitImportNames(names)} } = ElementPlusIcons`
  })
  out = out.replace(/import\s+\{([^}]+)\}\s+from\s+['"]radix-vue['"]/g, (_, names) => {
    return `import { RadixVueCompat } from '@/migration/compat/vue-packages'\nconst { ${splitImportNames(names)} } = RadixVueCompat`
  })
  // Pinia store hook → compat getState 访问器（zustand hook 不可在 setup 闭包内调用）
  out = out.replace(/import\s+\{(\s*use(\w+)Store\s*)\}\s+from\s+['"]@\/stores\/\w+['"]/g,
    (_, _names, storePascal) => `import { get${storePascal}Store } from '@/migration/compat/stores'`)
  out = out.replace(/\buse(\w+)Store\(\)/g, (_, storePascal) => `get${storePascal}Store()`)
  return out
}

function splitImportNames(names) {
  return names.split(',').map((s) => s.trim()).filter(Boolean)
    .map((n) => { const m = n.match(/^(\w+)\s+as\s+(\w+)$/); return m ? `${m[1]}: ${m[2]}` : n })
    .join(', ')
}

/** 将 Vue scoped CSS 转换为带根类前缀的 CSS（使用 PostCSS AST，支持 CSS 嵌套） */
const postcss = require(path.join(root, 'node_modules/postcss'))
function scopeCss(css, scopeClass) {
  if (!css || !css.trim()) return ''
  let root
  try {
    root = postcss.parse(css, { from: undefined })
  } catch (error) {
    console.warn(`[css parse skipped] ${error.message}`)
    return ''
  }
  root.walkRules((rule) => {
    const isTopLevel = rule.parent === root || rule.parent?.type === 'atrule'
    const isKeyframe = Boolean(rule.parent?.type === 'atrule' && /keyframes/i.test(rule.parent.name))
    if (isKeyframe) return
    rule.selectors = rule.selectors.map((sel) => {
      let clean = sel.replace(/:deep\(([^)]+)\)/g, '$1')
      if (clean.includes(':global')) return clean.replace(/:global\(([^)]+)\)/g, '$1')
      return isTopLevel ? `.${scopeClass} ${clean}` : clean
    })
  })
  return root.toString()
}

class TemplateGenerator {
  constructor(refNames, scopeClass, importedNames, usedElTags, slotContext) {
    this.refNames = refNames
    this.scopeClass = scopeClass
    this.importedNames = importedNames
    this.usedElTags = usedElTags
    this.slotContext = slotContext
    this.usesCn = false
    // 模板 ref 处理状态
    this.autoRefs = new Set()          // 模板使用但 script 未声明的 ref，需在 setup 顶部自动声明
    this.usesBindRef = false           // 生成了 __bindRef 绑定
    this.usesIndexedRef = false        // 生成了 v-for 内索引绑定
    this.forIndexStack = []            // v-for 索引变量栈
    this.usedJsxCompat = new Set()     // 需要从 @/migration/compat/jsx 导入的兼容组件
    this.fnRefSites = new Map()        // 动态函数 ref：siteId → 处理器表达式
    this.usesFnRef = false             // 生成了 __compatFnRef 稳定化绑定
  }

  expr(raw) {
    return rewriteExpr(raw.trim(), this.refNames)
  }

  /** 静态模板 ref → JSX ref 绑定；未声明的 ref 记录为待自动声明 */
  refAttr(refName) {
    this.usesBindRef = true
    if (!this.refNames.has(refName)) this.autoRefs.add(refName)
    const indexVar = this.forIndexStack[this.forIndexStack.length - 1]
    if (indexVar) {
      this.usesIndexedRef = true
      return `ref={__bindIndexedRef(${refName}, ${indexVar})}`
    }
    return `ref={__bindRef(${refName})}`
  }

  gen(node, isRoot = false, scopeVars = new Set()) {
    if (!node) return 'null'
    switch (node.type) {
      case NodeTypes.TEXT:
        return escapeJsxText(decodeEntities(node.content))
      case NodeTypes.INTERPOLATION:
        return `{${this.expr(node.content.content)}}`
      case NodeTypes.COMMENT:
        return ''
      case NodeTypes.ELEMENT:
        return this.genElement(node, isRoot, scopeVars)
      default:
        return ''
    }
  }

  genChildren(children, scopeVars) {
    return children.map((child) => this.gen(child, false, scopeVars)).filter(Boolean).join('\n')
  }

  genElement(node, isRoot, scopeVars, asAlt = false) {
    if (node.tag === 'template') {
      const slotProp = node.props.find((p) => p.type === 7 && (p.name === 'slot' || p.name.startsWith('slot:')))
      if (slotProp) {
        const slotName = slotProp.name === 'slot' ? (slotProp.arg?.content || 'default') : slotProp.name.slice(5)
        const scopeParam = slotProp.value?.content || slotProp.exp?.content || ''
        const param = scopeParam.trim() ? `(${scopeParam.trim()})` : '()'
        this.slotContext.push({ slotName, param })
        const inner = this.genChildren(node.children, scopeVars)
        this.slotContext.pop()
        return { __slot: slotName, param, content: inner }
      }
      const forProp = node.props.find((p) => p.type === 7 && p.name === 'for')
      if (forProp) {
        const raw = forProp.exp.content.trim()
        const m = raw.match(/^\(([^)]+)\)\s+(?:in|of)\s+(.+)$/s) || raw.match(/^(\w+)\s+(?:in|of)\s+(.+)$/s)
        if (m) {
          const lhs = m[1].trim()
          const rhs = this.expr(m[2].trim())
          const nextScope = new Set(scopeVars)
          lhs.split(',').forEach((v) => nextScope.add(v.trim().replace(/^\{|\}$/g, '')))
          const parts = lhs.split(',').map((v) => v.trim())
          const indexVar = parts.length >= 2 ? parts[1] : null
          if (indexVar) this.forIndexStack.push(indexVar)
          const inner = this.genChildren(node.children, nextScope)
          if (indexVar) this.forIndexStack.pop()
          return `{(${rhs})?.map((${lhs}) => (<>${inner}</>))}`
        }
      }
      return `<>${this.genChildren(node.children, scopeVars)}</>`
    }

    const ifProp = node.props.find((p) => p.type === 7 && p.name === 'if')
    const elseIfProp = node.props.find((p) => p.type === 7 && p.name === 'else-if')
    const elseProp = node.props.find((p) => p.type === 7 && p.name === 'else')
    const forProp = node.props.find((p) => p.type === 7 && p.name === 'for')

    let result = this.genPlainElement(node, isRoot, scopeVars)

    if (elseProp || elseIfProp || ifProp) {
      const siblings = node.__siblings || []
      const idx = siblings.indexOf(node)
      // 跳过 v-if 与 v-else 之间的注释节点，避免相邻性误判
      let next = null
      for (let k = idx + 1; k < siblings.length; k++) {
        if (siblings[k].type === NodeTypes.COMMENT) continue
        next = siblings[k]
        break
      }
      const nextIf = next && next.type === NodeTypes.ELEMENT && next.props.some((p) => p.type === 7 && (p.name === 'else' || p.name === 'else-if'))
      if (nextIf) {
        const cond = elseIfProp ? this.expr(elseIfProp.exp.content) : this.expr(ifProp.exp.content)
        // asAlt=true：else 元素作为前序 if 的分支渲染自身；链式 else-if 继续递归成嵌套三元。
        // 分支位于表达式上下文（三元括号内），不加 JSX 容器花括号
        const alt = this.genElement(next, false, scopeVars, true)
        result = asAlt
          ? `(${cond} ? (${result}) : (${alt}))`
          : `{${cond} ? (${result}) : (${alt})}`
      } else if (ifProp || elseIfProp) {
        // 独立 v-if / 链尾 v-else-if：必须条件渲染（此前被无条件渲染——缺陷）
        const cond = elseIfProp ? this.expr(elseIfProp.exp.content) : this.expr(ifProp.exp.content)
        result = asAlt
          ? `(${cond} ? (${result}) : null)`
          : `{${cond} ? (${result}) : null}`
      } else if (elseProp && !asAlt) {
        // 直接处理的 v-else：已被前序 if 消费
        result = `null`
      }
      // elseProp && asAlt：链尾 else 渲染自身
    }

    if (forProp) {
      const raw = forProp.exp.content.trim()
      const m = raw.match(/^\(([^)]+)\)\s+(?:in|of)\s+(.+)$/s) || raw.match(/^(\w+)\s+(?:in|of)\s+(.+)$/s)
      if (m) {
        const lhs = m[1].trim()
        const rhs = this.expr(m[2].trim())
        const nextScope = new Set(scopeVars)
        lhs.split(',').forEach((v) => nextScope.add(v.trim()))
        const parts = lhs.split(',').map((v) => v.trim())
        const indexVar = parts.length >= 2 ? parts[1] : null
        if (indexVar) this.forIndexStack.push(indexVar)
        const item = this.genPlainElement(node, false, nextScope)
        if (indexVar) this.forIndexStack.pop()
        result = asAlt
          ? `(${rhs})?.map((${lhs}) => (${item}))`
          : `{(${rhs})?.map((${lhs}) => (${item}))}`
      }
    }
    return result
  }

  genPlainElement(node, isRoot, scopeVars) {
    const tag = node.tag
    const isHtml = HTML_TAGS.has(tag) || /^[a-z]/.test(tag) && !tag.startsWith('el-')
    let tagName = tag
    if (tag === 'slot') {
      // Vue <slot> 出口 → SlotCompat 兼容组件（与既有迁移文件口径一致）
      tagName = 'SlotCompat'
      this.usedJsxCompat.add('SlotCompat')
    } else if (tag === 'router-link') {
      tagName = 'RouterLinkCompat'
      this.usedJsxCompat.add('RouterLinkCompat')
    } else if (tag === 'component') {
      tagName = 'DynamicComponent'
      this.usedJsxCompat.add('DynamicComponent')
    } else if (tag.startsWith('el-')) {
      tagName = 'El' + pascal(tag.replace(/^el-/, ''))
      this.usedElTags.add(tagName)
    } else if (!isHtml) {
      tagName = this.importedNames.has(tag) ? tag : (pascal(tag))
      if (!this.importedNames.has(tagName)) {
        this.usedElTags.add('ElCompat')
        return `<ElCompat __tag="${tagName}"${isRoot ? ` className="${this.scopeClass}"` : ''}>${this.genChildren(node.children, scopeVars)}</ElCompat>`
      }
    }

    const attrs = []
    let staticClass = isRoot ? this.scopeClass : ''
    let dynamicClasses = []
    let styleParts = []
    let scopeParam = null
    const localScope = new Set(scopeVars)

    for (const prop of node.props) {
      if (prop.type === 6) {
        // 静态属性
        const name = prop.name
        if (name === 'class') staticClass = [staticClass, prop.value?.content || ''].filter(Boolean).join(' ')
        else if (name === 'style' && prop.value?.content) styleParts.push(JSON.stringify(prop.value.content))
        else if (/^on[a-z]/.test(name) && EVENT_MAP[name]) {
          attrs.push(`${EVENT_MAP[name]}={() => {}}`)
        } else if (name === 'ref') {
          // Vue 静态模板 ref：ref="formRef" → ref={__bindRef(formRef)}
          const refName = prop.value?.content
          if (refName && /^[A-Za-z_$][\w$]*$/.test(refName)) attrs.push(this.refAttr(refName))
          continue
        } else if (name === 'key' && !prop.value) {
          continue
        } else {
          const mapped = ATTR_MAP[name] || name
          const content = prop.value?.content
          attrs.push(content === undefined || content === null || content === ''
            ? `${mapped}={true}`
            : `${mapped}={${JSON.stringify(content)}}`)
        }
        continue
      }
      if (prop.type !== 7) continue
      const name = prop.name
      const exp = prop.exp?.content ? this.expr(prop.exp.content) : ''

      if (['if', 'else-if', 'else', 'for', 'slot', 'key', 'ref', 'html', 'text', 'show'].includes(name)) continue
      if (name === 'class') {
        dynamicClasses.push(exp)
        continue
      }
      if (name === 'style') {
        styleParts.push(exp)
        continue
      }
      if (name.startsWith('slot:')) {
        const slotName = name.slice(5)
        const param = prop.exp?.content ? `(${this.expr(prop.exp.content)})` : '()'
        scopeParam = { slotName, param, content: this.genChildren(node.children, localScope) }
        continue
      }
      if (name === 'bind') {
        const arg = prop.arg?.content
        if (!arg && exp) { attrs.push(`{...${exp}}`); continue }
        if (arg === 'class') { dynamicClasses.push(exp); continue }
        if (arg === 'style') { styleParts.push(exp); continue }
        if (arg === 'key') { attrs.push(`key={${exp || 'undefined'}}`); continue }
        if (arg === 'ref') {
          // 动态 ref：:ref="(el) => ..." 函数 ref 需稳定化（内联箭头身份每次渲染变化会导致
          // 反复 detach/attach + ref 写入触发 forceUpdate 的死循环），提升到 setup 级缓存；
          // :ref="refName" 对象 ref 走稳定回调绑定
          const raw = (prop.exp?.content || '').trim()
          if (!raw) continue
          if (/^[\w$]+$/.test(raw)) {
            attrs.push(this.refAttr(raw))
          } else {
            const siteId = `dref${this.fnRefSites.size}`
            const indexVar = this.forIndexStack[this.forIndexStack.length - 1]
            const cacheKey = indexVar ? `'${siteId}_' + ${indexVar}` : `'${siteId}'`
            const body = this.expr(raw)
            this.fnRefSites.set(siteId, body)
            this.usesFnRef = true
            attrs.push(`ref={__compatFnRef(__compatFnRefs, ${cacheKey}, ${body})}`)
          }
          continue
        }
        attrs.push(`${ATTR_MAP[arg] || camel(arg)}={${exp || 'true'}}`)
        continue
      }
      if (name === 'on' && prop.arg) {
        const evt = prop.arg.content
        const rawBefore = prop.exp?.content ? this.expr(prop.exp.content) : ''
        if (evt === 'update:modelValue' || evt === 'update:model-value') {
          const eventProp = ['Select', 'Tabs', 'RadioGroup', 'DropdownMenu'].includes(tagName) ? 'onValueChange' : 'onUpdate'
          const isArrow = /^\s*\(?\s*[\w$]+\s*\)?\s*=>/.test(rawBefore)
          const handler = rawBefore ? (isArrow ? rawBefore : `(v) => { ${rawBefore.replace(/\$event/g, 'v')} }`) : '() => {}'
          attrs.push(`${eventProp}={${handler}}`)
          continue
        }
        const reactEvt = EVENT_MAP[evt] || `on${pascal(evt)}`
        const modifiers = (prop.modifiers || []).map((m) => m.content)
        const raw = prop.exp?.content ? this.expr(prop.exp.content) : ''
        const isIdentifier = /^[\w$]+$/.test(raw.trim())
        let handler = raw ? (isIdentifier ? raw.trim() : `(e) => { ${raw.trim()} }`) : '() => {}'
        if (modifiers.length) {
          const guards = []
          if (modifiers.includes('prevent')) guards.push('e.preventDefault()')
          if (modifiers.includes('stop')) guards.push('e.stopPropagation()')
          if (modifiers.includes('enter')) guards.push('if (e.key !== "Enter") return')
          if (modifiers.includes('esc')) guards.push('if (e.key !== "Escape") return')
          const body = isIdentifier ? `return (${raw.trim()})(e)` : raw.trim()
          handler = `(e) => { ${guards.join('; ')}; ${body} }`
        }
        attrs.push(`${reactEvt}={${handler}}`)
        continue
      }
      if (name.startsWith('on:') || /^on[A-Z]/.test(name)) {
        const evt = name.startsWith('on:') ? name.slice(3) : name.slice(2).toLowerCase()
        const reactEvt = EVENT_MAP[evt] || `on${pascal(evt)}`
        attrs.push(`${reactEvt}={${exp || '() => {}'}}`)
        continue
      }
      if (name === 'model') {
        const modifiers = (prop.modifiers || []).map((m) => m.content)
        const modelArg = prop.arg?.content || ''
        const isCheckbox = tag === 'input' && node.props.some((p) => p.type === 6 && p.name === 'type' && p.value?.content === 'checkbox')
        if (tag === 'input' || tag === 'textarea' || tag === 'select') {
          let valueExpr = isCheckbox ? 'e.target.checked' : 'e.target.value'
          if (modifiers.includes('number')) valueExpr = `Number(${valueExpr})`
          if (modifiers.includes('trim')) valueExpr = `String(${valueExpr}).trim()`
          // Vue 源可能在 v-model 表达式上写 `as any` 强转（如 (queryParams.status as any)），
          // 赋值目标不能是 cast 表达式，剥离后再生成 value/onUpdate
          const writableExp = exp.replace(/\s+as any\b/g, '')
          attrs.push(`value={${writableExp} ?? ''}`)
          attrs.push(`onChange={(e) => { ${writableExp} = ${valueExpr} }}`)
        } else if (['Select', 'Tabs', 'RadioGroup', 'DropdownMenu'].includes(tagName)) {
          const writableExp = exp.replace(/\s+as any\b/g, '')
          attrs.push(`value={${writableExp}}`)
          attrs.push(`onValueChange={(v) => { ${writableExp} = v }}`)
        } else if (['Input', 'Textarea'].includes(tagName)) {
          attrs.push(`value={${exp} ?? ''}`)
          attrs.push(`onChange={(e) => { ${exp} = e.target?.value ?? e }}`)
        } else if (modelArg === 'open' && (tagName === 'Dialog' || tagName === 'AlertDialog')) {
          attrs.push(`open={${exp}}`)
          attrs.push(`onOpenChange={(v) => { ${exp} = v }}`)
        } else if (modelArg === 'current-page') {
          attrs.push(`currentPage={${exp}}`)
          attrs.push(`onUpdateCurrentPage={(v) => { ${exp} = v }}`)
        } else if (modelArg === 'page-size') {
          attrs.push(`pageSize={${exp}}`)
          attrs.push(`onUpdatePageSize={(v) => { ${exp} = v }}`)
        } else {
          attrs.push(`modelValue={${exp}}`)
          attrs.push(`onUpdate={(v) => { ${exp} = v }}`)
        }
        continue
      }
      if (name === 'show') {
        styleParts.push(`{ display: (${exp}) ? undefined : 'none' }`)
        continue
      }
      if (name === 'html') {
        attrs.push(`dangerouslySetInnerHTML={{ __html: ${exp} || '' }}`)
        continue
      }
      if (name === 'text') {
        scopeParam = { __textOnly: exp }
        continue
      }
      const attrName = ATTR_MAP[prop.arg?.content || name] || camel(prop.arg?.content || name)
      attrs.push(`${attrName}={${exp}}`)
    }

    // v-for 中的局部变量不需要 .value
    if (localScope.size) {
      // 表达式已改写，若局部变量恰与 ref 同名会出现误改写，实际项目极少冲突
    }

    if (dynamicClasses.length) {
      this.usesCn = true
      const idx = attrs.findIndex((a) => a.startsWith('className='))
      const expr = `cn(${JSON.stringify(staticClass)}, ${dynamicClasses.join(', ')})`
      if (idx >= 0) attrs[idx] = `className={${expr}}`
      else attrs.push(`className={${expr}}`)
    } else if (staticClass) {
      attrs.unshift(`className={${JSON.stringify(staticClass)}}`)
    }
    if (styleParts.length) {
      attrs.push(`style={[${styleParts.join(', ')}].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}`)
    }

    // 收集具名插槽，挂到父元素（此处在子节点处理，通过 slotContext 栈回传）
    const slotProps = []
    const rawChildren = [...node.children]
    for (const child of rawChildren) {
      if (child.type === NodeTypes.ELEMENT && child.tag === 'template') {
        const slotProp = child.props.find((p) => p.type === 7 && p.name === 'slot')
        if (slotProp) {
          const name = slotProp.arg?.content || (slotProp.name === 'slot' ? 'default' : slotProp.name.slice(5))
          const scopeContent = slotProp.value?.content || slotProp.exp?.content || ''
          const param = scopeContent ? `(${this.expr(scopeContent)})` : '()'
          this.slotContext.push({ slotName: name, param })
          const content = this.genChildren(child.children, localScope)
          this.slotContext.pop()
          slotProps.push(`vSlot${pascal(name)}={${param} => (<>${content}</>)}`)
        }
      }
    }
    slotProps.forEach((sp) => attrs.push(sp))

    const visibleChildren = rawChildren.filter((child) => !(child.type === NodeTypes.ELEMENT && child.tag === 'template' && child.props.some((p) => p.type === 7 && p.name === 'slot')))
    const content = scopeParam?.__textOnly ? `{${scopeParam.__textOnly}}` : this.genChildren(visibleChildren, localScope)
    if (!content) return `<${tagName} ${attrs.join(' ')} />`
    return `<${tagName} ${attrs.join(' ')}>${content}</${tagName}>`
  }
}

function generateComponent(vueFile, relFromVue) {
  const source = fs.readFileSync(vueFile, 'utf8')
  const { descriptor, errors } = parseSfc(source, { filename: path.basename(vueFile) })
  if (errors?.length) throw new Error(`SFC parse error: ${errors[0].message}`)

  const scopeId = Math.abs([...relFromVue].reduce((acc, c) => ((acc * 31 + c.charCodeAt(0)) | 0), 7)).toString(36)
  const scopeClass = `vs-${scopeId}`
  let script = descriptor.scriptSetup?.content || ''
  if (descriptor.script?.content) {
    const normal = descriptor.script.content.replace(/export\s+default\s+[\s\S]*$/, '')
    script = normal + '\n' + script
  }

  const refNames = new Set()
  for (const m of script.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*(?:ref|shallowRef|computed|customRef)\s*[<(]/g)) {
    refNames.add(m[1])
  }
  for (const m of script.matchAll(/\b(?:const|let|var)\s*\{([^}]+)\}\s*=\s*(?:usePagination|useSearch|useAsync|useForm|storeToRefs|toRefs)\s*[(<]/g)) {
    m[1].split(',').forEach((entry) => {
      const local = entry.trim().split(':').pop()?.trim().split('=')[0]?.trim()
      if (local && /^[A-Za-z_$][\w$]*$/.test(local)) refNames.add(local)
    })
  }

  const importedNames = new Set()
  for (const m of script.matchAll(/import\s+(?:([\w$]+)\s*,?\s*)?(?:\{([^}]+)\})?\s*from\s+['"][^'"]+['"]/g)) {
    if (m[1]) importedNames.add(m[1])
    if (m[2]) m[2].split(',').forEach((part) => {
      const name = part.trim().split(/\s+as\s+/).pop()?.trim()
      if (name) importedNames.add(name)
    })
  }

  const usedElTags = new Set()
  const slotContext = []
  let jsx = 'null'
  let gen = null
  if (descriptor.template?.content) {
    const ast = parseTemplate(descriptor.template.content, { expressionPlugins: ['typescript'] })
    const children = ast.children || []
    // __siblings 递归传播到所有层级：v-if/v-else-if/v-else 链在任意嵌套深度都可用
    //（此前仅设置顶层，导致嵌套 v-if 被无条件渲染、v-else 分支整体丢失）
    const propagateSiblings = (nodes) => {
      if (!Array.isArray(nodes)) return
      nodes.forEach((child) => {
        child.__siblings = nodes
        if (child.children) propagateSiblings(child.children)
      })
    }
    propagateSiblings(children)
    gen = new TemplateGenerator(refNames, scopeClass, importedNames, usedElTags, slotContext)
    const parts = children.map((child) => gen.gen(child, true)).filter(Boolean)
    jsx = parts.length === 1 ? parts[0] : `<>${parts.join('\n')}</>`
    // 顶层为花括号表达式（如根级 v-if 生成的条件渲染）时，用 Fragment 包裹保证合法
    if (jsx.startsWith('{')) jsx = `<>${jsx}</>`
    // 复刻原后处理管线对 JSX 的修复，保证重新生成与既有文件一致（含 ref 绑定外零差异）
    jsx = applyHandlerFixes(jsx)
    jsx = applyJsxOptionalGuards(jsx)
  }

  // 模板 ref 计划：收集模板中出现的 ref 名（静态 + 对象式动态），未在 script 声明的需自动声明
  const templateRefNames = new Set()
  if (descriptor.template?.content) {
    const tpl = descriptor.template.content
    for (const m of tpl.matchAll(/(?<![:\w])ref="([A-Za-z_$][\w$]*)"/g)) templateRefNames.add(m[1])
    for (const m of tpl.matchAll(/:ref="([\w$]+)"/g)) templateRefNames.add(m[1])
  }
  const autoRefNames = [...templateRefNames].filter((n) => !refNames.has(n))
  const usesRefsProxy = /\$refs\s*\./.test(script) || /\$refs\s*\./.test(descriptor.template?.content || '')
  const hasDefineExpose = /\bdefineExpose\s*\(/.test(script)

  const imports = []
  imports.push("// @ts-nocheck")
  imports.push(`/* 由 petshop-vue 自动迁移生成：${relFromVue} */`)
  imports.push("import * as React from 'react'")
  const compatHelpers = ['useCompatSetup']
  if (gen?.usesBindRef || gen?.usesIndexedRef) compatHelpers.push('__bindRef')
  if (gen?.usesIndexedRef) compatHelpers.push('__bindIndexedRef')
  if (usesRefsProxy) compatHelpers.push('__compatRefs')
  if (gen?.usesFnRef) compatHelpers.push('__compatFnRef')
  imports.push(`import { ${[...new Set(compatHelpers)].join(', ')} } from '@/migration/compat'`)
  if (usedElTags.size) imports.push(`import { ${[...usedElTags].sort().join(', ')} } from '@/migration/compat/element'`)
  if (gen?.usedJsxCompat?.size) imports.push(`import { ${[...gen.usedJsxCompat].sort().join(', ')} } from '@/migration/compat/jsx'`)
  if (gen?.usesCn) imports.push("import { cn } from '@/lib/utils'")

  const rewrittenScript = rewriteImports(script.trim(), vueFile)
  // ES import 必须位于模块顶层，将 setup 中的 import 语句提升到文件顶部
  const hoistedImports = []
  let setupBody = rewrittenScript
    .replace(/^import\s+['"][^'"]+['"];?\s*$/gm, (stmt) => {
      hoistedImports.push(stmt.trim())
      return ''
    })
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, (stmt) => {
      hoistedImports.push(stmt.trim())
      return ''
    })
    .replace(/^export\s+default\s+[\s\S]*$/gm, '')

  // defineExpose({ a, b }) 中的 let 绑定需转为 getter，保证组件实例读取的是最新值
  if (hasDefineExpose) {
    setupBody = setupBody.replace(/defineExpose\(\s*\{([^{}]*)\}\s*\)/g, (full, inner) => {
      const entries = inner.split(',').map((s) => s.trim()).filter(Boolean)
      const rewritten = entries.map((entry) => {
        if (/^[A-Za-z_$][\w$]*$/.test(entry)) return `get ${entry}() { return ${entry} }`
        return entry
      })
      return `defineExpose({ ${rewritten.join(', ')} })`
    })
  }

  // 模板 ref 自动声明（script 未定义的 ref）与 $refs 代理，置于 setup 顶部
  const refPreLines = []
  for (const refName of autoRefNames) {
    refPreLines.push(`const ${refName} = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */`)
  }
  if (usesRefsProxy) {
    const proxyNames = [...templateRefNames]
    if (proxyNames.length) {
      const getters = proxyNames.map((n) => `get ${n}() { return ${n} }`).join(', ')
      refPreLines.push(`const $refs = __compatRefs({ ${getters} })`)
    }
  }
  if (gen?.usesFnRef) {
    // 动态函数 ref 的稳定缓存（setup 仅执行一次；__compatFnRef 按调用点+索引缓存回调，
    // 丢弃后续渲染的新箭头，保持 React 回调身份稳定，避免 detach/attach 循环）
    refPreLines.push('const __compatFnRefs = new Map()')
  }
  if (refPreLines.length) {
    setupBody = refPreLines.join('\n') + '\n' + setupBody
    // 自动声明使用 ref()，若 script 未从 vue 导入 ref 则补一条导入
    const hasRefImport = hoistedImports.some((s) => /import\s*\{[^}]*\bref\b[^}]*\}\s*from/.test(s))
    if (!hasRefImport) imports.push("import { ref } from '@/migration/compat'")
  }
  imports.push(...hoistedImports)

  const styles = (descriptor.styles || []).map((s) => scopeCss(s.content || '', scopeClass)).filter(Boolean)
  const cssFile = relFromVue.replace(/\.vue$/, '.migrated.css')
  const cssRel = path.basename(cssFile)
  if (styles.length) imports.push(`import './${cssRel}'`)

  const rawBase = path.basename(vueFile, '.vue').replace(/[^a-zA-Z0-9_]/g, '_')
  const named = pascal(rawBase)
  const name = named + 'Page'
  const namedExport = importedNames.has(named) ? '' : `export const ${named} = ${name}\n`
  const scriptExports = [...(descriptor.script?.content || '').matchAll(/^export\s+(?:const|let|function|class)\s+([A-Za-z_$][\w$]*)/gm)]
    .map((m) => `export const ${m[1]} = ${name}\n`).join('')
  const setupFn = `  const __vm = useCompatSetup(() => {
${setupBody.trim()}

    return { __jsx: () => (
${jsx}
    ) }
  })`
  const componentDecl = hasDefineExpose
    ? `export default React.forwardRef(function ${name}(_props, __exposeRef) {
${setupFn}
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})`
    : `export default function ${name}() {
${setupFn}
  return __vm.__jsx()
}`
  const body = `
${namedExport}${scriptExports}${componentDecl}
`
  return {
    tsx: imports.join('\n') + '\n' + body,
    css: styles.join('\n'),
    cssRel,
    scopeClass,
  }
}

function main() {
  const vueFiles = []
  function collect(dir) {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) collect(full)
      else if (entry.name.endsWith('.vue')) vueFiles.push(full)
    }
  }
  collect(path.join(vueRoot, 'views'))
  collect(path.join(vueRoot, 'components'))

  let ok = 0
  let fail = 0
  let skipped = 0
  const skippedShims = []
  const failures = []
  const mapping = new Map()
  for (const vueFile of vueFiles) {
    const rel = path.relative(vueRoot, vueFile).replace(/\\/g, '/')
    if (only && !rel.includes(only)) continue
    try {
      const result = generateComponent(vueFile, rel)
      const targetTsx = path.join(reactRoot, 'migrated', rel.replace(/\.vue$/, '.tsx'))
      const targetCss = path.join(reactRoot, 'migrated', rel.replace(/\.vue$/, '.migrated.css'))
      if (!dryRun) {
        // 已被手工迁移接管的目标文件（re-export shim）不可被生成物覆盖
        if (fs.existsSync(targetTsx)) {
          const existing = fs.readFileSync(targetTsx, 'utf8')
          if (existing.includes("export { default } from '@/views/")) {
            skipped++
            skippedShims.push(rel)
            mapping.set('@/' + rel, `@/migrated/${rel.replace(/\.vue$/, '')}`)
            continue
          }
        }
        fs.mkdirSync(path.dirname(targetTsx), { recursive: true })
        if (result.css) fs.writeFileSync(targetCss, result.css)
        fs.writeFileSync(targetTsx, result.tsx)
      }
      mapping.set('@/' + rel, `@/migrated/${rel.replace(/\.vue$/, '')}`)
      ok++
    } catch (error) {
      fail++
      failures.push(`${rel}: ${error.message}`)
    }
  }
  console.log(JSON.stringify({ ok, fail, skippedShims: skipped, skippedShimFiles: skippedShims.slice(0, 20), failures: failures.slice(0, 20) }, null, 2))
  if (!dryRun && !only) {
    fs.writeFileSync(path.join(root, 'scripts/migrated-view-map.json'),
      JSON.stringify(Object.fromEntries(mapping), null, 2))
  }
}

// 作为模块导入时（供 fix-template-refs.mjs 等补丁脚本复用）不执行 main
if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main()
}

export { generateComponent }
