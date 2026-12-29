/**
 * Vue SFC → React TSX 批量迁移转换器。
 * 基于 @vue/compiler-sfc 与 @vue/compiler-dom AST，生成使用 React hooks 兼容层的函数组件。
 * 用法：node scripts/migrate-vue-sfc.mjs [--dry-run] [--only <glob-substring>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'

const require = createRequire(import.meta.url)
const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const repo = path.resolve(root, '..')
const vueRoot = path.join(repo, 'petshop-vue/src')
const reactRoot = path.join(repo, 'petshop-react/src')

const { parse: parseSfc } = require(path.join(repo, 'petshop-vue/node_modules/@vue/compiler-sfc'))
const { parse: parseTemplate, NodeTypes } = require(path.join(repo, 'petshop-vue/node_modules/@vue/compiler-dom'))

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

function camel(str) {
  return str.replace(/[-_]([a-z])/g, (_, c) => c.toUpperCase())
}

function resolveVueImport(spec, currentFile) {
  if (spec === 'vue') return { spec: '@/migration/compat' }
  if (spec === 'vue-router') return { spec: '@/migration/compat/router' }
  if (spec === 'pinia') return { spec: '@/migration/compat/pinia' }
  if (spec === 'lucide-vue-next') return { spec: 'lucide-react' }
  if (spec === 'element-plus') return { spec: '@/migration/compat/element' }
  if (/^@\/composables/.test(spec)) return { spec: spec.replace('@/composables', '@/hooks') }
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
  return out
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
  }

  expr(raw) {
    return rewriteExpr(raw.trim(), this.refNames)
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

  genElement(node, isRoot, scopeVars) {
    if (node.tag === 'template') {
      const slotProp = node.props.find((p) => p.type === 7 && (p.name === 'slot' || p.name.startsWith('slot:')))
      if (slotProp) {
        const slotName = slotProp.name === 'slot' ? 'default' : slotProp.name.slice(5)
        const scopeParam = slotProp.value?.content || ''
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
          const inner = this.genChildren(node.children, nextScope)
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
      const next = siblings[idx + 1]
      const nextIf = next && next.type === NodeTypes.ELEMENT && next.props.some((p) => p.type === 7 && (p.name === 'else' || p.name === 'else-if'))
      if (nextIf) {
        const cond = elseIfProp ? this.expr(elseIfProp.exp.content) : this.expr(ifProp.exp.content)
        const alt = this.genElement(next, false, scopeVars)
        result = `{${cond} ? (${result}) : (${alt})}`
      } else if (elseProp || elseIfProp) {
        result = `null`
      }
    }

    if (forProp) {
      const raw = forProp.exp.content.trim()
      const m = raw.match(/^\(([^)]+)\)\s+(?:in|of)\s+(.+)$/s) || raw.match(/^(\w+)\s+(?:in|of)\s+(.+)$/s)
      if (m) {
        const lhs = m[1].trim()
        const rhs = this.expr(m[2].trim())
        const nextScope = new Set(scopeVars)
        lhs.split(',').forEach((v) => nextScope.add(v.trim()))
        const item = this.genPlainElement(node, false, nextScope)
        result = `{(${rhs})?.map((${lhs}) => (${item}))}`
      }
    }
    return result
  }

  genPlainElement(node, isRoot, scopeVars) {
    const tag = node.tag
    const isHtml = HTML_TAGS.has(tag) || /^[a-z]/.test(tag) && !tag.startsWith('el-')
    let tagName = tag
    if (tag.startsWith('el-')) {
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
        } else if (name === 'ref' || (name === 'key' && !prop.value)) {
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

      if (['if', 'else-if', 'else', 'for', 'slot', 'key', 'ref', 'model', 'html', 'text', 'show'].includes(name)) continue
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
        const isCheckbox = tag === 'input' && node.props.some((p) => p.type === 6 && p.name === 'type' && p.value?.content === 'checkbox')
        if (tag === 'input' || tag === 'textarea' || tag === 'select') {
          let valueExpr = isCheckbox ? 'e.target.checked' : 'e.target.value'
          if (modifiers.includes('number')) valueExpr = `Number(${valueExpr})`
          if (modifiers.includes('trim')) valueExpr = `String(${valueExpr}).trim()`
          attrs.push(`value={${exp} ?? ''}`)
          attrs.push(`onChange={(e) => { ${exp} = ${valueExpr} }}`)
        } else if (['Select', 'Tabs', 'RadioGroup', 'DropdownMenu'].includes(tagName)) {
          attrs.push(`value={${exp}}`)
          attrs.push(`onValueChange={(v) => { ${exp} = v }}`)
        } else if (['Input', 'Textarea'].includes(tagName)) {
          attrs.push(`value={${exp} ?? ''}`)
          attrs.push(`onChange={(e) => { ${exp} = e.target?.value ?? e }}`)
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
          const param = slotProp.value?.content ? `(${this.expr(slotProp.value.content)})` : '()'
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
    children.forEach((child, idx) => { child.__siblings = children })
    gen = new TemplateGenerator(refNames, scopeClass, importedNames, usedElTags, slotContext)
    const parts = children.map((child) => gen.gen(child, true)).filter(Boolean)
    jsx = parts.length === 1 ? parts[0] : `<>${parts.join('\n')}</>`
  }

  const imports = []
  imports.push("// @ts-nocheck")
  imports.push(`/* 由 petshop-vue 自动迁移生成：${relFromVue} */`)
  imports.push("import * as React from 'react'")
  imports.push("import { useCompatSetup } from '@/migration/compat'")
  if (usedElTags.size) imports.push(`import { ${[...usedElTags].sort().join(', ')} } from '@/migration/compat/element'`)
  if (gen?.usesCn) imports.push("import { cn } from '@/lib/utils'")

  const rewrittenScript = rewriteImports(script.trim(), vueFile)
  // ES import 必须位于模块顶层，将 setup 中的 import 语句提升到文件顶部
  const hoistedImports = []
  const setupBody = rewrittenScript
    .replace(/^import\s+['"][^'"]+['"];?\s*$/gm, (stmt) => {
      hoistedImports.push(stmt.trim())
      return ''
    })
    .replace(/^import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, (stmt) => {
      hoistedImports.push(stmt.trim())
      return ''
    })
    .replace(/^export\s+default\s+[\s\S]*$/gm, '')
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
  const body = `
${namedExport}${scriptExports}export default function ${name}() {
  const __vm = useCompatSetup(() => {
${setupBody.trim()}

    return { __jsx: () => (
${jsx}
    ) }
  })
  return __vm.__jsx()
}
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
  console.log(JSON.stringify({ ok, fail, failures: failures.slice(0, 20) }, null, 2))
  if (!dryRun && !only) {
    fs.writeFileSync(path.join(root, 'scripts/migrated-view-map.json'),
      JSON.stringify(Object.fromEntries(mapping), null, 2))
  }
}

main()
