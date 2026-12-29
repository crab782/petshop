#!/usr/bin/env node
/**
 * Vue ↔ React API 一致性审计脚本（Node + TypeScript AST）
 *
 * 用法：node scripts/audit-api-parity.mjs [--json <out.json>] [--verbose]
 *
 * 覆盖：
 *  1. 逐文件枚举 Vue 与 React 的 src/api 目录全部导出函数（含 re-export 解析）
 *  2. 对比每个导出函数的 HTTP method、URL、请求参数形态、响应处理、异常处理
 *  3. 扫描页面/组件中的 API 导入与调用点，检查缺失导出与命名导入错误
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REACT_ROOT = path.resolve(HERE, '..')
const VUE_ROOT = path.resolve(REACT_ROOT, '../petshop-vue')
const HTTP_METHODS = new Set(['get', 'post', 'put', 'delete', 'patch', 'head', 'options', 'request'])
const CLIENT_NAMES = new Set(['request', 'api', 'axios', 'axiosInstance', 'http', 'httpClient', 'service'])
const RESPONSE_CODE_OK = new Set(['200', '0'])

const args = process.argv.slice(2)
const jsonIdx = args.indexOf('--json')
const jsonOut = jsonIdx >= 0 ? args[jsonIdx + 1] : null
const verbose = args.includes('--verbose')

function walkFiles(dir, filter = () => true) {
  if (!fs.existsSync(dir)) return []
  const result = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'dist' || entry.name === '__tests__') continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) result.push(...walkFiles(full, filter))
    else if (filter(full)) result.push(full)
  }
  return result.sort()
}

function readAst(file) {
  const text = fs.readFileSync(file, 'utf8')
  return { text, sf: ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true) }
}

function pos(sf, node) {
  const line = sf.getLineAndCharacterOfPosition(node.getStart(sf)).line + 1
  return line
}

function textOf(sf, node) {
  return node ? node.getText(sf).replace(/\s+/g, ' ').trim() : ''
}

function unwrap(node) {
  let n = node
  while (n && (ts.isAsExpression(n) || ts.isParenthesizedExpression(n) || ts.isTypeAssertionExpression(n) || ts.isNonNullExpression(n) || ts.isSatisfiesExpression?.(n))) {
    n = n.expression
  }
  return n
}

/** 归一化 URL：字符串字面量 / 模板字符串 / 拼接表达式 */
function normalizeUrl(node, sf) {
  if (!node) return null
  const n = unwrap(node)
  if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n)) return n.text
  if (ts.isTemplateExpression(n)) {
    return (
      n.head.text +
      n.templateSpans
        .map((span) => `\${${textOf(sf, span.expression).replace(/ as [A-Za-z_$][\w$<>[\]| ]*/g, '')}}${span.literal.text}`)
        .join('')
    )
  }
  if (ts.isBinaryExpression(n) && n.operatorToken.kind === ts.SyntaxKind.PlusToken) {
    const left = normalizeUrl(n.left, sf)
    const right = normalizeUrl(n.right, sf)
    if (left !== null && right !== null) return left + right
    if (left !== null) return left + '${expr}'
    if (right !== null) return '${expr}' + right
    return '${expr}'
  }
  if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'join') {
    return '${expr}'
  }
  return '${expr}'
}

/** 提取对象字面量键名；若是局部变量则尝试解析其初始化表达式 */
function objectKeys(node, sf, locals = new Map()) {
  let n = unwrap(node)
  if (!n) return null
  if (ts.isIdentifier(n) && locals.has(n.text)) n = unwrap(locals.get(n.text))
  if (ts.isConditionalExpression(n)) {
    const branches = [objectKeys(n.whenTrue, sf, locals), objectKeys(n.whenFalse, sf, locals)]
      .filter((keys) => keys && !keys.includes('<expr>'))
    if (branches.length) return [...new Set(branches.flat())].sort()
    return ['<expr>']
  }
  if (!ts.isObjectLiteralExpression(n)) return ['<expr>']
  return n.properties
    .map((p) => (p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : '<computed>'))
    .sort()
}

function propValue(obj, key, sf) {
  if (!obj || !ts.isObjectLiteralExpression(obj)) return undefined
  for (const p of obj.properties) {
    const k = p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : ''
    if (k === key && ts.isPropertyAssignment(p)) return p.initializer
    if (k === key && ts.isShorthandPropertyAssignment(p)) return p.name
  }
  return undefined
}

