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
const diagnostics = ts.getPreEmitDiagnostics(program)
const byName = new Map()
for (const d of diagnostics) {
  if (d.code !== 2304) continue
  const file = d.file?.fileName?.replace(/\\/g, '/') || ''
  if (!file.includes('/src/migrated/')) continue
  const name = d.messageText.replace(/^Cannot find name '(.+)'\..*$/, '$1')
  if (!byName.has(name)) byName.set(name, [])
  byName.get(name).push(path.relative(process.cwd(), file))
}

console.log('undefined identifiers:', byName.size)
for (const [name, files] of [...byName.entries()].sort((a, b) => b[1].length - a[1].length)) {
  console.log(`${String(files.length).padStart(4)} ${name}`)
}
if (process.argv.includes('--files')) {
  for (const [name, files] of byName) {
    console.log(`\n${name}:`)
    files.slice(0, 6).forEach((f) => console.log('  ' + f))
  }
}
