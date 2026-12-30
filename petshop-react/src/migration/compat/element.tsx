/* eslint-disable react-refresh/only-export-components */
/* eslint-disable @typescript-eslint/no-unused-vars */
import * as React from 'react'
import { toast } from 'sonner'
import { cn } from '@/lib/utils'

/**
 * Element Plus 组件兼容层，供批量迁移的 React 页面使用。
 * 将 Vue 模板中的 el-* 标签映射为语义等价的原生 HTML / shadcn 风格组件。
 */
type AnyProps = Record<string, any>

function splitDomProps(props: AnyProps): { dom: AnyProps; vue: AnyProps } {
  const vueKeys = new Set([
    'modelValue', 'onUpdate:modelValue', 'size', 'type', 'plain', 'round', 'circle',
    'loading', 'disabled', 'label', 'prop', 'rules', 'span', 'gutter', 'offset',
    'visible', 'title', 'width', 'top', 'destroyOnClose', 'closeOnClickModal',
    'placeholder', 'clearable', 'showPassword', 'maxlength', 'minlength', 'rows',
    'valueFormat', 'format', 'startPlaceholder', 'endPlaceholder', 'rangeSeparator',
    'data', 'border', 'stripe', 'fit', 'showHeader', 'rowKey', 'defaultExpandAll',
    'currentPage', 'pageSize', 'pageSizes', 'total', 'layout', 'background',
    'effect', 'placement', 'trigger', 'content', 'offset', 'status', 'textColor',
    'percentage', 'showText', 'duration', 'closable', 'closeText', 'showIcon',
    'columns', 'options', 'multiple', 'filterable', 'allowCreate', 'remote',
    'vSlotDefault', 'vSlotHeader', 'vSlotFooter', 'vSlotPrefix', 'vSlotSuffix',
  ])
  const dom: AnyProps = {}
  const vue: AnyProps = {}
  Object.entries(props).forEach(([key, value]) => {
    if (vueKeys.has(key) || key.startsWith('vSlot') || key.startsWith('onUpdate:')) vue[key] = value
    else dom[key] = value
  })
  return { dom, vue }
}

function toEventName(key: string): string | null {
  if (!/^on[A-Z]/.test(key)) return null
  const name = key.slice(2).toLowerCase()
  const map: Record<string, string> = { change: 'input', click: 'click', keyup: 'keyup', keydown: 'keydown', submit: 'submit', blur: 'blur', focus: 'focus' }
  return map[name] || name
}

function normalizeDomProps(dom: AnyProps): AnyProps {
  const out: AnyProps = {}
  Object.entries(dom).forEach(([key, value]) => {
    const eventName = toEventName(key)
    if (eventName && typeof value === 'function') out[`on${eventName[0].toUpperCase()}${eventName.slice(1)}`] = value
    else out[key] = value
  })
  return out
}

function normalizeDomEvents(dom: AnyProps): AnyProps {
  const out: AnyProps = {}
  Object.entries(dom).forEach(([key, value]) => {
    const eventName = toEventName(key)
    if (eventName && typeof value === 'function') out[`on${eventName[0].toUpperCase()}${eventName.slice(1)}`] = value
    else out[key] = value
  })
  return out
}

export const ElButton: React.FC<AnyProps> = ({ modelValue, onUpdate, onClick, type, size, plain, round, loading, disabled, children, ...rest }) => {
  const tone = type === 'primary' ? 'bg-primary text-primary-foreground border-transparent'
    : type === 'danger' ? 'bg-destructive text-destructive-foreground border-transparent'
    : type === 'success' ? 'bg-green-600 text-white border-transparent'
    : type === 'warning' ? 'bg-yellow-500 text-white border-transparent'
    : 'bg-background border border-input hover:bg-accent'
  return (
    <button
      type="button"
      disabled={disabled || loading}
      onClick={onClick as any}
      className={cn('inline-flex items-center justify-center gap-1 rounded-md text-sm font-medium px-3 py-1.5 transition-colors disabled:opacity-50', size === 'small' && 'h-8 px-2.5 text-xs', size === 'large' && 'h-11 px-5', round && 'rounded-full', plain && 'bg-transparent', tone, rest.className)}
      {...normalizeDomProps(rest)}
    >
      {loading ? '加载中...' : children}
    </button>
  )
}