function methodFromLiteral(node, sf) {
  const n = unwrap(node)
  if (ts.isStringLiteral(n)) return n.text.toUpperCase()
  if (ts.isPropertyAccessExpression(n)) return n.name.text.toUpperCase()
  return null
}

/** 从配置对象提取 params / data / 其他配置键，统一为 Vue 与 React 可比较的形态 */
function shapeFromConfig(cfg, sf, locals, isBody = false) {
  const shape = { params: null, data: null, config: [] }
  if (!cfg) return shape
  const n = unwrap(cfg)
  if (!ts.isObjectLiteralExpression(n)) {
    if (isBody) shape.data = objectKeys(cfg, sf, locals)
    else shape.config = ['<expr>']
    return shape
  }
  if (isBody) {
    shape.data = objectKeys(cfg, sf, locals)
    return shape
  }
  for (const p of n.properties) {
    if (!ts.isPropertyAssignment(p) && !ts.isShorthandPropertyAssignment(p)) continue
    const key = p.name && (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name)) ? p.name.text : '<computed>'
    if (key === 'url' || key === 'method') continue
    if (key === 'params' || key === 'data') {
      shape[key] = objectKeys(ts.isPropertyAssignment(p) ? p.initializer : p.name, sf, locals)
    } else {
      shape.config.push(key)
    }
  }
  shape.config.sort()
  return shape
}

function mergeShape(target, source) {
  for (const k of ['params', 'data']) {
    if (source[k] !== null) target[k] = source[k]
  }
  target.config = [...new Set([...target.config, ...source.config])].sort()
  return target
}

/** 提取函数体中的 HTTP 调用与响应/异常处理特征 */
function describeFunction(node, sf, moduleLocals = new Map(), depth = 0) {
  const calls = []
  const flags = {
    tryCatch: false,
    toast: false,
    throwError: false,
    resData: false,
    resCode: false,
    await: false,
    then: false,
    formData: false,
  }
  let body = node.body
  if (!body && node.initializer) {
    const init = unwrap(node.initializer)
    if (ts.isIdentifier(init) && depth < 3 && moduleLocals.has(init.text)) {
      return describeFunction(moduleLocals.get(init.text).node, sf, moduleLocals, depth + 1)
    }
    body = init
  }
  if (!body) return { calls, flags }

  // 收集函数体内局部 const 对象，便于解析 `{ params }` 简写
  const locals = new Map()
  const collectLocals = (n) => {
    if (ts.isVariableDeclaration(n) && ts.isIdentifier(n.name) && n.initializer) locals.set(n.name.text, n.initializer)
    ts.forEachChild(n, collectLocals)
  }
  collectLocals(body)

  const visit = (n) => {
    if (ts.isTryStatement(n)) flags.tryCatch = true
    if (ts.isAwaitExpression(n)) flags.await = true
    if (ts.isCallExpression(n)) {
      const callee = n.expression
      const calleeText = textOf(sf, callee)
      if (/toast\.|ElMessage\.|message\.|Message\(/.test(calleeText)) flags.toast = true
      let methodUpper = null
      let url = null
      let shape = { params: null, data: null, config: [] }
      let matched = false

      // 形式一：request<T>({ url, method, params, data }) —— Vue 常见配置对象调用
      const directCallee = ts.isIdentifier(callee) ? callee : (ts.isPropertyAccessExpression(callee) ? callee.name : null)
      if (directCallee && CLIENT_NAMES.has(directCallee.text)) {
        const cfg = unwrap(n.arguments[0])
        if (cfg && ts.isObjectLiteralExpression(cfg)) {
          const mNode = propValue(cfg, 'method', sf)
          methodUpper = mNode ? methodFromLiteral(mNode, sf) : 'GET'
          url = normalizeUrl(propValue(cfg, 'url', sf), sf)
          shape = shapeFromConfig(cfg, sf, locals)
          matched = Boolean(url && methodUpper)
        }
      }

      // 形式二：request.get(url, config) / api.post(url, data, config)
      if (!matched && ts.isPropertyAccessExpression(callee)) {
        const method = callee.name.text.toLowerCase()
        const ownerText = textOf(sf, callee.expression)
        const ownerShort = ownerText.split(/[.[\]]/).pop()
        if (HTTP_METHODS.has(method) && (CLIENT_NAMES.has(ownerShort) || /request|axios|api|http/i.test(ownerShort))) {
          methodUpper = method.toUpperCase()
          url = normalizeUrl(n.arguments[0], sf)
          const args = Array.from(n.arguments).slice(1)
          if (method === 'get' || method === 'delete') {
            shape = mergeShape(shape, shapeFromConfig(args[0], sf, locals))
          } else if (method === 'request') {
            shape = mergeShape(shape, shapeFromConfig(args[0], sf, locals))
          } else {
            shape = mergeShape(shape, shapeFromConfig(args[0], sf, locals, true))
            shape = mergeShape(shape, shapeFromConfig(args[1], sf, locals))
          }
          matched = true
        }
      }

      if (matched) calls.push({ method: methodUpper, url, shape, line: pos(sf, n) })
      if (calleeText === 'then' || (ts.isPropertyAccessExpression(callee) && callee.name.text === 'then')) flags.then = true
    }
    if (ts.isThrowStatement(n)) flags.throwError = true
    if (ts.isPropertyAccessExpression(n)) {
      const t = textOf(sf, n)
      if (/\bres\.data\b/.test(t) || /\bresponse\.data\b/.test(t)) flags.resData = true
      if (/\bres\.code\b|\bresponse\.code\b/.test(t)) flags.resCode = true
    }
    if (ts.isElementAccessExpression(n) && /\[['"](data|code)['"]\]/.test(textOf(sf, n))) {
      if (textOf(sf, n).endsWith("['data']") || textOf(sf, n).endsWith('["data"]')) flags.resData = true
      if (textOf(sf, n).endsWith("['code']") || textOf(sf, n).endsWith('["code"]')) flags.resCode = true
    }
    if (ts.isNewExpression(n) && textOf(sf, n.expression) === 'FormData') flags.formData = true
    ts.forEachChild(n, visit)
  }
  visit(body)
  // 解析同模块内的简单委托（如 getAnnouncementDetail -> getAnnouncementById）
  if (!calls.length && depth < 3) {
    let delegated = null
    const findDelegation = (n) => {
      if (delegated) return
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression)) {
        const name = n.expression.text
        if (moduleLocals.has(name) && moduleLocals.get(name).kind === 'function') delegated = moduleLocals.get(name)
      }
      ts.forEachChild(n, findDelegation)
    }
    findDelegation(body)
    if (delegated) return describeFunction(delegated.node, sf, moduleLocals, depth + 1)
  }
  return { calls, flags }
}

function isExportedFunctionLike(node) {
  if (!node.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)) return false
  if (ts.isFunctionDeclaration(node)) return true
  if (ts.isVariableStatement(node)) {
    return node.declarationList.declarations.some((d) => {
      const init = d.initializer && unwrap(d.initializer)
      return init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init))
    })
  }
  return false
}

