import { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  Edit,
  FileText,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import {
  createCompliancePolicy,
  deleteCompliancePolicy,
  getCompliancePolicies,
  getPolicyConsents,
  publishPolicy,
  unwrapNestedApiResponse,
  updateCompliancePolicy,
  type CompliancePolicy,
  type PolicyConsent,
} from '@/api/platform-operations'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Modal } from '@/components/ui/Modal'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { cn } from '@/lib/utils'

const ALL = '__all__'

const typeOptions = [
  { label: '隐私政策', value: 'privacy_policy' },
  { label: '用户协议', value: 'user_agreement' },
  { label: '数据保护政策', value: 'data_protection' },
  { label: 'Cookie 政策', value: 'cookie_policy' },
  { label: '服务条款', value: 'terms_of_service' },
  { label: '商家入驻协议', value: 'merchant_agreement' },
  { label: '其他', value: 'other' },
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '已发布', value: 'published' },
  { label: '已归档', value: 'archived' },
]

const getTypeLabel = (type: string) =>
  typeOptions.find((opt) => opt.value === type)?.label || type

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档',
  }
  return map[status] || status
}

const getStatusVariant = (
  status: string
): 'default' | 'secondary' | 'outline' | 'destructive' => {
  const map: Record<string, 'default' | 'secondary' | 'outline' | 'destructive'> = {
    draft: 'secondary',
    published: 'default',
    archived: 'outline',
  }
  return map[status] || 'secondary'
}

const formatDateTime = (dateStr?: string) =>
  dateStr ? new Date(dateStr).toLocaleString('zh-CN') : '-'

const DEFAULT_FORM = (): Partial<CompliancePolicy> => ({
  title: '',
  type: '',
  content: '',
  version: '1.0.0',
  status: 'draft',
  effectiveDate: new Date().toISOString().split('T')[0],
})

