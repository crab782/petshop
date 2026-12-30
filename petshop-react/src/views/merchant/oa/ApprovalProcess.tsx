import { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Switch } from '@/components/ui/Switch'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  RefreshCw, 
  X,
  CheckCircle,
  XCircle,
  Clock
} from 'lucide-react'
import { 
  getProcessList as getApprovalProcesses,
  type ApprovalProcess
} from '@/api/merchant/oa/approval'
import { toast } from 'sonner'

const ApprovalProcessPage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('新增流程')
  const [processList, setProcessList] = useState<ApprovalProcess[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [keyword, setKeyword] = useState('')
  const [status, setStatus] = useState<string>()
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: '',
    status: 'active' as 'active' | 'inactive',
    nodes: [] as ApprovalProcessNode[]
  })

  const statusOptions = [
    { value: 'active', label: '启用中' },
    { value: 'inactive', label: '已禁用' }
  ]

  const typeOptions = [
    { value: 'leave', label: '请假审批' },
    { value: 'expense', label: '费用报销' },
    { value: 'purchase', label: '采购申请' },
    { value: 'contract', label: '合同审批' },
    { value: 'other', label: '其他' }
  ]

  const fetchProcessList = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getApprovalProcesses({
        page,
        pageSize,
        keyword: keyword || undefined,
        status: status as any
      })
      setProcessList(res.data || res.list || [])
      setTotal(res.total || 0)
    } catch (error) {
      console.error('获取流程列表失败:', error)
      toast.error('获取流程列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, keyword, status])

  useEffect(() => {
    void fetchProcessList()
  }, [fetchProcessList])

  const handleReset = () => {
    setKeyword('')
    setStatus(undefined)
    setPage(1)
  }

  const handleAdd = () => {
    setDialogTitle('新增流程')
    setFormData({
      name: '',
      description: '',
      type: '',
      status: 'active',
      nodes: [{ order: 1, nodeName: '审批节点 1', approverId: 0 }]
    })
    setDialogOpen(true)
  }

  const handleEdit = async (row: ApprovalProcess) => {
    setDialogTitle('编辑流程')
    setFormData({
      name: row.name,
      description: row.description || '',
      type: row.type,
      status: row.status,
      nodes: row.nodes || []
    })
    setDialogOpen(true)
  }

  const handleDelete = async (row: ApprovalProcess) => {
    toast.info('删除功能开发中...')
  }

  const addNode = () => {
    setFormData(prev => ({
      ...prev,
      nodes: [
        ...prev.nodes,
        { 
          order: prev.nodes.length + 1, 
          nodeName: `审批节点 ${prev.nodes.length + 1}`, 
          approverId: 0 
        }
      ]
    }))
  }

  const removeNode = (index: number) => {
    setFormData(prev => ({
      ...prev,
      nodes: prev.nodes.filter((_, i) => i !== index).map((node, i) => ({
        ...node,
        order: i + 1
      }))
    }))
  }

  const updateNode = (index: number, field: keyof ApprovalProcessNode, value: any) => {
    setFormData(prev => ({
      ...prev,
      nodes: prev.nodes.map((node, i) => 
        i === index ? { ...node, [field]: value } : node
      )
    }))
  }

  const handleSubmit = async () => {
    if (!formData.name || !formData.type) {
      toast.error('请填写必填项')
      return
    }

    if (formData.nodes.length === 0) {
      toast.error('至少需要一个审批节点')
      return
    }

    toast.info('保存功能开发中...')
    setDialogOpen(false)
  }

  const getStatusBadgeVariant = (status: string) => {
    return status === 'active' ? 'default' : 'secondary'
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-2">审批流程管理</h2>
        <p className="text-sm text-muted-foreground">配置和管理审批流程</p>
      </div>

      <Card className="shadow-sm mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-base">筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>关键字</Label>
              <div className="flex gap-2">
                <Input
                  placeholder="流程名称"
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
            <div>
              <Label>状态</Label>
              <select
                className="w-full border rounded-md px-3 py-2 text-sm"
                value={status || ''}
                onChange={(e) => setStatus(e.target.value || undefined)}
              >
                <option value="">全部</option>
                {statusOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={fetchProcessList} variant="outline" size="sm">
                <RefreshCw className="h-4 w-4 mr-2" />
                查询
              </Button>
              <Button onClick={handleReset} variant="outline" size="sm">
                <X className="h-4 w-4 mr-2" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-sm">
        <CardHeader className="pb-3">
          <div className="flex justify-between items-center">
            <CardTitle className="text-base">流程列表</CardTitle>
            <Button onClick={handleAdd} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              新增流程
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>流程名称</TableHead>
                <TableHead>类型</TableHead>
                <TableHead>节点数</TableHead>
                <TableHead>状态</TableHead>
                <TableHead>创建时间</TableHead>
                <TableHead className="text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {processList.map((process) => (
                <TableRow key={process.id}>
                  <TableCell className="font-medium">{process.name}</TableCell>
                  <TableCell>
                    {typeOptions.find(t => t.value === process.type)?.label || process.type}
                  </TableCell>
                  <TableCell>{process.nodes?.length || 0}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusBadgeVariant(process.status)}>
                      {statusOptions.find(s => s.value === process.status)?.label || process.status}
                    </Badge>
                  </TableCell>
                  <TableCell>{process.createdAt ? new Date(process.createdAt).toLocaleDateString() : '-'}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(process)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleDelete(process)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {processList.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} className="text-center text-muted-foreground py-8">
                    暂无数据
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>

          {/* 分页 */}
          {total > 0 && (
            <div className="flex justify-between items-center mt-4">
              <div className="text-sm text-muted-foreground">
                共 {total} 条
              </div>
              <div className="flex items-center gap-2">
                <select
                  className="border rounded-md px-2 py-1 text-sm"
                  value={pageSize}
                  onChange={(e) => {
                    setPageSize(Number(e.target.value))
                    setPage(1)
                  }}
                >
                  <option value={10}>10 条/页</option>
                  <option value={20}>20 条/页</option>
                  <option value={50}>50 条/页</option>
                </select>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage(page - 1)}
                >
                  上一页
                </Button>
                <span className="text-sm text-muted-foreground">
                  {page} / {Math.ceil(total / pageSize)}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= Math.ceil(total / pageSize)}
                  onClick={() => setPage(page + 1)}
                >
                  下一页
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* 编辑/新增弹窗 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{dialogTitle}</DialogTitle>
            <DialogDescription>配置审批流程信息</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>流程名称 <span className="text-red-500">*</span></Label>
                <Input
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="请输入流程名称"
                />
              </div>
              <div>
                <Label>流程类型 <span className="text-red-500">*</span></Label>
                <select
                  className="w-full border rounded-md px-3 py-2"
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                >
                  <option value="">请选择</option>
                  {typeOptions.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <Label>描述</Label>
              <Input
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="请输入流程描述"
              />
            </div>
            <div>
              <Label>状态</Label>
              <div className="flex items-center gap-2 mt-2">
                <Switch
                  checked={formData.status === 'active'}
                  onCheckedChange={(checked) => setFormData(prev => ({ ...prev, status: checked ? 'active' : 'inactive' }))}
                />
                <span className="text-sm">{formData.status === 'active' ? '启用中' : '已禁用'}</span>
              </div>
            </div>
            <div>
              <div className="flex justify-between items-center mb-2">
                <Label>审批节点</Label>
                <Button type="button" variant="outline" size="sm" onClick={addNode}>
                  <Plus className="h-4 w-4 mr-1" />
                  添加节点
                </Button>
              </div>
              <div className="space-y-2">
                {formData.nodes.map((node, index) => (
                  <div key={index} className="flex items-center gap-2 p-3 border rounded-md">
                    <span className="text-sm font-medium w-20">节点 {node.order}</span>
                    <Input
                      className="flex-1"
                      value={node.nodeName}
                      onChange={(e) => updateNode(index, 'nodeName', e.target.value)}
                      placeholder="节点名称"
                    />
                    <Input
                      className="flex-1"
                      value={node.approverId?.toString() || ''}
                      onChange={(e) => updateNode(index, 'approverId', Number(e.target.value))}
                      placeholder="审批人 ID"
                    />
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => removeNode(index)}
                      disabled={formData.nodes.length === 1}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>确认</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ApprovalProcessPage
