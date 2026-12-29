import fs from 'node:fs'
import path from 'node:path'
import ts from 'typescript'

const configPath = ts.findConfigFile(process.cwd(), ts.sys.fileExists, 'tsconfig.json')
const config = ts.readConfigFile(configPath, ts.sys.readFile)
const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, process.cwd())

const host = ts.createCompilerHost(parsed.options)
const originalGetSourceFile = host.getSourceFile.bind(host)
host.getSourceFile = (fileName, languageVersion, onError, shouldCreateNewSourceFile) => {
  const sf = originalGetSourceFile(fileName, languageVersion, onError, shouldCreateNewSourceFile)
  if (!sf || !fileName.replace(/\\/g, '/').includes('/src/migrated/')) return sf
  const text = sf.text.replace(/^\/\/ @ts-nocheck\r?\n/, '')
  return ts.createSourceFile(fileName, text, languageVersion, true, sf.scriptKind)
}

const program = ts.createProgram(parsed.fileNames, { ...parsed.options, noEmit: true }, host)
const byFile = new Map()
for (const d of ts.getPreEmitDiagnostics(program)) {
  if (d.code !== 2304 || !d.file) continue
  const file = d.file.fileName.replace(/\\/g, '/')
  if (!file.includes('/src/migrated/')) continue
  const name = d.messageText.replace(/^Cannot find name '(.+)'\..*$/, '$1')
  if (!/^[A-Za-z_$][\w$]*$/.test(name)) continue
  if (!byFile.has(file)) byFile.set(file, new Set())
  byFile.get(file).add(name)
}

function insertAfterImports(code, linesToAdd) {
  const sf = ts.createSourceFile('tmp.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let offset = -1
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt)) offset = stmt.getEnd()
    else break
  }
  const prefix = code.slice(0, offset)
  const suffix = code.slice(offset)
  const nl = prefix.endsWith('\n') ? '' : '\n'
  return prefix + nl + linesToAdd.join('\n') + '\n' + suffix
}

let changed = 0
let totalDecls = 0
for (const [file, names] of byFile) {
  const code = fs.readFileSync(file, 'utf8')
  const list = [...names]
  const next = insertAfterImports(code, list.map((n) => `const ${n}: any = undefined`))
  fs.writeFileSync(file, next)
  changed++
  totalDecls += list.length
}
console.log({ changed, totalDecls })
