import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Download, Eye, Plus, RefreshCw, Settings2, Trash2 } from 'lucide-react'
import {
  workflowApi,
  type ProcessDefinitionCreateRequest,
  type ProcessDefinitionDTO,
} from '@/api/workflow'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Textarea } from '@/components/ui/Textarea'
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
import { downloadText, formatDateTime, toList } from '../utils'

const categoryOptions = [
  { value: 'approval', label: '审批流程' },
  { value: 'business', label: '业务流程' },
  { value: 'management', label: '管理流程' },
]

const categoryLabel = (value?: string) =>
  categoryOptions.find((item) => item.value === value)?.label || value || '-'

interface ConfirmState {
  title: string
  message: string
  action: () => Promise<void> | void
}

const emptyCreateForm: ProcessDefinitionCreateRequest = {
  processKey: '',
  processName: '',
  category: '',
  description: '',
  bpmnXml: '',
}

export default function WorkflowDefinitionsPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  if (id) {
    return <DefinitionDetail id={id} onBack={() => navigate('/admin/workflow/definitions')} onDesign={() => navigate(`/admin/workflow/designer/${id}`)} />
  }

  return <DefinitionList navigate={navigate} />
}

function DefinitionDetail({
  id,
  onBack,
  onDesign,
}: {
  id: string
  onBack: () => void
  onDesign: () => void
}) {
  const [loading, setLoading] = useState(false)
  const [detail, setDetail] = useState<ProcessDefinitionDTO | null>(null)

  useEffect(() => {
    let cancelled = false
    const load = async () => {
      setLoading(true)
      try {
        const res = await workflowApi.getProcessDefinition(id)
        if (!cancelled) setDetail(res || null)
      } catch {
        if (!cancelled) {
          setDetail(null)
          toast.error('加载流程定义详情失败')
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }
    load()
    return () => {
      cancelled = true
    }
  }, [id])

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={onBack}>
                <ArrowLeft className="mr-1 h-4 w-4" /> 返回列表
              </Button>
              <CardTitle>{detail?.processName || '流程定义详情'}</CardTitle>
            </div>
            <Button size="sm" onClick={onDesign}>
              <Settings2 className="mr-1 h-4 w-4" /> 进入设计器
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : !detail ? (
            <div className="py-8 text-center text-muted-foreground">流程定义不存在</div>
          ) : (
            <>
              <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
                <InfoItem label="流程名称" value={detail.processName} />
                <InfoItem label="流程标识" value={detail.processKey} />
                <InfoItem label="分类" value={categoryLabel(detail.category)} />
                <InfoItem label="版本" value={String(detail.version ?? '-')} />
                <InfoItem
                  label="状态"
                  value={
                    <Badge variant={detail.suspended ? 'destructive' : 'default'}>
                      {detail.suspended ? '已挂起' : '已激活'}
                    </Badge>
                  }
                />
                <InfoItem label="部署ID" value={detail.deploymentId || '-'} />
                <InfoItem label="创建时间" value={formatDateTime(detail.createTime)} />
                <InfoItem label="更新时间" value={formatDateTime(detail.updateTime)} />
                <InfoItem label="流程描述" value={detail.description || '-'} />
              </div>
              <div className="space-y-2">
                <Label>BPMN XML</Label>
                <pre className="max-h-96 overflow-auto rounded-lg border bg-muted/30 p-3 font-mono text-xs">
                  {detail.bpmnXml || ''}
                </pre>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

function InfoItem({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="rounded-lg border p-3">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 break-all text-sm">{value}</div>
    </div>
  )
}

function DefinitionList({ navigate }: { navigate: (to: string) => void }) {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<ProcessDefinitionDTO[]>([])
  const [category, setCategory] = useState('all')
  const [appliedCategory, setAppliedCategory] = useState('all')
  const [tick, setTick] = useState(0)

  const [createOpen, setCreateOpen] = useState(false)
  const [creating, setCreating] = useState(false)
  const [createForm, setCreateForm] = useState<ProcessDefinitionCreateRequest>(emptyCreateForm)
  const [createErrors, setCreateErrors] = useState<Record<string, string>>({})
  const [confirm, setConfirm] = useState<ConfirmState | null>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const res = await workflowApi.listProcessDefinitions(
        appliedCategory === 'all' ? undefined : appliedCategory
      )
      setList(toList<ProcessDefinitionDTO>(res))
    } catch {
      toast.error('加载流程定义失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }, [appliedCategory, tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSearch = () => {
    setAppliedCategory(category)
    setTick((t) => t + 1)
  }

  const handleReset = () => {
    setCategory('all')
    setAppliedCategory('all')
    setTick((t) => t + 1)
  }

  const openCreate = () => {
    setCreateForm({ ...emptyCreateForm })
    setCreateErrors({})
    setCreateOpen(true)
  }

  const buildDefaultBpmn = (processKey: string, processName: string) => `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             targetNamespace="http://petshop.com/workflow">
  <process id="${processKey}" name="${processName}" isExecutable="true">
    <startEvent id="startEvent" name="开始"/>
    <endEvent id="endEvent" name="结束"/>
  </process>
</definitions>`

  const validateCreateForm = () => {
    const errors: Record<string, string> = {}
    if (!createForm.processKey.trim()) errors.processKey = '请输入流程标识'
    if (!createForm.processName.trim()) errors.processName = '请输入流程名称'
    if (!createForm.category) errors.category = '请选择流程分类'
    setCreateErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleCreate = async () => {
    if (!validateCreateForm()) return
    const processKey = createForm.processKey.trim()
    const processName = createForm.processName.trim()
    const payload: ProcessDefinitionCreateRequest = {
      processKey,
      processName,
      category: createForm.category,
      description: createForm.description?.trim() || undefined,
      bpmnXml: createForm.bpmnXml?.trim() || buildDefaultBpmn(processKey, processName),
    }
    setCreating(true)
    try {
      const created = await workflowApi.deployProcess(payload)
      toast.success('流程创建成功')
      setCreateOpen(false)
      if (created?.id) {
        navigate(`/admin/workflow/designer/${created.id}`)
      } else {
        setTick((t) => t + 1)
      }
    } catch (error: any) {
      toast.error(error?.message || '创建流程失败')
    } finally {
      setCreating(false)
    }
  }

  const handleToggleStatus = (row: ProcessDefinitionDTO) => {
    const action = row.suspended ? '激活' : '挂起'
    setConfirm({
      title: `${action}流程定义`,
      message: `确定要${action}流程「${row.processName}」吗？`,
      action: async () => {
        try {
          if (row.suspended) {
            await workflowApi.activateProcessDefinition(String(row.id))
          } else {
            await workflowApi.suspendProcessDefinition(String(row.id))
          }
          toast.success(`${action}成功`)
          setTick((t) => t + 1)
        } catch (error: any) {
          toast.error(error?.message || `${action}失败`)
        }
      },
    })
  }

  const handleExport = async (row: ProcessDefinitionDTO) => {
    try {
      const xml = await workflowApi.exportProcessDefinition(String(row.id))
      if (!xml) {
        toast.error('导出内容为空')
        return
      }
      downloadText(String(xml), `${row.processKey}.bpmn20.xml`)
      toast.success('导出成功')
    } catch (error: any) {
      toast.error(error?.message || '导出失败')
    }
  }

  const handleDelete = (row: ProcessDefinitionDTO) => {
    setConfirm({
      title: '删除流程定义',
      message: `确定要删除流程「${row.processName}」吗？删除后无法恢复。`,
      action: async () => {
        try {
          await workflowApi.deleteProcessDefinition(String(row.id))
          toast.success('删除成功')
          setTick((t) => t + 1)
        } catch (error: any) {
          toast.error(error?.message || '删除失败')
        }
      },
    })
  }

  const handleConfirm = async () => {
    if (!confirm) return
    const action = confirm.action
    setConfirm(null)
    await action()
  }

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>流程定义管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button onClick={openCreate}>
                <Plus className="mr-2 h-4 w-4" /> 新建流程
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label>流程分类</Label>
              <Select value={category} onValueChange={setCategory}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="请选择分类" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {categoryOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleSearch}>查询</Button>
            <Button variant="outline" onClick={handleReset}>
              重置
            </Button>
          </div>

          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">流程名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">流程标识</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">分类</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">版本</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">创建时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : list.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">
                      暂无流程定义
                    </td>
                  </tr>
                ) : (
                  list.map((row) => (
                    <tr key={row.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{row.processName || '-'}</td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">{row.processKey || '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant="outline">{categoryLabel(row.category)}</Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">{row.version ?? '-'}</td>
                      <td className="px-4 py-3 text-sm">
                        <Badge variant={row.suspended ? 'destructive' : 'default'}>
                          {row.suspended ? '已挂起' : '已激活'}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {formatDateTime(row.createTime)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex flex-wrap items-center gap-1">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/admin/workflow/definitions/${row.id}`)}
                          >
                            <Eye className="mr-1 h-4 w-4" /> 查看
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => navigate(`/admin/workflow/designer/${row.id}`)}
                          >
                            <Settings2 className="mr-1 h-4 w-4" /> 设计
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleToggleStatus(row)}>
                            {row.suspended ? '激活' : '挂起'}
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleExport(row)}>
                            <Download className="mr-1 h-4 w-4" /> 导出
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
        </CardContent>
      </Card>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>新建流程定义</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>
                流程标识 <span className="text-red-500">*</span>
              </Label>
              <Input
                value={createForm.processKey}
                onChange={(e) => setCreateForm({ ...createForm, processKey: e.target.value })}
                placeholder="请输入流程标识，如 leave_approval"
                className={createErrors.processKey ? 'border-red-500' : ''}
              />
              {createErrors.processKey && (
                <p className="text-xs text-red-500">{createErrors.processKey}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>
                流程名称 <span className="text-red-500">*</span>
              </Label>
              <Input
                value={createForm.processName}
                onChange={(e) => setCreateForm({ ...createForm, processName: e.target.value })}
                placeholder="请输入流程名称"
                className={createErrors.processName ? 'border-red-500' : ''}
              />
              {createErrors.processName && (
                <p className="text-xs text-red-500">{createErrors.processName}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>
                流程分类 <span className="text-red-500">*</span>
              </Label>
              <Select
                value={createForm.category || undefined}
                onValueChange={(v) => setCreateForm({ ...createForm, category: v })}
              >
                <SelectTrigger className={createErrors.category ? 'border-red-500' : ''}>
                  <SelectValue placeholder="请选择分类" />
                </SelectTrigger>
                <SelectContent>
                  {categoryOptions.map((item) => (
                    <SelectItem key={item.value} value={item.value}>
                      {item.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {createErrors.category && (
                <p className="text-xs text-red-500">{createErrors.category}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label>流程描述</Label>
              <Textarea
                rows={3}
                value={createForm.description || ''}
                onChange={(e) => setCreateForm({ ...createForm, description: e.target.value })}
                placeholder="请输入流程描述"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              取消
            </Button>
            <Button onClick={handleCreate} disabled={creating}>
              {creating ? '创建中...' : '创建并设计'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={!!confirm} onOpenChange={(open) => !open && setConfirm(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{confirm?.title || '确认操作'}</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-muted-foreground">{confirm?.message}</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirm(null)}>
              取消
            </Button>
            <Button onClick={handleConfirm}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
