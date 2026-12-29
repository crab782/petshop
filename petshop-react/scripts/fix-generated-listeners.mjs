/**
 * 为迁移生成的 setup 回调中注册的 window 事件监听补充 onUnmounted 清理，
 * 避免组件卸载后残留全局监听器导致内存泄漏。
 */
import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const ROOT = path.resolve(process.cwd(), 'src/migrated/views')
const files = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (full.endsWith('.tsx')) files.push(full)
  }
}
walk(ROOT)

let totalFiles = 0
let totalListeners = 0

for (const file of files) {
  let code = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const replacements = []

  function visit(node) {
    if (ts.isCallExpression(node) && node.expression.getText(sf) === 'window.addEventListener') {
      const [typeArg, listener] = node.arguments
      if (typeArg && listener) {
        replacements.push({
          start: node.getStart(sf),
          end: node.getEnd(),
          typeText: typeArg.getText(sf),
          listenerText: listener.getText(sf),
        })
      }
    }
    ts.forEachChild(node, visit)
  }
  visit(sf)

  if (!replacements.length) continue

  // 倒序替换，避免位置偏移
  replacements.sort((a, b) => b.start - a.start)
  replacements.forEach((item, idx) => {
    const name = `__compatWindowListener${idx + 1}`
    const text = `const ${name} = ${item.listenerText}\nwindow.addEventListener(${item.typeText}, ${name})\nonUnmounted(() => window.removeEventListener(${item.typeText}, ${name}))`
    const lineStart = code.lastIndexOf('\n', item.start) + 1
    const indent = code.slice(lineStart, item.start).match(/^\s*/)?.[0] ?? ''
    const indented = text
      .split('\n')
      .map((line) => indent + line)
      .join('\n')
    code = code.slice(0, item.start) + indented + code.slice(item.end)
  })

  if (!/import\s*\{[^}]*\bonUnmounted\b[^}]*\}\s*from\s*'@\/migration\/compat'/.test(code)) {
    const compatImport = /import\s*\{([^}]*)\}\s*from\s*'@\/migration\/compat'/
    if (compatImport.test(code)) {
      code = code.replace(compatImport, (full, names) => `import {${names}, onUnmounted } from '@/migration/compat'`)
    } else {
      code = `import { onUnmounted } from '@/migration/compat'\n${code}`
    }
  }

  fs.writeFileSync(file, code)
  totalFiles += 1
  totalListeners += replacements.length
}

console.log(`fixed ${totalListeners} window listeners in ${totalFiles} files`)
