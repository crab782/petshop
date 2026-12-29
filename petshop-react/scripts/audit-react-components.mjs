import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const ROOT = path.resolve(process.cwd(), 'src')
const files = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(tsx|ts)$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)) files.push(full)
  }
}
walk(ROOT)

const HOOKS = /^use[A-Z]/
const findings = new Map()
function add(category, file, line, detail) {
  const rel = path.relative(process.cwd(), file)
  if (!findings.has(category)) findings.set(category, [])
  findings.get(category).push({ file: rel, line, detail })
}

for (const file of files) {
  const code = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)
  const lc = (pos) => sf.getLineAndCharacterOfPosition(pos).line + 1

  function isHookCall(node) {
    if (!ts.isCallExpression(node)) return false
    const e = node.expression
    if (ts.isIdentifier(e) && HOOKS.test(e.text)) return true
    if (ts.isPropertyAccessExpression(e) && e.name.text.startsWith('use') && /^[A-Z]/.test(e.name.text[3] || '')) return true
    return false
  }

  function enclosingHookName(node) {
    let cur = node.parent
    while (cur) {
      if (ts.isFunctionDeclaration(cur) || ts.isFunctionExpression(cur) || ts.isArrowFunction(cur)) {
        if (cur.name && HOOKS.test(cur.name.text)) return cur.name.text
        const parent = cur.parent
        if (ts.isVariableDeclaration(parent) && ts.isIdentifier(parent.name) && HOOKS.test(parent.name.text)) return parent.name.text
        return null
      }
      cur = cur.parent
    }
    return null
  }

  // 1. Hook 调用位于条件/循环/回调中
  function visitHooks(node, inControl = false) {
    if (isHookCall(node) && inControl && !enclosingHookName(node)) {
      add('hooks-in-conditional', file, lc(node.getStart()), node.getText(sf).slice(0, 110).replace(/\s+/g, ' '))
    }
    const isLoopOrBranch = ts.isIfStatement(node) || ts.isForStatement(node) || ts.isForOfStatement(node) || ts.isForInStatement(node) || ts.isWhileStatement(node) || ts.isDoStatement(node) || ts.isConditionalExpression(node) || ts.isSwitchStatement(node)
    const childControl = inControl || isLoopOrBranch
    ts.forEachChild(node, (child) => visitHooks(child, childControl))
  }
  visitHooks(sf, false)

  // 2. useEffect / setInterval / listener / observer 清理检查
  function visitEffects(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const cb = node.arguments[0]
      const deps = node.arguments[1]
      if (!cb || !ts.isArrowFunction(cb) && !ts.isFunctionExpression(cb)) return
      const body = cb.body
      let hasCleanup = false
      function scanCleanup(n) {
        if (ts.isReturnStatement(n) && n.expression) {
          const expr = n.expression
          if (ts.isArrowFunction(expr) || ts.isFunctionExpression(expr)) {
            hasCleanup = true
          } else if (ts.isCallExpression(expr)) {
            const text = expr.getText(sf)
            if (/\b(clearTimeout|clearInterval|removeEventListener|off|unsubscribe|disconnect|dispose|destroy|stop|close|abort|cancel)\b/.test(text)) {
              hasCleanup = true
            }
          }
        }
        ts.forEachChild(n, scanCleanup)
      }
      scanCleanup(body)
      const hasDeps = Boolean(deps)
      const resourceCalls = []
      function scanResources(n) {
        if (ts.isCallExpression(n)) {
          const t = n.getText(sf)
          if (/^(setInterval|addEventListener|subscribe|observe|new WebSocket|new EventSource|new ResizeObserver|new IntersectionObserver|new MutationObserver|new BroadcastChannel|setTimeout)\b/.test(t)) {
            resourceCalls.push({ line: lc(n.getStart()), text: t.slice(0, 90) })
          }
        }
        ts.forEachChild(n, scanResources)
      }
      scanResources(body)
      if (resourceCalls.length && !hasCleanup) {
        for (const r of resourceCalls) add('missing-cleanup', file, r.line, `${r.text} (useEffect@${lc(node.getStart())} 无 cleanup)`)
      }
      if (!hasDeps) {
        add('effect-no-deps', file, lc(node.getStart()), 'useEffect 无依赖数组，每次渲染都会执行')
      }
      // 条件 setState 检查（简化：useEffect 内直接 setState 且无依赖）
    }
    ts.forEachChild(node, visitEffects)
  }
  visitEffects(sf)

  // 3. 模块/顶层 setInterval / addEventListener（非 effect 内）
  function visitTopLevelResources(node, inEffect = false) {
    if (ts.isCallExpression(node)) {
      const t = node.getText(sf)
      if (!inEffect && /^(setInterval|addEventListener)\b/.test(t)) {
        add('top-level-resource', file, lc(node.getStart()), t.slice(0, 100))
      }
    }
    const childInEffect = inEffect
    ts.forEachChild(node, (c) => visitTopLevelResources(c, childInEffect))
  }
  // 仅在 TS/TSX 非组件顶层扫描 setInterval 使用总数
  const intervalCount = (code.match(/\bsetInterval\s*\(/g) || []).length
  const clearCount = (code.match(/\bclearInterval\s*\(/g) || []).length
  if (intervalCount > clearCount) {
    add('interval-imbalance', file, 1, `setInterval ${intervalCount} vs clearInterval ${clearCount}`)
  }
  const listenerCount = (code.match(/\.addEventListener\s*\(/g) || []).length
  const removeCount = (code.match(/\.removeEventListener\s*\(/g) || []).length
  if (listenerCount > removeCount) {
    add('listener-imbalance', file, 1, `addEventListener ${listenerCount} vs removeEventListener ${removeCount}`)
  }

  // 4. 直接修改 state（useState 数组 push/splice 等）
  const setStateNames = new Set()
  function collectState(n) {
    if (ts.isVariableDeclaration(n) && n.initializer && ts.isArrayBindingPattern(n.name) && ts.isCallExpression(n.initializer) && ts.isIdentifier(n.initializer.expression) && n.initializer.expression.text === 'useState') {
      const setter = n.name.elements[1]
      if (setter && ts.isBindingElement(setter) && ts.isIdentifier(setter.name)) setStateNames.add(setter.name.text)
    }
    ts.forEachChild(n, collectState)
  }
  collectState(sf)
  // 无依赖数组但调用 setState 的风险已在 effect-no-deps 覆盖
}

for (const [cat, items] of findings) {
  console.log(`\n=== ${cat} (${items.length}) ===`)
  const inMigrated = items.filter((i) => i.file.startsWith('src/migrated/')).length
  const inLegacy = items.filter((i) => i.file.startsWith('src/pages/')).length
  console.log(`  migrated: ${inMigrated}, legacy pages: ${inLegacy}, active: ${items.length - inMigrated - inLegacy}`)
  items.filter((i) => !i.file.startsWith('src/migrated/') && !i.file.startsWith('src/pages/')).slice(0, 40).forEach((i) => console.log(`  ${i.file}:${i.line} ${i.detail}`))
}
