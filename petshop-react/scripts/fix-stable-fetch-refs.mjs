/**
 * 将组件内「挂载时执行一次」useEffect 中调用的普通异步函数改为稳定 ref 调用：
 *   const fetchXRef = useRef(fetchX)
 *   fetchXRef.current = fetchX
 *   useEffect(() => { fetchXRef.current() }, [])
 * 同时把组件内其他对该函数的直接调用替换为 fetchXRef.current(...)，
 * 避免 setState 后立即调用旧闭包造成的「状态更新问题」，并消除 exhaustive-deps 告警。
 *
 * 用法：node scripts/fix-stable-fetch-refs.mjs [--check]
 */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const ROOT = path.resolve(process.cwd(), 'src')
const CHECK = process.argv.includes('--check')
const files = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) {
      if (['migrated', '__tests__', 'node_modules'].includes(entry.name)) continue
      walk(full)
    } else if (/\.tsx$/.test(entry.name)) files.push(full)
  }
}
walk(ROOT)

let changedFiles = 0
let fixedFns = 0

for (const file of files) {
  let code = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

  // 收集组件内普通函数声明：const foo = (...) => ...（非 useCallback）
  const plainFns = new Map()
  function collectDecls(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer &&
        (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))) {
      const name = node.name.text
      if (!plainFns.has(name)) plainFns.set(name, { decl: node, count: 1 })
      else plainFns.get(name).count += 1
    }
    ts.forEachChild(node, collectDecls)
  }
  collectDecls(sf)

  // 找到空依赖数组 useEffect 中引用的普通函数名
  const targetNames = new Set()
  function collectEffects(node) {
    if (ts.isCallExpression(node) && ts.isIdentifier(node.expression) && node.expression.text === 'useEffect') {
      const deps = node.arguments[1]
      const cb = node.arguments[0]
      if (cb && deps && ts.isArrayLiteralExpression(deps) && deps.elements.length === 0) {
        function scan(n) {
          if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
            const name = n.expression.text
            if (plainFns.has(name) && plainFns.get(name).count === 1 && /^(fetch|load|get|init|query|refresh|check)/i.test(name)) {
              targetNames.add(name)
            }
          }
          ts.forEachChild(n, scan)
        }
        scan(cb)
      }
    }
    ts.forEachChild(node, collectEffects)
  }
  collectEffects(sf)

  if (!targetNames.size) continue

  const edits = []
  for (const name of targetNames) {
    const info = plainFns.get(name)
    const decl = info.decl
    const stmt = decl.parent?.parent
    if (!stmt || !ts.isVariableStatement(stmt)) continue
    const lineStart = code.lastIndexOf('\n', stmt.getStart(sf)) + 1
    const indent = code.slice(lineStart, stmt.getStart(sf)).match(/^\s*/)?.[0] ?? ''
    const refDecl = `\n${indent}const ${name}Ref = useRef(${name})\n${indent}${name}Ref.current = ${name}`
    edits.push({ start: stmt.getEnd(), end: stmt.getEnd(), text: refDecl })

    // 替换函数声明体之外的同名函数调用
    const fnBodyStart = decl.initializer.getStart(sf)
    const fnBodyEnd = decl.initializer.getEnd()
    function replaceCalls(n) {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === name) {
        const pos = n.expression.getStart(sf)
        if (pos < fnBodyStart || pos > fnBodyEnd) {
          edits.push({ start: pos, end: n.expression.getEnd(), text: `${name}Ref.current` })
          return
        }
      }
      ts.forEachChild(n, replaceCalls)
    }
    replaceCalls(sf)
  }

  edits.sort((a, b) => b.start - a.start || b.end - a.end)
  let next = code
  for (const e of edits) next = next.slice(0, e.start) + e.text + next.slice(e.end)
  if (next === code) continue

  // 确保 useRef 已导入
  if (!/import\s*\{[^}]*\buseRef\b[^}]*\}\s*from\s*'react'/.test(next)) {
    const reactImport = /import\s*\{([^}]*)\}\s*from\s*'react'/
    if (reactImport.test(next)) {
      next = next.replace(reactImport, (m, names) => `import {${names}, useRef } from 'react'`)
    } else {
      next = `import { useRef } from 'react'\n${next}`
    }
  }

  fixedFns += targetNames.size
  changedFiles += 1
  if (!CHECK) fs.writeFileSync(file, next)
}

console.log(`stable fetch refs: ${fixedFns} functions in ${changedFiles} files${CHECK ? ' (check only)' : ''}`)
