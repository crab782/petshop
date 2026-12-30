import { useCallback, useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2 } from 'lucide-react'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import {
  getResourceSchedules,
  createResourceSchedule,
  updateResourceSchedule,
  deleteResourceSchedule,
  getResourceAvailability,
  getResourceUsageStatistics,
  checkResourceConflict,
} from '@/api/pms/appointment-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

const defaultForm = {
  resourceName: '',
  resourceType: 'staff',
  merchantName: '',
  date: '',
  startTime: '09:00',
  endTime: '18:00',
  status: 'available',
}

export default function AppointmentResourcePage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [availability, setAvailability] = useState<any[]>([])
  const [usage, setUsage] = useState<any>({})
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [isEdit, setIsEdit] = useState(false)
  const [current, setCurrent] = useState<any>(null)
  const [form, setForm] = useState<any>(defaultForm)

  const usageRef = useRef<HTMLDivElement | null>(null)
  const chartRef = useRef<echarts.ECharts | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, availRes, usageRes] = await Promise.all([
        getResourceSchedules({ keyword: keyword || undefined }) as any,
        getResourceAvailability() as any,
        getResourceUsageStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      setList(all)
      setAvailability(Array.isArray(availRes) ? availRes : availRes?.list ?? availRes?.data ?? [])
      setUsage(usageRes && typeof usageRes === 'object' ? usageRes : {})
    } catch (error) {
      toast.error('加载资源排班失败')
    } finally {
      setLoading(false)
    }
  }, [keyword, tick])

  useEffect(() => { loadData() }, [loadData])

  useEffect(() => {
    if (!usageRef.current) return
    if (chartRef.current) chartRef.current.dispose()
    const chart = echarts.init(usageRef.current)
    chartRef.current = chart
    const usageList: any[] = Array.isArray(usage)
      ? usage
      : usage?.list ?? usage?.data ?? usage?.resources ?? usage?.utilization ?? []
    const option: EChartsOption = {
      title: { text: '资源利用率', left: 'center' },
      tooltip: { trigger: 'axis' },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: { type: 'category', data: usageList.map((i: any) => i.resourceName || i.name || i.label || '') },
      yAxis: { type: 'value', max: 100 },
      series: [{ name: '利用率(%)', type: 'bar', data: usageList.map((i: any) => Number(i.utilization ?? i.usageRate ?? i.rate ?? 0)) }],
    }
    chart.setOption(option)
    const handler = () => chart.resize()
    window.addEventListener('resize', handler)
    return () => {
      window.removeEventListener('resize', handler)
      chart.dispose()
      chartRef.current = null
    }
  }, [usage])

  const filtered = keyword
    ? list.filter((row) =>
        [row.resourceName, row.merchantName, row.resourceType]
          .map((v) => String(v ?? '').toLowerCase())
          .some((v) => v.includes(keyword.toLowerCase()))
      )
    : list
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const openCreate = () => {
    setIsEdit(false)
    setCurrent(null)
    setForm({ ...defaultForm })
    setDialogVisible(true)
  }

  const openEdit = (row: any) => {
    setIsEdit(true)
    setCurrent(row)
    setForm({
      resourceName: row.resourceName || '',
      resourceType: row.resourceType || 'staff',
      merchantName: row.merchantName || '',
      date: row.date || row.scheduleDate || '',
      startTime: row.startTime || '09:00',
      endTime: row.endTime || '18:00',
      status: row.status || 'available',
    })
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!form.resourceName.trim()) {
      toast.warning('请输入资源名称')
      return
    }
    try {
      const conflictRes: any = await checkResourceConflict({
        ...form,
        excludeId: isEdit && current ? current.id : undefined,
      })
      if (conflictRes?.hasConflict) {
        toast.warning('该资源在该时间段存在冲突，请调整时间')
        return
      }
      if (isEdit && current) {
        await updateResourceSchedule(current.id, form)
        toast.success('更新成功')
      } else {
        await createResourceSchedule(form)
        toast.success('创建成功')
      }
      setDialogVisible(false)
      setTick((t) => t + 1)
    } catch (error) {
      toast.error(isEdit ? '更新失败' : '创建失败')
    }
  }

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定删除资源排班「${row.resourceName || row.id}」吗？`)) return
    try {
      await deleteResourceSchedule(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
    }
  }

  return (
    <div className="pms-appointment-resource space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '排班总数', value: list.length },
          { label: '可用资源', value: availability.length },
          { label: '平均利用率', value: `${Number(usage.avgUtilization ?? usage.utilizationRate ?? 0).toFixed(1)}%` },
          { label: '资源类型数', value: new Set(list.map((r) => r.resourceType).filter(Boolean)).size },
        ].map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div ref={usageRef} className="h-[280px] w-full" />
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1) }} placeholder="资源/商家/类型" className="w-60 pl-9" />
              </div>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
            </div>
            <Button onClick={openCreate}><Plus className="mr-2 h-4 w-4" /> 新增排班</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">资源名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">时间段</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : paged.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : paged.map((row) => (
                  <tr key={row.id} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.resourceName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.resourceType || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.date || row.scheduleDate || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.startTime || '-'} ~ {row.endTime || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.status || '-'}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2">
                        <Button size="sm" variant="outline" onClick={() => openEdit(row)}><Edit className="mr-1 h-4 w-4" /> 编辑</Button>
                        <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}><Trash2 className="mr-1 h-4 w-4" /> 删除</Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader><DialogTitle>{isEdit ? '编辑资源排班' : '新增资源排班'}</DialogTitle></DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>资源名称</Label>
              <Input value={form.resourceName} onChange={(e) => setForm({ ...form, resourceName: e.target.value })} placeholder="请输入资源名称" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>资源类型</Label>
                <Select value={form.resourceType} onValueChange={(v) => setForm({ ...form, resourceType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="staff">人员</SelectItem>
                    <SelectItem value="room">房间</SelectItem>
                    <SelectItem value="equipment">设备</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>状态</Label>
                <Select value={form.status} onValueChange={(v) => setForm({ ...form, status: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="available">可用</SelectItem>
                    <SelectItem value="unavailable">不可用</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>商家</Label>
              <Input value={form.merchantName} onChange={(e) => setForm({ ...form, merchantName: e.target.value })} placeholder="请输入商家名称" />
            </div>
            <div className="space-y-2">
              <Label>日期</Label>
              <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始时间</Label>
                <Input type="time" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>结束时间</Label>
                <Input type="time" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmit}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
