import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Plus, Pencil, Trash2, RefreshCw, Search, ArrowUpCircle, BarChart3, Loader2 } from 'lucide-react'
import {
  getExceptionRules,
  createExceptionRule,
  updateExceptionRule,
  deleteExceptionRule,
  upgradeExceptionRule,
  getExceptionRuleStatistics,
  type ExceptionRule,
} from '@/api/admin/exception-management'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Badge } from '@/components/ui/Badge'
import { Switch } from '@/components/ui/Switch'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { toList, formatDateTime } from '../shared'

const ALL = 'ALL'

interface RuleForm {
  id?: number
  ruleNo: string
  ruleName: string
  ruleDescription: string
  ruleType: string
  applicableExceptionTypes: string
  businessType: string
  triggerConditions: string
  priority: string
  autoActions: string
  notificationStrategy: string
  escalationStrategy: string
  timeoutMinutes: string
  expectedResolveMinutes: string
  defaultHandlerId: string
  defaultHandlerName: string
  ruleStatus: string
  remark: string
}

const emptyForm: RuleForm = {
  ruleNo: '',
  ruleName: '',
  ruleDescription: '',
  ruleType: 'MANUAL',
  applicableExceptionTypes: '',
  businessType: '',
  triggerConditions: '',
  priority: '0',
  autoActions: '',
  notificationStrategy: '',
  escalationStrategy: '',
  timeoutMinutes: '',
  expectedResolveMinutes: '',
  defaultHandlerId: '',
  defaultHandlerName: '',
  ruleStatus: 'ACTIVE',
  remark: '',
}

const ruleTypeOptions = [
  { value: 'AUTO', label: '自动处理' },
  { value: 'MANUAL', label: '人工处理' },
  { value: 'MIXED', label: '混合处理' },
]

const ruleStatusOptions = [
  { value: 'ACTIVE', label: '启用' },
  { value: 'INACTIVE', label: '禁用' },
  { value: 'DRAFT', label: '草稿' },
  { value: 'DEPRECATED', label: '废弃' },
]

const toNumberOrUndefined = (value: string): number | undefined => {
  if (!value.trim()) return undefined
  const num = Number(value)
  return Number.isFinite(num) ? num : undefined
}