function parseModule(file) {
  const { text, sf } = readAst(file)
  const locals = new Map() // name -> { kind, node, line, describe }
  const aliases = new Map() // exportedName -> { localName, from }
  const imports = new Map() // localName -> { from, importedName }
  const starExports = []

  for (const stmt of sf.statements) {
    const isExport = stmt.modifiers?.some((m) => m.kind === ts.SyntaxKind.ExportKeyword)
    if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier)) {
      const from = stmt.moduleSpecifier.text
      const b = stmt.importClause?.namedBindings
      if (b && ts.isNamedImports(b)) {
        for (const el of b.elements) {
          imports.set(el.name.text, { from, importedName: el.propertyName ? el.propertyName.text : el.name.text })
        }
      }
      if (stmt.importClause?.name) {
        imports.set(stmt.importClause.name.text, { from, importedName: 'default' })
      }
      continue
    }
    if (ts.isExportDeclaration(stmt)) {
      const from = stmt.moduleSpecifier && ts.isStringLiteral(stmt.moduleSpecifier) ? stmt.moduleSpecifier.text : null
      if (stmt.exportClause && ts.isNamedExports(stmt.exportClause)) {
        for (const el of stmt.exportClause.elements) {
          aliases.set(el.name.text, { localName: el.propertyName ? el.propertyName.text : el.name.text, from })
        }
      } else if (!stmt.exportClause && from) {
        starExports.push(from)
      }
      continue
    }
    if (!isExport) continue
    if (ts.isFunctionDeclaration(stmt) && stmt.name) {
      locals.set(stmt.name.text, { kind: 'function', node: stmt, line: pos(sf, stmt) })
    } else if (ts.isVariableStatement(stmt)) {
      for (const decl of stmt.declarationList.declarations) {
        if (!ts.isIdentifier(decl.name)) continue
        const init = decl.initializer && unwrap(decl.initializer)
        const isFn = init && (ts.isArrowFunction(init) || ts.isFunctionExpression(init) || ts.isIdentifier(init))
        locals.set(decl.name.text, {
          kind: isFn ? 'function' : 'value',
          node: decl,
          line: pos(sf, decl),
        })
      }
    } else if (ts.isInterfaceDeclaration(stmt) || ts.isTypeAliasDeclaration(stmt) || ts.isEnumDeclaration(stmt) || ts.isClassDeclaration(stmt)) {
      locals.set(stmt.name.text, { kind: 'type', node: stmt, line: pos(sf, stmt) })
    }
  }

  return { file, text, sf, locals, aliases, imports, starExports }
}

