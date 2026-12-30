import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Calculator, Settings2, CheckCircle2 } from 'lucide-react'
import {
  getOperationUsers,
  getSalaries,
  getSalaryStats,
  calculateSalary,
  updateSalarySettings,
  paySalary,
  type Salary,
  type SalaryStats,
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

const emptyCalculateForm = () => ({
  userId: '',
  salaryMonth: currentMonth(),
  baseSalary: '',
  performanceSalary: '',
  bonus: '',
  deduction: '',
  socialSecurity: '',
  tax: '',
  remark: '',
})

const emptySettingsForm = () => ({
  userId: '',
  salaryMonth: currentMonth(),
  baseSalary: '',
  performanceSalaryRatio: '',
  socialSecurityRatio: '',
  taxRatio: '',
})

export default function AdminOperationSalaryPage() {
  const [users, setUsers] = useState<OperationUser[]>([])
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Salary[]>([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState<SalaryStats>({
    totalEmployees: 0,
    totalBaseSalary: 0,
    totalPerformanceSalary: 0,
    totalBonus: 0,
    totalDeduction: 0,
    totalActualSalary: 0,
    paidCount: 0,
    unpaidCount: 0,
  })
  const [filters, setFilters] = useState({
    userId: '',
    salaryMonth: currentMonth(),
    paymentStatus: '',
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [calcOpen, setCalcOpen] = useState(false)
  const [calcForm, setCalcForm] = useState(emptyCalculateForm())
  const [settingsOpen, setSettingsOpen] = useState(false)
  const [settingsForm, setSettingsForm] = useState(emptySettingsForm())
  const [submitting, setSubmitting] = useState(false)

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
      const res = await getSalaries({
        userId: filters.userId ? Number(filters.userId) : undefined,
        salaryMonth: filters.salaryMonth || undefined,
        paymentStatus: filters.paymentStatus || undefined,
        page: toBackendPage(page),
        pageSize,
      })
      const { list: rows, total: count } = parseOperationPage<Salary>(res)
      setList(rows)
      setTotal(count)
    } catch {
      toast.error('加载薪资记录失败')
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
    getSalaryStats(filters.salaryMonth || undefined)
      .then((res: any) => {
        setStats({
          totalEmployees: Number(res?.totalEmployees ?? 0),
          totalBaseSalary: Number(res?.totalBaseSalary ?? 0),
          totalPerformanceSalary: Number(res?.totalPerformanceSalary ?? 0),
          totalBonus: Number(res?.totalBonus ?? 0),
          totalDeduction: Number(res?.totalDeduction ?? 0),
          totalActualSalary: Number(res?.totalActualSalary ?? 0),
          paidCount: Number(res?.paidCount ?? 0),
          unpaidCount: Number(res?.unpaidCount ?? 0),
        })
      })
      .catch(() => {
        setStats({
          totalEmployees: 0,
          totalBaseSalary: 0,
          totalPerformanceSalary: 0,
          totalBonus: 0,
          totalDeduction: 0,
          totalActualSalary: 0,
          paidCount: 0,
          unpaidCount: 0,
        })
      })
  }, [filters.salaryMonth, tick])

  const openCalc = () => {
    setCalcForm(emptyCalculateForm())
    setCalcOpen(true)
  }

  const submitCalc = async () => {
    if (!calcForm.userId) {
      toast.warning('请选择员工')
      return
    }
    if (!calcForm.salaryMonth) {
      toast.warning('请选择薪资月份')
      return
    }
    if (calcForm.baseSalary === '' || !Number.isFinite(Number(calcForm.baseSalary))) {
      toast.warning('请输入有效的基本工资')
      return
    }
    setSubmitting(true)
    try {
      await calculateSalary({
        userId: Number(calcForm.userId),
        salaryMonth: calcForm.salaryMonth,
        baseSalary: Number(calcForm.baseSalary),
        performanceSalary:
          calcForm.performanceSalary === '' ? undefined : Number(calcForm.performanceSalary),
        bonus: calcForm.bonus === '' ? undefined : Number(calcForm.bonus),
        deduction: calcForm.deduction === '' ? undefined : Number(calcForm.deduction),
        socialSecurity:
          calcForm.socialSecurity === '' ? undefined : Number(calcForm.socialSecurity),
        tax: calcForm.tax === '' ? undefined : Number(calcForm.tax),
        remark: calcForm.remark.trim() || undefined,
      })
      toast.success('薪资计算成功')
      setCalcOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('薪资计算失败')
    } finally {
      setSubmitting(false)
    }
  }

  const openSettings = () => {
    setSettingsForm(emptySettingsForm())
    setSettingsOpen(true)
  }

  const submitSettings = async () => {
    if (!settingsForm.userId) {
      toast.warning('请选择员工')
      return
    }
    if (!settingsForm.salaryMonth) {
      toast.warning('请选择薪资月份')
      return
    }
    if (settingsForm.baseSalary === '' || !Number.isFinite(Number(settingsForm.baseSalary))) {
      toast.warning('请输入有效的基本工资')
      return
    }
    setSubmitting(true)
    try {
      await updateSalarySettings(Number(settingsForm.userId), settingsForm.salaryMonth, {
        baseSalary: Number(settingsForm.baseSalary),
        performanceSalaryRatio:
          settingsForm.performanceSalaryRatio === ''
            ? undefined
            : Number(settingsForm.performanceSalaryRatio),
        socialSecurityRatio:
          settingsForm.socialSecurityRatio === ''
            ? undefined
            : Number(settingsForm.socialSecurityRatio),
        taxRatio: settingsForm.taxRatio === '' ? undefined : Number(settingsForm.taxRatio),
      })
      toast.success('薪资设置更新成功')
      setSettingsOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('薪资设置更新失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handlePay = async (row: Salary) => {
    if (!window.confirm(`确定发放「${row.userName || row.userId}」${row.salaryMonth} 的薪资吗？`)) return
    try {
      await paySalary(row.id)
      toast.success('薪资发放成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('薪资发放失败')
    }
  }

  const statCards = [
    { label: '员工总数', value: stats.totalEmployees },
    { label: '基本工资合计', value: stats.totalBaseSalary },
    { label: '绩效工资合计', value: stats.totalPerformanceSalary },
    { label: '奖金合计', value: stats.totalBonus },
    { label: '扣款合计', value: stats.totalDeduction },
    { label: '实发工资合计', value: stats.totalActualSalary },
    { label: '已发放', value: stats.paidCount },
    { label: '未发放', value: stats.unpaidCount },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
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
              <Label>薪资月份</Label>
              <Input
                type="month"
                value={filters.salaryMonth}
                onChange={(e) => {
                  setFilters({ ...filters, salaryMonth: e.target.value })
                  setPage(1)
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>发放状态</Label>
              <Select
                value={filters.paymentStatus || 'all'}
                onValueChange={(v) => {
                  setFilters({ ...filters, paymentStatus: v === 'all' ? '' : v })
                  setPage(1)
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部状态</SelectItem>
                  <SelectItem value="pending">待发放</SelectItem>
                  <SelectItem value="paid">已发放</SelectItem>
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
              <Button onClick={openCalc}>
                <Calculator className="mr-1 h-4 w-4" /> 计算薪资
              </Button>
              <Button variant="outline" onClick={openSettings}>
                <Settings2 className="mr-1 h-4 w-4" /> 更新薪资设置
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">员工</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">月份</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">基本工资</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">绩效工资</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">奖金</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">扣款</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">社保</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">个税</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">实发工资</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">发放日期</th>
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
                      暂无薪资记录
                    </td>
                  </tr>
                ) : (
                  list.map((row, idx) => (
                    <tr key={row.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.userName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.salaryMonth || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.baseSalary ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.performanceSalary ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.bonus ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.deduction ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.socialSecurity ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.tax ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.actualSalary ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.paymentDate || '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(row.paymentStatus)}>
                          {getStatusLabel(row.paymentStatus)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={row.paymentStatus !== 'pending'}
                          onClick={() => handlePay(row)}
                        >
                          <CheckCircle2 className="mr-1 h-4 w-4" /> 发放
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

      <Dialog open={calcOpen} onOpenChange={setCalcOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>计算薪资</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>员工</Label>
              <Select
                value={calcForm.userId || 'all'}
                onValueChange={(v) => setCalcForm({ ...calcForm, userId: v === 'all' ? '' : v })}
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
              <Label>薪资月份</Label>
              <Input
                type="month"
                value={calcForm.salaryMonth}
                onChange={(e) => setCalcForm({ ...calcForm, salaryMonth: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>基本工资</Label>
              <Input
                type="number"
                value={calcForm.baseSalary}
                onChange={(e) => setCalcForm({ ...calcForm, baseSalary: e.target.value })}
                placeholder="请输入基本工资"
              />
            </div>
            <div className="space-y-2">
              <Label>绩效工资</Label>
              <Input
                type="number"
                value={calcForm.performanceSalary}
                onChange={(e) => setCalcForm({ ...calcForm, performanceSalary: e.target.value })}
                placeholder="请输入绩效工资"
              />
            </div>
            <div className="space-y-2">
              <Label>奖金</Label>
              <Input
                type="number"
                value={calcForm.bonus}
                onChange={(e) => setCalcForm({ ...calcForm, bonus: e.target.value })}
                placeholder="请输入奖金"
              />
            </div>
            <div className="space-y-2">
              <Label>扣款</Label>
              <Input
                type="number"
                value={calcForm.deduction}
                onChange={(e) => setCalcForm({ ...calcForm, deduction: e.target.value })}
                placeholder="请输入扣款"
              />
            </div>
            <div className="space-y-2">
              <Label>社保</Label>
              <Input
                type="number"
                value={calcForm.socialSecurity}
                onChange={(e) => setCalcForm({ ...calcForm, socialSecurity: e.target.value })}
                placeholder="请输入社保"
              />
            </div>
            <div className="space-y-2">
              <Label>个税</Label>
              <Input
                type="number"
                value={calcForm.tax}
                onChange={(e) => setCalcForm({ ...calcForm, tax: e.target.value })}
                placeholder="请输入个税"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>备注</Label>
              <Input
                value={calcForm.remark}
                onChange={(e) => setCalcForm({ ...calcForm, remark: e.target.value })}
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCalcOpen(false)}>
              取消
            </Button>
            <Button onClick={submitCalc} disabled={submitting}>
              提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={settingsOpen} onOpenChange={setSettingsOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>更新薪资设置</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>员工</Label>
              <Select
                value={settingsForm.userId || 'all'}
                onValueChange={(v) =>
                  setSettingsForm({ ...settingsForm, userId: v === 'all' ? '' : v })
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
              <Label>薪资月份</Label>
              <Input
                type="month"
                value={settingsForm.salaryMonth}
                onChange={(e) => setSettingsForm({ ...settingsForm, salaryMonth: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>基本工资</Label>
              <Input
                type="number"
                value={settingsForm.baseSalary}
                onChange={(e) => setSettingsForm({ ...settingsForm, baseSalary: e.target.value })}
                placeholder="请输入基本工资"
              />
            </div>
            <div className="space-y-2">
              <Label>绩效工资比例</Label>
              <Input
                type="number"
                step="0.01"
                value={settingsForm.performanceSalaryRatio}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, performanceSalaryRatio: e.target.value })
                }
                placeholder="如 0.2"
              />
            </div>
            <div className="space-y-2">
              <Label>社保比例</Label>
              <Input
                type="number"
                step="0.01"
                value={settingsForm.socialSecurityRatio}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, socialSecurityRatio: e.target.value })
                }
                placeholder="如 0.1"
              />
            </div>
            <div className="space-y-2">
              <Label>个税比例</Label>
              <Input
                type="number"
                step="0.01"
                value={settingsForm.taxRatio}
                onChange={(e) => setSettingsForm({ ...settingsForm, taxRatio: e.target.value })}
                placeholder="如 0.03"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSettingsOpen(false)}>
              取消
            </Button>
            <Button onClick={submitSettings} disabled={submitting}>
              提交
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
