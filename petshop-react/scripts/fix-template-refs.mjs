/**
 * 模板 ref 丢失修复补丁脚本。
 *
 * 背景：migrate-vue-sfc.mjs 早期版本转换 <template> 时丢弃了 ref="xxx" 静态属性，
 * 导致图表/表单/上传等模板 ref 永远为空。生成器已修复；但直接全量重新生成会混入
 * 后处理脚本的非幂等改动（见 BUILD_FIX_REPORT_2026-12-30），因此本脚本只做外科手术：
 *
 *   1. 校验：双侧剥除 ref 属性、vSlot 作用域参数掩码、标签空格归一后必须逐字节一致，
 *      确保本次替换只增删 ref 绑定，不夹带其他差异。
 *   2. 插入：以「标签名 + 出现序号」为锚点，把新 JSX 中的 ref 绑定插入当前 JSX，
 *      当前文件的既有内容（含后处理修复）一字不动。
 *   3. setup 顶部：按需补充自动声明 ref 与 $refs 真实代理（替换历史注入的空对象桩）。
 *   4. 导入：合并 @/migration/compat 与 @/migration/compat/jsx 所需辅助导入。
 *   5. defineExpose 组件升级为 forwardRef（仅当 script 含 defineExpose）。
 *
 * 用法：node scripts/fix-template-refs.mjs [--check] [--only <glob-substring>]
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { generateComponent } from './migrate-vue-sfc.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const repo = path.resolve(root, '..')
const vueRoot = path.join(repo, 'petshop-vue/src')
const reactRoot = path.join(repo, 'petshop-react/src')

const args = process.argv.slice(2)
const check = args.includes('--check')
const onlyIdx = args.indexOf('--only')
const only = onlyIdx >= 0 ? args[onlyIdx + 1] : null

const JSX_START = 'return { __jsx: () => ('
const SETUP_START = 'useCompatSetup(() => {'

function extractBlock(content, startMarker, endMarker) {
  const count = content.split(startMarker).length - 1
  if (count !== 1) return null
  const startIdx = content.indexOf(startMarker)
  const bodyStart = startIdx + startMarker.length
  const endIdx = content.indexOf(endMarker, bodyStart)
  if (endIdx < 0) return null
  return content.slice(bodyStart, endIdx)
}

/** 平衡括号扫描：返回从 openEndIdx 起匹配到的闭括号位置（不含） */
function matchBrace(text, openEndIdx) {
  let depth = 1
  let i = openEndIdx
  while (i < text.length && depth > 0) {
    const c = text[i]
    if (c === '{') depth++
    else if (c === '}') depth--
    i++
  }
  return depth === 0 ? i : -1
}