function resolveModuleKey(target, modules) {
  const normalized = path.normalize(target).replace(/\.(ts|js)$/, '')
  for (const candidate of [normalized, `${normalized}.ts`, `${normalized}.js`, `${normalized}/index.ts`, `${normalized}/index.js`]) {
    if (modules.has(candidate)) return candidate
  }
  return null
}

/** 解析模块的完整导出表（含 re-export 与 export *） */
function buildExportMap(modulePath, modules, seen = new Set()) {
  if (seen.has(modulePath)) return new Map()
  seen.add(modulePath)
  const mod = modules.get(modulePath)
  if (!mod) return new Map()
  const result = new Map()

  for (const name of mod.starExports) {
    const raw = path.normalize(path.join(path.dirname(modulePath), name))
    const target = resolveModuleKey(raw, modules)
    if (!target) continue
    for (const [k, v] of buildExportMap(target, modules, new Set(seen))) {
      if (!result.has(k)) result.set(k, v)
    }
  }
  for (const [name, info] of mod.locals) {
    result.set(name, {
      name,
      module: modulePath,
      line: info.line,
      kind: info.kind,
      node: info.node,
      sf: mod.sf,
      via: null,
    })
  }
  for (const [exportedName, info] of mod.aliases) {
    if (info.from) {
      const target = resolveModuleKey(path.join(path.dirname(modulePath), info.from), modules)
      const targetMap = target ? buildExportMap(target, modules, new Set(seen)) : new Map()
      const found = targetMap.get(info.localName)
      if (found) result.set(exportedName, { ...found, name: exportedName, via: `${modulePath} -> ${target}` })
    } else if (mod.locals.has(info.localName)) {
      const local = mod.locals.get(info.localName)
      result.set(exportedName, { ...local, name: exportedName, via: modulePath })
    } else if (mod.imports.has(info.localName)) {
      const imp = mod.imports.get(info.localName)
      const target = resolveModuleKey(path.join(path.dirname(modulePath), imp.from), modules)
      const targetMap = target ? buildExportMap(target, modules, new Set(seen)) : new Map()
      const found = targetMap.get(imp.importedName)
      if (found) result.set(exportedName, { ...found, name: exportedName, via: `${modulePath} -> ${target}` })
    }
  }
  return result
}

function loadSide(root) {
  const apiDir = path.join(root, 'src/api')
  const files = walkFiles(apiDir, (f) => /\.(ts|js)$/.test(f))
  const modules = new Map()
  for (const file of files) {
    const rel = path.relative(apiDir, file).replace(/\\/g, '/').replace(/\.(ts|js)$/, '')
    modules.set(rel, parseModule(file))
  }
  return { root, apiDir, files, modules }
}

function compareCalls(vCalls, rCalls) {
  const issues = []
  if (vCalls.length !== rCalls.length) {
    issues.push(`HTTP调用数不一致: Vue=${vCalls.length} React=${rCalls.length}`)
  }
  const max = Math.max(vCalls.length, rCalls.length)
  for (let i = 0; i < max; i++) {
    const v = vCalls[i]
    const r = rCalls[i]
    if (!v || !r) {
      issues.push(`第${i + 1}处调用缺失 (${v ? 'React' : 'Vue'}侧)`)
      continue
    }
    if (v.method !== r.method) issues.push(`HTTP方法不一致: ${v.method} vs ${r.method}`)
    if (v.url !== r.url) issues.push(`URL不一致: ${v.url} vs ${r.url}`)
    if (JSON.stringify(v.shape) !== JSON.stringify(r.shape)) {
      issues.push(`请求参数形态不一致: Vue=${JSON.stringify(v.shape)} React=${JSON.stringify(r.shape)}`)
    }
  }
  return issues
}