export const ElInput: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, onInput, rows, type, showPassword, ...rest }) => {
  const { dom } = splitDomProps(rest)
  const handle = (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const value = event.target.value
    onUpdate?.(value)
    onInput?.(value)
    onChange?.(value)
  }
  const common = {
    value: modelValue ?? dom.value ?? '',
    disabled: dom.disabled,
    placeholder: dom.placeholder,
    maxLength: dom.maxlength,
    className: cn('w-full rounded-md border border-input bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring', dom.className),
    onChange: handle,
    onBlur: dom.onBlur,
    onFocus: dom.onFocus,
  }
  if (rows && Number(rows) > 1) return <textarea rows={Number(rows)} {...common} />
  return <input type={showPassword ? 'password' : (type || 'text')} {...common} />
}

export const ElSelect: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, placeholder, disabled, children, ...rest }) => (
  <select
    value={modelValue ?? ''}
    disabled={disabled}
    onChange={(event) => { onUpdate?.(event.target.value); onChange?.(event.target.value) }}
    className={cn('rounded-md border border-input bg-background px-3 py-1.5 text-sm', rest.className)}
  >
    {placeholder && <option value="">{placeholder}</option>}
    {children}
  </select>
)

export const ElOption: React.FC<AnyProps> = ({ label, value, disabled, children }) => (
  <option value={value ?? ''} disabled={disabled}>{children ?? label ?? value}</option>
)

