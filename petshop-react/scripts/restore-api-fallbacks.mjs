import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const REACT_API = path.resolve(process.cwd(), 'src/api')
const VUE_API = path.resolve(process.cwd(), '../petshop-vue/src/api')

const files = []
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === '__tests__') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.ts$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)) files.push(full)
  }
}
walk(REACT_API)

const fallbackRe = /^export const ([A-Za-z0-9_$]+) = \(\.\.\.args: any\[\]\) => request\.(get|post|put|delete|patch)\(.*\)$/m

let replaced = 0
let unresolved = 0
const details = []

for (const reactFile of files) {
  const rel = path.relative(REACT_API, reactFile)
  const vueFile = path.join(VUE_API, rel)
  const code = fs.readFileSync(reactFile, 'utf8')
  if (!fallbackRe.test(code)) continue
  if (!fs.existsSync(vueFile)) {
    unresolved += (code.match(new RegExp(fallbackRe.source, 'gm')) || []).length
    continue
  }
  const vueCode = fs.readFileSync(vueFile, 'utf8')
  const sf = ts.createSourceFile(vueFile, vueCode, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS)
  const decls = new Map()
  for (const stmt of sf.statements) {
    const isExport = (stmt.modifiers ?? []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (!isExport) continue
    if (ts.isVariableStatement(stmt)) {
      for (const d of stmt.declarationList.declarations) {
        if (ts.isIdentifier(d.name)) decls.set(d.name.text, vueCode.slice(stmt.getStart(sf), stmt.getEnd()))
      }
    } else if ((ts.isFunctionDeclaration(stmt) || ts.isArrowFunction(stmt)) && stmt.name) {
      decls.set(stmt.name.text, vueCode.slice(stmt.getStart(sf), stmt.getEnd()))
    }
  }
  let count = 0
  const next = code.replace(new RegExp(fallbackRe.source, 'gm'), (line, name) => {
    const impl = decls.get(name)
    if (!impl) {
      unresolved++
      return line
    }
    count++
    replaced++
    return impl
  })
  if (count) {
    fs.writeFileSync(reactFile, next)
    details.push(`${rel}: ${count}`)
  }
}

console.log(`replaced ${replaced} generic fallbacks with Vue implementations; unresolved ${unresolved}`)
console.log(details.join('\n'))
