import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AlertTriangle,
  Download,
  Edit,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react'
import {
  batchDeleteQualifications,
  createQualification,
  deleteQualification,
  getExpiredQualifications,
  getShopQualification,
  getShopQualifications,
  updateQualification,
  updateQualificationStatus,
  type ShopQualification,
} from '@/api/platform-operations'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Checkbox } from '@/components/ui/Checkbox'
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

const statusMap: Record<string, { label: string; variant: 'default' | 'destructive' | 'secondary' | 'outline' }> = {
  pending: { label: '待审核', variant: 'outline' },
  approved: { label: '已通过', variant: 'default' },
  rejected: { label: '已拒绝', variant: 'destructive' },
  expired: { label: '已过期', variant: 'secondary' },
}

const qualificationTypeOptions = [
  { value: 'business_license', label: '营业执照' },
  { value: 'food_license', label: '食品经营许可证' },
  { value: 'animal_license', label: '动物防疫合格证' },
  { value: 'fire_safety', label: '消防安全合格证' },
  { value: 'environmental', label: '环保许可证' },
  { value: 'other', label: '其他' },
]

const DEFAULT_FORM = {
  shopId: 0,
  shopName: '',
  merchantId: 0,
  merchantName: '',
  qualificationType: '',
  qualificationName: '',
  certificateNumber: '',
  images: [] as string[],
  validFrom: '',
  validTo: '',
}

const getTypeLabel = (type: string) =>
  qualificationTypeOptions.find((opt) => opt.value === type)?.label || type

