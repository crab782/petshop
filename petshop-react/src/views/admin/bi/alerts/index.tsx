import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, RefreshCw, Search, Edit, Trash2, Play, Power } from 'lucide-react'
import {
  getAlertRules,
  deleteAlertRule,
  updateAlertRule,
  testAlertRule,
  getAlertLogsPage,
  handleAlertLog,
  getAlertStatistics,
} from '@/api/bi/alerts'
import type { AlertRule, AlertLog } from '@/api/bi/alerts'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal, formatDateTime } from '../components/utils'

const levelOptions = [
  { label: '信息', value: 'info' },
  { label: '警告', value: 'warning' },
  { label: '严重', value: 'critical' },
]

const levelLabel = (v?: string) => levelOptions.find((o) => o.value === v)?.label ?? v ?? '-'

type TabKey = 'rules' | 'logs'

export default function BiAlertsPage() {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabKey>('rules')
  const [stats, setStats] = useState<Record<string, any>>({})

  // 规则
  const [ruleLoading, setRuleLoading] = useState(false)
  const [ruleList, setRuleList] = useState<AlertRule[]>([])
  const [rulePage, setRulePage] = useState(1)
  const [ruleSize, setRuleSize] = useState(10)
  const [ruleTotal, setRuleTotal] = useState(0)
  const [ruleFilters, setRuleFilters] = useState({ alertLevel: '', isEnabled: '' })
  const [ruleTick, setRuleTick] = useState(0)

  // 日志
  const [logLoading, setLogLoading] = useState(false)
  const [logList, setLogList] = useState<AlertLog[]>([])
  const [logPage, setLogPage] = useState(1)
  const [logSize, setLogSize] = useState(10)
  const [logTotal, setLogTotal] = useState(0)
  const [logFilters, setLogFilters] = useState({ startDate: '', endDate: '', alertLevel: '', isHandled: '' })
  const [logTick, setLogTick] = useState(0)

  // 处理告警 Dialog
  const [handleOpen, setHandleOpen] = useState(false)
  const [handleRow, setHandleRow] = useState<AlertLog | null>(null)
  const [remark, setRemark] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const loadStats = useCallback(async () => {
    try {
      const st = await getAlertStatistics()
      setStats(st || {})
    } catch {
      setStats({})
    }
  }, [])

  const loadRules = useCallback(async () => {
    setRuleLoading(true)
    try {
      const res = await getAlertRules({
        current: rulePage,
        size: ruleSize,
        alertLevel: ruleFilters.alertLevel || undefined,
        isEnabled: ruleFilters.isEnabled === '' ? undefined : ruleFilters.isEnabled === 'true',
      })
      setRuleList(toList(res))
      setRuleTotal(toTotal(res, 0))
    } catch {
      toast.error('加载告警规则失败')
      setRuleList([])
      setRuleTotal(0)
    } finally {
      setRuleLoading(false)
    }
  }, [rulePage, ruleSize, ruleFilters, ruleTick])

  const loadLogs = useCallback(async () => {
    setLogLoading(true)
    try {
      const res = await getAlertLogsPage({
        current: logPage,
        size: logSize,
        startDate: logFilters.startDate || undefined,
        endDate: logFilters.endDate || undefined,
        alertLevel: logFilters.alertLevel || undefined,
        isHandled: logFilters.isHandled === '' ? undefined : logFilters.isHandled === 'true',
      })
      setLogList(toList(res))
      setLogTotal(toTotal(res, 0))
    } catch {
      toast.error('加载告警日志失败')
      setLogList([])
      setLogTotal(0)
    } finally {
      setLogLoading(false)
    }
  }, [logPage, logSize, logFilters, logTick])

  useEffect(() => {
    loadStats()
  }, [loadStats])

  useEffect(() => {
    if (activeTab === 'rules') loadRules()
  }, [activeTab, loadRules])

  useEffect(() => {
    if (activeTab === 'logs') loadLogs()
  }, [activeTab, loadLogs])

  const removeRule = async (row: AlertRule) => {
    if (!window.confirm(`确定删除规则「${row.ruleName || row.id}」吗？`)) return
    try {
      await deleteAlertRule(row.id)
      toast.success('删除成功')
      setRuleTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const toggleRule = async (row: AlertRule) => {
    try {
      await updateAlertRule(row.id, { ...row, isActive: !row.isActive })
      toast.success(row.isActive ? '已停用' : '已启用')
      setRuleTick((t) => t + 1)
    } catch {
      toast.error('状态更新失败')
    }
  }

  const runTest = async (row: AlertRule) => {
    try {
      await testAlertRule(row.id)
      toast.success(`规则「${row.ruleName || row.id}」测试完成`)
      setRuleTick((t) => t + 1)
    } catch {
      toast.error('规则测试失败')
    }
  }

  const openHandle = (row: AlertLog) => {
    setHandleRow(row)
    setRemark('')
    setHandleOpen(true)
  }

  const submitHandle = async () => {
    if (!handleRow) return
    if (!remark.trim()) {
      toast.warning('请输入处理备注')
      return
    }
    setSubmitting(true)
    try {
      await handleAlertLog(handleRow.id, remark.trim())
      toast.success('处理成功')
      setHandleOpen(false)
      setLogTick((t) => t + 1)
      loadStats()
    } catch {
      toast.error('处理失败')
    } finally {
      setSubmitting(false)
    }
  }

  const statCards = [
    { key: 'total', label: '告警总数' },
    { key: 'critical', label: '严重告警' },
    { key: 'warning', label: '警告告警' },
    { key: 'unhandled', label: '待处理' },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {statCards.map((s) => (
          <Card key={s.key}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{s.label}</div>
              <div className="text-2xl font-bold">{stats[s.key] ?? '-'}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex gap-2">
            <Button
              variant={activeTab === 'rules' ? 'default' : 'outline'}
              onClick={() => setActiveTab('rules')}
            >
              告警规则
            </Button>
            <Button
              variant={activeTab === 'logs' ? 'default' : 'outline'}
              onClick={() => setActiveTab('logs')}
            >
              告警日志
            </Button>
          </div>

          {activeTab === 'rules' && (
            <>
              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
                <Select
                  value={ruleFilters.alertLevel || 'all'}
                  onValueChange={(v) => {
                    setRuleFilters({ ...ruleFilters, alertLevel: v === 'all' ? '' : v })
                    setRulePage(1)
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
                <Select
                  value={ruleFilters.isEnabled || 'all'}
                  onValueChange={(v) => {
                    setRuleFilters({ ...ruleFilters, isEnabled: v === 'all' ? '' : v })
                    setRulePage(1)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="全部状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="true">启用</SelectItem>
                    <SelectItem value="false">停用</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-center gap-2 md:col-span-2">
                  <Button
                    onClick={() => {
                      setRulePage(1)
                      setRuleTick((t) => t + 1)
                    }}
                  >
                    <Search className="mr-1 h-4 w-4" /> 搜索
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setRuleFilters({ alertLevel: '', isEnabled: '' })
                      setRulePage(1)
                      setRuleTick((t) => t + 1)
                    }}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                  <Button
                    className="ml-auto"
                    onClick={() => navigate('/admin/bi/alerts/create')}
                  >
                    <Plus className="mr-2 h-4 w-4" /> 新建规则
                  </Button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">规则名称</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">规则编码</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">规则类型</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">告警级别</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">指标编码</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">阈值</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">触发次数</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {ruleLoading ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                          加载中...
                        </td>
                      </tr>
                    ) : ruleList.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="px-4 py-8 text-center text-muted-foreground">
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      ruleList.map((row, idx) => (
                        <tr key={row.id ?? idx} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm">{row.ruleName || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.ruleCode || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.ruleType || '-'}</td>
                          <td className="px-4 py-3">
                            <Badge variant={row.alertLevel === 'critical' ? 'destructive' : 'secondary'}>
                              {levelLabel(row.alertLevel)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{row.metricCode || '-'}</td>
                          <td className="px-4 py-3 text-sm">
                            {row.thresholdValue !== undefined && row.thresholdValue !== null
                              ? String(row.thresholdValue)
                              : '-'}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={row.isActive ? 'default' : 'secondary'}>
                              {row.isActive ? '启用' : '停用'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{row.triggerCount ?? 0}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => navigate(`/admin/bi/alerts/create?id=${row.id}`)}
                              >
                                <Edit className="mr-1 h-4 w-4" /> 编辑
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => toggleRule(row)}>
                                <Power className="mr-1 h-4 w-4" /> {row.isActive ? '停用' : '启用'}
                              </Button>
                              <Button size="sm" variant="outline" onClick={() => runTest(row)}>
                                <Play className="mr-1 h-4 w-4" /> 测试
                              </Button>
                              <Button size="sm" variant="destructive" onClick={() => removeRule(row)}>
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
              <div className="mt-4">
                <DataPagination
                  currentPage={rulePage}
                  pageSize={ruleSize}
                  total={ruleTotal}
                  onPageChange={setRulePage}
                  onSizeChange={(s) => {
                    setRuleSize(s)
                    setRulePage(1)
                  }}
                />
              </div>
            </>
          )}

          {activeTab === 'logs' && (
            <>
              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
                <div className="space-y-1">
                  <Label>开始日期</Label>
                  <Input
                    type="date"
                    value={logFilters.startDate}
                    onChange={(e) => {
                      setLogFilters({ ...logFilters, startDate: e.target.value })
                      setLogPage(1)
                    }}
                  />
                </div>
                <div className="space-y-1">
                  <Label>结束日期</Label>
                  <Input
                    type="date"
                    value={logFilters.endDate}
                    onChange={(e) => {
                      setLogFilters({ ...logFilters, endDate: e.target.value })
                      setLogPage(1)
                    }}
                  />
                </div>
                <Select
                  value={logFilters.alertLevel || 'all'}
                  onValueChange={(v) => {
                    setLogFilters({ ...logFilters, alertLevel: v === 'all' ? '' : v })
                    setLogPage(1)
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
                <Select
                  value={logFilters.isHandled || 'all'}
                  onValueChange={(v) => {
                    setLogFilters({ ...logFilters, isHandled: v === 'all' ? '' : v })
                    setLogPage(1)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="处理状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    <SelectItem value="true">已处理</SelectItem>
                    <SelectItem value="false">未处理</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex items-end gap-2">
                  <Button
                    onClick={() => {
                      setLogPage(1)
                      setLogTick((t) => t + 1)
                    }}
                  >
                    <Search className="mr-1 h-4 w-4" /> 搜索
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setLogFilters({ startDate: '', endDate: '', alertLevel: '', isHandled: '' })
                      setLogPage(1)
                      setLogTick((t) => t + 1)
                    }}
                  >
                    <RefreshCw className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">告警级别</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">告警内容</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">指标编码</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">指标值</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">处理状态</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">触发时间</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {logLoading ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                          加载中...
                        </td>
                      </tr>
                    ) : logList.length === 0 ? (
                      <tr>
                        <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                          暂无数据
                        </td>
                      </tr>
                    ) : (
                      logList.map((row, idx) => (
                        <tr key={row.id ?? idx} className="hover:bg-muted/50">
                          <td className="px-4 py-3">
                            <Badge variant={row.alertLevel === 'critical' ? 'destructive' : 'secondary'}>
                              {levelLabel(row.alertLevel)}
                            </Badge>
                          </td>
                          <td className="max-w-[320px] truncate px-4 py-3 text-sm" title={row.alertContent}>
                            {row.alertContent || '-'}
                          </td>
                          <td className="px-4 py-3 text-sm">{row.metricCode || '-'}</td>
                          <td className="px-4 py-3 text-sm">
                            {row.metricValue !== undefined && row.metricValue !== null
                              ? String(row.metricValue)
                              : '-'}
                          </td>
                          <td className="px-4 py-3">
                            <Badge variant={row.isProcessed ? 'default' : 'destructive'}>
                              {row.isProcessed ? '已处理' : '未处理'}
                            </Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{formatDateTime(row.triggeredAt)}</td>
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="outline"
                              disabled={row.isProcessed}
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
                  currentPage={logPage}
                  pageSize={logSize}
                  total={logTotal}
                  onPageChange={setLogPage}
                  onSizeChange={(s) => {
                    setLogSize(s)
                    setLogPage(1)
                  }}
                />
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <Dialog open={handleOpen} onOpenChange={setHandleOpen}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader>
            <DialogTitle>处理告警</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">告警内容</div>
              <div className="mt-1 break-all">{handleRow?.alertContent || '-'}</div>
            </div>
            <div className="space-y-2">
              <Label>处理备注</Label>
              <Input
                value={remark}
                onChange={(e) => setRemark(e.target.value)}
                placeholder="请输入处理说明"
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
    </div>
  )
}
