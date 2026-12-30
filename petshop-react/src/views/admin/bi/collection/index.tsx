import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Plus, Edit, Trash2, Play, Send } from 'lucide-react'
import {
  getCollectionTasks,
  createCollectionTask,
  updateCollectionTask,
  deleteCollectionTask,
  executeCollectionTask,
  triggerManualCollection,
} from '@/api/bi/collection'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'
import { toList, toTotal, formatDateTime, StatusBadge } from '../components/utils'

interface TaskForm {
  id?: number
  taskName: string
  taskCode: string
  taskType: string
  businessDomain: string
  sourceType: string
  scheduleType: string
  cronExpression: string
  description: string
  isActive: boolean
}

const emptyForm: TaskForm = {
  taskName: '',
  taskCode: '',
  taskType: '',
  businessDomain: '',
  sourceType: '',
  scheduleType: 'manual',
  cronExpression: '',
  description: '',
  isActive: true,
}

const manualTypes = [
  { value: 'user', label: '用户数据' },
  { value: 'merchant', label: '商家数据' },
  { value: 'product', label: '商品数据' },
  { value: 'order', label: '订单数据' },
  { value: 'service', label: '服务数据' },
  { value: 'marketing', label: '营销数据' },
]

const scheduleTypes = [
  { value: 'manual', label: '手动触发' },
  { value: 'cron', label: 'Cron 表达式' },
  { value: 'interval', label: '固定间隔' },
]

