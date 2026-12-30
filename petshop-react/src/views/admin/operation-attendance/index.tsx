import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Clock } from 'lucide-react'
import {
  getOperationUsers,
  getAttendance,
  clockAttendance,
  getAttendanceStats,
  type Attendance,
  type AttendanceStats,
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

const todayStr = () => {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

const monthFirstDayStr = () => {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${d.getFullYear()}-${m}-01`
}

const statusOptions = [
  { value: 'normal', label: '正常' },
  { value: 'late', label: '迟到' },
  { value: 'early_leave', label: '早退' },
  { value: 'absent', label: '缺勤' },
]

export default function AdminOperationAttendancePage() {
  const [users, setUsers] = useState<OperationUser[]>([])
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<Attendance[]>([])
  const [total, setTotal] = useState(0)
  const [stats, setStats] = useState<AttendanceStats>({
    totalDays: 0,
    normalDays: 0,
    lateDays: 0,
    earlyLeaveDays: 0,
    absentDays: 0,
    totalWorkHours: 0,
  })
  const [filters, setFilters] = useState({
    userId: '',
    startDate: monthFirstDayStr(),
    endDate: todayStr(),
    status: '',
  })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)

  const [clockOpen, setClockOpen] = useState(false)
  const [clockForm, setClockForm] = useState({
    type: 'in',
    location: '',
    remark: '',
  })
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
      const res = await getAttendance({
        userId: filters.userId ? Number(filters.userId) : undefined,
        startDate: filters.startDate || undefined,
        endDate: filters.endDate || undefined,
        status: filters.status || undefined,
        page: toBackendPage(page),
        pageSize,
      })
      const { list: rows, total: count } = parseOperationPage<Attendance>(res)
      setList(rows)
      setTotal(count)
    } catch {
      toast.error('加载考勤记录失败')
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
    if (!filters.startDate || !filters.endDate) return
    getAttendanceStats({
      userId: filters.userId ? Number(filters.userId) : undefined,
      startDate: filters.startDate,
      endDate: filters.endDate,
    })
      .then((res: any) => {
        setStats({
          totalDays: Number(res?.totalDays ?? 0),
          normalDays: Number(res?.normalDays ?? 0),
          lateDays: Number(res?.lateDays ?? 0),
          earlyLeaveDays: Number(res?.earlyLeaveDays ?? 0),
          absentDays: Number(res?.absentDays ?? 0),
          totalWorkHours: Number(res?.totalWorkHours ?? 0),
        })
      })
      .catch(() => {
        setStats({
          totalDays: 0,
          normalDays: 0,
          lateDays: 0,
          earlyLeaveDays: 0,
          absentDays: 0,
          totalWorkHours: 0,
        })
      })
  }, [filters.userId, filters.startDate, filters.endDate, tick])

  const openClock = () => {
    setClockForm({ type: 'in', location: '', remark: '' })
    setClockOpen(true)
  }

  const submitClock = async () => {
    setSubmitting(true)
    try {
      await clockAttendance({
        type: clockForm.type,
        location: clockForm.location.trim() || undefined,
        remark: clockForm.remark.trim() || undefined,
      })
      toast.success('打卡成功')
      setClockOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('打卡失败')
    } finally {
      setSubmitting(false)
    }
  }

  const statCards = [
    { label: '总天数', value: stats.totalDays },
    { label: '正常', value: stats.normalDays },
    { label: '迟到', value: stats.lateDays },
    { label: '早退', value: stats.earlyLeaveDays },
    { label: '缺勤', value: stats.absentDays },
    { label: '总工时', value: stats.totalWorkHours },
  ]

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-6">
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
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-6">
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
              <Label>开始日期</Label>
              <Input
                type="date"
                value={filters.startDate}
                onChange={(e) => {
                  setFilters({ ...filters, startDate: e.target.value })
                  setPage(1)
                }}
              />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input
                type="date"
                value={filters.endDate}
                onChange={(e) => {
                  setFilters({ ...filters, endDate: e.target.value })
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
              <Button onClick={openClock}>
                <Clock className="mr-1 h-4 w-4" /> 打卡
              </Button>
            </div>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">员工</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">考勤日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">签到时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">签退时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">工时</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">地点</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">备注</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无考勤记录
                    </td>
                  </tr>
                ) : (
                  list.map((row, idx) => (
                    <tr key={row.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.userName || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.attendanceDate || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.clockInTime || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.clockOutTime || '-'}</td>
                      <td className="px-4 py-3 text-sm">{row.workHours ?? '-'}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusVariant(row.attendanceStatus)}>
                          {getStatusLabel(row.attendanceStatus)}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{row.location || '-'}</td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-sm" title={row.remark}>
                        {row.remark || '-'}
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

      <Dialog open={clockOpen} onOpenChange={setClockOpen}>
        <DialogContent className="sm:max-w-[480px]">
          <DialogHeader>
            <DialogTitle>打卡</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>打卡类型</Label>
              <Select
                value={clockForm.type}
                onValueChange={(v) => setClockForm({ ...clockForm, type: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择打卡类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="in">签到</SelectItem>
                  <SelectItem value="out">签退</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>地点</Label>
              <Input
                value={clockForm.location}
                onChange={(e) => setClockForm({ ...clockForm, location: e.target.value })}
                placeholder="请输入打卡地点"
              />
            </div>
            <div className="space-y-2">
              <Label>备注</Label>
              <Input
                value={clockForm.remark}
                onChange={(e) => setClockForm({ ...clockForm, remark: e.target.value })}
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setClockOpen(false)}>
              取消
            </Button>
            <Button onClick={submitClock} disabled={submitting}>
              确认打卡
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