function compareFlags(vFlags, rFlags) {
  const issues = []
  for (const key of Object.keys(vFlags)) {
    if (vFlags[key] !== rFlags[key]) issues.push(`响应/异常处理特征 ${key} 不一致: Vue=${vFlags[key]} React=${rFlags[key]}`)
  }
  return issues
}

/** 扫描页面/组件中的 API 调用点 */
function scanCallSites(root, reactExportMaps) {
  const srcDir = path.join(root, 'src')
  const files = walkFiles(srcDir, (f) => /\.(ts|tsx)$/.test(f))
  const stats = {
    files: 0,
    apiImports: 0,
    callSites: 0,
    badImports: [],
    responsePatterns: {
      rawEnvelopeCodeCheck: 0,
      rawAxiosResponseCodeCheck: 0,
      toastInCatch: 0,
    },
  }
  for (const file of files) {
    const rel = path.relative(srcDir, file).replace(/\\/g, '/')
    if (rel.startsWith('api/')) continue
    const { text, sf } = readAst(file)
    stats.files++
    stats.responsePatterns.rawEnvelopeCodeCheck += (text.match(/\b(?:res|response|data)\.code\s*===\s*(?:0|200)\b/g) || []).length
    stats.responsePatterns.rawAxiosResponseCodeCheck += (text.match(/\b(?:res|response)\.data\.code\s*===\s*(?:0|200)\b/g) || []).length
    let localImports = 0
    for (const stmt of sf.statements) {
      if (!ts.isImportDeclaration(stmt) || !ts.isStringLiteral(stmt.moduleSpecifier)) continue
      const spec = stmt.moduleSpecifier.text
      let target = null
      if (spec.startsWith('@/api/')) target = spec.slice('@/api/'.length)
      else if (spec.startsWith('./') || spec.startsWith('../')) {
        const resolved = path.normalize(path.join(path.dirname(rel), spec))
        if (resolved.startsWith('api/')) target = resolved.slice('api/'.length)
      }
      if (!target) continue
      target = target.replace(/\.(ts|js)$/, '')
      if (target.endsWith('/index')) target = target.slice(0, -'/index'.length)
      const exportMap = reactExportMaps.get(target)
      const bindings = stmt.importClause?.namedBindings
      if (bindings && ts.isNamedImports(bindings) && exportMap) {
        for (const el of bindings.elements) {
          localImports++
          const imported = el.propertyName ? el.propertyName.text : el.name.text
          if (!exportMap.has(imported)) {
            stats.badImports.push({ file: rel, line: pos(sf, stmt), target, name: imported })
          }
        }
      }
    }
    stats.apiImports += localImports
    // 统计 API 函数调用表达式（按已知导出名）
    const names = new Set()
    for (const stmt of sf.statements) {
      if (ts.isImportDeclaration(stmt) && ts.isStringLiteral(stmt.moduleSpecifier) && /api/.test(stmt.moduleSpecifier.text)) {
        const b = stmt.importClause?.namedBindings
        if (b && ts.isNamedImports(b)) for (const el of b.elements) names.add(el.name.text)
      }
    }
    const countCall = (n) => {
      if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && names.has(n.expression.text)) stats.callSites++
      ts.forEachChild(n, countCall)
    }
    if (names.size) countCall(sf)
    const countCatchToast = (n) => {
      if (ts.isTryStatement(n) && n.catchClause) {
        const catchText = textOf(sf, n.catchClause)
        if (/toast\.(error|warning)|ElMessage\.error|message\.error/.test(catchText)) {
          stats.responsePatterns.toastInCatch++
        }
      }
      ts.forEachChild(n, countCatchToast)
    }
    countCatchToast(sf)
  }
  return stats
}

