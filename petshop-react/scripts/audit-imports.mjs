import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const ROOT = path.resolve(process.cwd(), 'src')
const files = []

function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (/\.(ts|tsx)$/.test(entry.name) && !/\.d\.ts$/.test(entry.name)) files.push(full)
  }
}
walk(ROOT)

const sourceCache = new Map()
function getSource(file) {
  if (!sourceCache.has(file)) {
    const code = fs.readFileSync(file, 'utf8')
    sourceCache.set(file, ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS))
  }
  return sourceCache.get(file)
}

function resolveImport(fromFile, spec) {
  let base
  if (spec.startsWith('@/')) base = path.join(ROOT, spec.slice(2))
  else if (spec.startsWith('.')) base = path.resolve(path.dirname(fromFile), spec)
  else return null
  const candidates = [
    base,
    base + '.ts',
    base + '.tsx',
    path.join(base, 'index.ts'),
    path.join(base, 'index.tsx'),
  ]
  for (const c of candidates) {
    if (fs.existsSync(c) && fs.statSync(c).isFile() && /\.(ts|tsx)$/.test(c)) return c
  }
  return null
}

function getExports(file, seen = new Set()) {
  if (seen.has(file)) return { names: new Set(), hasDefault: false, unresolved: new Set(), hasWildcard: false }
  seen.add(file)
  const sf = getSource(file)
  const names = new Set()
  let hasDefault = false
  let hasWildcard = false
  const unresolved = new Set()
  for (const stmt of sf.statements) {
    const mods = stmt.modifiers ?? []
    const isDefault = mods.some((m) => m.kind === ts.SyntaxKind.DefaultKeyword)
    const isExport = mods.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (isDefault && (ts.isFunctionDeclaration(stmt) || ts.isClassDeclaration(stmt) || ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt))) {
      hasDefault = true
      if (stmt.name) names.add(stmt.name.text)
    }
    if (ts.isExportAssignment(stmt)) {
      if (stmt.isExportEquals) hasDefault = true
      else hasDefault = true
    }
    if (isExport) {
      if (ts.isVariableStatement(stmt)) {
        for (const d of stmt.declarationList.declarations) {
          if (ts.isIdentifier(d.name)) names.add(d.name.text)
        }
      } else if (stmt.name && ts.isIdentifier(stmt.name)) {
        names.add(stmt.name.text)
      }
    }
    if (ts.isExportDeclaration(stmt)) {
      if (stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier)) {
        const target = resolveImport(file, stmt.moduleSpecifier.text)
        if (!target) {
          hasWildcard = true
          unresolved.add(stmt.moduleSpecifier.text)
        } else {
          const sub = getExports(target, seen)
          sub.unresolved.forEach((s) => unresolved.add(s))
          if (!stmt.exportClause) {
            sub.names.forEach((n) => names.add(n))
            if (sub.hasDefault) hasDefault = true
          } else if (ts.isNamedExports(stmt.exportClause)) {
            for (const el of stmt.exportClause.elements) {
              const exported = el.name.text
              const original = el.propertyName ? el.propertyName.text : exported
              if (exported === 'default') hasDefault = true
              else if (sub.names.has(original) || (original === 'default' && sub.hasDefault)) names.add(exported)
              else unresolved.add(`${stmt.moduleSpecifier.text}#${original}`)
            }
          }
        }
      } else if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          if (el.name.text === 'default') hasDefault = true
          else names.add(el.name.text)
        }
      }
    }
  }
  return { names, hasDefault, unresolved, hasWildcard }
}

const exportCache = new Map()
function exportsOf(file) {
  if (!exportCache.has(file)) exportCache.set(file, getExports(file))
  return exportCache.get(file)
}

const problems = []
for (const file of files) {
  const sf = getSource(file)
  for (const stmt of sf.statements) {
    if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue
    const spec = stmt.moduleSpecifier.text
    const target = resolveImport(file, spec)
    if (!target) continue
    const exp = exportsOf(target)
    const clause = stmt.importClause
    if (!clause) continue
    const isTypeOnly = clause.isTypeOnly
    if (clause.name && !exp.hasDefault) {
      problems.push({ file, spec, missing: 'default', line: sf.getLineAndCharacterOfPosition(stmt.getStart()).line + 1, typeOnly: isTypeOnly })
    }
    if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      for (const el of clause.namedBindings.elements) {
        const imported = el.propertyName ? el.propertyName.text : el.name.text
        if (imported === 'default') {
          if (!exp.hasDefault) problems.push({ file, spec, missing: 'default', line: sf.getLineAndCharacterOfPosition(stmt.getStart()).line + 1, typeOnly: isTypeOnly || el.isTypeOnly })
          continue
        }
        if (!exp.hasWildcard && !exp.names.has(imported) && !exp.names.has('default')) {
          // namespace-like default object may provide properties; still report
          problems.push({ file, spec, missing: imported, line: sf.getLineAndCharacterOfPosition(stmt.getStart()).line + 1, typeOnly: isTypeOnly || el.isTypeOnly })
        }
      }
    }
  }
}

const runtime = problems.filter((p) => !p.typeOnly)
const typeOnly = problems.filter((p) => p.typeOnly)
console.log(`runtime missing: ${runtime.length}, type-only missing: ${typeOnly.length}`)
const grouped = new Map()
for (const p of runtime) {
  const key = `${p.spec} -> ${p.missing}`
  if (!grouped.has(key)) grouped.set(key, [])
  grouped.get(key).push(`${path.relative(process.cwd(), p.file)}:${p.line}`)
}
for (const [key, locs] of [...grouped.entries()].sort()) {
  console.log(`${key}  (${locs.length})`)
  if (process.argv.includes('--files')) locs.slice(0, 5).forEach((l) => console.log(`    ${l}`))
}