export const ElTable: React.FC<AnyProps> = ({ data = [], children, border, stripe, ...rest }) => {
  const columns = React.Children.toArray(children).filter((child): child is React.ReactElement => React.isValidElement(child))
  return (
    <div className={cn('w-full overflow-x-auto rounded-md border', border && 'border', rest.className)}>
      <table className="w-full text-sm border-collapse">
        <thead className="bg-muted/50">
          <tr>
            {columns.map((col, index) => (
              <th key={index} className="px-3 py-2 text-left font-medium border-b">{col.props.label}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row: any, rowIndex: number) => (
            <tr key={row?.id ?? rowIndex} className={cn('border-b last:border-b-0', stripe && rowIndex % 2 === 1 && 'bg-muted/30')}>
              {columns.map((col, colIndex) => {
                const render = col.props.vSlotDefault
                const content = typeof render === 'function' ? render({ row, $index: rowIndex, column: col.props }) : row?.[col.props.prop]
                return <td key={colIndex} className="px-3 py-2">{content}</td>
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export const ElTableColumn: React.FC<AnyProps> = () => null

export const ElDialog: React.FC<AnyProps> = ({ modelValue, visible, title, onUpdate, onClose, children, vSlotFooter, width, ...rest }) => {
  const open = Boolean(modelValue ?? visible)
  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={() => { onUpdate?.(false); onClose?.() }}>
      <div
        className="w-full max-w-lg rounded-lg bg-background p-5 shadow-lg"
        style={width ? { maxWidth: typeof width === 'number' ? `${width}px` : width } : undefined}
        onClick={(event) => event.stopPropagation()}
        {...normalizeDomProps(rest)}
      >
        {title && <div className="mb-4 text-base font-medium">{title}</div>}
        <div>{children}</div>
        {vSlotFooter && <div className="mt-4 flex justify-end gap-2">{typeof vSlotFooter === 'function' ? vSlotFooter({}) : vSlotFooter}</div>}
      </div>
    </div>
  )
}

/** Element Plus FormRule 兼容类型（与 async-validator 常用字段对齐） */
export interface FormRule {
  required?: boolean
  message?: string | ((...args: any[]) => string)
  trigger?: string | string[]
  min?: number
  max?: number
  len?: number
  pattern?: RegExp | string
  type?: string
  whitespace?: boolean
  validator?: (rule: any, value: any, callback: (error?: Error | string) => void) => void | Promise<void>
  [key: string]: any
}

export type FormRules = Record<string, FormRule | FormRule[]>

/** Element Plus FormInstance 兼容类型：validate / validateField / resetFields / clearValidate / scrollToField */
export interface FormInstance {
  validate: (callback?: (valid: boolean, invalidFields?: any) => void) => Promise<boolean>
  validateField: (props?: string | string[], callback?: (valid: boolean, invalidFields?: any) => void) => Promise<boolean>
  resetFields: (props?: string | string[]) => void
  clearValidate: (props?: string | string[]) => void
  scrollToField: (prop: string) => void
}

const ElFormContext = React.createContext<{ errors: Record<string, string> } | null>(null)

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const URL_RE = /^(https?|ftp):\/\/[^\s/$.?#].[^\s]*$/i

function isEmptyFormValue(value: any): boolean {
  if (value === null || value === undefined) return true
  if (typeof value === 'string' && value.trim() === '') return true
  if (Array.isArray(value) && value.length === 0) return true
  return false
}

function ruleMessage(rule: FormRule, fallback: string): string {
  if (typeof rule.message === 'function') return rule.message()
  return rule.message || fallback
}

/** 单条规则校验：返回 true 表示通过，否则返回错误文案 */
async function validateFormRule(rule: FormRule, value: any): Promise<true | string> {
  if (typeof rule.validator === 'function') {
    const result = await new Promise<any>((resolve) => {
      let settled = false
      const done = (v: any) => { if (!settled) { settled = true; resolve(v) } }
      const maybe = rule.validator(rule, value, (error?: any) => {
        if (error) done(typeof error === 'string' ? error : error?.message || '校验失败')
        else done(true)
      })
      if (maybe && typeof (maybe as any).then === 'function') {
        (maybe as any).then(() => done(true)).catch((e: any) => done(typeof e === 'string' ? e : e?.message || '校验失败'))
      }
    })
    return result === true ? true : (typeof result === 'string' ? result : '校验失败')
  }
  if (rule.required && isEmptyFormValue(value)) return ruleMessage(rule, '该项为必填项')
  if (isEmptyFormValue(value)) return true
  if (rule.whitespace === false && typeof value === 'string' && value.trim() === '') return ruleMessage(rule, '内容不能为空白')
  if (rule.pattern) {
    const re = typeof rule.pattern === 'string' ? new RegExp(rule.pattern) : rule.pattern
    if (!re.test(String(value))) return ruleMessage(rule, '格式不正确')
  }
  const type = rule.type || (typeof value === 'number' ? 'number' : 'string')
  if (type === 'email' && !EMAIL_RE.test(String(value))) return ruleMessage(rule, '邮箱格式不正确')
  if (type === 'url' && !URL_RE.test(String(value))) return ruleMessage(rule, 'URL 格式不正确')
  if (type === 'number' || type === 'integer') {
    const num = Number(value)
    if (Number.isNaN(num)) return ruleMessage(rule, '必须为数字')
    if (type === 'integer' && !Number.isInteger(num)) return ruleMessage(rule, '必须为整数')
  }
  if (rule.len !== undefined) {
    if (typeof value === 'string' || Array.isArray(value)) {
      if (value.length !== rule.len) return ruleMessage(rule, `长度必须为 ${rule.len}`)
    }
  }
  if (rule.min !== undefined || rule.max !== undefined) {
    if (typeof value === 'string' || Array.isArray(value)) {
      const len = value.length
      if (rule.min !== undefined && len < rule.min) return ruleMessage(rule, `长度不能少于 ${rule.min}`)
      if (rule.max !== undefined && len > rule.max) return ruleMessage(rule, `长度不能超过 ${rule.max}`)
    } else if (type === 'number' || typeof value === 'number') {
      if (rule.min !== undefined && value < rule.min) return ruleMessage(rule, `不能小于 ${rule.min}`)
      if (rule.max !== undefined && value > rule.max) return ruleMessage(rule, `不能大于 ${rule.max}`)
    }
  }
  return true
}

function normalizeFormRules(input: any): Array<[string, FormRule[]]> {
  const entries: Array<[string, FormRule[]]> = []
  if (!input) return entries
  if (Array.isArray(input)) {
    input.forEach((item: any) => {
      const prop = item?.prop ?? item?.field
      const rs = item?.rules
      if (prop && rs) entries.push([prop, Array.isArray(rs) ? rs : [rs]])
    })
    return entries
  }
  if (typeof input === 'object') {
    Object.entries(input).forEach(([prop, rs]) => {
      if (!rs) return
      entries.push([prop, Array.isArray(rs) ? (rs as FormRule[]) : [rs as FormRule]])
    })
  }
  return entries
}

export const ElForm = React.forwardRef<FormInstance, AnyProps>(function ElForm(props, ref) {
  const { model, rules, children, ...rest } = props
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const initialRef = React.useRef<any>(null)
  const formElRef = React.useRef<HTMLFormElement | null>(null)

  if (initialRef.current === null && model && typeof model === 'object') {
    initialRef.current = { ...model }
  }

  const ruleEntries = React.useMemo(() => normalizeFormRules(rules), [rules])

  const runValidation = React.useCallback(async (filterProps?: string | string[]) => {
    const filter = filterProps ? (Array.isArray(filterProps) ? filterProps : [filterProps]) : null
    const invalid: Record<string, string> = {}
    for (const [prop, propRules] of ruleEntries) {
      if (filter && !filter.includes(prop)) continue
      const value = model ? model[prop] : undefined
      for (const rule of propRules) {
        const result = await validateFormRule(rule, value)
        if (result !== true) { invalid[prop] = result; break }
      }
    }
    return invalid
  }, [ruleEntries, model])

  const validate = React.useCallback(async (callback?: (valid: boolean, invalidFields?: any) => void) => {
    const invalid = await runValidation()
    setErrors(invalid)
    const valid = Object.keys(invalid).length === 0
    if (callback) {
      await callback(valid, valid ? undefined : invalid)
      return valid
    }
    if (!valid) return Promise.reject(invalid)
    return true
  }, [runValidation])

  const validateField = React.useCallback(async (filterProps?: string | string[], callback?: (valid: boolean, invalidFields?: any) => void) => {
    const filter = filterProps ? (Array.isArray(filterProps) ? filterProps : [filterProps]) : null
    const invalid = await runValidation(filter)
    setErrors((prev) => {
      const next = { ...prev }
      if (filter) filter.forEach((p) => delete next[p])
      Object.assign(next, invalid)
      return next
    })
    const valid = Object.keys(invalid).length === 0
    if (callback) {
      await callback(valid, valid ? undefined : invalid)
      return valid
    }
    if (!valid) return Promise.reject(invalid)
    return true
  }, [runValidation])

  const resetFields = React.useCallback((filterProps?: string | string[]) => {
    if (!model || typeof model !== 'object') return
    const filter = filterProps ? (Array.isArray(filterProps) ? filterProps : [filterProps]) : null
    const initial = initialRef.current || {}
    Object.keys(model).forEach((key) => {
      if (filter && !filter.includes(key)) return
      model[key] = initial[key]
    })
    setErrors({})
  }, [model])

  const clearValidate = React.useCallback((filterProps?: string | string[]) => {
    setErrors((prev) => {
      if (!filterProps) return {}
      const filter = Array.isArray(filterProps) ? filterProps : [filterProps]
      const next = { ...prev }
      filter.forEach((p) => delete next[p])
      return next
    })
  }, [])

  const scrollToField = React.useCallback((prop: string) => {
    const el = formElRef.current?.querySelector(`[data-form-prop="${prop}"]`)
    if (el && typeof (el as any).scrollIntoView === 'function') {
      (el as any).scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
  }, [])

  React.useImperativeHandle(ref, () => ({
    validate,
    validateField,
    resetFields,
    clearValidate,
    scrollToField,
  }), [validate, validateField, resetFields, clearValidate, scrollToField])

  const ctx = React.useMemo(() => ({ errors }), [errors])

  return (
    <ElFormContext.Provider value={ctx}>
      <form ref={formElRef} {...normalizeDomProps(rest)}>{children}</form>
    </ElFormContext.Provider>
  )
})

export const ElFormItem: React.FC<AnyProps> = (props) => {
  const { label, prop, required, children, ...rest } = props
  const formCtx = React.useContext(ElFormContext)
  const error = props.error || (prop && formCtx?.errors?.[prop]) || ''
  return (
    <div className={cn('mb-4', rest.className)} data-form-prop={prop || undefined}>
      {label && <label className="mb-1 block text-sm font-medium">{label}{required && <span className="text-destructive"> *</span>}</label>}
      {children}
      {error && <p className="mt-1 text-xs text-destructive">{error}</p>}
    </div>
  )
}

export const ElTag: React.FC<AnyProps> = ({ type, size, effect, closable, onClose, children, ...rest }) => (
  <span className={cn('inline-flex items-center rounded px-2 py-0.5 text-xs font-medium',
    type === 'success' ? 'bg-green-100 text-green-700'
      : type === 'warning' ? 'bg-yellow-100 text-yellow-700'
      : type === 'danger' ? 'bg-red-100 text-red-700'
      : type === 'info' ? 'bg-muted text-muted-foreground'
      : 'bg-primary/10 text-primary', rest.className)}>
    {children}
    {closable && <button type="button" className="ml-1" onClick={onClose}>×</button>}
  </span>
)

export const ElCard: React.FC<AnyProps> = ({ children, header, shadow, ...rest }) => (
  <div className={cn('rounded-lg border bg-background p-4', shadow === 'hover' && 'hover:shadow-md', rest.className)}>
    {header && <div className="mb-3 font-medium">{typeof header === 'function' ? header({}) : header}</div>}
    {children}
  </div>
)

export const ElRow: React.FC<AnyProps> = ({ gutter, children, ...rest }) => (
  <div className={cn('flex flex-wrap', gutter ? `gap-${Number(gutter) || 2}` : 'gap-3', rest.className)}>{children}</div>
)

export const ElCol: React.FC<AnyProps> = ({ span = 24, children, ...rest }) => (
  <div className={cn('min-w-0', rest.className)} style={{ flex: `0 0 ${(Number(span) / 24) * 100}%`, maxWidth: `${(Number(span) / 24) * 100}%`, ...rest.style }}>{children}</div>
)

export const ElPagination: React.FC<AnyProps> = ({ currentPage = 1, pageSize = 10, total = 0, onUpdateCurrentPage, onUpdatePageSize, onCurrentChange, onSizeChange, layout, ...rest }) => (
  <div className="flex items-center justify-end gap-2 text-sm" {...normalizeDomProps(rest)}>
    <span>共 {total} 条</span>
    <button type="button" className="rounded border px-2 py-1 disabled:opacity-50" disabled={currentPage <= 1} onClick={() => { onUpdateCurrentPage?.(currentPage - 1); onCurrentChange?.(currentPage - 1) }}>上一页</button>
    <span>{currentPage} / {Math.max(1, Math.ceil(total / pageSize))}</span>
    <button type="button" className="rounded border px-2 py-1 disabled:opacity-50" disabled={currentPage >= Math.ceil(total / pageSize)} onClick={() => { onUpdateCurrentPage?.(currentPage + 1); onCurrentChange?.(currentPage + 1) }}>下一页</button>
  </div>
)

export const ElIcon: React.FC<AnyProps> = ({ children, size, ...rest }) => (
  <span className={cn('inline-flex items-center justify-center', rest.className)} style={{ fontSize: size ? `${size}px` : undefined }}>{children}</span>
)

export const ElImage: React.FC<AnyProps> = ({ src, alt, fit, ...rest }) => (
  <img src={src} alt={alt || ''} className={cn('max-w-full', rest.className)} style={{ objectFit: fit || 'cover', ...rest.style }} />
)

export const ElSwitch: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, disabled, activeText, inactiveText }) => (
  <label className="inline-flex items-center gap-2 text-sm">
    <input type="checkbox" checked={Boolean(modelValue)} disabled={disabled} onChange={(e) => { onUpdate?.(e.target.checked); onChange?.(e.target.checked) }} />
    {(modelValue ? activeText : inactiveText) && <span>{modelValue ? activeText : inactiveText}</span>}
  </label>
)

export const ElCheckbox: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, label, disabled, children }) => (
  <label className="inline-flex items-center gap-2 text-sm">
    <input type="checkbox" checked={Boolean(modelValue)} disabled={disabled} onChange={(e) => { onUpdate?.(e.target.checked); onChange?.(e.target.checked) }} />
    <span>{children ?? label}</span>
  </label>
)

export const ElRadio: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, label, value, disabled, children }) => (
  <label className="inline-flex items-center gap-2 text-sm">
    <input type="radio" name={String(label ?? value)} checked={modelValue === (value ?? label)} disabled={disabled} onChange={() => { onUpdate?.(value ?? label); onChange?.(value ?? label) }} />
    <span>{children ?? label}</span>
  </label>
)

export const ElDatePicker: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, type, placeholder, disabled, valueFormat, ...rest }) => (
  <input
    type={type === 'daterange' || type === 'datetimerange' ? 'text' : (type === 'date' ? 'date' : 'datetime-local')}
    value={modelValue ?? ''}
    placeholder={placeholder}
    disabled={disabled}
    onChange={(e) => { onUpdate?.(e.target.value); onChange?.(e.target.value) }}
    className={cn('rounded-md border border-input bg-background px-3 py-1.5 text-sm', rest.className)}
  />
)

export const ElInputNumber: React.FC<AnyProps> = ({ modelValue, onUpdate, onChange, min, max, step, disabled, ...rest }) => (
  <input
    type="number"
    value={modelValue ?? 0}
    min={min}
    max={max}
    step={step}
    disabled={disabled}
    onChange={(e) => { const v = Number(e.target.value); onUpdate?.(v); onChange?.(v) }}
    className={cn('rounded-md border border-input bg-background px-3 py-1.5 text-sm', rest.className)}
  />
)

export const ElDivider: React.FC<AnyProps> = ({ contentPosition, children, ...rest }) => (
  <div className={cn('my-4 flex items-center gap-3 text-xs text-muted-foreground', rest.className)}>
    <span className="h-px flex-1 bg-border" />
    {children && <span>{children}</span>}
    <span className="h-px flex-1 bg-border" />
  </div>
)

export const ElEmpty: React.FC<AnyProps> = ({ description = '暂无数据', imageSize, children }) => (
  <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
    <div className="mb-2 text-4xl">☐</div>
    <p className="text-sm">{children ?? description}</p>
  </div>
)

export const ElAlert: React.FC<AnyProps> = ({ title, description, type, closable, onClose, showIcon, children }) => (
  <div className={cn('rounded-md border p-3 text-sm', type === 'success' ? 'border-green-300 bg-green-50 text-green-800'
    : type === 'warning' ? 'border-yellow-300 bg-yellow-50 text-yellow-800'
    : type === 'error' ? 'border-red-300 bg-red-50 text-red-800'
    : 'border-border bg-muted/30')}>
    <div className="font-medium">{title}</div>
    {description || children ? <div className="mt-1">{description ?? children}</div> : null}
    {closable && <button type="button" className="float-right" onClick={onClose}>×</button>}
  </div>
)

export const ElProgress: React.FC<AnyProps> = ({ percentage = 0, showText, status, strokeWidth }) => (
  <div className="flex items-center gap-2">
    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
      <div className={cn('h-full rounded-full', status === 'exception' ? 'bg-destructive' : status === 'success' ? 'bg-green-500' : 'bg-primary')} style={{ width: `${percentage}%`, height: strokeWidth ? `${strokeWidth}px` : undefined }} />
    </div>
    {showText && <span className="text-xs">{percentage}%</span>}
  </div>
)

export const ElBreadcrumb: React.FC<AnyProps> = ({ children, separator = '/' }) => (
  <nav className="flex items-center gap-1 text-sm text-muted-foreground" data-separator={separator}>{children}</nav>
)
export const ElBreadcrumbItem: React.FC<AnyProps> = ({ children, to, ...rest }) => (
  <span {...normalizeDomProps(rest)}>{children}</span>
)

export const ElTabs: React.FC<AnyProps> = ({ modelValue, onUpdate, onTabClick, children, ...rest }) => (
  <div className={cn('w-full', rest.className)} data-active={modelValue}>{children}</div>
)
export const ElTabPane: React.FC<AnyProps> = ({ label, name, children, ...rest }) => (
  <div className="py-3" data-tab={name ?? label} {...normalizeDomProps(rest)}>{children}</div>
)

export const ElStatistic: React.FC<AnyProps> = ({ label, value, prefix, suffix, precision }) => (
  <div className="text-sm">
    <div className="text-muted-foreground">{label}</div>
    <div className="mt-1 text-2xl font-semibold">{prefix}{typeof value === 'number' && precision !== undefined ? value.toFixed(precision) : value}{suffix}</div>
  </div>
)

export const ElDescriptions: React.FC<AnyProps> = ({ title, column = 2, children, ...rest }) => (
  <div className={cn('rounded-lg border p-4', rest.className)}>
    {title && <div className="mb-3 font-medium">{title}</div>}
    <div className="grid gap-3" style={{ gridTemplateColumns: `repeat(${Math.max(1, Number(column) || 2)}, minmax(0, 1fr))` }}>{children}</div>
  </div>
)
export const ElDescriptionsItem: React.FC<AnyProps> = ({ label, children, span }) => (
  <div style={{ gridColumn: span ? `span ${span}` : undefined }}>
    <span className="text-muted-foreground">{label}：</span>
    <span>{children}</span>
  </div>
)

export const ElLink: React.FC<AnyProps> = ({ type, href, onClick, children, ...rest }) => (
  <a href={href} onClick={onClick as any} className={cn('text-primary hover:underline', type === 'danger' && 'text-destructive', rest.className)}>{children}</a>
)

export const ElUpload: React.FC<AnyProps> = ({ action, accept, multiple, onSuccess, onChange, children, ...rest }) => (
  <input
    type="file"
    accept={accept}
    multiple={multiple}
    onChange={(event) => {
      const files = event.target.files
      if (files?.length) {
        onChange?.({ file: files[0], files })
        onSuccess?.({ url: URL.createObjectURL(files[0]) })
      }
    }}
    className={cn('block', rest.className)}
  />
)

const createSimpleEl = (tag: string): React.FC<AnyProps> => {
  const Comp: React.FC<AnyProps> = ({ modelValue, onUpdate, vSlotDefault, children, ...rest }) => {
    const { dom } = splitDomProps(rest)
    return React.createElement('div', { className: cn(`el-${tag}`, dom.className), ...normalizeDomProps(dom) },
      typeof vSlotDefault === 'function' ? vSlotDefault({}) : vSlotDefault ?? children)
  }
  Comp.displayName = `El${tag}`
  return Comp
}

export const ElAside = createSimpleEl('aside')
export const ElAvatar = createSimpleEl('avatar')
export const ElBadge = createSimpleEl('badge')
export const ElButtonGroup = createSimpleEl('button-group')
export const ElCalendar = createSimpleEl('calendar')
export const ElCarousel = createSimpleEl('carousel')
export const ElCarouselItem = createSimpleEl('carousel-item')
export const ElCheckboxGroup = createSimpleEl('checkbox-group')
export const ElCollapse = createSimpleEl('collapse')
export const ElCollapseItem = createSimpleEl('collapse-item')
export const ElContainer = createSimpleEl('container')
export const ElHeader = createSimpleEl('header')
export const ElImageViewer = createSimpleEl('image-viewer')
export const ElMain = createSimpleEl('main')
export const ElPageHeader = createSimpleEl('page-header')
export const ElRadioButton = createSimpleEl('radio-button')
export const ElRadioGroup = createSimpleEl('radio-group')
export const ElRate = createSimpleEl('rate')
export const ElResult = createSimpleEl('result')
export const ElScrollbar = createSimpleEl('scrollbar')
export const ElSpace = createSimpleEl('space')
export const ElTimeline = createSimpleEl('timeline')
export const ElTimelineItem = createSimpleEl('timeline-item')

export const ElTooltip = createSimpleEl('tooltip')
export const ElPopconfirm = createSimpleEl('popconfirm')
export const ElDropdown = createSimpleEl('dropdown')
export const ElDropdownMenu = createSimpleEl('dropdown-menu')
export const ElDropdownItem = createSimpleEl('dropdown-item')
export const ElMenu = createSimpleEl('menu')
export const ElMenuItem = createSimpleEl('menu-item')
export const ElSubMenu = createSimpleEl('sub-menu')
export const ElSteps = createSimpleEl('steps')
export const ElStep = createSimpleEl('step')
export const ElSlider = createSimpleEl('slider')
export const ElTree = createSimpleEl('tree')
export const ElTreeItem = createSimpleEl('tree-item')
export const elFallback = createSimpleEl('fallback')

/** 通用 el-* 标签兜底组件 */
export const ElCompat: React.FC<AnyProps & { __tag?: string }> = ({ __tag = 'div', ...rest }) => {
  const { dom } = splitDomProps(rest)
  return React.createElement('div', { className: cn(`el-${__tag.replace(/^el-/, '')}`, dom.className), ...normalizeDomProps(dom) },
    typeof rest.vSlotDefault === 'function' ? rest.vSlotDefault({}) : rest.vSlotDefault ?? rest.children)
}

/** Element Plus 全局提示兼容 */
export const ElMessage = {
  success: (message: string) => toast.success(message),
  error: (message: string) => toast.error(message),
  warning: (message: string) => toast.warning(message),
  info: (message: string) => toast.info(message),
}
export const ElMessageBox = {
  confirm: (message: string, title?: string, _options?: any) => new Promise<void>((resolve, reject) => {
    if (typeof window !== 'undefined' && window.confirm(`${title ? `${title}\n` : ''}${message}`)) resolve()
    else reject(new Error('cancelled'))
  }),
  alert: (message: string, title?: string) => {
    if (typeof window !== 'undefined') window.alert(`${title ? `${title}\n` : ''}${message}`)
    return Promise.resolve()
  },
}
export const ElLoading = {
  service: () => ({ close: () => {} }),
}
export const ElNotification = ElMessage
