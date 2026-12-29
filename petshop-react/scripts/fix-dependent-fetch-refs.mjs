/**
 * 基于 ESLint exhaustive-deps 报告，修复非空依赖数组 useEffect 中
 * 引用组件内普通函数（fetch/load 等）产生的缺失依赖与旧闭包问题：
 * - 为函数建立 latest ref（useRef + 每次渲染同步）
 * - effect 内改为调用 fnRef.current(...)
 * - 将稳定的 fnRef 加入依赖数组（不增加实际执行次数）
 *
 * 用法：node scripts/fix-dependent-fetch-refs.mjs /tmp/eslint7.json
 */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const reportPath = process.argv[2]
if (!reportPath) throw new Error('usage: node scripts/fix-dependent-fetch-refs.mjs <eslint.json>')
const report = JSON.parse(fs.readFileSync(reportPath, 'utf8'))

const byFile = new Map()
for (const entry of report) {
  const warnings = entry.messages.filter((m) => m.ruleId === 'react-hooks/exhaustive-deps')
  if (!warnings.length) continue
  const rel = path.relative(process.cwd(), entry.filePath)
  byFile.set(rel, warnings)
}

let fixedEffects = 0
let changedFiles = 0

for (const [rel, warnings] of byFile) {
  const file = path.resolve(rel)
  let code = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

  const plainFns = new Map()
  function collectDecls(node) {
    if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.initializer &&
        (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))) {
      const name = node.name.text
      plainFns.set(name, (plainFns.get(name) || 0) + 1)
    }
    ts.forEachChild(node, collectDecls)
  }
  collectDecls(sf)

  const edits = []
  const neededRefs = new Set()

  for (const w of warnings) {
    const missing = [...w.message.matchAll(/missing dependenc(?:y|ies):? '([^']+)'/g)].map((m) => m[1])
    const validNames = missing.filter((n) => plainFns.get(n) === 1)
    if (!validNames.length) continue

    // 找到对应行的 useEffect 调用
    let effect = null
    function findEffect(node) {
      if (ts.isCallExpression(node) &&
          (node.expression.getText(sf) === 'useEffect' || node.expression.getText(sf) === 'React.useEffect')) {
        const startLine = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1
        const endLine = sf.getLineAndCharacterOfPosition(node.getEnd()).line + 1
        if (startLine <= w.line && w.line <= endLine) effect = node
      }
      ts.forEachChild(node, findEffect)
    }
    findEffect(sf)
    if (!effect) continue
    const cb = effect.arguments[0]
    const deps = effect.arguments[1]
    if (!cb || !deps || !ts.isArrayLiteralExpression(deps)) continue

    const cbStart = cb.getStart(sf)
    const cbEnd = cb.getEnd()
    function replaceCalls(n) {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && validNames.includes(n.expression.text)) {
        edits.push({ start: n.expression.getStart(sf), end: n.expression.getEnd(), text: `${n.expression.text}Ref.current` })
        return
      }
      ts.forEachChild(n, replaceCalls)
    }
    replaceCalls(cb)
    for (const name of validNames) neededRefs.add(name)

    // 添加稳定 ref 到依赖数组
    const depTexts = deps.elements.map((e) => e.getText(sf))
    const toAdd = validNames.map((n) => `${n}Ref`).filter((n) => !depTexts.includes(n))
    if (toAdd.length) {
      edits.push({ start: deps.elements.length ? deps.elements[deps.elements.length - 1].getEnd() : deps.getStart(sf) + 1,
        end: deps.elements.length ? deps.elements[deps.elements.length - 1].getEnd() : deps.getStart(sf) + 1,
        text: `${depTexts.length ? ', ' : ''}${toAdd.join(', ')}` })
    }
    fixedEffects += 1
  }

  if (!neededRefs.size) continue

  // 插入 ref 声明
  for (const name of neededRefs) {
    let declNode = null
    function findDecl(node) {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === name && node.initializer &&
          (ts.isArrowFunction(node.initializer) || ts.isFunctionExpression(node.initializer))) {
        declNode = node
      }
      ts.forEachChild(node, findDecl)
    }
    findDecl(sf)
    if (!declNode) continue
    const stmt = declNode.parent?.parent
    if (!stmt || !ts.isVariableStatement(stmt)) continue
    const lineStart = code.lastIndexOf('\n', stmt.getStart(sf)) + 1
    const indent = code.slice(lineStart, stmt.getStart(sf)).match(/^\s*/)?.[0] ?? ''
    edits.push({ start: stmt.getEnd(), end: stmt.getEnd(), text: `\n${indent}const ${name}Ref = useRef(${name})\n${indent}${name}Ref.current = ${name}` })
  }

  edits.sort((a, b) => b.start - a.start || b.end - a.end)
  let next = code
  for (const e of edits) next = next.slice(0, e.start) + e.text + next.slice(e.end)

  if (!/import\s*\{[^}]*\buseRef\b[^}]*\}\s*from\s*'react'/.test(next)) {
    const reactImport = /import\s*\{([^}]*)\}\s*from\s*'react'/
    if (reactImport.test(next)) next = next.replace(reactImport, (m, names) => `import {${names}, useRef } from 'react'`)
    else next = `import { useRef } from 'react'\n${next}`
  }

  fs.writeFileSync(file, next)
  changedFiles += 1
}

console.log(`dependent fetch refs: ${fixedEffects} effects in ${changedFiles} files`)