/** 剥除全部 ref={...} 属性并归一化标签名后的连续空格 */
function stripRefAttrs(jsx) {
  const tokens = []
  const re = / ref=\{/g
  let m
  while ((m = re.exec(jsx))) {
    const end = matchBrace(jsx, re.lastIndex)
    if (end < 0) break
    tokens.push([m.index, end])
    re.lastIndex = m.index + 1
  }
  let out = jsx
  tokens.sort((a, b) => b[0] - a[0])
  for (const [s, e] of tokens) out = out.slice(0, s) + out.slice(e)
  return out.replace(/(<[A-Za-z][\w.]*) +/g, '$1 ')
}

/** vSlot 作用域参数掩码：vSlotX={ANY} → vSlotX={#}（当前文件与新文件的参数列表可能不同）。
 * 嵌套 vSlot 属性需迭代掩码：每次在最新文本上重新计算括号平衡；
 * 单个无法配平的属性跳过（从其 { 后继续扫描），不阻断整体。 */
function maskSlotParams(jsx) {
  let out = jsx
  const re = /vSlot\w+=\{(?!\#)/
  for (let guard = 0; guard < 500; guard++) {
    const m = re.exec(out)
    if (!m) break
    const openEnd = m.index + m[0].length
    const end = matchBrace(out, openEnd)
    if (end < 0) break
    out = out.slice(0, openEnd) + '#' + out.slice(end - 1)
  }
  return out
}

/** 提取 JSX 中所有待插入的 ref 绑定：{ anchorTag: '<Tag', refAttr: ' ref={...}' } */
function collectRefInsertions(freshJsx) {
  const insertions = []
  const re = / ref=\{/g
  let m
  while ((m = re.exec(freshJsx))) {
    const end = matchBrace(freshJsx, re.lastIndex)
    if (end < 0) break
    const tagStart = freshJsx.lastIndexOf('<', m.index)
    if (tagStart < 0) break
    const tagMatch = /^<([A-Za-z][\w.]*)/.exec(freshJsx.slice(tagStart))
    if (!tagMatch) break
    // 标签开锚点：正则边界断言（空白/>），避免 <ElForm 误匹配 <ElFormItem
    const escaped = tagMatch[1].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    const anchorRe = new RegExp(`<${escaped}(?=[\\s>/])`, 'g')
    const refAttr = freshJsx.slice(m.index, end)
    // 仅收集本次新增的 __bind 绑定；既有函数式 ref（:ref 内联箭头）当前文件已存在，跳过
    if (refAttr.includes('__bind')) {
      // k = 该标签前，同名标签出现次数（在剥除 ref + 掩码 vSlot 后的前缀上统计，顺序与当前文件一致）
      const prefixNorm = maskSlotParams(stripRefAttrs(freshJsx.slice(0, tagStart)))
      const k = countAll(prefixNorm, anchorRe)
      insertions.push({ anchorRe, refAttr, k, tagName: tagMatch[1] })
    }
    re.lastIndex = m.index + 1
  }
  return insertions
}

/** 统计正则锚点在 text 中的全部出现次数 */
function countAll(text, anchorRe) {
  const re = new RegExp(anchorRe.source, 'g')
  let count = 0
  let m
  while ((m = re.exec(text))) {
    count++
    re.lastIndex = m.index + 1
  }
  return count
}

/** 统计正则锚点在 text 中出现且位置早于 limit 的次数 */
function countBeforeRe(text, anchorRe, limit) {
  const re = new RegExp(anchorRe.source, 'g')
  let count = 0
  let m
  while ((m = re.exec(text))) {
    if (m.index >= limit) break
    count++
    re.lastIndex = m.index + 1
  }
  return count
}

/** 找 text 中第 k 次（0 起）正则锚点命中的位置 */
function findKth(text, anchorRe, k) {
  const re = new RegExp(anchorRe.source, 'g')
  let seen = 0
  let m
  while ((m = re.exec(text))) {
    if (seen === k) return m.index
    seen++
    re.lastIndex = m.index + 1
  }
  return -1
}

function collectVueFiles() {
  const files = []
  // 静态 ref / 对象式动态 ref / 函数式动态 ref（:ref 内联箭头）
  const refInTemplate = /(?<![:\w])ref="[A-Za-z_$][\w$]*"|:ref="[^"]+"/
  function collect(dir) {
    if (!fs.existsSync(dir)) return
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) collect(full)
      else if (entry.name.endsWith('.vue')) {
        const content = fs.readFileSync(full, 'utf8')
        const tpl = content.split('<template>')[1] || ''
        if (refInTemplate.test(tpl)) files.push(full)
      }
    }
  }
  collect(path.join(vueRoot, 'views'))
  collect(path.join(vueRoot, 'components'))
  return files
}

const results = { patched: [], skipped: [], failed: [], unchanged: [] }

for (const vueFile of collectVueFiles()) {
  const rel = path.relative(vueRoot, vueFile).replace(/\\/g, '/')
  if (only && !rel.includes(only)) continue
  const targetTsx = path.join(reactRoot, 'migrated', rel.replace(/\.vue$/, '.tsx'))
  if (!fs.existsSync(targetTsx)) {
    results.failed.push({ rel, reason: '目标 tsx 不存在' })
    continue
  }
  try {
    const current = fs.readFileSync(targetTsx, 'utf8')
    const currentJsx = extractBlock(current, JSX_START, '\n    ) }')
    if (currentJsx === null) {
      results.failed.push({ rel, reason: '无法定位当前 JSX 块' })
      continue
    }

    const fresh = generateComponent(vueFile, rel)
    const freshJsx = extractBlock(fresh.tsx, JSX_START, '\n    ) }')
    if (freshJsx === null) {
      results.failed.push({ rel, reason: '无法定位新 JSX 块' })
      continue
    }

    // ── 严格校验：剥除 ref、掩码 vSlot 参数、归一空格后必须逐字节一致 ──
    const normCurrent = maskSlotParams(stripRefAttrs(currentJsx))
    const normFresh = maskSlotParams(stripRefAttrs(freshJsx))
    if (normCurrent !== normFresh) {
      if (process.env.MIG_DEBUG === rel) {
        const n = Math.min(normCurrent.length, normFresh.length)
        for (let i = 0; i < n; i++) {
          if (normCurrent[i] !== normFresh[i]) {
            console.error(`[debug] first diff @${i}`)
            console.error(`[debug] CUR: ${JSON.stringify(normCurrent.slice(Math.max(0, i - 90), i + 90))}`)
            console.error(`[debug] FRS: ${JSON.stringify(normFresh.slice(Math.max(0, i - 90), i + 90))}`)
            break
          }
        }
        if (normCurrent.length !== normFresh.length) {
          console.error(`[debug] length CUR=${normCurrent.length} FRS=${normFresh.length}`)
          console.error(`[debug] tail CUR: ${JSON.stringify(normCurrent.slice(n, n + 150))}`)
          console.error(`[debug] tail FRS: ${JSON.stringify(normFresh.slice(n, n + 150))}`)
        }
      }
      results.skipped.push({ rel, reason: 'JSX 存在 ref/vSlot 以外的差异，需人工核对' })
      continue
    }

    const insertions = collectRefInsertions(freshJsx)

    // ── 锚点插入：把每个 ref 绑定插入当前 JSX（当前内容一字不动） ──
    let updatedJsx = currentJsx
    // 按位置倒序处理插入，避免偏移互相影响
    const sorted = [...insertions].sort((a, b) => b.pos - a.pos)
    const applied = []
    for (const ins of sorted) {
      const idx = findKth(updatedJsx, ins.anchorRe, ins.k)
      if (idx < 0) {
        if (process.env.MIG_DEBUG) {
          const probe = new RegExp(ins.anchorRe.source, 'g')
          const inCur = (updatedJsx.match(probe) || []).length
          console.error(`[debug] anchor ${ins.anchorRe.source} k=${ins.k} inCur=${inCur}`)
        }
        throw new Error(`锚点未命中: ${ins.anchorRe.source}`)
      }
      // 插入点 = 标签名之后（含 '<'），ref 作为第一个属性
      const insertAt = idx + 1 + ins.tagName.length
      updatedJsx = updatedJsx.slice(0, insertAt) + ins.refAttr + updatedJsx.slice(insertAt)
      applied.push(ins.refAttr.trim())
    }

    let needsFnRefSetup = false
    // ── 动态函数 ref 稳定化：内联箭头 ref 改为 __compatFnRef 缓存形式 ──
    {
      const tokens = []
      const scanRe = / ref=\{\(?([\w$]+)?\)?\s*=>/g
      let sm
      while ((sm = scanRe.exec(updatedJsx))) {
        const braceOpen = updatedJsx.indexOf('{', sm.index)
        const end = matchBrace(updatedJsx, braceOpen + 1)
        if (end < 0) break
        tokens.push([sm.index, end, sm[1] || 'el'])
        scanRe.lastIndex = sm.index + 1
      }
      if (tokens.length) {
        let siteIdx = 0
        for (const [s, e, param] of tokens.reverse()) {
          // body 为完整箭头函数文本（含 => 与函数体）
          const body = updatedJsx.slice(s + 6, e - 1)
          const siteId = `dref${siteIdx++}`
          const idxVarMatch = /_\$\{(\w+)\}/.exec(body)
          const idxVar = idxVarMatch ? idxVarMatch[1] : null
          const cacheKey = idxVar ? `'${siteId}_' + ${idxVar}` : `'${siteId}'`
          const replacement = ` ref={__compatFnRef(__compatFnRefs, ${cacheKey}, ${body.trim()})}`
          updatedJsx = updatedJsx.slice(0, s) + replacement + updatedJsx.slice(e)
        }
        needsFnRefSetup = true
      }
    }

    if (!insertions.length && !needsFnRefSetup) {
      results.unchanged.push(rel)
      continue
    }

    if (check) {
      results.patched.push({ rel, mode: 'check-only', refsToAdd: insertions.length })
      continue
    }

    let updated = current.slice(0, current.indexOf(JSX_START) + JSX_START.length)
      + updatedJsx
      + current.slice(current.indexOf('\n    ) }', current.indexOf(JSX_START) + JSX_START.length))

    // ── setup 顶部：自动声明 ref + $refs 真实代理（幂等：已存在则跳过） ──
    const freshSetup = extractBlock(fresh.tsx, SETUP_START, `\n    return { __jsx:`) || ''
    const freshPreLines = freshSetup
      .split('\n')
      .filter((l) => l.includes('自动声明：模板 ref') || l.trim().startsWith('const $refs = __compatRefs('))
      .filter((l) => {
        const declName = /const ([\w$]+) = ref<any>\(null\)/.exec(l)?.[1]
        if (declName && updated.includes(`const ${declName} = ref<any>(null)`)) return false
        if (l.trim().startsWith('const $refs = __compatRefs(') && updated.includes('__compatRefs(')) return false
        return true
      })
    if (freshPreLines.length) {
      const setupMarker = 'useCompatSetup(() => {\n'
      const sIdx = updated.indexOf(setupMarker)
      if (sIdx < 0) throw new Error('无法定位 setup 起点')
      const insertAt = sIdx + setupMarker.length
      updated = updated.slice(0, insertAt) + freshPreLines.join('\n') + '\n' + updated.slice(insertAt)
    }
    // 替换历史后处理脚本注入的 $refs 空对象桩（若仍在）
    updated = updated.replace('const $refs = {}', '/* $refs 已由模板 ref 补丁提供真实实现 */')

    // ── 合并 @/migration/compat 导入 ──
    const freshImportLine = fresh.tsx.split('\n').find((l) => l.includes("from '@/migration/compat'") && l.includes('useCompatSetup'))
    const currentImportRe = /import \{([^}]+)\} from '@\/migration\/compat'/
    const currentImportMatch = updated.match(currentImportRe)
    if (freshImportLine && currentImportMatch) {
      const freshSpecs = freshImportLine.match(/import \{([^}]+)\}/)[1].split(',').map((s) => s.trim()).filter(Boolean)
      const currentSpecs = currentImportMatch[1].split(',').map((s) => s.trim()).filter(Boolean)
      const merged = [...new Set([...currentSpecs, ...freshSpecs])].sort()
      updated = updated.replace(currentImportRe, `import { ${merged.join(', ')} } from '@/migration/compat'`)
    }

    // ── defineExpose 组件升级为 forwardRef ──
    if (fresh.tsx.includes('React.forwardRef(function') && !updated.includes('React.forwardRef(function')) {
      const nameMatch = updated.match(/export default function (\w+)\(\) \{/)
      if (nameMatch) {
        const name = nameMatch[1]
        updated = updated.replace(
          `export default function ${name}() {`,
          `export default React.forwardRef(function ${name}(_props, __exposeRef) {`
        )
        updated = updated.replace(
          `  return __vm.__jsx()\n}`,
          `  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])\n  return __vm.__jsx()\n})`
        )
        updated = updated.replace(/defineExpose\(\s*\{([^{}]*)\}\s*\)/g, (full, inner) => {
          const entries = inner.split(',').map((s) => s.trim()).filter(Boolean)
          const rewritten = entries.map((entry) => /^[A-Za-z_$][\w$]*$/.test(entry) ? `get ${entry}() { return ${entry} }` : entry)
          return `defineExpose({ ${rewritten.join(', ')} })`
        })
      } else {
        results.skipped.push({ rel: rel + ' (forwardRef)', reason: '无法定位组件声明' })
      }
    }

    if (needsFnRefSetup) {
      const setupMarker = 'useCompatSetup(() => {\n'
      const sIdx = updated.indexOf(setupMarker)
      if (sIdx >= 0 && !updated.includes('const __compatFnRefs = new Map()')) {
        const insertAt = sIdx + setupMarker.length
        updated = updated.slice(0, insertAt) + 'const __compatFnRefs = new Map()\n' + updated.slice(insertAt)
      }
      const compatImportRe = /import \{([^}]+)\} from '@\/migration\/compat'/
      const m3 = updated.match(compatImportRe)
      if (m3 && !m3[1].includes('__compatFnRef')) {
        const specs = m3[1].split(',').map((x) => x.trim()).filter(Boolean)
        specs.push('__compatFnRef')
        updated = updated.replace(compatImportRe, `import { ${[...new Set(specs)].sort().join(', ')} } from '@/migration/compat'`)
      }
    }

    // ── 合并 @/migration/compat/jsx 导入（SlotCompat 等） ──
    const freshJsxImport = fresh.tsx.split('\n').find((l) => l.includes("from '@/migration/compat/jsx'"))
    if (freshJsxImport) {
      const jsxSpecs = freshJsxImport.match(/import \{([^}]+)\}/)[1].split(',').map((s) => s.trim()).filter(Boolean)
      const jsxImportRe = /import \{([^}]+)\} from '@\/migration\/compat\/jsx'/
      const m2 = updated.match(jsxImportRe)
      if (m2) {
        const merged = [...new Set([...m2[1].split(',').map((s) => s.trim()).filter(Boolean), ...jsxSpecs])].sort()
        updated = updated.replace(jsxImportRe, `import { ${merged.join(', ')} } from '@/migration/compat/jsx'`)
      } else {
        const anchorImport = `import { useCompatSetup` 
        const at = updated.indexOf(anchorImport)
        const lineEnd = updated.indexOf('\n', at)
        updated = updated.slice(0, lineEnd + 1) + freshJsxImport + '\n' + updated.slice(lineEnd + 1)
      }
    }

    fs.writeFileSync(targetTsx, updated)
    results.patched.push({ rel, refsAdded: applied.length })
  } catch (error) {
    results.failed.push({ rel, reason: error.message })
  }
}

console.log(JSON.stringify({
  patched: results.patched.length,
  unchanged: results.unchanged.length,
  skipped: results.skipped.length,
  failed: results.failed.length,
  details: {
    skipped: results.skipped,
    failed: results.failed,
    patchedFiles: check ? results.patched : undefined,
  },
}, null, 2))
