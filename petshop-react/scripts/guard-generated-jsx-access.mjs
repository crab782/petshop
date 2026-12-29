import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (full.endsWith('.tsx')) out.push(full)
  }
  return out
}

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

let filesChanged = 0
let totalGuards = 0

for (const file of walk('src/migrated')) {
  const code = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const edits = []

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

  if (!edits.length) continue
  // 从后往前插入，避免位置偏移
  let next = code
  for (const pos of [...new Set(edits)].sort((a, b) => b - a)) {
    if (next[pos] === '.') {
      next = next.slice(0, pos) + '?.' + next.slice(pos + 1)
      totalGuards++
    }
  }
  if (next !== code) {
    fs.writeFileSync(file, next)
    filesChanged++
  }
}

console.log({ filesChanged, totalGuards })
