import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, ClipboardCheck, Check } from 'lucide-react'
import {
  getOperationUsers,
  getPerformances,
  getPerformanceStats,
  evaluatePerformance,
  approvePerformance,
  getKpiList,
  type Performance,
  type PerformanceStats,
  type KPI,
  type OperationUser,
} from '@/api/admin/operationUser'
import {
  parseOperationPage,
  toBackendPage,
  getStatusLabel,
  getStatusVariant,
} from '../operation-utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const currentMonth = () => {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${d.getFullYear()}-${m}`
}

const emptyEvaluateForm = () => ({
  userId: '',
  assessmentMonth: currentMonth(),
  kpiScore: '',
  workAttitude: '',
  workQuality: '',
  workEfficiency: '',
  teamCooperation: '',
  assessmentComment: '',
  improvementPlan: '',
})

const statusOptions = [
  { value: 'draft', label: '草稿' },
  { value: 'submitted', label: '已提交' },
  { value: 'approved', label: '已审批' },
]

export default function AdminOperationPerformancePage() {
  const [activeTab, setActiveTab] = useState<'performance' | 'kpi'>('performance')

  const [users, setUsers] = useState<OperationUser[]>([])
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Performance[]>([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState<PerformanceStats>({
    totalEmployees: 0,
    sCount: 0,
    aCount: 0,
    bCount: 0,
    cCount: 0,
    dCount: 0,
    averageScore: 0,
  })
  const [filters, setFilters] = useState({
    userId: '',
    assessmentMonth: currentMonth(),
    status: '',
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [evaluateOpen, setEvaluateOpen] = useState(false)
  const [evaluateForm, setEvaluateForm] = useState(emptyEvaluateForm())
  const [approveOpen, setApproveOpen] = useState(false)
  const [approveRow, setApproveRow] = useState<Performance | null>(null)
  const [approveComment, setApproveComment] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const [kpiLoading, setKpiLoading] = useState(false)
  const [kpiList, setKpiList] = useState<KPI[]>([])

  useEffect(() => {
    getOperationUsers({ page: 0, pageSize: 100 })
      .then((res) => {
        const { list: userList } = parseOperationPage<OperationUser>(res)
        setUsers(userList)
      })
      .catch(() => {
        setUsers([])
      })
  }, [])

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getPerformances({
        userId: filters.userId ? Number(filters.userId) : undefined,
        assessmentMonth: filters.assessmentMonth || undefined,
        status: filters.status || undefined,
        page: toBackendPage(page),
        pageSize,
      })
      const { list: rows, total: count } = parseOperationPage<Performance>(res)
      setList(rows)
      setTotal(count)
    } catch {
      toast.error('加载绩效考核失败')
      setList([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    getPerformanceStats(filters.assessmentMonth || undefined)
      .then((res: any) => {
        setStats({
          totalEmployees: Number(res?.totalEmployees ?? 0),
          sCount: Number(res?.sCount ?? 0),
          aCount: Number(res?.aCount ?? 0),
          bCount: Number(res?.bCount ?? 0),
          cCount: Number(res?.cCount ?? 0),
          dCount: Number(res?.dCount ?? 0),
          averageScore: Number(res?.averageScore ?? 0),
        })
      })
      .catch(() => {
        setStats({
          totalEmployees: 0,
          sCount: 0,
          aCount: 0,
          bCount: 0,
          cCount: 0,
          dCount: 0,
          averageScore: 0,
        })
      })
  }, [filters.assessmentMonth, tick])

  const loadKpi = useCallback(async () => {
    setKpiLoading(true)
    try {
      const res: any = await getKpiList()
      setKpiList(Array.isArray(res) ? res : [])
    } catch {
      toast.error('加载 KPI 指标失败')
      setKpiList([])
    } finally {
      setKpiLoading(false)
    }
  }, [tick])

  useEffect(() => {
    if (activeTab === 'kpi') loadKpi()
  }, [activeTab, loadKpi])

  const openEvaluate = () => {
    setEvaluateForm(emptyEvaluateForm())
    setEvaluateOpen(true)
  }

  const submitEvaluate = async () => {
    if (!evaluateForm.userId) {
      toast.warning('请选择员工')
      return
    }
    if (!evaluateForm.assessmentMonth) {
      toast.warning('请选择考核月份')
      return
    }
    const scoreFields = [
      evaluateForm.kpiScore,
      evaluateForm.workAttitude,
      evaluateForm.workQuality,
      evaluateForm.workEfficiency,
      evaluateForm.teamCooperation,
    ]
    if (scoreFields.some((v) => v === '' || !Number.isFinite(Number(v)))) {
      toast.warning('请填写有效的评分')
      return
    }
    setSubmitting(true)
    try {
      await evaluatePerformance({
        userId: Number(evaluateForm.userId),
        assessmentMonth: evaluateForm.assessmentMonth,
        kpiScore: Number(evaluateForm.kpiScore),
        workAttitude: Number(evaluateForm.workAttitude),
        workQuality: Number(evaluateForm.workQuality),
        workEfficiency: Number(evaluateForm.workEfficiency),
        teamCooperation: Number(evaluateForm.teamCooperation),
        assessmentComment: evaluateForm.assessmentComment.trim() || undefined,
        improvementPlan: evaluateForm.improvementPlan.trim() || undefined,
      })
      toast.success('绩效考核提交成功')
      setEvaluateOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('绩效考核提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  const openApprove = (row: Performance) => {
    setApproveRow(row)
    setApproveComment('')
    setApproveOpen(true)
  }

  const submitApprove = async () => {
    if (!approveRow) return
    setSubmitting(true)
    try {
      await approvePerformance(approveRow.id, approveComment.trim() || undefined)
      toast.success('审批成功')
      setApproveOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('审批失败')
    } finally {
      setSubmitting(false)
    }
  }

  const statCards = [
    { label: '参与考核人数', value: stats.totalEmployees },
    { label: 'S 级', value: stats.sCount },
    { label: 'A 级', value: stats.aCount },
    { label: 'B 级', value: stats.bCount },
    { label: 'C 级', value: stats.cCount },
    { label: 'D 级', value: stats.dCount },
    { label: '平均分', value: stats.averageScore },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2">
        <Button
          variant={activeTab === 'performance' ? 'default' : 'outline'}
          onClick={() => setActiveTab('performance')}
        >
          绩效考核
        </Button>
        <Button
          variant={activeTab === 'kpi' ? 'default' : 'outline'}
          onClick={() => setActiveTab('kpi')}
        >
          KPI 指标
        </Button>
      </div>

      {activeTab === 'performance' ? (
        <>
          <div className="grid grid-cols-2 gap-4 md:grid-cols-7">
            {statCards.map((s) => (
              <Card key={s.label}>
                <CardContent className="p-4">
                  <div className="text-sm text-muted-foreground">{s.label}</div>
                  <div className="text-2xl font-bold">{s.value}</div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="pt-6">
              <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
                <div className="space-y-2">
                  <Label>员工</Label>
                  <Select
                    value={filters.userId || 'all'}
                    onValueChange={(v) => {
                      setFilters({ ...filters, userId: v === 'all' ? '' : v })
                      setPage(1)
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="全部员工" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">全部员工</SelectItem>
                      {users.map((u) => (
                        <SelectItem key={u.id} value={String(u.id)}>
                          {u.realName || u.username}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>考核月份</Label>
                  <Input
                    type="month"
                    value={filters.assessmentMonth}
                    onChange={(e) => {
                      setFilters({ ...filters, assessmentMonth: e.target.value })
                      setPage(1)
                    }}
                  />
                </div>
                <div className="space-y-2">
                  <Label>状态</Label>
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
                      {statusOptions.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end gap-2 md:col-span-2">
                  <Button
                    variant="outline"
                    onClick={() => setTick((t) => t + 1)}
                    disabled={loading}
                  >
                    <RefreshCw className="mr-1 h-4 w-4" /> 刷新
                  </Button>
                  <Button onClick={openEvaluate}>
                    <ClipboardCheck className="mr-1 h-4 w-4" /> 绩效考核
                  </Button>
                </div>
              </div>

              <div className="overflow-hidden rounded-lg border">
                <table className="w-full">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="px-4 py-3 text-left text-sm font-medium">员工</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">考核月份</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">KPI 得分</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">工作态度</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">工作质量</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">工作效率</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">团队协作</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">总分</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">等级</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">考核人</th>
                      <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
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
                    ) : list.length === 0 ? (
                      <tr>
                        <td colSpan={12} className="px-4 py-8 text-center text-muted-foreground">
                          暂无绩效考核数据
                        </td>
                      </tr>
                    ) : (
                      list.map((row, idx) => (
                        <tr key={row.id ?? idx} className="hover:bg-muted/50">
                          <td className="px-4 py-3 text-sm">{row.userName || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.assessmentMonth || '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.kpiScore ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.workAttitude ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.workQuality ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.workEfficiency ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.teamCooperation ?? '-'}</td>
                          <td className="px-4 py-3 text-sm">{row.totalScore ?? '-'}</td>
                          <td className="px-4 py-3">
                            <Badge variant="outline">{row.assessmentLevel || '-'}</Badge>
                          </td>
                          <td className="px-4 py-3 text-sm">{row.assessorName || '-'}</td>
                          <td className="px-4 py-3">
                            <Badge variant={getStatusVariant(row.status)}>
                              {getStatusLabel(row.status)}
                            </Badge>
                          </td>
                          <td className="px-4 py-3">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => openApprove(row)}
                            >
                              <Check className="mr-1 h-4 w-4" /> 审批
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
                  total={total}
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
      ) : (
        <Card>
          <CardContent className="pt-6">
            <div className="overflow-hidden rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">指标名称</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">指标编码</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">指标分类</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">权重</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">目标值</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">衡量方式</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {kpiLoading ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        加载中...
                      </td>
                    </tr>
                  ) : kpiList.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                        暂无 KPI 指标数据
                      </td>
                    </tr>
                  ) : (
                    kpiList.map((row, idx) => (
                      <tr key={row.id ?? idx} className="hover:bg-muted/50">
                        <td className="px-4 py-3 text-sm">{row.kpiName || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.kpiCode || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.kpiCategory || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.weight ?? '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.targetValue || '-'}</td>
                        <td className="px-4 py-3 text-sm">{row.measurementMethod || '-'}</td>
                        <td className="px-4 py-3">
                          <Badge variant={getStatusVariant(row.status)}>
                            {getStatusLabel(row.status)}
                          </Badge>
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

      <Dialog open={evaluateOpen} onOpenChange={setEvaluateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>绩效考核</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>员工</Label>
              <Select
                value={evaluateForm.userId || 'all'}
                onValueChange={(v) =>
                  setEvaluateForm({ ...evaluateForm, userId: v === 'all' ? '' : v })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择员工" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">请选择员工</SelectItem>
                  {users.map((u) => (
                    <SelectItem key={u.id} value={String(u.id)}>
                      {u.realName || u.username}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>考核月份</Label>
              <Input
                type="month"
                value={evaluateForm.assessmentMonth}
                onChange={(e) =>
                  setEvaluateForm({ ...evaluateForm, assessmentMonth: e.target.value })
                }
              />
            </div>
            <div className="space-y-2">
              <Label>KPI 得分</Label>
              <Input
                type="number"
                value={evaluateForm.kpiScore}
                onChange={(e) => setEvaluateForm({ ...evaluateForm, kpiScore: e.target.value })}
                placeholder="请输入 KPI 得分"
              />
            </div>
            <div className="space-y-2">
              <Label>工作态度</Label>
              <Input
                type="number"
                value={evaluateForm.workAttitude}
                onChange={(e) =>
                  setEvaluateForm({ ...evaluateForm, workAttitude: e.target.value })
                }
                placeholder="请输入工作态度得分"
              />
            </div>
            <div className="space-y-2">
              <Label>工作质量</Label>
              <Input
                type="number"
                value={evaluateForm.workQuality}
                onChange={(e) => setEvaluateForm({ ...evaluateForm, workQuality: e.target.value })}
                placeholder="请输入工作质量得分"
              />
            </div>
            <div className="space-y-2">
              <Label>工作效率</Label>
              <Input
                type="number"
                value={evaluateForm.workEfficiency}
                onChange={(e) =>
                  setEvaluateForm({ ...evaluateForm, workEfficiency: e.target.value })
                }
                placeholder="请输入工作效率得分"
              />
            </div>
            <div className="space-y-2">
              <Label>团队协作</Label>
              <Input
                type="number"
                value={evaluateForm.teamCooperation}
                onChange={(e) =>
                  setEvaluateForm({ ...evaluateForm, teamCooperation: e.target.value })
                }
                placeholder="请输入团队协作得分"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>考核评语</Label>
              <Input
                value={evaluateForm.assessmentComment}
                onChange={(e) =>
                  setEvaluateForm({ ...evaluateForm, assessmentComment: e.target.value })
                }
                placeholder="请输入考核评语"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>改进计划</Label>
              <Input
                value={evaluateForm.improvementPlan}
                onChange={(e) =>
                  setEvaluateForm({ ...evaluateForm, improvementPlan: e.target.value })
                }
                placeholder="请输入改进计划"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEvaluateOpen(false)}>
              取消
            </Button>
            <Button onClick={submitEvaluate} disabled={submitting}>
              提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={approveOpen} onOpenChange={setApproveOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>审批绩效</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="rounded-md border p-3 text-sm">
              <div className="text-muted-foreground">考核对象</div>
              <div className="mt-1">
                {approveRow?.userName || '-'} · {approveRow?.assessmentMonth || '-'}
              </div>
            </div>
            <div className="space-y-2">
              <Label>审批意见</Label>
              <Input
                value={approveComment}
                onChange={(e) => setApproveComment(e.target.value)}
                placeholder="请输入审批意见"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setApproveOpen(false)}>
              取消
            </Button>
            <Button onClick={submitApprove} disabled={submitting}>
              确认审批
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
