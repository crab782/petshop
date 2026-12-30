import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Plus, Eye, ChevronUp, ChevronDown, Pencil, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import {
  getServiceProcesses,
  addServiceProcess,
  updateServiceProcess,
  getServiceItemDetail,
  type PmsServiceProcess,
  type ServiceProcessCreateRequest,
  type PmsServiceItem
} from '@/api/pms'

const ServiceProcessPage: React.FC = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const rawServiceItemId = searchParams.get('serviceItemId')
  const parsedServiceItemId = Number(rawServiceItemId)
  const serviceItemId = Number.isFinite(parsedServiceItemId) && parsedServiceItemId > 0 ? parsedServiceItemId : 0

  const [processes, setProcesses] = useState<PmsServiceProcess[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [previewVisible, setPreviewVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('添加流程步骤')
  const [isEdit, setIsEdit] = useState(false)
  const [editingIndex, setEditingIndex] = useState(-1)
  const [serviceItem, setServiceItem] = useState<PmsServiceItem | null>(null)

  const [formData, setFormData] = useState<ServiceProcessCreateRequest>({
    stepName: '',
    stepOrder: 1,
    description: '',
    estimatedDuration: 0
  })

  const fetchProcesses = async () => {
    if (!serviceItemId) return

    setLoading(true)
    try {
      const res = await getServiceProcesses(serviceItemId)
      const raw = res as any
      const list = Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : []
      const sorted = [...list].sort((a, b) => a.stepOrder - b.stepOrder)
      setProcesses(sorted)
    } catch (error) {
      toast.error('获取服务流程列表失败')
      console.error('获取服务流程列表失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchProcessesRef = useRef(fetchProcesses)
  fetchProcessesRef.current = fetchProcesses

  const loadServiceItem = async () => {
    if (!serviceItemId) {
      toast.warning('未指定服务项目')
      navigate(-1)
      return
    }

    setLoading(true)
    try {
      const detail = await getServiceItemDetail(serviceItemId)
      const raw = detail as any
      setServiceItem(raw?.data ?? raw)
    } catch (error) {
      toast.error('获取服务项目信息失败')
      console.error('获取服务项目信息失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const loadServiceItemRef = useRef(loadServiceItem)
  loadServiceItemRef.current = loadServiceItem

  useEffect(() => {
    setServiceItem(null)
    setProcesses([])
    loadServiceItemRef.current()
    fetchProcessesRef.current()
  }, [serviceItemId, fetchProcessesRef, loadServiceItemRef])

  const handleAdd = () => {
    setIsEdit(false)
    setDialogTitle('添加流程步骤')
    setEditingIndex(-1)
    setFormData({
      stepName: '',
      stepOrder: processes.length > 0 ? Math.max(...processes.map(p => p.stepOrder)) + 1 : 1,
      description: '',
      estimatedDuration: 0
    })
    setDialogVisible(true)
  }

  const handleEdit = (row: PmsServiceProcess, index: number) => {
    setIsEdit(true)
    setDialogTitle('编辑流程步骤')
    setEditingIndex(index)
    setFormData({
      stepName: row.stepName,
      stepOrder: row.stepOrder,
      description: row.description || '',
      estimatedDuration: row.estimatedDuration || 0
    })
    setDialogVisible(true)
  }

  const handleDelete = async (_row: PmsServiceProcess, index: number) => {
    if (!confirm(`确定要删除步骤"${processes[index].stepName}"吗？`)) return

    const newProcesses = [...processes]
    newProcesses.splice(index, 1)
    newProcesses.forEach((p, i) => {
      p.stepOrder = i + 1
    })
    setProcesses(newProcesses)
    toast.success('删除成功')
  }

  const handleMoveUp = (index: number) => {
    if (index === 0) {
      toast.warning('已经是第一个步骤')
      return
    }

    const newProcesses = [...processes]
    const temp = newProcesses[index]
    newProcesses[index] = newProcesses[index - 1]
    newProcesses[index - 1] = temp

    newProcesses.forEach((p, i) => {
      p.stepOrder = i + 1
    })
    setProcesses(newProcesses)
  }

  const handleMoveDown = (index: number) => {
    if (index === processes.length - 1) {
      toast.warning('已经是最后一个步骤')
      return
    }

    const newProcesses = [...processes]
    const temp = newProcesses[index]
    newProcesses[index] = newProcesses[index + 1]
    newProcesses[index + 1] = temp

    newProcesses.forEach((p, i) => {
      p.stepOrder = i + 1
    })
    setProcesses(newProcesses)
  }

  const handleSave = async () => {
    if (!serviceItemId) {
      toast.error('未指定服务项目')
      return
    }
    if (!formData.stepName) {
      toast.error('请输入步骤名称')
      return
    }

    setLoading(true)
    try {
      if (isEdit && editingIndex >= 0) {
        const process = processes[editingIndex]
        await updateServiceProcess(process.id, formData)

        const newProcesses = [...processes]
        newProcesses[editingIndex] = { ...process, ...formData }
        setProcesses(newProcesses)
        toast.success('流程步骤更新成功')
      } else {
        const newProcess: PmsServiceProcess = {
          id: Date.now(),
          serviceItemId: serviceItemId,
          ...formData
        }
        setProcesses(prev => ([...prev, newProcess]))

        await addServiceProcess(serviceItemId, formData)
        toast.success('流程步骤添加成功')
      }

      setDialogVisible(false)
      fetchProcesses()
    } catch (error) {
      toast.error(isEdit ? '更新流程步骤失败' : '添加流程步骤失败')
      console.error('保存流程步骤失败:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatDuration = (minutes: number | undefined) => {
    if (!minutes) return '-'
    if (minutes >= 60) {
      const hours = Math.floor(minutes / 60)
      const mins = minutes % 60
      return mins > 0 ? `${hours}小时${mins}分钟` : `${hours}小时`
    }
    return `${minutes}分钟`
  }

  const handleBack = () => {
    navigate(-1)
  }

  return (
    <div className="pms-service-process">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-900">服务流程管理</h2>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleBack}>
            <ArrowLeft className="w-4 h-4 mr-1" />
            返回
          </Button>
          <Button onClick={handleAdd}>
            <Plus className="w-4 h-4 mr-1" />
            添加步骤
          </Button>
          <Button variant="secondary" onClick={() => setPreviewVisible(true)}>
            <Eye className="w-4 h-4 mr-1" />
            流程预览
          </Button>
        </div>
      </div>

      {serviceItem && (
        <div className="service-info-card mb-4 p-4 rounded-lg border bg-card">
          <h3 className="text-base font-semibold mb-3">当前服务项目</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="text-muted-foreground">服务名称：</span>
              <span className="font-medium">{serviceItem.name}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务编码：</span>
              <span className="font-medium">{serviceItem.code || '-'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务价格：</span>
              <span className="font-medium">¥{serviceItem.price}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务时长：</span>
              <span className="font-medium">{formatDuration(serviceItem.duration)}</span>
            </div>
            <div>
              <span className="text-muted-foreground">服务类型：</span>
              <span className="font-medium">{serviceItem.type || '其他'}</span>
            </div>
            <div>
              <span className="text-muted-foreground">状态：</span>
              <Badge variant={serviceItem.status === 1 ? 'default' : 'secondary'}>
                {serviceItem.status === 1 ? '启用' : '禁用'}
              </Badge>
            </div>
          </div>
        </div>
      )}

      <div className="process-card p-4 rounded-lg border bg-card">
        <div className="flex justify-between items-center mb-4">
          <span className="text-base font-semibold">流程步骤</span>
          <Badge variant="outline">共 {processes.length} 个步骤</Badge>
        </div>

        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        ) : processes.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            暂无流程步骤，请点击「添加步骤」添加
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b bg-gray-50/50">
                  <th className="h-10 px-4 text-center font-medium text-gray-500 w-20">顺序</th>
                  <th className="h-10 px-4 text-left font-medium text-gray-500">步骤名称</th>
                  <th className="h-10 px-4 text-left font-medium text-gray-500">操作说明</th>
                  <th className="h-10 px-4 text-left font-medium text-gray-500 w-32">预计时长</th>
                  <th className="h-10 px-4 text-center font-medium text-gray-500 w-48">操作</th>
                </tr>
              </thead>
              <tbody>
                {processes.map((process, index) => (
                  <tr key={process.id} className="border-b transition-colors hover:bg-gray-50/30">
                    <td className="px-4 py-3 text-center">
                      <Badge variant={index < 3 ? 'default' : 'outline'}>{index + 1}</Badge>
                    </td>
                    <td className="px-4 py-3">{process.stepName}</td>
                    <td className="px-4 py-3 max-w-xs truncate">{process.description || '-'}</td>
                    <td className="px-4 py-3">{formatDuration(process.estimatedDuration)}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 justify-center">
                        <Button variant="ghost" size="sm" disabled={index === 0} onClick={() => handleMoveUp(index)}>
                          <ChevronUp className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" disabled={index === processes.length - 1} onClick={() => handleMoveDown(index)}>
                          <ChevronDown className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleEdit(process, index)}>
                          <Pencil className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDelete(process, index)}>
                          <Trash2 className="w-4 h-4 text-destructive" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>请填写流程步骤的详细信息</DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="stepName">步骤名称</Label>
              <Input
                id="stepName"
                value={formData.stepName}
                onChange={(e) => setFormData(prev => ({ ...prev, stepName: e.target.value }))}
                placeholder="请输入步骤名称"
                maxLength={100}
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="stepOrder">步骤顺序</Label>
              <Input
                id="stepOrder"
                value={formData.stepOrder}
                onChange={(e) => setFormData(prev => ({ ...prev, stepOrder: Number(e.target.value) }))}
                type="number"
                min={1}
                placeholder="请输入步骤顺序"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="description">操作说明</Label>
              <textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="请输入操作说明"
                maxLength={500}
                rows={3}
                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              />
            </div>

            <div className="grid gap-2">
              <Label htmlFor="estimatedDuration">预计时长（分钟）</Label>
              <Input
                id="estimatedDuration"
                value={formData.estimatedDuration}
                onChange={(e) => setFormData(prev => ({ ...prev, estimatedDuration: Number(e.target.value) }))}
                type="number"
                min={1}
                step={5}
                placeholder="请输入预计时长"
              />
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={loading} onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={previewVisible} onOpenChange={setPreviewVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>流程预览</DialogTitle>
          </DialogHeader>

          {processes.length > 0 ? (
            <div className="process-preview py-4">
              {processes.map((process, index) => (
                <div key={process.id} className="preview-item flex items-start mb-6 last:mb-0">
                  <div className="step-number w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center font-bold text-lg flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="step-content flex-1 ml-4 p-3 bg-gray-50 rounded-lg">
                    <div className="step-name font-semibold text-base mb-2">{process.stepName}</div>
                    {process.description && <div className="step-desc text-sm text-muted-foreground mb-2">{process.description}</div>}
                    <div className="step-duration text-xs text-muted-foreground">{formatDuration(process.estimatedDuration)}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              暂无流程步骤
            </div>
          )}

          <DialogFooter>
            <Button variant="outline" onClick={() => setPreviewVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ServiceProcessPage
