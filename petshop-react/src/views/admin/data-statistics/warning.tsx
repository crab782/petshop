import { useCallback, useEffect, useMemo, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Search, Play, Edit } from 'lucide-react'
import {
  getWarningList,
  handleWarning,
  getWarningRules,
  updateWarningRule,
  triggerWarningCheck,
} from '@/api/admin/dataStatistics'
import type { WarningData, WarningRule, WarningCheckType } from '@/api/admin/dataStatistics'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'
import { formatDateTime } from './utils'

type TabKey = 'list' | 'rules'

const statusOptions = [
  { label: '待处理', value: 'pending' },
  { label: '处理中', value: 'processing' },
  { label: '已处理', value: 'resolved' },
  { label: '已忽略', value: 'ignored' },
]

const levelOptions = [
  { label: '信息', value: 'info' },
  { label: '警告', value: 'warning' },
  { label: '严重', value: 'critical' },
]

const statusLabel = (v?: string) => statusOptions.find((o) => o.value === v)?.label ?? (v || '-')
const levelLabel = (v?: string) => levelOptions.find((o) => o.value === v)?.label ?? (v || '-')
const levelVariant = (v?: string): 'destructive' | 'default' | 'secondary' => {
  if (v === 'critical' || v === 'high' || v === 'error') return 'destructive'
  if (v === 'warning' || v === 'medium') return 'default'
  return 'secondary'
}
const statusVariant = (v?: string): 'destructive' | 'default' | 'secondary' => {
  if (v === 'pending') return 'destructive'
  if (v === 'processing') return 'default'
  return 'secondary'
}

const checkButtons: Array<{ label: string; type: WarningCheckType }> = [
  { label: '营收检查', type: 'revenue' },
  { label: '订单检查', type: 'orders' },
  { label: '用户检查', type: 'users' },
  { label: '店铺检查', type: 'shops' },
  { label: '商品检查', type: 'products' },
]

interface RuleFormState {
  ruleName: string
  ruleType: string
  description: string
  metric: string
  operator: string
  threshold: string
  level: string
  enabled: boolean
  checkFrequency: string
  notificationMethods: string
  receivers: string
}

const emptyRuleForm: RuleFormState = {
  ruleName: '',
  ruleType: '',
  description: '',
  metric: '',
  operator: '',
  threshold: '',
  level: '',
  enabled: true,
  checkFrequency: '',
  notificationMethods: '',
  receivers: '',
}