function main() {
  const vue = loadSide(VUE_ROOT)
  const react = loadSide(REACT_ROOT)
  const vueMaps = new Map()
  const reactMaps = new Map()
  for (const [rel, mod] of vue.modules) vueMaps.set(rel, buildExportMap(rel, vue.modules))
  for (const [rel, mod] of react.modules) reactMaps.set(rel, buildExportMap(rel, react.modules))

  const findings = []
  let totalVueFns = 0
  let totalReactFns = 0
  let comparedFns = 0
  let commonModules = 0

  for (const [rel, vMod] of vue.modules) {
    const rMod = react.modules.get(rel)
    if (!rMod) continue
    commonModules++
    const vMap = vueMaps.get(rel)
    const rMap = reactMaps.get(rel)
    const vFns = new Map([...vMap].filter(([, e]) => e.kind === 'function'))
    const rFns = new Map([...rMap].filter(([, e]) => e.kind === 'function'))
    totalVueFns += vFns.size
    totalReactFns += rFns.size

    for (const [name, vExp] of vFns) {
      const rExp = rFns.get(name)
      if (!rExp) {
        findings.push({ severity: 'missing-react', module: rel, name, vueLine: vExp.line, detail: `React 缺失导出函数 ${name}` })
        continue
      }
      comparedFns++
      const vDesc = describeFunction(vExp.node, vExp.sf, vMod.locals)
      const rDesc = describeFunction(rExp.node, rExp.sf, rMod.locals)
      const issues = [
        ...compareCalls(vDesc.calls, rDesc.calls),
        ...compareFlags(vDesc.flags, rDesc.flags),
      ]
      if (issues.length) {
        findings.push({
          severity: 'mismatch',
          module: rel,
          name,
          vueLine: vExp.line,
          reactLine: rExp.line,
          vueCalls: vDesc.calls,
          reactCalls: rDesc.calls,
          vueFlags: vDesc.flags,
          reactFlags: rDesc.flags,
          issues,
        })
      }
    }
    for (const [name, rExp] of rFns) {
      if (!vFns.has(name)) {
        findings.push({ severity: 'extra-react', module: rel, name, reactLine: rExp.line, detail: `React 新增导出函数 ${name}` })
      }
    }
  }

  const callSites = scanCallSites(REACT_ROOT, reactMaps)

  const summary = {
    vueModules: vue.modules.size,
    reactModules: react.modules.size,
    commonModules,
    totalVueFns,
    totalReactFns,
    comparedFns,
    vueAllExports: [...vueMaps.values()].reduce((a, m) => a + m.size, 0),
    reactAllExports: [...reactMaps.values()].reduce((a, m) => a + m.size, 0),
    findings,
    callSites,
  }

  if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(summary, null, 2))

  const counts = findings.reduce((acc, f) => {
    const key = f.severity === 'mismatch' ? (f.issues[0]?.split(':')[0] || 'mismatch') : f.severity
    acc[key] = (acc[key] || 0) + 1
    return acc
  }, {})

  console.log('=== API 一致性审计结果 ===')
  console.log(`Vue 模块 ${summary.vueModules} / React 模块 ${summary.reactModules} / 共同模块 ${summary.commonModules}`)
  console.log(`Vue 导出函数 ${summary.totalVueFns} / React 导出函数 ${summary.totalReactFns} / 逐项比对 ${summary.comparedFns}`)
  console.log(`Vue 全部导出 ${summary.vueAllExports} / React 全部导出 ${summary.reactAllExports}`)
  console.log(`页面扫描 ${callSites.files} 文件, ${callSites.apiImports} 个具名 API 导入, ${callSites.callSites} 处直接调用, ${callSites.badImports.length} 处无效导入`)
  console.log(`页面响应解包模式（Vue 页面沿用，需配合后端信封）: 信封 code 判断 ${callSites.responsePatterns.rawEnvelopeCodeCheck} 处, AxiosResponse.data.code 判断 ${callSites.responsePatterns.rawAxiosResponseCodeCheck} 处`)
  console.log('问题分类:', JSON.stringify(counts))
  const blocking = findings.filter((f) => f.severity === 'mismatch' || f.severity === 'missing-react').length + callSites.badImports.length
  if (blocking > 0) {
    console.error(`审计未通过：${blocking} 项阻塞问题`)
    process.exitCode = 1
  }
  if (verbose) {
    for (const f of findings) {
      if (f.severity === 'mismatch') {
        console.log(`[MISMATCH] ${f.module}:${f.reactLine} ${f.name} (Vue:${f.vueLine}) :: ${f.issues.join(' | ')}`)
      } else {
        console.log(`[${f.severity.toUpperCase()}] ${f.module}:${f.vueLine || f.reactLine} ${f.name} :: ${f.detail}`)
      }
    }
    for (const b of callSites.badImports) {
      console.log(`[BAD_IMPORT] ${b.file}:${b.line} ${b.target}#${b.name}`)
    }
  }
  return summary
}

main()
