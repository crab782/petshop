import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const INJECTED = [
  "import { DynamicComponent } from '@/migration/compat/jsx'",
  "import { RouterLinkCompat } from '@/migration/compat/jsx'",
  "import { SlotCompat } from '@/migration/compat/jsx'",
  "import { QRCode } from '@/components/business/QRCode'",
]

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (full.endsWith('.tsx')) out.push(full)
  }
  return out
}

function lastImportOffset(code, file) {
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let end = -1
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt)) end = stmt.getEnd()
    else break
  }
  return end
}

let fixed = 0
for (const file of walk('src/migrated')) {
  const code = fs.readFileSync(file, 'utf8')
  const lines = code.split('\n')
  const needed = new Set()
  const cleaned = lines.filter((line) => {
    const trimmed = line.trim()
    if (INJECTED.includes(trimmed)) {
      needed.add(trimmed)
      return false
    }
    return true
  })
  if (!needed.size) continue
  const next = cleaned.join('\n')
  const offset = lastImportOffset(next, file)
  const prefix = next.slice(0, offset)
  const suffix = next.slice(offset)
  const nl = prefix.endsWith('\n') ? '' : '\n'
  fs.writeFileSync(file, prefix + nl + [...needed].join('\n') + '\n' + suffix)
  fixed++
}
console.log('reinserted imports:', fixed)