const ShopQualificationPage = () => {
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [qualificationTypeFilter, setQualificationTypeFilter] = useState('')
  const [showExpiredOnly, setShowExpiredOnly] = useState(false)
  const [qualifications, setQualifications] = useState<ShopQualification[]>([])

  const [dialogVisible, setDialogVisible] = useState(false)
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [editMode, setEditMode] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState(false)
  const [selectedQualification, setSelectedQualification] = useState<ShopQualification | null>(null)
  const [selectedIds, setSelectedIds] = useState<number[]>([])
  const [imagePreviewUrl, setImagePreviewUrl] = useState('')
  const [imagePreviewVisible, setImagePreviewVisible] = useState(false)

  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 })
  const [form, setForm] = useState(DEFAULT_FORM)
  const [formErrors, setFormErrors] = useState<Record<string, string>>({})

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const fetchQualifications = useCallback(async () => {
    setLoading(true)
    try {
      const params = {
        page: currentPage,
        size: pageSize,
        ...(statusFilter ? { status: statusFilter } : {}),
        ...(qualificationTypeFilter ? { qualificationType: qualificationTypeFilter } : {}),
      }
      const data = showExpiredOnly
        ? await getExpiredQualifications()
        : await getShopQualifications(params)
      setQualifications(data || [])
      setPagination((prev) => ({ ...prev, current: 1 }))
    } catch (error) {
      toast.error('获取资质列表失败')
      console.error('Error fetching qualifications:', error)
    } finally {
      setLoading(false)
    }
  }, [currentPage, pageSize, statusFilter, qualificationTypeFilter, showExpiredOnly])

  useEffect(() => {
    fetchQualifications()
    // 仅首次挂载加载
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filteredQualifications = useMemo(() => {
    let result = qualifications
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(
        (q) =>
          q.shopName?.toLowerCase().includes(keyword) ||
          q.qualificationName?.toLowerCase().includes(keyword) ||
          q.certificateNumber?.toLowerCase().includes(keyword) ||
          q.merchantName?.toLowerCase().includes(keyword)
      )
    }
    if (statusFilter && !showExpiredOnly) {
      result = result.filter((q) => q.status === statusFilter)
    }
    if (qualificationTypeFilter) {
      result = result.filter((q) => q.qualificationType === qualificationTypeFilter)
    }
    return result
  }, [qualifications, searchKeyword, statusFilter, qualificationTypeFilter, showExpiredOnly])

  const total = filteredQualifications.length
  const start = (pagination.current - 1) * pagination.pageSize
  const paginatedList = filteredQualifications.slice(start, start + pagination.pageSize)

  const handleSearch = () => {
    setPagination((prev) => ({ ...prev, current: 1, total: filteredQualifications.length }))
    fetchQualifications()
  }

  const handleReset = () => {
    setSearchKeyword('')
    setStatusFilter('')
    setQualificationTypeFilter('')
    setShowExpiredOnly(false)
    setPagination({ current: 1, pageSize: pagination.pageSize, total: 0 })
    getShopQualifications({ page: 1, size: pagination.pageSize })
      .then((data) => setQualifications(data || []))
      .catch(() => toast.error('获取资质列表失败'))
  }

  const handleSelectionChange = (id: number, checked: boolean) => {
    setSelectedIds((prev) =>
      checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((i) => i !== id)
    )
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectedIds(checked ? paginatedList.map((item) => item.id) : [])
  }

  const isAllSelected =
    paginatedList.length > 0 && paginatedList.every((item) => selectedIds.includes(item.id))

  const handleViewDetail = async (row: ShopQualification) => {
    try {
      setSelectedQualification(await getShopQualification(row.id))
      setDetailDialogVisible(true)
    } catch {
      toast.error('获取资质详情失败')
    }
  }

  const handleAdd = () => {
    setEditMode(false)
    setForm({ ...DEFAULT_FORM, images: [] })
    setFormErrors({})
    setDialogVisible(true)
  }

  const handleEdit = (row: ShopQualification) => {
    setEditMode(true)
    setForm({
      shopId: row.shopId,
      shopName: row.shopName,
      merchantId: row.merchantId,
      merchantName: row.merchantName,
      qualificationType: row.qualificationType,
      qualificationName: row.qualificationName,
      certificateNumber: row.certificateNumber,
      images: [...(row.images || [])],
      validFrom: row.validFrom?.split('T')[0] || '',
      validTo: row.validTo?.split('T')[0] || '',
    })
    setSelectedQualification(row)
    setFormErrors({})
    setDialogVisible(true)
  }

  const validateForm = () => {
    const errors: Record<string, string> = {}
    if (!form.shopName) errors.shopName = '请输入店铺名称'
    if (!form.qualificationType) errors.qualificationType = '请选择资质类型'
    if (!form.qualificationName) errors.qualificationName = '请输入资质名称'
    if (!form.certificateNumber) errors.certificateNumber = '请输入证书编号'
    if (!form.validFrom) errors.validFrom = '请选择有效期开始日期'
    if (!form.validTo) errors.validTo = '请选择有效期结束日期'
    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  const handleSubmit = async () => {
    if (!validateForm()) return
    try {
      const data = {
        ...form,
        validFrom: new Date(form.validFrom).toISOString(),
        validTo: new Date(form.validTo).toISOString(),
      }
      if (editMode && selectedQualification) {
        await updateQualification(selectedQualification.id, data)
        toast.success('更新成功')
      } else {
        await createQualification(data)
        toast.success('添加成功')
      }
      setDialogVisible(false)
      fetchQualifications()
    } catch (error) {
      toast.error('操作失败')
      console.error('Error saving qualification:', error)
    }
  }

  const confirmDelete = async () => {
    if (!selectedQualification) return
    try {
      await deleteQualification(selectedQualification.id)
      toast.success('删除成功')
      setShowDeleteConfirm(false)
      setSelectedQualification(null)
      fetchQualifications()
    } catch {
      toast.error('操作失败')
    }
  }

  const handleBatchDelete = () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要删除的资质')
      return
    }
    setShowBatchDeleteConfirm(true)
  }

  const confirmBatchDelete = async () => {
    try {
      await batchDeleteQualifications(selectedIds)
      toast.success('批量删除成功')
      setSelectedIds([])
      setShowBatchDeleteConfirm(false)
      fetchQualifications()
    } catch {
      toast.error('操作失败')
    }
  }

  const handleImageUpload = (event: ChangeEvent<HTMLInputElement>) => {
    const target = event.target
    const file = target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (e) => {
      if (e.target?.result) {
        setForm((prev) => ({ ...prev, images: [...prev.images, e.target!.result as string] }))
      }
    }
    reader.readAsDataURL(file)
    target.value = ''
  }

  const handleRemoveImage = (index: number) => {
    setForm((prev) => ({ ...prev, images: prev.images.filter((_, i) => i !== index) }))
  }

  const handlePreviewImage = (url: string) => {
    setImagePreviewUrl(url)
    setImagePreviewVisible(true)
  }

  const handleUpdateStatus = async (row: ShopQualification, status: string) => {
    try {
      await updateQualificationStatus(row.id, { status })
      toast.success('状态更新成功')
      fetchQualifications()
    } catch {
      toast.error('操作失败')
    }
  }

  return (
    <div className="shop-qualification-page p-6 space-y-6">
      <nav className="text-sm text-muted-foreground mb-4">
        <Link to="/admin/dashboard" className="hover:underline">首页</Link>
        <span className="mx-2">/</span>
        <span>店铺运营</span>
        <span className="mx-2">/</span>
        <span className="text-foreground">店铺资质管理</span>
      </nav>

      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">关键词搜索</label>
              <div className="relative w-[250px]">
                <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchKeyword}
                  placeholder="请输入店铺名称/资质名称/证书编号"
                  className="pl-8"
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSearch()
                  }}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">资质状态</label>
              <Select
                value={statusFilter || ALL}
                onValueChange={(value) => setStatusFilter(value === ALL ? '' : value)}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
                  <SelectItem value="expired">已过期</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">资质类型</label>
              <Select
                value={qualificationTypeFilter || ALL}
                onValueChange={(value) =>
                  setQualificationTypeFilter(value === ALL ? '' : value)
                }
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="全部类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={ALL}>全部</SelectItem>
                  {qualificationTypeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center space-x-2 pb-2">
              <Checkbox
                id="show-expired"
                checked={showExpiredOnly}
                onCheckedChange={(checked) => setShowExpiredOnly(checked === true)}
              />
              <label htmlFor="show-expired" className="text-sm">仅看过期</label>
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
          <div className="flex flex-wrap items-center justify-between gap-2">
            <CardTitle className="text-lg">店铺资质管理</CardTitle>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" onClick={handleAdd}>
                <Plus className="h-4 w-4 mr-2" />
                添加资质
              </Button>
              <Button
                variant="destructive"
                size="sm"
                disabled={selectedIds.length === 0}
                onClick={handleBatchDelete}
              >
                <Trash2 className="h-4 w-4 mr-2" />
                批量删除
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setShowExpiredOnly(true)
                  getExpiredQualifications()
                    .then((data) => setQualifications(data || []))
                    .catch(() => toast.error('获取资质列表失败'))
                }}
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                查看过期资质
              </Button>
              <Button variant="outline" size="sm" onClick={() => toast.info('导出功能开发中')}>
                <Download className="h-4 w-4 mr-2" />
                导出记录
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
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
                      <Checkbox
                        aria-label="全选资质"
                        checked={isAllSelected}
                        onCheckedChange={(checked) => handleSelectAll(checked === true)}
                      />
                    </th>
                    <th className="p-3 text-left w-20">资质 ID</th>
                    <th className="p-3 text-left">店铺名称</th>
                    <th className="p-3 text-left">商家名称</th>
                    <th className="p-3 text-left w-36">资质类型</th>
                    <th className="p-3 text-left">资质名称</th>
                    <th className="p-3 text-left w-36">证书编号</th>
                    <th className="p-3 text-left w-44">有效期</th>
                    <th className="p-3 text-left w-24">状态</th>
                    <th className="p-3 text-left w-80">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedList.map((row) => (
                    <tr key={row.id} className="border-b hover:bg-muted/50">
                      <td className="p-3">
                        <Checkbox
                          aria-label={`${row.shopName} 选择`}
                          checked={selectedIds.includes(row.id)}
                          onCheckedChange={(checked) =>
                            handleSelectionChange(row.id, checked === true)
                          }
                        />
                      </td>
                      <td className="p-3 text-sm">{row.id}</td>
                      <td className="p-3 text-sm">{row.shopName}</td>
                      <td className="p-3 text-sm">{row.merchantName}</td>
                      <td className="p-3 text-sm">{getTypeLabel(row.qualificationType)}</td>
                      <td className="p-3 text-sm">{row.qualificationName}</td>
                      <td className="p-3 text-sm">{row.certificateNumber}</td>
                      <td className="p-3 text-sm">
                        {row.validFrom?.split('T')[0]} 至 {row.validTo?.split('T')[0]}
                      </td>
                      <td className="p-3">
                        <Badge variant={statusMap[row.status]?.variant || 'outline'}>
                          {statusMap[row.status]?.label || row.status}
                        </Badge>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-2">
                          <Button variant="outline" size="sm" onClick={() => handleViewDetail(row)}>
                            <Eye className="h-3.5 w-3.5 mr-1" />
                            详情
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={row.status === 'expired'}
                            onClick={() => handleEdit(row)}
                          >
                            <Edit className="h-3.5 w-3.5 mr-1" />
                            编辑
                          </Button>
                          {row.status === 'pending' && (
                            <Button
                              className="bg-green-600 hover:bg-green-700 text-white"
                              size="sm"
                              onClick={() => handleUpdateStatus(row, 'approved')}
                            >
                              通过
                            </Button>
                          )}
                          {row.status === 'pending' && (
                            <Button
                              variant="destructive"
                              size="sm"
                              onClick={() => handleUpdateStatus(row, 'rejected')}
                            >
                              拒绝
                            </Button>
                          )}
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => {
                              setSelectedQualification(row)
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
                    onClick={() =>
                      setPagination((prev) => ({ ...prev, current: prev.current - 1 }))
                    }
                  >
                    上一页
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={pagination.current * pagination.pageSize >= total}
                    onClick={() =>
                      setPagination((prev) => ({ ...prev, current: prev.current + 1 }))
                    }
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
        title={editMode && selectedQualification ? '编辑资质' : '添加资质'}
        width={600}
        footer={
          <>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button onClick={handleSubmit}>确认</Button>
          </>
        }
      >
        <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
          <div className="space-y-2">
            <label className="text-sm font-medium">店铺名称</label>
            <Input
              value={form.shopName}
              placeholder="请输入店铺名称"
              className={cn(formErrors.shopName && 'border-red-500')}
              onChange={(e) => setForm((prev) => ({ ...prev, shopName: e.target.value }))}
            />
            {formErrors.shopName && <p className="text-xs text-red-500">{formErrors.shopName}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">商家名称</label>
            <Input
              value={form.merchantName}
              placeholder="请输入商家名称"
              onChange={(e) => setForm((prev) => ({ ...prev, merchantName: e.target.value }))}
            />
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">资质类型</label>
            <Select
              value={form.qualificationType || undefined}
              onValueChange={(value) =>
                setForm((prev) => ({ ...prev, qualificationType: value }))
              }
            >
              <SelectTrigger className={cn(formErrors.qualificationType && 'border-red-500')}>
                <SelectValue placeholder="请选择资质类型" />
              </SelectTrigger>
              <SelectContent>
                {qualificationTypeOptions.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {formErrors.qualificationType && (
              <p className="text-xs text-red-500">{formErrors.qualificationType}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">资质名称</label>
            <Input
              value={form.qualificationName}
              placeholder="请输入资质名称"
              className={cn(formErrors.qualificationName && 'border-red-500')}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, qualificationName: e.target.value }))
              }
            />
            {formErrors.qualificationName && (
              <p className="text-xs text-red-500">{formErrors.qualificationName}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">证书编号</label>
            <Input
              value={form.certificateNumber}
              placeholder="请输入证书编号"
              className={cn(formErrors.certificateNumber && 'border-red-500')}
              onChange={(e) =>
                setForm((prev) => ({ ...prev, certificateNumber: e.target.value }))
              }
            />
            {formErrors.certificateNumber && (
              <p className="text-xs text-red-500">{formErrors.certificateNumber}</p>
            )}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">有效期开始</label>
            <Input
              type="date"
              value={form.validFrom}
              className={cn(formErrors.validFrom && 'border-red-500')}
              onChange={(e) => setForm((prev) => ({ ...prev, validFrom: e.target.value }))}
            />
            {formErrors.validFrom && <p className="text-xs text-red-500">{formErrors.validFrom}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">有效期结束</label>
            <Input
              type="date"
              value={form.validTo}
              className={cn(formErrors.validTo && 'border-red-500')}
              onChange={(e) => setForm((prev) => ({ ...prev, validTo: e.target.value }))}
            />
            {formErrors.validTo && <p className="text-xs text-red-500">{formErrors.validTo}</p>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">资质图片</label>
            <div className="flex flex-wrap gap-2">
              {form.images.map((img, index) => (
                <div
                  key={index}
                  className="relative w-24 h-24 rounded-md overflow-hidden border group cursor-pointer"
                  onClick={() => handlePreviewImage(img)}
                >
                  <img src={img} className="w-full h-full object-cover" alt="资质" />
                  <button
                    type="button"
                    aria-label="移除图片"
                    className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleRemoveImage(index)
                    }}
                  >
                    ×
                  </button>
                </div>
              ))}
              <label className="w-24 h-24 rounded-md border-2 border-dashed border-muted-foreground/25 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                <Plus className="h-6 w-6 text-muted-foreground" />
              </label>
            </div>
          </div>
        </div>
      </Modal>

      <Modal
        open={detailDialogVisible}
        onCancel={() => setDetailDialogVisible(false)}
        title="资质详情"
        width={600}
        footer={<Button onClick={() => setDetailDialogVisible(false)}>关闭</Button>}
      >
        {selectedQualification && (
          <div className="space-y-4 py-4 max-h-[60vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-2 gap-4 border rounded-lg p-4">
              <div><span className="text-sm text-muted-foreground">资质 ID：</span><span className="text-sm font-medium">{selectedQualification.id}</span></div>
              <div><span className="text-sm text-muted-foreground">店铺名称：</span><span className="text-sm font-medium">{selectedQualification.shopName}</span></div>
              <div><span className="text-sm text-muted-foreground">商家名称：</span><span className="text-sm font-medium">{selectedQualification.merchantName}</span></div>
              <div><span className="text-sm text-muted-foreground">资质类型：</span><span className="text-sm font-medium">{getTypeLabel(selectedQualification.qualificationType)}</span></div>
              <div className="col-span-2"><span className="text-sm text-muted-foreground">资质名称：</span><span className="text-sm font-medium">{selectedQualification.qualificationName}</span></div>
              <div className="col-span-2"><span className="text-sm text-muted-foreground">证书编号：</span><span className="text-sm font-medium">{selectedQualification.certificateNumber}</span></div>
              <div className="col-span-2"><span className="text-sm text-muted-foreground">有效期：</span><span className="text-sm font-medium">{selectedQualification.validFrom?.split('T')[0]} 至 {selectedQualification.validTo?.split('T')[0]}</span></div>
              <div className="col-span-2">
                <span className="text-sm text-muted-foreground">状态：</span>
                <Badge variant={statusMap[selectedQualification.status]?.variant || 'outline'}>
                  {statusMap[selectedQualification.status]?.label || selectedQualification.status}
                </Badge>
              </div>
              <div className="col-span-2">
                <span className="text-sm text-muted-foreground">资质图片：</span>
                <div className="flex flex-wrap gap-2 mt-2">
                  {(selectedQualification.images || []).map((img, index) => (
                    <div
                      key={index}
                      className="w-24 h-24 rounded-md overflow-hidden border cursor-pointer hover:scale-110 transition-transform"
                      onClick={() => handlePreviewImage(img)}
                    >
                      <img src={img} className="w-full h-full object-cover" alt="资质" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>

      <Modal
        open={imagePreviewVisible}
        onCancel={() => setImagePreviewVisible(false)}
        title="图片预览"
        width={800}
      >
        <div className="py-4">
          <img src={imagePreviewUrl} className="w-full h-auto rounded-md" alt="预览" />
        </div>
      </Modal>

      <Modal
        open={showDeleteConfirm}
        onCancel={() => setShowDeleteConfirm(false)}
        title="删除确认"
        width={400}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowDeleteConfirm(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmDelete}>确认</Button>
          </>
        }
      >
        <p className="py-4 text-sm">
          确定要删除资质 "{selectedQualification?.qualificationName}" 吗？
        </p>
      </Modal>

      <Modal
        open={showBatchDeleteConfirm}
        onCancel={() => setShowBatchDeleteConfirm(false)}
        title="批量删除"
        width={400}
        footer={
          <>
            <Button variant="outline" onClick={() => setShowBatchDeleteConfirm(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmBatchDelete}>确认</Button>
          </>
        }
      >
        <p className="py-4 text-sm">确定要删除选中的 {selectedIds.length} 个资质吗？</p>
      </Modal>
    </div>
  )
}

export default ShopQualificationPage
