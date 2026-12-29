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
  if (!byFile.has(file)) byFile.set(file, new Set())
  byFile.get(file).add(name)
}

const VUE_COMPAT = new Set([
  'ref', 'shallowRef', 'reactive', 'readonly', 'computed', 'watch', 'watchEffect',
  'onMounted', 'onBeforeMount', 'onUnmounted', 'onBeforeUnmount', 'nextTick',
  'provide', 'inject', 'defineProps', 'withDefaults', 'defineEmits', 'defineExpose',
  'defineOptions', 'defineModel', 'toRef', 'toRefs', 'unref', 'isRef', 'PropType', 'Ref',
])
const ELEMENT_COMPAT = new Set(['ElMessage', 'ElMessageBox', 'ElLoading', 'ElNotification'])
const ICONS = new Set([
  'Delete', 'Close', 'Refresh', 'Money', 'Shop', 'ChatDotSquare', 'Setting', 'RefreshLeft',
  'Print', 'OrderedList', 'More', 'Picture', 'VideoCamera', 'Headset', 'VideoPause',
  'VideoPlay', 'CheckCircle', 'View', 'Flame', 'Ranking', 'TrendCharts', 'Fire', 'Skip',
])
const TYPE_ALIASES = new Set(['FormInstance', 'FormRules', 'UploadProps'])
const ROUTE_GLOBALS = { $router: 'useRouter()', $route: 'useRoute()', $refs: '{}', $props: '{}', $attrs: '{}' }

function insertImports(code, imports) {
  const sf = ts.createSourceFile('tmp.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  let offset = -1
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt)) offset = stmt.getEnd()
    else break
  }
  const prefix = code.slice(0, offset)
  const suffix = code.slice(offset)
  const nl = prefix.endsWith('\n') ? '' : '\n'
  return prefix + nl + imports.join('\n') + '\n' + suffix
}

let filesChanged = 0
let totalImports = 0
let totalSlots = 0
let unresolved = new Set()

for (const [file, names] of byFile) {
  const code = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const existing = new Set()
  for (const stmt of sf.statements) {
    if (ts.isImportDeclaration(stmt) && stmt.importClause) {
      const c = stmt.importClause
      if (c.name) existing.add(c.name.text)
      if (c.namedBindings && ts.isNamedImports(c.namedBindings)) {
        c.namedBindings.elements.forEach((el) => existing.add(el.name.text))
      }
    }
  }
  const imports = []
  const addImport = (spec, specifiers) => {
    const missing = specifiers.filter((n) => !existing.has(n))
    if (missing.length) {
      imports.push(`import { ${missing.join(', ')} } from '${spec}'`)
      missing.forEach((n) => existing.add(n))
      totalImports += missing.length
    }
  }
  addImport('@/migration/compat', [...names].filter((n) => VUE_COMPAT.has(n)))
  addImport('@/migration/compat/element', [...names].filter((n) => ELEMENT_COMPAT.has(n)))
  addImport('@/migration/compat/icons', [...names].filter((n) => ICONS.has(n)))

  const routeGlobals = Object.keys(ROUTE_GLOBALS).filter((n) => names.has(n))
  if (routeGlobals.length) {
    addImport('@/migration/compat/router', routeGlobals.flatMap((n) => {
      if (n === '$router') return ['useRouter']
      if (n === '$route') return ['useRoute']
      return []
    }))
  }
  const typeAliases = [...names].filter((n) => TYPE_ALIASES.has(n))

  let next = code
  if (imports.length) next = insertImports(next, imports)

  const setupDecls = []
  for (const n of routeGlobals) setupDecls.push(`const ${n} = ${ROUTE_GLOBALS[n]}`)
  for (const n of typeAliases) setupDecls.push(`type ${n} = any`)
  if (setupDecls.length) {
    next = next.replace(/(useCompatSetup\(\(\) => \{\n)/, `$1${setupDecls.join('\n')}\n`)
  }

  const remaining = [...names].filter((n) => !VUE_COMPAT.has(n) && !ELEMENT_COMPAT.has(n) && !ICONS.has(n) && !TYPE_ALIASES.has(n) && !routeGlobals.includes(n))
  if (remaining.length && /vSlot\w+=\{\(\) => \(/.test(next)) {
    const valid = remaining.filter((n) => /^[A-Za-z_$][\w$]*$/.test(n))
    next = next.replace(/vSlot(\w+)=\{\(\) => \(/g, (_, slot) => {
      totalSlots++
      return `vSlot${slot}={({ ${valid.join(', ')} }) => (`
    })
    valid.forEach((n) => remaining.splice(remaining.indexOf(n), 1))
  }
  remaining.forEach((n) => unresolved.add(n))

  if (next !== code) {
    fs.writeFileSync(file, next)
    filesChanged++
  }
}

console.log({ filesChanged, totalImports, totalSlots, unresolvedNames: unresolved.size })
console.log([...unresolved].sort().join(', '))
