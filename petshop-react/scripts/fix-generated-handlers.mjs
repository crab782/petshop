import fs from 'node:fs'
import path from 'node:path'

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else if (full.endsWith('.tsx')) out.push(full)
  }
  return out
}

const map = { open: 'onOpenChange', checked: 'onCheckedChange' }
let nested = 0
let renamed = 0
let eventRefs = 0
let noop = 0

for (const file of walk('src/migrated')) {
  let code = fs.readFileSync(file, 'utf8')
  const before = code

  code = code.replace(
    /onUpdate:(open|checked)=\{\(e\) => \{ \((\w+)(?::[^)]*)?\) => ([^}]+) \}\}/g,
    (_, kind, param, body) => {
      nested++
      return `${map[kind]}={(${param}) => { ${body} }}`
    }
  )
  code = code.replace(/onUpdate:(open|checked)=/g, (_, kind) => {
    renamed++
    return `${map[kind]}=`
  })
  code = code.replace(/\(e\) => \{ \(e\) => e\.preventDefault\(\) \}/g, () => {
    noop++
    return '(e) => { e.preventDefault() }'
  })
  eventRefs += (code.match(/\$event/g) || []).length
  code = code.replace(/\$event/g, 'e')

  if (code !== before) fs.writeFileSync(file, code)
}

console.log({ nested, renamed, eventRefs, noop })