export default function BiCollectionPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState<TaskForm>(emptyForm)
  const [manualType, setManualType] = useState('user')
  const [manualLoading, setManualLoading] = useState(false)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getCollectionTasks({ current: page, size: pageSize })
      setList(toList(res))
      setTotal(toTotal(res, 0))
    } catch {
      toast.error('加载采集任务失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const openCreate = () => {
    setForm({ ...emptyForm })
    setDialogOpen(true)
  }

  const openEdit = (row: any) => {
    setForm({
      id: row?.id,
      taskName: row?.taskName ?? '',
      taskCode: row?.taskCode ?? '',
      taskType: row?.taskType ?? '',
      businessDomain: row?.businessDomain ?? '',
      sourceType: row?.sourceType ?? '',
      scheduleType: row?.scheduleType ?? 'manual',
      cronExpression: row?.cronExpression ?? '',
      description: row?.description ?? '',
      isActive: row?.isActive !== false,
    })
    setDialogOpen(true)
  }

  const handleSave = async () => {
    if (!form.taskName.trim()) {
      toast.warning('请输入任务名称')
      return
    }
    setSaving(true)
    try {
      const payload = {
        taskName: form.taskName.trim(),
        taskCode: form.taskCode.trim() || undefined,
        taskType: form.taskType.trim() || undefined,
        businessDomain: form.businessDomain.trim() || undefined,
        sourceType: form.sourceType.trim() || undefined,
        scheduleType: form.scheduleType || undefined,
        cronExpression: form.cronExpression.trim() || undefined,
        description: form.description.trim() || undefined,
        isActive: form.isActive,
      }
      if (form.id) {
        await updateCollectionTask(form.id, payload)
        toast.success('任务更新成功')
      } else {
        await createCollectionTask(payload)
        toast.success('任务创建成功')
      }
      setDialogOpen(false)
      setTick((t) => t + 1)
    } catch {
      toast.error('保存任务失败')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (row: any) => {
    if (!window.confirm(`确定删除采集任务「${row?.taskName || row?.id}」吗？`)) return
    try {
      await deleteCollectionTask(row.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch {
      toast.error('删除失败')
    }
  }

  const handleExecute = async (row: any) => {
    try {
      await executeCollectionTask(row.id)
      toast.success('任务已触发执行')
      setTick((t) => t + 1)
    } catch {
      toast.error('任务执行失败')
    }
  }

  const handleManual = async () => {
    setManualLoading(true)
    try {
      await triggerManualCollection(manualType)
      toast.success('手动采集已触发')
      setTick((t) => t + 1)
    } catch {
      toast.error('手动采集失败')
    } finally {
      setManualLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="space-y-2">
                <Label>采集类型</Label>
                <Select value={manualType} onValueChange={setManualType}>
                  <SelectTrigger className="w-[160px]">
                    <SelectValue placeholder="请选择采集类型" />
                  </SelectTrigger>
                  <SelectContent>
                    {manualTypes.map((t) => (
                      <SelectItem key={t.value} value={t.value}>
                        {t.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button onClick={handleManual} disabled={manualLoading}>
                <Send className="mr-2 h-4 w-4" /> 手动触发采集
              </Button>
            </div>
            <div className="flex items-center gap-2">
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新建任务
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6">
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">任务名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">任务编码</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">任务类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">业务域</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">数据源类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">调度方式</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">Cron 表达式</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">最后执行时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="px-4 py-8 text-center text-muted-foreground">
                      暂无采集任务
                    </td>
                  </tr>
                ) : (
                  list.map((row: any, idx: number) => (
                    <tr key={row?.id ?? idx} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row?.taskName ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.taskCode ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.taskType ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.businessDomain ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.sourceType ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.scheduleType ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">{row?.cronExpression ?? '-'}</td>
                      <td className="px-4 py-3">
                        <StatusBadge value={row?.isActive === false ? '停用' : row?.isRunning ? '运行中' : '启用'} />
                      </td>
                      <td className="px-4 py-3 text-sm">{formatDateTime(row?.lastExecutionTime)}</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <Button size="sm" variant="outline" onClick={() => handleExecute(row)}>
                            <Play className="mr-1 h-4 w-4" /> 执行
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => openEdit(row)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(row)}>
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

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>{form.id ? '编辑采集任务' : '新建采集任务'}</DialogTitle>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-2 md:grid-cols-2">
            <div className="space-y-2">
              <Label>任务名称</Label>
              <Input
                value={form.taskName}
                onChange={(e) => setForm({ ...form, taskName: e.target.value })}
                placeholder="请输入任务名称"
              />
            </div>
            <div className="space-y-2">
              <Label>任务编码</Label>
              <Input
                value={form.taskCode}
                onChange={(e) => setForm({ ...form, taskCode: e.target.value })}
                placeholder="请输入任务编码"
              />
            </div>
            <div className="space-y-2">
              <Label>任务类型</Label>
              <Input
                value={form.taskType}
                onChange={(e) => setForm({ ...form, taskType: e.target.value })}
                placeholder="如 full / incremental"
              />
            </div>
            <div className="space-y-2">
              <Label>业务域</Label>
              <Input
                value={form.businessDomain}
                onChange={(e) => setForm({ ...form, businessDomain: e.target.value })}
                placeholder="请输入业务域"
              />
            </div>
            <div className="space-y-2">
              <Label>数据源类型</Label>
              <Input
                value={form.sourceType}
                onChange={(e) => setForm({ ...form, sourceType: e.target.value })}
                placeholder="如 database / api"
              />
            </div>
            <div className="space-y-2">
              <Label>调度方式</Label>
              <Select
                value={form.scheduleType || 'manual'}
                onValueChange={(v) => setForm({ ...form, scheduleType: v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="请选择调度方式" />
                </SelectTrigger>
                <SelectContent>
                  {scheduleTypes.map((s) => (
                    <SelectItem key={s.value} value={s.value}>
                      {s.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>Cron 表达式</Label>
              <Input
                value={form.cronExpression}
                onChange={(e) => setForm({ ...form, cronExpression: e.target.value })}
                placeholder="如 0 0 2 * * ?"
              />
            </div>
            <div className="space-y-2 md:col-span-2">
              <Label>描述</Label>
              <Input
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="请输入任务描述"
              />
            </div>
            <div className="flex items-center gap-2 md:col-span-2">
              <Checkbox
                checked={form.isActive}
                onCheckedChange={(checked) => setForm({ ...form, isActive: Boolean(checked) })}
              />
              <Label>启用任务</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              保存
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
