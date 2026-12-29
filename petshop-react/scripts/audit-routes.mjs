#!/usr/bin/env node
/**
 * 路由迁移全量审计脚本：
 * 1. 通过 esbuild 加载 Vue 与 React 两侧的全部路由记录（不依赖浏览器环境）
 * 2. 逐条比对 path / name / redirect / component / meta / 父子嵌套 / 动态参数
 * 3. 校验 views.ts 映射、lazy 目标文件是否存在、redirect 链、重复 name/path、不可达路由
 * 4. 静态 resolve 冒烟：为每条动态路由填充参数，执行 resolveRoute 语义与权限判定
 *
 * 用法：node scripts/audit-routes.mjs [--json]
 */
import { build } from 'esbuild'
import { matchRoutes } from 'react-router-dom'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const HERE = path.dirname(fileURLToPath(import.meta.url))
const REACT_ROOT = path.resolve(HERE, '..')
const VUE_ROOT = path.resolve(REACT_ROOT, '../petshop-vue')
const VUE_ROUTER = path.join(VUE_ROOT, 'src/router/index.ts')
const REACT_ROOT_ROUTES = path.join(REACT_ROOT, 'src/router/root.ts')
const REACT_VIEWS = path.join(REACT_ROOT, 'src/router/views.ts')
const REACT_ADAPTER = path.join(REACT_ROOT, 'src/router/adapter.tsx')

const AS_JSON = process.argv.includes('--json')

async function bundleToDataUrl(entry, plugins = [], extra = {}) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    format: 'esm',
    platform: 'node',
    write: false,
    plugins,
    logLevel: 'silent',
    ...extra,
  })
  const code = result.outputFiles[0].text
  return `data:text/javascript;base64,${Buffer.from(code).toString('base64')}`
}