export default function ExceptionRulesPage() {
  const [loading, setLoading] = useState(false)
  const [rules, setRules] = useState<ExceptionRule[]>([])
  const [tick, setTick] = useState(0)

  const [keyword, setKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [typeFilter, setTypeFilter] = useState('')

  const [dialogOpen, setDialogOpen] = useState(false)
  const [form, setForm] = useState<RuleForm>(emptyForm)
  const [saving, setSaving] = useState(false)

  const [statsOpen, setStatsOpen] = useState(false)
  const [statsRule, setStatsRule] = useState<ExceptionRule | null>(null)
  const [statsLoading, setStatsLoading] = useState(false)
  const [stats, setStats] = useState<Record<string, any> | null>(null)

  const loadRules = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getExceptionRules({
        keyword: keyword.trim() || undefined,
        status: statusFilter || undefined,
        ruleType: typeFilter || undefined,
      })
      setRules(toList(res) as ExceptionRule[])
    } catch {
      toast.error('获取规则列表失败')
      setRules([])
    } finally {
      setLoading(false)
    }
  }, [keyword, statusFilter, typeFilter, tick])

  useEffect(() => {
    loadRules()
  }, [loadRules])

  const openCreate = () => {
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = (row: ExceptionRule) => {
    setForm({
      id: row.id,
      ruleNo: row.ruleNo ?? '',
      ruleName: row.ruleName ?? '',
      ruleDescription: row.ruleDescription ?? '',
      ruleType: row.ruleType ?? 'MANUAL',
      applicableExceptionTypes: row.applicableExceptionTypes ?? '',
      businessType: row.businessType ?? '',
      triggerConditions: row.triggerConditions ?? '',
      priority: row.priority != null ? String(row.priority) : '0',
      autoActions: row.autoActions ?? '',
      notificationStrategy: row.notificationStrategy ?? '',
      escalationStrategy: row.escalationStrategy ?? '',
      timeoutMinutes: row.timeoutMinutes != null ? String(row.timeoutMinutes) : '',
      expectedResolveMinutes:
        row.expectedResolveMinutes != null ? String(row.expectedResolveMinutes) : '',
      defaultHandlerId: row.defaultHandlerId != null ? String(row.defaultHandlerId) : '',
      defaultHandlerName: row.defaultHandlerName ?? '',
      ruleStatus: row.ruleStatus ?? 'ACTIVE',
      remark: row.remark ?? '',
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.ruleName.trim()) {
      toast.warning('请输入规则名称')
      return
    }
    setSaving(true)
    try {
      const payload: Partial<ExceptionRule> = {
        ruleNo: form.ruleNo.trim() || undefined,
        ruleName: form.ruleName.trim(),
        ruleDescription: form.ruleDescription.trim() || undefined,
        ruleType: form.ruleType || undefined,
        applicableExceptionTypes: form.applicableExceptionTypes.trim() || undefined,
        businessType: form.businessType.trim() || undefined,
        triggerConditions: form.triggerConditions.trim() || undefined,
        priority: toNumberOrUndefined(form.priority),
        autoActions: form.autoActions.trim() || undefined,
        notificationStrategy: form.notificationStrategy.trim() || undefined,
        escalationStrategy: form.escalationStrategy.trim() || undefined,
        timeoutMinutes: toNumberOrUndefined(form.timeoutMinutes),
        expectedResolveMinutes: toNumberOrUndefined(form.expectedResolveMinutes),
        defaultHandlerId: toNumberOrUndefined(form.defaultHandlerId),
        defaultHandlerName: form.defaultHandlerName.trim() || undefined,
        ruleStatus: form.ruleStatus || undefined,
        remark: form.remark.trim() || undefined,
      }
      if (form.id) {
        await updateExceptionRule(form.id, payload)
        toast.success('规则更新成功')
      } else {
        await createExceptionRule(payload)
        toast.success('规则创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存规则失败')
    } finally {
      setSaving(false)
    }
  }

  const handleToggle = async (row: ExceptionRule) => {
    if (row.id == null) return
    const nextStatus = row.ruleStatus === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE'
    try {
      await updateExceptionRule(row.id, { ...row, ruleStatus: nextStatus })
      toast.success(nextStatus === 'ACTIVE' ? '规则已启用' : '规则已禁用')
      setTick((t) => t + 1)
    } catch {
      toast.error('切换规则状态失败')
    }
  }

  const handleDelete = async (row: ExceptionRule) => {
    if (row.id == null) return
    if (!window.confirm(`确定删除规则「${row.ruleName || row.ruleNo || row.id}」吗？`)) return
    try {
      await deleteExceptionRule(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleUpgrade = async (row: ExceptionRule) => {
    if (row.id == null) return
    if (!window.confirm(`确定为规则「${row.ruleName || row.ruleNo}」升级版本吗？`)) return
    try {
      await upgradeExceptionRule(row.id)
      toast.success('规则版本升级成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('规则版本升级失败')
    }
  }

  const openStatistics = async (row: ExceptionRule) => {
    if (row.id == null) return
    setStatsRule(row)
    setStats(null)
    setStatsOpen(true)
    setStatsLoading(true)
    try {
      const res: any = await getExceptionRuleStatistics(row.id)
      setStats(res ?? null)
    } catch {
      toast.error('获取规则统计失败')
    } finally {
      setStatsLoading(false)
    }
  }

  return (
    <div className="exception-rules-page space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-2">
                <Label>关键字</Label>
                <Input
                  className="w-[200px]"
                  placeholder="规则名称 / 编号"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label>状态</Label>
                <Select value={statusFilter || ALL} onValueChange={(v) => setStatusFilter(v === ALL ? '' : v)}>
                  <SelectTrigger className="w-[130px]">
                    <SelectValue placeholder="全部" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>全部</SelectItem>
                    {ruleStatusOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col gap-2">
                <Label>规则类型</Label>
                <Select value={typeFilter || ALL} onValueChange={(v) => setTypeFilter(v === ALL ? '' : v)}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue placeholder="全部" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={ALL}>全部</SelectItem>
                    {ruleTypeOptions.map((opt) => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={() => setTick((t) => t + 1)}>
                <Search className="mr-2 h-4 w-4" /> 查询
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setKeyword('')
                  setStatusFilter('')
                  setTypeFilter('')
                  setTick((t) => t + 1)
                }}
              >
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
            <div className="flex gap-2">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新增规则
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">异常规则配置</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="border-b">
                  <th className="h-12 px-4 text-left align-middle font-medium">ID</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">规则编号</th>
                  <th className="h-12 min-w-[150px] px-4 text-left align-middle font-medium">规则名称</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">类型</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">适用异常类型</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">业务类型</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">优先级</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">版本</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">执行次数</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">状态</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">更新时间</th>
                  <th className="h-12 px-4 text-left align-middle font-medium">操作</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      <span className="inline-flex items-center gap-2">
                        <Loader2 className="h-4 w-4 animate-spin" /> 加载中...
                      </span>
                    </td>
                  </tr>
                ) : rules.length === 0 ? (
                  <tr>
                    <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                      暂无异常规则
                    </td>
                  </tr>
                ) : (
                  rules.map((row) => (
                    <tr key={row.id} className="border-b transition-colors hover:bg-muted/50">
                      <td className="p-4">{row.id}</td>
                      <td className="p-4 font-mono text-xs">{row.ruleNo || '-'}</td>
                      <td className="p-4 font-medium">{row.ruleName || '-'}</td>
                      <td className="p-4">
                        {ruleTypeOptions.find((opt) => opt.value === row.ruleType)?.label ?? row.ruleType ?? '-'}
                      </td>
                      <td className="p-4 text-muted-foreground">{row.applicableExceptionTypes || '-'}</td>
                      <td className="p-4 text-muted-foreground">{row.businessType || '-'}</td>
                      <td className="p-4">{row.priority ?? 0}</td>
                      <td className="p-4">{row.ruleVersion || '-'}</td>
                      <td className="p-4">{row.executionCount ?? 0}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <Badge variant={row.ruleStatus === 'ACTIVE' ? 'default' : 'secondary'}>
                            {ruleStatusOptions.find((opt) => opt.value === row.ruleStatus)?.label ?? row.ruleStatus ?? '-'}
                          </Badge>
                          {!row.isSystemRule && (
                            <Switch
                              checked={row.ruleStatus === 'ACTIVE'}
                              onCheckedChange={() => handleToggle(row)}
                            />
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-muted-foreground">{formatDateTime(row.updateTime)}</td>
                      <td className="p-4">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button variant="outline" size="sm" onClick={() => openEdit(row)}>
                            <Pencil className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => openStatistics(row)}>
                            <BarChart3 className="mr-1 h-4 w-4" /> 统计
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleUpgrade(row)}>
                            <ArrowUpCircle className="mr-1 h-4 w-4" /> 升级
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(row)}>
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[720px]">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑异常规则' : '新增异常规则'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>规则名称</Label>
              <Input
                placeholder="请输入规则名称"
                value={form.ruleName}
                onChange={(e) => setForm({ ...form, ruleName: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>规则编号</Label>
              <Input
                placeholder="留空自动生成"
                value={form.ruleNo}
                onChange={(e) => setForm({ ...form, ruleNo: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>规则类型</Label>
              <Select value={form.ruleType} onValueChange={(v) => setForm({ ...form, ruleType: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择规则类型" />
                </SelectTrigger>
                <SelectContent>
                  {ruleTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>规则状态</Label>
              <Select value={form.ruleStatus} onValueChange={(v) => setForm({ ...form, ruleStatus: v })}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择规则状态" />
                </SelectTrigger>
                <SelectContent>
                  {ruleStatusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>适用异常类型</Label>
              <Input
                placeholder="如 4002,4003 或 ALL"
                value={form.applicableExceptionTypes}
                onChange={(e) => setForm({ ...form, applicableExceptionTypes: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>适用业务类型</Label>
              <Input
                placeholder="如 order / service / system"
                value={form.businessType}
                onChange={(e) => setForm({ ...form, businessType: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>优先级</Label>
              <Input
                type="number"
                value={form.priority}
                onChange={(e) => setForm({ ...form, priority: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>超时时间（分钟）</Label>
              <Input
                type="number"
                value={form.timeoutMinutes}
                onChange={(e) => setForm({ ...form, timeoutMinutes: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>预期解决时间（分钟）</Label>
              <Input
                type="number"
                value={form.expectedResolveMinutes}
                onChange={(e) => setForm({ ...form, expectedResolveMinutes: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>默认处理人 ID</Label>
              <Input
                type="number"
                value={form.defaultHandlerId}
                onChange={(e) => setForm({ ...form, defaultHandlerId: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>默认处理人姓名</Label>
              <Input
                value={form.defaultHandlerName}
                onChange={(e) => setForm({ ...form, defaultHandlerName: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>规则描述</Label>
              <textarea
                className="flex min-h-[70px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder="请输入规则描述"
                value={form.ruleDescription}
                onChange={(e) => setForm({ ...form, ruleDescription: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>触发条件（JSON）</Label>
              <textarea
                className="flex min-h-[70px] w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder='如 {"level": 3}'
                value={form.triggerConditions}
                onChange={(e) => setForm({ ...form, triggerConditions: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>自动处理动作（JSON）</Label>
              <textarea
                className="flex min-h-[70px] w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder='如 {"action": "notify"}'
                value={form.autoActions}
                onChange={(e) => setForm({ ...form, autoActions: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>通知策略（JSON）</Label>
              <textarea
                className="flex min-h-[70px] w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder='如 {"channels": ["email"]}'
                value={form.notificationStrategy}
                onChange={(e) => setForm({ ...form, notificationStrategy: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>升级策略（JSON）</Label>
              <textarea
                className="flex min-h-[70px] w-full rounded-md border border-input bg-background px-3 py-2 font-mono text-xs ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                placeholder='如 {"maxEscalation": 3}'
                value={form.escalationStrategy}
                onChange={(e) => setForm({ ...form, escalationStrategy: e.target.value })}
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>备注</Label>
              <Input
                placeholder="请输入备注"
                value={form.remark}
                onChange={(e) => setForm({ ...form, remark: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button loading={saving} onClick={handleSave}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={statsOpen} onOpenChange={setStatsOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>规则统计 · {statsRule?.ruleName || statsRule?.ruleNo || ''}</DialogTitle>
          </DialogHeader>
          <div className="py-2">
            {statsLoading ? (
              <div className="py-8 text-center text-muted-foreground">
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" /> 加载中...
                </span>
              </div>
            ) : !stats ? (
              <div className="py-8 text-center text-muted-foreground">暂无统计数据</div>
            ) : (
              <dl className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">执行次数</dt>
                  <dd className="text-lg font-semibold">{stats.executionCount ?? 0}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">成功次数</dt>
                  <dd className="text-lg font-semibold">{stats.successCount ?? 0}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">失败次数</dt>
                  <dd className="text-lg font-semibold">{stats.failureCount ?? 0}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">成功率</dt>
                  <dd className="text-lg font-semibold">{stats.successRate ?? 0}%</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">平均处理时长（分钟）</dt>
                  <dd className="text-lg font-semibold">{stats.avgProcessMinutes ?? 0}</dd>
                </div>
                <div className="space-y-1">
                  <dt className="text-sm text-muted-foreground">关联异常数</dt>
                  <dd className="text-lg font-semibold">{stats.matchedRecordCount ?? 0}</dd>
                </div>
              </dl>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setStatsOpen(false)}>
              关闭
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