export default function DataStatisticsWarningPage() {
  const [activeTab, setActiveTab] = useState<TabKey>('list')
  const [checking, setChecking] = useState<string>('')

  // 预警列表
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<WarningData[]>([])
  const [filters, setFilters] = useState({ status: '', level: '', keyword: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [handleOpen, setHandleOpen] = useState(false)
  const [handleRow, setHandleRow] = useState<WarningData | null>(null)
  const [handler, setHandler] = useState('管理员')
  const [remark, setRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)

  // 预警规则
  const [ruleLoading, setRuleLoading] = useState(false)
  const [rules, setRules] = useState<WarningRule[]>([])
  const [ruleTick, setRuleTick] = useState(0)

  const [ruleOpen, setRuleOpen] = useState(false)
  const [ruleEditing, setRuleEditing] = useState<WarningRule | null>(null)
  const [ruleForm, setRuleForm] = useState<RuleFormState>(emptyRuleForm)
  const [ruleSubmitting, setRuleSubmitting] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getWarningList({
        status: filters.status || undefined,
        level: filters.level || undefined,
      })
      setList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载预警列表失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [filters.status, filters.level, tick])

  const loadRules = useCallback(async () => {
    setRuleLoading(true)
    try {
      const res = await getWarningRules()
      setRules(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载预警规则失败')
      setRules([])
    } finally {
      setRuleLoading(false)
    }
  }, [ruleTick])

  useEffect(() => {
    if (activeTab === 'list') load()
  }, [activeTab, load])

  useEffect(() => {
    if (activeTab === 'rules') loadRules()
  }, [activeTab, loadRules])

  const filteredList = useMemo(() => {
    const kw = filters.keyword.trim().toLowerCase()
    if (!kw) return list
    return list.filter((item) => {
      const fields = [item.warningType, item.title, item.content]
      return fields.some((f) => String(f ?? '').toLowerCase().includes(kw))
    })
  }, [list, filters.keyword])

  const stats = useMemo(() => {
    const isToday = (v?: string) => {
      if (!v) return false
      const d = new Date(v)
      if (Number.isNaN(d.getTime())) return false
      const now = new Date()
      return (
        d.getFullYear() === now.getFullYear() &&
        d.getMonth() === now.getMonth() &&
        d.getDate() === now.getDate()
      )
    }
    return {
      total: list.length,
      pending: list.filter((i) => i.status === 'pending').length,
      processing: list.filter((i) => i.status === 'processing').length,
      resolved: list.filter((i) => i.status === 'resolved').length,
      today: list.filter((i) => isToday(i.triggeredAt || i.createdAt)).length,
    }
  }, [list])

  const pagedList = useMemo(() => {
    const start = (page - 1) * pageSize
    return filteredList.slice(start, start + pageSize)
  }, [filteredList, page, pageSize])

  const triggerCheck = async (label: string, type: WarningCheckType) => {
    setChecking(type)
    try {
      await triggerWarningCheck(type)
      toast.success(`${label}已触发`)
      setTick((t) => t + 1)
      setRuleTick((t) => t + 1)
    } catch {
      toast.error(`${label}失败`)
    } finally {
      setChecking('')
    }
  }

  const openHandle = (row: WarningData) => {
    setHandleRow(row)
    setHandler('管理员')
    setRemark('')
    setHandleOpen(true)
  }

  const submitHandle = async () => {
    if (!handleRow) return
    if (!handler.trim()) {
      toast.warning('请输入处理人')
      return
    }
    setSubmitting(true)
    try {
      await handleWarning(handleRow.id, handler.trim(), remark.trim() || undefined)
      toast.success('处理成功')
      setHandleOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('处理失败')
    } finally {
      setSubmitting(false)
    }
  }

  const openEditRule = (row: WarningRule) => {
    setRuleEditing(row)
    setRuleForm({
      ruleName: row.ruleName ?? '',
      ruleType: row.ruleType ?? '',
      description: row.description ?? '',
      metric: row.metric ?? '',
      operator: row.operator ?? '',
      threshold: row.threshold ?? '',
      level: row.level ?? '',
      enabled: row.enabled ?? true,
      checkFrequency: row.checkFrequency ?? '',
      notificationMethods: (row.notificationMethods ?? []).join(','),
      receivers: (row.receivers ?? []).join(','),
    })
    setRuleOpen(true)
  }

  const submitRule = async () => {
    if (!ruleEditing) return
    if (!ruleForm.ruleName.trim()) {
      toast.warning('请输入规则名称')
      return
    }
    setRuleSubmitting(true)
    try {
      const payload: WarningRule = {
        ...ruleEditing,
        ruleName: ruleForm.ruleName.trim(),
        ruleType: ruleForm.ruleType.trim(),
        description: ruleForm.description.trim(),
        metric: ruleForm.metric.trim(),
        operator: ruleForm.operator.trim(),
        threshold: ruleForm.threshold.trim(),
        level: ruleForm.level.trim(),
        enabled: ruleForm.enabled,
        checkFrequency: ruleForm.checkFrequency.trim(),
        notificationMethods: ruleForm.notificationMethods
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        receivers: ruleForm.receivers
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      }
      await updateWarningRule(payload)
      toast.success('规则更新成功')
      setRuleOpen(false)
      setRuleTick((t) => t + 1)
    } catch {
      toast.error('规则更新失败')
    } finally {
      setRuleSubmitting(false)
    }
  }

  const statCards = [
    { key: 'total', label: '预警总数' },
    { key: 'pending', label: '待处理' },
    { key: 'processing', label: '处理中' },
    { key: 'resolved', label: '已处理' },
    { key: 'today', label: '今日预警' },
  ] as const

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant={activeTab === 'list' ? 'default' : 'outline'}
              onClick={() => setActiveTab('list')}
            >
              预警列表
            </Button>
            <Button
              variant={activeTab === 'rules' ? 'default' : 'outline'}
              onClick={() => setActiveTab('rules')}
            >
              预警规则
            </Button>
            <div className="ml-auto flex flex-wrap items-center gap-2">
              <span className="text-sm text-muted-foreground">触发检查：</span>
              {checkButtons.map((b) => (
                <Button
                  key={b.type}
                  variant="outline"
                  size="sm"
                  disabled={checking === b.type}
                  onClick={() => triggerCheck(b.label, b.type)}
                >
                  <Play className="mr-1 h-4 w-4" /> {b.label}
                </Button>
              ))}
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  if (activeTab === 'list') setTick((t) => t + 1)
                  else setRuleTick((t) => t + 1)
                }}
              >
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {activeTab === 'list' && (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
            {statCards.map((s) => (
              <Card key={s.key}>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                  <div className="text-2xl font-bold">{stats[s.key]}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                <Input
                  value={filters.keyword}
                  onChange={(e) => {
                    setFilters({ ...filters, keyword: e.target.value })
                    setPage(1)
                  }}
                  placeholder="搜索预警类型/标题/内容"
                />
                <Select
                  value={filters.status || 'all'}
                  onValueChange={(v) => {
                    setFilters({ ...filters, status: v === 'all' ? '' : v })
                    setPage(1)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="全部状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    {statusOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select
                  value={filters.level || 'all'}
                  onValueChange={(v) => {
                    setFilters({ ...filters, level: v === 'all' ? '' : v })
                    setPage(1)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="全部级别" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部级别</SelectItem>
                    {levelOptions.map((o) => (
                      <SelectItem key={o.value} value={o.value}>
                        {o.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => {
                      setPage(1)
                      setTick((t) => t + 1)
                    }}
                  >
                    <Search className="mr-1 h-4 w-4" /> 搜索
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setFilters({ status: '', level: '', keyword: '' })
                      setPage(1)
                      setTick((t) => t + 1)
                    }}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="overflow-x-auto rounded-lg border">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">预警类型</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">级别</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">标题</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">内容</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">数据值</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">阈值</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">触发时间</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">处理人</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">处理时间</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">处理备注</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {loading ? (
                      <tr>
                        <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                          加载中...
                        </td>
                      </tr>
                    ) : pagedList.length === 0 ? (
                      <tr>
                        <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      pagedList.map((row, idx) => (
                        <tr key={row.id ?? idx} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm">{row.warningType || '-'}</td>
                          <td className="px-4 py-3">
                            <Badge variant={levelVariant(row.level)}>{levelLabel(row.level)}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{row.title || '-'}</td>
                          <td className="max-w-[240px] truncate px-4 py-3 text-sm" title={row.content}>
                            {row.content || '-'}
                          </td>
                          <td className="px-4 py-3 text-sm">{row.dataValue ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.threshold ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{formatDateTime(row.triggeredAt)}</td>
                          <td className="px-4 py-3">
                            <Badge variant={statusVariant(row.status)}>{statusLabel(row.status)}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{row.handler || '-'}</td>
                          <td className="px-4 py-3 text-sm">{formatDateTime(row.handledAt)}</td>
                          <td className="max-w-[200px] truncate px-4 py-3 text-sm" title={row.handleRemark}>
                            {row.handleRemark || '-'}
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={row.status === 'resolved' || row.status === 'ignored'}
                              onClick={() => openHandle(row)}
                            >
                              处理
                            </Button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="mt-4">
                <DataPagination
                  currentPage={page}
                  pageSize={pageSize}
                  total={filteredList.length}
                  onPageChange={setPage}
                  onSizeChange={(s) => {
                    setPageSize(s)
                    setPage(1)
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {activeTab === 'rules' && (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-x-auto rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">规则名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">规则类型</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">描述</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">指标</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">操作符</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">阈值</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">级别</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">启用</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">检查频率</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">通知方式</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">接收人</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">最后检查</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">更新时间</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {ruleLoading ? (
                    <tr>
                      <td colSpan={14} className="px-4 py-8 text-center text-muted-foreground">
                        加载中...
                      </td>
                    </tr>
                  ) : rules.length === 0 ? (
                    <tr>
                      <td colSpan={14} className="px-4 py-8 text-center text-muted-foreground">
                        暂无预警规则
                      </td>
                    </tr>
                  ) : (
                    rules.map((row, idx) => (
                      <tr key={row.id ?? idx} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{row.ruleName || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.ruleType || '-'}</td>
                        <td className="max-w-[200px] truncate px-4 py-3 text-sm" title={row.description}>
                          {row.description || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm">{row.metric || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.operator || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.threshold ?? '-'}</td>
                        <td className="px-4 py-3">
                          <Badge variant={levelVariant(row.level)}>{levelLabel(row.level)}</Badge>
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={row.enabled ? 'default' : 'secondary'}>
                            {row.enabled ? '启用' : '停用'}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-sm">{row.checkFrequency || '-'}</td>
                        <td className="px-4 py-3 text-sm">
                          {(row.notificationMethods ?? []).join(',') || '-'}
                        </td>
                        <td className="max-w-[200px] truncate px-4 py-3 text-sm" title={(row.receivers ?? []).join(',')}>
                          {(row.receivers ?? []).join(',') || '-'}
                        </td>
                        <td className="px-4 py-3 text-sm">{formatDateTime(row.lastCheckTime)}</td>
                        <td className="px-4 py-3 text-sm">{formatDateTime(row.updatedAt)}</td>
                        <td className="px-4 py-3">
                          <Button size="sm" variant="outline" onClick={() => openEditRule(row)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      <Dialog open={handleOpen} onOpenChange={setHandleOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>处理预警</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">预警内容</div>
              <div className="mt-1 break-all">{handleRow?.title || handleRow?.content || '-'}</div>
            </div>
            <div className="space-y-2">
              <Label>处理人</Label>
              <Input
                value={handler}
                onChange={(e) => setHandler(e.target.value)}
                placeholder="请输入处理人"
              />
            </div>
            <div className="space-y-2">
              <Label>处理备注</Label>
              <Input
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="请输入处理备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setHandleOpen(false)}>
              取消
            </Button>
            <Button onClick={submitHandle} disabled={submitting}>
              确认处理
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={ruleOpen} onOpenChange={setRuleOpen}>
        <DialogContent className="sm:max-w-[640px]">
          <DialogHeader>
            <DialogTitle>编辑预警规则</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <Label>规则名称</Label>
              <Input
                value={ruleForm.ruleName}
                onChange={(e) => setRuleForm({ ...ruleForm, ruleName: e.target.value })}
                placeholder="请输入规则名称"
              />
            </div>
            <div className="space-y-2">
              <Label>规则类型</Label>
              <Input
                value={ruleForm.ruleType}
                onChange={(e) => setRuleForm({ ...ruleForm, ruleType: e.target.value })}
                placeholder="请输入规则类型"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>描述</Label>
              <Input
                value={ruleForm.description}
                onChange={(e) => setRuleForm({ ...ruleForm, description: e.target.value })}
                placeholder="请输入描述"
              />
            </div>
            <div className="space-y-2">
              <Label>指标</Label>
              <Input
                value={ruleForm.metric}
                onChange={(e) => setRuleForm({ ...ruleForm, metric: e.target.value })}
                placeholder="请输入指标"
              />
            </div>
            <div className="space-y-2">
              <Label>操作符</Label>
              <Input
                value={ruleForm.operator}
                onChange={(e) => setRuleForm({ ...ruleForm, operator: e.target.value })}
                placeholder="请输入操作符"
              />
            </div>
            <div className="space-y-2">
              <Label>阈值</Label>
              <Input
                value={ruleForm.threshold}
                onChange={(e) => setRuleForm({ ...ruleForm, threshold: e.target.value })}
                placeholder="请输入阈值"
              />
            </div>
            <div className="space-y-2">
              <Label>级别</Label>
              <Select
                value={ruleForm.level || 'all'}
                onValueChange={(v) => setRuleForm({ ...ruleForm, level: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择级别" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">请选择级别</SelectItem>
                  {levelOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>检查频率</Label>
              <Input
                value={ruleForm.checkFrequency}
                onChange={(e) => setRuleForm({ ...ruleForm, checkFrequency: e.target.value })}
                placeholder="请输入检查频率"
              />
            </div>
            <div className="flex items-end">
              <div className="flex items-center gap-2">
                <Checkbox
                  id="warning-rule-enabled"
                  checked={ruleForm.enabled}
                  onCheckedChange={(v) => setRuleForm({ ...ruleForm, enabled: v === true })}
                />
                <Label htmlFor="warning-rule-enabled">启用</Label>
              </div>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>通知方式（逗号分隔）</Label>
              <Input
                value={ruleForm.notificationMethods}
                onChange={(e) => setRuleForm({ ...ruleForm, notificationMethods: e.target.value })}
                placeholder="例如：email,sms"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>接收人（逗号分隔）</Label>
              <Input
                value={ruleForm.receivers}
                onChange={(e) => setRuleForm({ ...ruleForm, receivers: e.target.value })}
                placeholder="例如：admin@example.com,ops@example.com"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRuleOpen(false)}>
              取消
            </Button>
            <Button onClick={submitRule} disabled={ruleSubmitting}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