const CompliancePolicyPage = () => {
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [consentDialogVisible, setConsentDialogVisible] = useState(false)
  const [dialogTitle, setDialogTitle] = useState('添加政策')
  const [formLoading, setFormLoading] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showPublishConfirm, setShowPublishConfirm] = useState(false)
  const [pendingDeleteRow, setPendingDeleteRow] = useState<CompliancePolicy | null>(null)
  const [pendingPublishRow, setPendingPublishRow] = useState<CompliancePolicy | null>(null)

  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })
  const [policyList, setPolicyList] = useState<CompliancePolicy[]>([])
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [selectedPolicy, setSelectedPolicy] = useState<CompliancePolicy | null>(null)
  const [consentRecords, setConsentRecords] = useState<PolicyConsent[]>([])
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [formData, setFormData] = useState<Partial<CompliancePolicy>>(DEFAULT_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const loadPolicies = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getCompliancePolicies({
        page: currentPage,
        size: pageSize,
        status: searchForm.status || undefined,
        type: searchForm.type || undefined,
      })
      const list = unwrapNestedApiResponse<CompliancePolicy[]>(res) || []
      setPolicyList(list)
      setPagination((prev) => ({ ...prev, total: list.length }))
    } catch (error) {
      toast.error('加载政策列表失败')
      console.error('Error loading compliance policies:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, searchForm.status, searchForm.type])

  useEffect(() => {
    loadPolicies()
    // 仅首次挂载加载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filteredList = useMemo(() => {
    let result = policyList
    if (searchForm.keyword) {
      const keyword = searchForm.keyword.toLowerCase()
      result = result.filter(
        (item) =>
          item.title?.toLowerCase().includes(keyword) ||
          item.type?.toLowerCase().includes(keyword)
      )
    }
    if (searchForm.type) result = result.filter((item) => item.type === searchForm.type)
    if (searchForm.status) result = result.filter((item) => item.status === searchForm.status)
    return result
  }, [policyList, searchForm.keyword, searchForm.type, searchForm.status])

  const total = filteredList.length
  const start = (pagination.current - 1) * pagination.pageSize
  const paginatedList = filteredList.slice(start, start + pagination.pageSize)

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1 }))
    loadPolicies()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPagination((prev) => ({ ...prev, current: 1 }))
    getCompliancePolicies({ page: 1, size: pagination.pageSize })
      .then((res) => {
        const list = unwrapNestedApiResponse<CompliancePolicy[]>(res) || []
        setPolicyList(list)
        setPagination((prev) => ({ ...prev, total: list.length }))
      })
      .catch(() => toast.error('加载政策列表失败'))
  }

  const isRowSelected = (row: CompliancePolicy) => selectedIds.includes(row.id)
  const isAllSelected =
    paginatedList.length > 0 && paginatedList.every((row) => selectedIds.includes(row.id))

  const handleRowSelect = (row: CompliancePolicy, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? (prev.includes(row.id) ? prev : [...prev, row.id]) : prev.filter((id) => id !== row.id)
    )
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? paginatedList.map((row) => row.id) : [])
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!formData.title) errors.title = '请输入政策标题'
    else if (formData.title.length > 255) errors.title = '长度不能超过 255 个字符'
    if (!formData.type) errors.type = '请选择政策类型'
    if (!formData.content) errors.content = '请输入政策内容'
    if (!formData.version) errors.version = '请输入版本号'
    else if (!/^\d+\.\d+\.\d+$/.test(formData.version))
      errors.version = '版本号格式不正确 (例：1.0.0)'
    if (!formData.effectiveDate) errors.effectiveDate = '请选择生效日期'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleAdd = () => {
    setDialogTitle('添加政策')
    setFormData(DEFAULT_FORM())
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleEdit = (row: CompliancePolicy) => {
    setDialogTitle('编辑政策')
    setFormData({ ...row })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    setFormLoading(true)
    try {
      if (formData.id) {
        await updateCompliancePolicy(formData.id, formData)
        toast.success('更新成功')
      } else {
        await createCompliancePolicy(formData)
        toast.success('添加成功')
      }
      setDialogVisible(false)
      loadPolicies()
    } catch (error) {
      toast.error(formData.id ? '更新失败' : '添加失败')
      console.error('Error saving compliance policy:', error)
    } finally {
      setFormLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!pendingDeleteRow) return
    try {
      await deleteCompliancePolicy(pendingDeleteRow.id)
      toast.success('删除成功')
      setShowDeleteConfirm(false)
      setPendingDeleteRow(null)
      loadPolicies()
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting compliance policy:', error)
    }
  }

  const handlePublish = async () => {
    if (!pendingPublishRow) return
    try {
      await publishPolicy(pendingPublishRow.id)
      toast.success('发布成功')
      setPolicyList((prev) =>
        prev.map((item) =>
          item.id === pendingPublishRow.id
            ? { ...item, status: 'published', publishedAt: new Date().toISOString() }
            : item
        )
      )
      setShowPublishConfirm(false)
      setPendingPublishRow(null)
    } catch (error) {
      toast.error('发布失败')
      console.error('Error publishing policy:', error)
    }
  }

  const handleViewConsents = async (row: CompliancePolicy) => {
    setSelectedPolicy(row)
    setConsentDialogVisible(true)
    try {
      const res = await getPolicyConsents(row.id, { page: 1, size: 50 })
      setConsentRecords(unwrapNestedApiResponse<PolicyConsent[]>(res) || [])
    } catch (error) {
      toast.error('加载同意记录失败')
      console.error('Error loading consent records:', error)
    }
  }

  return (
    <div className="compliance-policy-page p-6 space-y-6">
      <nav className="text-sm text-muted-foreground mb-4">
        <Link to="/admin/dashboard" className="hover:underline">首页</Link>
        <span className="mx-2">/</span>
        <span>合规运营</span>
        <span className="mx-2">/</span>
        <span className="text-foreground">合规政策</span>
      </nav>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">关键字</label>
              <div className="relative w-[200px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  placeholder="政策标题或类型"
                  className="pl-8"
                  onChange={(e) => setSearchForm((prev) => ({ ...prev, keyword: e.target.value }))}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch()
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">政策类型</label>
              <Select
                value={searchForm.type || ALL}
                onValueChange={(value) =>
                  setSearchForm((prev) => ({ ...prev, type: value === ALL ? '' : value }))
                }
              >
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {typeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">状态</label>
              <Select
                value={searchForm.status || ALL}
                onValueChange={(value) =>
                  setSearchForm((prev) => ({ ...prev, status: value === ALL ? '' : value }))
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="请选择" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-2" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">合规政策管理</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-2" />
              添加政策
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {selectedIds.length > 0 && (
            <div className="mb-4 pb-4 border-b text-sm text-muted-foreground">
              已选择 {selectedIds.length} 项
            </div>
          )}

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left w-12">
                      <input
                        type="checkbox"
                        aria-label="全选政策"
                        checked={isAllSelected}
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        className="h-4 w-4 rounded border-gray-300"
                      />
                    </th>
                    <th className="p-3 text-left w-20">ID</th>
                    <th className="p-3 text-left">政策标题</th>
                    <th className="p-3 text-left w-36">类型</th>
                    <th className="p-3 text-left w-24">版本</th>
                    <th className="p-3 text-left w-28">生效日期</th>
                    <th className="p-3 text-left w-44">发布时间</th>
                    <th className="p-3 text-left w-24">状态</th>
                    <th className="p-3 text-left w-40">创建时间</th>
                    <th className="p-3 text-left w-72">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3">
                        <input
                          type="checkbox"
                          aria-label={`${row.title} 选择`}
                          checked={isRowSelected(row)}
                          onChange={(e) => handleRowSelect(row, e.target.checked)}
                          className="h-4 w-4 rounded border-gray-300"
                        />
                      </td>
                      <td className="p-3 text-sm">{row.id}</td>
                      <td className="p-3 text-sm truncate max-w-[200px]">{row.title}</td>
                      <td className="p-3"><Badge variant="outline">{getTypeLabel(row.type)}</Badge></td>
                      <td className="p-3 text-sm">{row.version}</td>
                      <td className="p-3 text-sm">{row.effectiveDate}</td>
                      <td className="p-3 text-sm">{formatDateTime(row.publishedAt)}</td>
                      <td className="p-3">
                        <Badge variant={getStatusVariant(row.status)}>
                          {getStatusLabel(row.status)}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm">{row.createdAt}</td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          {row.status === 'draft' && (
                            <Button
                              className="bg-green-600 hover:bg-green-700 text-white"
                              size="sm"
                              onClick={() => {
                                setPendingPublishRow(row)
                                setShowPublishConfirm(true)
                              }}
                            >
                              发布
                            </Button>
                          )}
                          <Button variant="outline" size="sm" onClick={() => handleViewConsents(row)}>
                            <FileText className="h-3.5 w-3.5 mr-1" />
                            同意记录
                          </Button>
                          <Button variant="outline" size="sm" onClick={() => handleEdit(row)}>
                            <Edit className="h-3.5 w-3.5 mr-1" />
                            编辑
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setPendingDeleteRow(row)
                              setShowDeleteConfirm(true)
                            }}
                          >
                            <Trash2 className="h-3.5 w-3.5 mr-1" />
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedList.length === 0 && (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}

          {total > 0 && (
            <div className="mt-4 flex items-center justify-between">
              <div className="text-sm text-muted-foreground">共 {total} 条记录</div>
              <div className="flex items-center gap-4">
                <Select
                  value={String(pagination.pageSize)}
                  onValueChange={(value) =>
                    setPagination({ current: 1, pageSize: Number(value), total })
                  }
                >
                  <SelectTrigger className="w-[100px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10 / 页</SelectItem>
                    <SelectItem value="20">20 / 页</SelectItem>
                    <SelectItem value="50">50 / 页</SelectItem>
                    <SelectItem value="100">100 / 页</SelectItem>
                  </SelectContent>
                </Select>
                <div className="flex gap-1">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.current === 1}
                    onClick={() => setPagination((prev) => ({ ...prev, current: prev.current - 1 }))}
                  >
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.current * pagination.pageSize >= total}
                    onClick={() => setPagination((prev) => ({ ...prev, current: prev.current + 1 }))}
                  >
                    下一页
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal
        open={dialogVisible}
        onCancel={() => setDialogVisible(false)}
        title={dialogTitle}
        width={800}
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={formLoading} onClick={handleSubmit}>
              {formLoading ? '提交中...' : '确定'}
            </Button>
          </>
        }
      >
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">政策标题</label>
            <Input
              value={formData.title || ''}
              placeholder="请输入政策标题"
              maxLength={255}
              className={cn(formErrors.title && 'border-red-500')}
              onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
            />
            {formErrors.title && <p className="text-xs text-red-500">{formErrors.title}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">政策类型</label>
            <Select
              value={formData.type || undefined}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, type: value }))}
            >
              <SelectTrigger className={cn(formErrors.type && 'border-red-500')}>
                <SelectValue placeholder="请选择政策类型" />
              </SelectTrigger>
              <SelectContent>
                {typeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formErrors.type && <p className="text-xs text-red-500">{formErrors.type}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">版本号</label>
            <Input
              value={formData.version || ''}
              placeholder="请输入版本号 (例：1.0.0)"
              maxLength={50}
              className={cn(formErrors.version && 'border-red-500')}
              onChange={(e) => setFormData((prev) => ({ ...prev, version: e.target.value }))}
            />
            {formErrors.version && <p className="text-xs text-red-500">{formErrors.version}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">生效日期</label>
            <Input
              type="date"
              value={formData.effectiveDate || ''}
              className={cn(formErrors.effectiveDate && 'border-red-500')}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, effectiveDate: e.target.value }))
              }
            />
            {formErrors.effectiveDate && (
              <p className="text-xs text-red-500">{formErrors.effectiveDate}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">政策内容</label>
            <textarea
              value={formData.content || ''}
              placeholder="请输入政策内容（支持 HTML 格式）"
              rows={15}
              className={cn(
                'w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                formErrors.content && 'border-red-500'
              )}
              onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
            />
            {formErrors.content && <p className="text-xs text-red-500">{formErrors.content}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">状态</label>
            <div className="flex gap-4">
              {statusOptions.map((opt) => (
                <label key={opt.value} className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    value={opt.value}
                    checked={formData.status === opt.value}
                    onChange={() =>
                      setFormData((prev) => ({
                        ...prev,
                        status: opt.value as CompliancePolicy['status'],
                      }))
                    }
                    className="h-4 w-4"
                  />
                  <span className="text-sm">{opt.label}</span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={consentDialogVisible}
        onCancel={() => setConsentDialogVisible(false)}
        title="政策同意记录"
        width={900}
        footer={<Button onClick={() => setConsentDialogVisible(false)}>关闭</Button>}
      >
        {selectedPolicy && (
          <div className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4 border rounded-lg p-4">
              <div><span className="text-sm text-muted-foreground">政策标题：</span><span className="text-sm font-medium">{selectedPolicy.title}</span></div>
              <div><span className="text-sm text-muted-foreground">政策类型：</span><span className="text-sm font-medium">{getTypeLabel(selectedPolicy.type)}</span></div>
              <div><span className="text-sm text-muted-foreground">版本号：</span><span className="text-sm font-medium">{selectedPolicy.version}</span></div>
              <div><span className="text-sm text-muted-foreground">生效日期：</span><span className="text-sm font-medium">{selectedPolicy.effectiveDate}</span></div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="p-3 text-left">用户 ID</th>
                    <th className="p-3 text-left">政策版本</th>
                    <th className="p-3 text-left">同意</th>
                    <th className="p-3 text-left">IP 地址</th>
                    <th className="p-3 text-left">同意时间</th>
                  </tr>
                </thead>
                <tbody>
                  {consentRecords.map((record) => (
                    <tr key={record.id} className="border-b">
                      <td className="p-3 text-sm">{record.userId}</td>
                      <td className="p-3 text-sm">{record.policyVersion}</td>
                      <td className="p-3">
                        <Badge variant={record.agreed ? 'default' : 'destructive'}>
                          {record.agreed ? '是' : '否'}
                        </Badge>
                      </td>
                      <td className="p-3 text-sm">{record.ip}</td>
                      <td className="p-3 text-sm">{record.createdAt}</td>
                    </tr>
                  ))}
                  {consentRecords.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-muted-foreground">
                        暂无记录
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={showDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
        title="删除确认"
        width={400}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>取消</Button>
            <Button variant="destructive" onClick={handleDelete}>确定</Button>
          </>
        }
      >
        <p className="py-4 text-sm">
          确定要删除政策 "{pendingDeleteRow?.title}" 吗？此操作不可恢复！
        </p>
      </Modal>

      <Modal
        open={showPublishConfirm}
        onCancel={() => setShowPublishConfirm(false)}
        title="发布确认"
        width={400}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowPublishConfirm(false)}>取消</Button>
            <Button onClick={handlePublish}>确定</Button>
          </>
        }
      >
        <p className="py-4 text-sm">
          确定要发布政策 "{pendingPublishRow?.title}" 吗？发布后将无法直接修改。
        </p>
      </Modal>
    </div>
  )
}

export default CompliancePolicyPage
