/**
 * 转换后处理：将 Vue 专属包导入改写为 React 兼容层，并修复解构别名。
 * 在 migrate-vue-sfc.mjs 之后运行。
 */
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const reactRoot = path.resolve(__dirname, '..')
const dir = path.join(reactRoot, 'src/migrated')

function walk(d) {
  let out = []
  for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
    const full = path.join(d, entry.name)
    if (entry.isDirectory()) out = out.concat(walk(full))
    else if (full.endsWith('.tsx')) out.push(full)
  }
  return out
}

function fixDestructureAliases(body, obj) {
  const parts = []
  let depth = 0
  let cur = ''
  for (const ch of body) {
    if (ch === '<' || ch === '(') depth++
    if (ch === '>' || ch === ')') depth--
    if (ch === ',' && depth === 0) { parts.push(cur); cur = '' } else cur += ch
  }
  parts.push(cur)
  const out = parts.map((part) => {
    const trimmed = part.trim()
    const match = trimmed.match(/^(\w+)\s+as\s+(\w+)$/)
    return match ? `${match[1]}: ${match[2]}` : trimmed
  }).filter(Boolean)
  return `const { ${out.join(', ')} } = ${obj}`
}

let changed = 0
for (const file of walk(dir)) {
  let s = fs.readFileSync(file, 'utf8')
  const orig = s

  s = s.replace(/import\s+\{([^}]+)\}\s+from\s+['"]@element-plus\/icons-vue['"]/g,
    (_, names) => fixDestructureAliases(names, 'ElementPlusIcons'))
  if (s.includes('ElementPlusIcons') && !s.includes("ElementPlusIcons } from '@/migration/compat/vue-packages'")) {
    s = s.replace("import { useCompatSetup } from '@/migration/compat'",
      "import { useCompatSetup } from '@/migration/compat'\nimport { ElementPlusIcons } from '@/migration/compat/vue-packages'")
  }

  s = s.replace(/import\s+\{([^}]+)\}\s+from\s+['"]radix-vue['"]/g,
    (_, names) => fixDestructureAliases(names, 'RadixVueCompat'))
  if (s.includes('RadixVueCompat') && !s.includes("RadixVueCompat } from '@/migration/compat/vue-packages'")) {
    s = s.replace("import { useCompatSetup } from '@/migration/compat'",
      "import { useCompatSetup } from '@/migration/compat'\nimport { RadixVueCompat } from '@/migration/compat/vue-packages'")
  }

  s = s.replace(/import\s+(\w+)\s+from\s+['"]@fullcalendar\/vue3['"]/g,
    (_, local) => `import { FullCalendar as ${local} } from '@/migration/compat/vue-packages'`)
  s = s.replace(/import\s+(\w+)\s+from\s+['"]vue-echarts['"]/g,
    (_, local) => `import { VueEcharts as ${local} } from '@/migration/compat/vue-packages'`)
  s = s.replace(/import\s+\{([^}]+)\}\s+from\s+['"]@fullcalendar\/[^'"]+['"]/g,
    (full, names) => full.includes('locales') ? '' : `import { ${names.trim()} } from '@/migration/compat/vue-packages'`)
  s = s.replace(/import\s+(\w+)\s+from\s+['"]@fullcalendar\/[^'"]+['"]/g,
    (full, local) => full.includes('locales') ? '' : `const ${local} = {}`)
  s = s.replace(/from\s+['"]@\/components\/AdminCard['"]/g, "from '@/components/StatCard'")
  s = s.replace(/from\s+['"]@\/components\/MerchantCard['"]/g, "from '@/components/StatCard'")
  s = s.replace(/from\s+['"]@\/..\/..\/petshop-vue\/src\/components\//g, "from '@/migrated/components/")
  s = s.replace(/from\s+['"]@\/views\/admin\/service-categories\/tree['"]/g,
    "from '@/migrated/views/admin/service-categories/tree'")
  // ECharts 6 不再内置地图 JSON，改为运行时按需注册
  s = s.replace(/^import\s+['"]echarts\/maps\/china['"];?\s*$/gm, '')
  // 使用图标兼容层，补齐 lucide-vue-next 独有图标名
  s = s.replace(/from\s+['"]lucide-react['"]/g, "from '@/migration/compat/icons'")

  if (s !== orig) {
    fs.writeFileSync(file, s)
    changed++
  }
}
console.log('normalized files:', changed)