/** Vue 侧把动态 import 转为视图路径字符串，并桩掉 vue-router 以提取 routes 数组 */
const vueLoadPlugin = {
  name: 'vue-route-loader',
  setup(b) {
    b.onLoad({ filter: /\.ts$/ }, async (args) => {
      if (!args.path.startsWith(path.join(VUE_ROOT, 'src/router'))) return undefined
      let source = fs.readFileSync(args.path, 'utf8')
      source = source.replace(/(\(\)\s*=>\s*)import\((['"])([^'"]+)\2\)/g, (_, _prefix, _q, target) =>
        JSON.stringify(target)
      )
      return { contents: source, loader: 'ts' }
    })
    b.onResolve({ filter: /^vue-router$/ }, () => ({ path: 'vue-router', namespace: 'stub' }))
    b.onLoad({ filter: /.*/, namespace: 'stub' }, () => ({
      contents: `export const createRouter = (opts) => ({ routes: opts.routes, beforeEach() {} }); export const createWebHistory = () => '';`,
      loader: 'js',
    }))
  },
}

const vueRoutes = (
  await import(
    await bundleToDataUrl(VUE_ROUTER, [vueLoadPlugin], {
      define: { 'import.meta.env.BASE_URL': '"/"' },
    })
  )
).default.routes
const reactRootRoutes = (await import(await bundleToDataUrl(REACT_ROOT_ROUTES))).rootRoutes

/** 规范化视图路径：Vue 使用 @/views 或 ../views，React 统一成 views/... */
function normView(v) {
  if (!v) return undefined
  return String(v).replace(/^@\//, '').replace(/^\.\.\//, '').replace(/^\.\//, '').replace(/^views\//, '')
}

/** 将带可选参数的路径模式转为可比较的规范形式（去掉 :id? 及末尾斜杠） */
function normalizePattern(p) {
  return String(p)
    .replace(/\/:([A-Za-z0-9_]+)\?/g, '')
    .replace(/:[A-Za-z0-9_]+/g, ':param')
    .replace(/\/{2,}/g, '/')
    .replace(/\/$/, '') || '/'
}

function joinPath(parent, child) {
  if (!child) return parent || '/'
  if (child.startsWith('/')) return child
  const base = parent.replace(/\/$/, '')
  return `${base}/${child}`.replace(/\/{2,}/g, '/')
}

function flatten(records, parent = '', chain = []) {
  const out = []
  for (const r of records) {
    const full = joinPath(parent, r.path)
    out.push({
      path: r.path,
      full,
      name: r.name,
      redirect: r.redirect,
      component: r.component,
      view: normView(r.component),
      meta: r.meta ?? {},
      parentChain: [...chain],
      childrenCount: r.children?.length ?? 0,
      record: r,
    })
    if (r.children) out.push(...flatten(r.children, full, [...chain, full]))
  }
  return out
}

const vueFlat = flatten(vueRoutes)
const reactFlat = flatten(reactRootRoutes)

const issues = []
const addIssue = (category, severity, message, detail = {}) =>
  issues.push({ category, severity, message, ...detail })

// ---------- 1. 结构/字段逐条比对 ----------
const vueByKey = new Map()
const reactByKey = new Map()
for (const [list, side] of [[vueFlat, 'Vue'], [reactFlat, 'React']]) {
  const seen = new Map()
  for (const item of list) {
    const key = `${item.full}::${item.name ?? ''}`
    if (seen.has(key)) {
      // 布局父路由 path='/user' 与空路径 index 子路由 path='' 共享 full path，属 Vue Router 合法写法
      if (item.name || seen.get(key).name) {
        addIssue(`${side.toLowerCase()}-duplicate`, 'error', `${side} 侧重复 full+name: ${key}`)
      }
    } else seen.set(key, item)
  }
}
for (const item of vueFlat) vueByKey.set(`${item.full}::${item.name ?? ''}`, item)
for (const item of reactFlat) reactByKey.set(`${item.full}::${item.name ?? ''}`, item)

const vueByName = new Map()
const reactByName = new Map()
for (const [map, target, side] of [
  [vueFlat, vueByName, 'Vue'],
  [reactFlat, reactByName, 'React'],
]) {
  for (const item of map) {
    if (!item.name) continue
    if (target.has(item.name)) {
      addIssue(`${side.toLowerCase()}-duplicate-name`, 'error', `${side} 侧重复 name: ${item.name}`, {
        name: item.name,
        paths: [target.get(item.name).full, item.full],
      })
    } else target.set(item.name, item)
  }
}

// 按 Vue 顺序逐条比对
for (let i = 0; i < Math.max(vueFlat.length, reactFlat.length); i++) {
  const v = vueFlat[i]
  const r = reactFlat[i]
  if (!v) {
    addIssue('extra-react-route', 'error', `React 多出路由: ${r.full} name=${r.name ?? '-'}`)
    continue
  }
  if (!r) {
    addIssue('missing-react-route', 'error', `React 缺失路由: ${v.full} name=${v.name ?? '-'}`)
    continue
  }
  const fields = ['path', 'full', 'name', 'redirect', 'view', 'childrenCount']
  for (const f of fields) {
    if (v[f] !== r[f]) {
      addIssue('field-diff', 'error', `路由 #${i} ${f} 不一致: Vue=${v[f]} | React=${r[f]}`, {
        path: v.full,
        name: v.name,
        field: f,
        vue: v[f],
        react: r[f],
      })
    }
  }
  if (JSON.stringify(v.meta) !== JSON.stringify(r.meta)) {
    addIssue('meta-diff', 'error', `路由 #${i} meta 不一致: ${v.full}`, {
      name: v.name,
      vue: v.meta,
      react: r.meta,
    })
  }
  if (JSON.stringify(v.parentChain) !== JSON.stringify(r.parentChain)) {
    addIssue('parent-diff', 'error', `路由 #${i} 父子链不一致: ${v.full}`, {
      name: v.name,
      vue: v.parentChain,
      react: r.parentChain,
    })
  }
}
for (const [name, v] of vueByName) {
  const r = reactByName.get(name)
  if (!r) addIssue('missing-named-route', 'error', `React 缺失命名路由: ${name} (${v.full})`)
}
for (const [name, r] of reactByName) {
  const v = vueByName.get(name)
  if (!v) addIssue('extra-named-route', 'error', `React 多出命名路由: ${name} (${r.full})`)
}

// ---------- 2. views.ts 映射与 lazy 目标文件 ----------
const viewsSource = fs.readFileSync(REACT_VIEWS, 'utf8')
const viewEntries = new Map()
const viewLine = new Map()
const lines = viewsSource.split('\n')
lines.forEach((line, idx) => {
  const m = line.match(/^\s*['"]([^'"]+)['"]\s*:\s*lazy\(\(\)\s*=>\s*import\(\s*['"]([^'"]+)['"]\s*\)\s*\),?/)
  if (m) {
    viewEntries.set(m[1], m[2])
    viewLine.set(m[1], idx + 1)
  }
})

const usedViews = new Set()
for (const item of reactFlat) if (item.component) usedViews.add(item.component)
// 同时检查 Vue 侧 component 是否都有映射
for (const item of vueFlat) if (item.component) usedViews.add(item.component)

for (const view of usedViews) {
  if (!viewEntries.has(view)) {
    addIssue('missing-view-map', 'error', `views.ts 缺少映射: ${view}`)
    continue
  }
  const target = viewEntries.get(view)
  const resolved = target.startsWith('@/')
    ? path.join(REACT_ROOT, 'src', target.slice(2))
    : path.resolve(REACT_ROOT, 'src/router', target)
  const candidates = [resolved, `${resolved}.tsx`, `${resolved}.ts`, `${resolved}/index.tsx`, `${resolved}/index.ts`]
  const file = candidates.find((c) => fs.existsSync(c) && fs.statSync(c).isFile())
  if (!file) {
    addIssue('missing-view-file', 'error', `views.ts 映射目标不存在: ${view} -> ${target}`, {
      line: viewLine.get(view),
    })
    continue
  }
  if (!/export\s+(?:\{[^}]*\bas\s+default\b|default\b)/.test(fs.readFileSync(file, 'utf8'))) {
    addIssue('missing-view-export', 'error', `views.ts 映射目标缺少 default 导出: ${view} -> ${target}`, {
      line: viewLine.get(view),
    })
  }
}

// 映射中的无效目标（无论是否被路由使用）
for (const [view, target] of viewEntries) {
  const resolved = target.startsWith('@/')
    ? path.join(REACT_ROOT, 'src', target.slice(2))
    : path.resolve(REACT_ROOT, 'src/router', target)
  const candidates = [resolved, `${resolved}.tsx`, `${resolved}.ts`, `${resolved}/index.tsx`, `${resolved}/index.ts`]
  if (!candidates.some((c) => fs.existsSync(c) && fs.statSync(c).isFile())) {
    addIssue('unused-broken-view-map', 'warning', `views.ts 映射目标不存在: ${view} -> ${target}`, {
      line: viewLine.get(view),
    })
  }
}

// ---------- 3. redirect 链 / 自指 / 动态参数 ----------
const redirectsByFull = new Map()
for (const item of reactFlat) {
  if (item.redirect) redirectsByFull.set(normalizePattern(item.full), item.redirect)
  if (item.redirect && normalizePattern(item.redirect) === normalizePattern(item.full)) {
    const hasIndexChild = (item.record.children ?? []).some((c) => c.path === '' && c.component)
    addIssue('self-redirect', hasIndexChild ? 'warning' : 'error',
      `自指 redirect: ${item.full} -> ${item.redirect}${hasIndexChild ? '（Vue 继承，adapter 已跳过 Navigate 渲染 index 子路由）' : ''}`,
      { name: item.name })
  }
}

function fillParams(p, sample = '1') {
  return p.split('/').map((seg) => (seg.startsWith(':') ? sample : seg)).join('/')
}

for (const item of reactFlat) {
  if (!item.redirect) continue
  let target = item.redirect
  const seen = new Set([normalizePattern(item.full)])
  for (let step = 0; step < 12; step++) {
    const [pathname] = target.split(/[?#]/)
    const raw = pathname.startsWith('/') ? pathname : joinPath(item.parentChain.at(-1) || '', pathname)
    const normalized = normalizePattern(raw)
    if (seen.has(normalized)) {
      const hasIndexChild = (item.record.children ?? []).some((c) => c.path === '' && c.component)
      if (!hasIndexChild) {
        addIssue('redirect-loop', 'error', `redirect 环: ${item.full} -> ${target}`, { name: item.name })
      }
      break
    }
    seen.add(normalized)
    if (redirectsByFull.has(normalized)) {
      const next = redirectsByFull.get(normalized)
      if (normalizePattern(next) === normalized) {
        // 自指 redirect 由 adapter 渲染 index 子路由，视为有效终点
        if (!reactFlat.some((r) => r.full === normalized && r.childrenCount > 0 && (r.record.children ?? []).some((c) => c.path === '' && c.component))) {
          addIssue('unreachable-redirect', 'error', `自指 redirect 无 index 子路由: ${normalized} (来自 ${item.full})`, { name: item.name })
        }
        break
      }
      target = next
      continue
    }
    // 终止节点必须能解析到一个组件（或该路径可直接匹配某个动态/可选参数路由）
    const targetRoute = reactFlat.find((r) => {
      if (!r.component) return false
      const p = normalizePattern(r.full)
      if (p === normalized) return true
      const re = new RegExp(`^${p.replace(/:param/g, '[^/]+').replace(/\//g, '\\/')}$`)
      return re.test(normalized)
    })
    if (!targetRoute) {
      addIssue('unreachable-redirect', 'error', `redirect 目标无组件: ${item.full} -> ${target}`, { name: item.name })
    }
    break
  }
}

// 动态参数占位符：Vue/React 一致，检查命名路由 resolve 是否能填全参数
for (const item of reactFlat) {
  if (!item.name) continue
  const params = [...item.full.matchAll(/:([A-Za-z0-9_]+)(\?)?/g)]
  if (params.length === 0) continue
  const provided = Object.fromEntries(params.map((m) => [m[1], '1']))
  const resolved = fillParams(item.full, '1')
  if (resolved.includes(':')) {
    addIssue('unresolved-param', 'error', `动态参数未能填充: ${item.name} (${item.full})`)
  }
  if (item.childrenCount === 0 && !item.component && !item.redirect) {
    addIssue('empty-dynamic-route', 'error', `动态路由无组件且无 redirect: ${item.name} (${item.full})`)
  }
  void provided
}

// 重复 full path（不同 name 或无名）
const byFull = new Map()
for (const item of reactFlat) {
  const key = item.full.replace(/:[^/]+/g, ':param')
  if (!byFull.has(key)) byFull.set(key, [])
  byFull.get(key).push(item)
}
for (const [key, list] of byFull) {
  const named = list.filter((i) => i.name)
  if (named.length > 1) {
    addIssue('duplicate-full-path', 'warning', `多条命名路由共享同一路径: ${key} -> ${named.map((i) => i.name).join(', ')}`)
  }
}

// 检查 Vue 侧绝对子路径脱离父路径的情况（React 侧需要提升）
for (const item of vueFlat) {
  const parent = item.parentChain.at(-1)
  if (!parent) continue
  if (item.path.startsWith('/') && !item.path.startsWith(`${parent.replace(/\/$/, '')}/`)) {
    addIssue('detached-child', 'warning', `Vue 绝对子路径脱离父路径: parent=${parent} child=${item.path} (${item.name ?? '-'})`)
  }
}

// ---------- 4. React Router v6 树校验（detached 子路由提升 / 无路径包装） ----------
// 桩掉 views.ts 与 LegacyView，避免把 302 个视图组件（含 CSS）全部打进审计 bundle
const adapterStubPlugin = {
  name: 'adapter-stub',
  setup(b) {
    b.onLoad({ filter: /adapter\.tsx$/ }, (args) => {
      let source = fs.readFileSync(args.path, 'utf8')
      source = source
        .replace(/import LegacyView from '\.\.\/components\/LegacyView'/, 'const LegacyView = () => null')
        .replace(/import \{ reactViewMap \} from '\.\/views'/, 'const reactViewMap = {}')
      return { contents: source, loader: 'tsx' }
    })
    b.onLoad({ filter: /views\.ts$/ }, () => ({
      contents: 'export const reactViewMap = {};',
      loader: 'ts',
    }))
    b.onLoad({ filter: /navigation\.ts$/ }, (args) => {
      const source = fs.readFileSync(args.path, 'utf8')
      return {
        contents: `${source}\nexport { collectNamedRoutes, routeNameMap } from './adapter'`,
        loader: 'ts',
      }
    })
  },
}
const adapterBundleSelf = await bundleToDataUrl(REACT_ADAPTER, [adapterStubPlugin], {
  alias: { '@': path.join(REACT_ROOT, 'src') },
})
const adapter = await import(adapterBundleSelf)
const reactTree = adapter.toReactRoutes(reactRootRoutes)
adapter.collectNamedRoutes(reactRootRoutes)

function checkReactTree(nodes, parent = '', isRoot = true) {
  for (const node of nodes) {
    const full = node.path ? joinPath(parent, node.path) : parent
    if (!isRoot && node.path?.startsWith('/')) {
      const parentPrefix = parent.replace(/\/$/, '')
      if (!node.path.startsWith(`${parentPrefix}/`)) {
        addIssue('react-absolute-child', 'error', `React Router v6 非法绝对子路径: parent=${parent} child=${node.path}`)
      }
    }
    if (node.children) checkReactTree(node.children, full, false)
  }
}
checkReactTree(reactTree, '', true)

// 用 React Router v6 的 matchRoutes 对每条路由做可达性冒烟（含动态参数填充）
let matchCount = 0
for (const item of reactFlat) {
  if (!item.component && !item.redirect) continue
  const sample = item.full
    .split('/')
    .map((seg) => (seg.startsWith(':') ? (seg.endsWith('?') ? '' : '1') : seg))
    .filter((seg, idx, arr) => seg !== '' || idx === 0 || idx === arr.length - 1)
    .join('/')
  const matched = matchRoutes(reactTree, sample || '/')
  if (!matched || matched.length === 0) {
    addIssue('unreachable-route', 'error', `React Router 树无法匹配: ${item.full} (${item.name ?? '-'})`)
    continue
  }
  const leaf = matched.at(-1)
  const expected = item.name || ''
  const actual = leaf.route.handle?.name || ''
  if (expected && actual && expected !== actual) {
    const selfRedirect = normalizePattern(item.record.redirect || '') === normalizePattern(item.full)
    const matchedAncestor = matched.some((m) => m.route.handle?.name === expected)
    if (!(selfRedirect && matchedAncestor)) {
      addIssue('match-name-diff', 'error', `matchRoutes 命中错误路由: ${sample} 期望=${expected} 实际=${actual}`)
    }
  }
  matchCount++
}

// 校验 routeNameMap 覆盖全部 Vue 命名路由
const nameMap = adapter.routeNameMap
for (const [name, v] of vueByName) {
  const info = nameMap.get(name)
  if (!info) {
    addIssue('missing-route-name-map', 'error', `routeNameMap 缺失: ${name}`)
  } else if (info.path !== v.full) {
    addIssue('route-name-map-path-diff', 'error', `routeNameMap 路径不符: ${name}: ${info.path} vs ${v.full}`)
  }
}

// ---------- 5. resolveRoute 冒烟（含动态参数、query、hash） ----------
const navigationBundle = await bundleToDataUrl(
  path.join(REACT_ROOT, 'src/router/navigation.ts'),
  [adapterStubPlugin],
  { alias: { '@': path.join(REACT_ROOT, 'src') } }
)
const nav = await import(navigationBundle)
nav.collectNamedRoutes(reactRootRoutes)
const { resolveRoute } = nav
let resolveCount = 0
for (const [name, v] of vueByName) {
  try {
    const params = Object.fromEntries([...v.full.matchAll(/:([A-Za-z0-9_]+)(\?)?/g)].map((m) => [m[1], '42']))
    const resolved = resolveRoute(name, params, { page: 2, q: 'a b' })
    resolveCount++
    if (!resolved.pathname.startsWith('/')) {
      addIssue('resolve-bad-path', 'error', `resolveRoute 生成非绝对路径: ${name} -> ${resolved.pathname}`)
    }
    if (resolved.pathname.includes(':')) {
      addIssue('resolve-param-left', 'error', `resolveRoute 参数未替换: ${name} -> ${resolved.pathname}`)
    }
  } catch (e) {
    addIssue('resolve-error', 'error', `resolveRoute 失败: ${name} -> ${e.message}`, { path: v.full })
  }
}

const summary = {
  vueTotal: vueFlat.length,
  reactTotal: reactFlat.length,
  vueNamed: vueByName.size,
  reactNamed: reactByName.size,
  vueDynamic: vueFlat.filter((i) => i.full.includes(':')).length,
  reactDynamic: reactFlat.filter((i) => i.full.includes(':')).length,
  vueRedirects: vueFlat.filter((i) => i.redirect).length,
  reactRedirects: reactFlat.filter((i) => i.redirect).length,
  viewMapKeys: viewEntries.size,
  usedViews: usedViews.size,
  resolveSmoke: resolveCount,
  matchSmoke: matchCount,
  reactTreeTopLevel: reactTree.length,
  errors: issues.filter((i) => i.severity === 'error').length,
  warnings: issues.filter((i) => i.severity === 'warning').length,
}

if (AS_JSON) {
  console.log(JSON.stringify({ summary, issues }, null, 2))
} else {
  console.log('=== 路由审计摘要 ===')
  console.log(JSON.stringify(summary, null, 2))
  console.log(`\n=== 问题列表 (${issues.length}) ===`)
  issues.forEach((i, idx) => {
    console.log(`${idx + 1}. [${i.severity}] [${i.category}] ${i.message}`)
  })
}

process.exitCode = issues.some((i) => i.severity === 'error') ? 1 : 0
