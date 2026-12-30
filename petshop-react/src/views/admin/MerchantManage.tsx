import { useState, useEffect, useMemo , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, Trash2, Home, Store, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle, Button, Input, Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle as DialogTitleComponent, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'

interface Merchant {
  id: number
  name: string
  contactPerson: string
  phone: string
  address: string
  status: string
  createTime: string
  description?: string
  rating?: number
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { label: '待审核', variant: 'secondary' },
  approved: { label: '已通过', variant: 'default' },
  rejected: { label: '已拒绝', variant: 'destructive' }
}

const MerchantManage = () => {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [merchants, setMerchants] = useState<Merchant[]>([])
  const [dialogVisible, setDialogVisible] = useState(false)
  const [rejectDialogVisible, setRejectDialogVisible] = useState(false)
  const [selectedMerchant, setSelectedMerchant] = useState<Merchant | null>(null)
  const [rejectReason, setRejectReason] = useState('')
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  const [pagination, setPagination] = useState({
    current: 1,
    pageSize: 10,
    total: 0
  })

  const [confirmDialog, setConfirmDialog] = useState({
    visible: false,
    title: '',
    message: '',
    type: 'warning' as 'warning' | 'danger' | 'info' | 'success',
    onConfirm: () => {}
  })

  const filteredMerchants = useMemo(() => {
    let result = merchants
    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(m =>
        m.name.toLowerCase().includes(keyword) ||
        (m.phone && m.phone.includes(searchKeyword)) ||
        (m.contactPerson && m.contactPerson.toLowerCase().includes(keyword))
      )
    }
    if (statusFilter) {
      result = result.filter(m => m.status === statusFilter)
    }
    return result
  }, [merchants, searchKeyword, statusFilter])

  const currentPage = pagination.current
  const pageSize = pagination.pageSize
  const paginatedMerchants = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    const end = start + pageSize
    return filteredMerchants.slice(start, end)
  }, [filteredMerchants, currentPage, pageSize])

  const totalPages = useMemo(() => {
    return Math.ceil(pagination.total / pagination.pageSize)
  }, [pagination.total, pagination.pageSize])

  const fetchMerchants = async () => {
    setLoading(true)
    try {
      const response = await fetch('/api/admin/merchants')
      if (!response.ok) throw new Error('获取商家列表失败')
      const data = await response.json()
      const mappedMerchants = data.map((merchant: any) => ({
        id: merchant.id,
        name: merchant.name,
        contactPerson: merchant.contactPerson,
        phone: merchant.phone,
        address: merchant.address,
        status: merchant.status,
        createTime: merchant.createdAt ? new Date(merchant.createdAt).toLocaleString('zh-CN') : ''
      }))
      setMerchants(mappedMerchants)
      setPagination(prev => ({ ...prev, total: mappedMerchants.length }))
    } catch (error) {
      toast.error('获取商家列表失败')
      console.error('Error fetching merchants:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchMerchantsRef = useRef(fetchMerchants)
  fetchMerchantsRef.current = fetchMerchants

  const handleSearch = () => {
    setPagination(prev => ({
      ...prev,
      total: filteredMerchants.length,
      current: 1
    }))
  }

  const handleReset = () => {
    setSearchKeyword('')
    setStatusFilter('')
    setPagination(prev => ({ ...prev, current: 1 }))
  }

  const handlePageChange = (page: number) => {
    setPagination(prev => ({ ...prev, current: page }))
  }

  const handlePageSizeChange = (size: number) => {
    setPagination(prev => ({ ...prev, pageSize: size, current: 1 }))
  }

  const isMerchantSelected = (merchant: Merchant) => {
    return selectedIds.includes(merchant.id)
  }

  const toggleMerchantSelection = (merchant: Merchant) => {
    if (isMerchantSelected(merchant)) {
      setSelectedIds(selectedIds.filter(id => id !== merchant.id))
    } else {
      setSelectedIds(prev => ([...prev, merchant.id]))
    }
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedMerchants.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(paginatedMerchants.map(m => m.id))
    }
  }

  const showConfirm = (title: string, message: string, type: 'warning' | 'danger' | 'info' | 'success', onConfirm: () => void) => {
    setConfirmDialog({
      visible: true,
      title,
      message,
      type,
      onConfirm
    })
  }

  const handleConfirm = () => {
    confirmDialog.onConfirm()
    setConfirmDialog(prev => ({ ...prev, visible: false }))
  }

  const handleViewDetail = (row: Merchant) => {
    setSelectedMerchant(row)
    setDialogVisible(true)
  }

  const handleApprove = async (row: Merchant) => {
    showConfirm(
      '审核确认',
      '确认通过该商家审核?',
      'success',
      async () => {
        try {
          const response = await fetch(`/api/admin/merchants/${row.id}/audit`, {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status: 'approved' })
          })
          if (!response.ok) throw new Error('操作失败')
          toast.success('商家审核已通过')
          fetchMerchantsRef.current()
          setDialogVisible(false)
        } catch (err: unknown) {
          toast.error('操作失败')
          console.error('Error approving merchant:', err)
        }
      }
    )
  }

  const handleReject = (row: Merchant) => {
    setSelectedMerchant(row)
    setRejectReason('')
    setRejectDialogVisible(true)
  }

  const confirmReject = async () => {
    if (!rejectReason.trim()) {
      toast.warning('请填写拒绝原因')
      return
    }
    try {
      const response = await fetch(`/api/admin/merchants/${selectedMerchant!.id}/audit`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ 
          status: 'rejected',
          reason: rejectReason 
        })
      })
      if (!response.ok) throw new Error('操作失败')
      toast.success('已拒绝该商家')
      fetchMerchantsRef.current()
      setRejectDialogVisible(false)
    } catch (error) {
      toast.error('操作失败')
      console.error('Error rejecting merchant:', error)
    }
  }

  const handleDelete = async (row: Merchant) => {
    showConfirm(
      '删除确认',
      `确定要删除商家 "${row.name}" 吗？`,
      'danger',
      async () => {
        try {
          const response = await fetch(`/api/admin/merchants/${row.id}`, {
            method: 'DELETE'
          })
          if (!response.ok) throw new Error('操作失败')
          toast.success('删除成功')
          fetchMerchantsRef.current()
        } catch (err: unknown) {
          toast.error('操作失败')
          console.error('Error deleting merchant:', err)
        }
      }
    )
  }

  const handleBatchAudit = async () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要审核的商家')
      return
    }
    const pendingSelected = merchants.filter(m => selectedIds.includes(m.id) && m.status === 'pending')
    if (pendingSelected.length === 0) {
      toast.warning('选中的商家中没有待审核的')
      return
    }
    showConfirm(
      '批量审核',
      `确认通过选中的 ${pendingSelected.length} 个商家审核?`,
      'success',
      async () => {
        try {
          for (const merchant of pendingSelected) {
            const response = await fetch(`/api/admin/merchants/${merchant.id}/audit`, {
              method: 'PUT',
              headers: {
                'Content-Type': 'application/json'
              },
              body: JSON.stringify({ status: 'approved' })
            })
            if (!response.ok) throw new Error('操作失败')
          }
          toast.success('批量审核成功')
          setSelectedIds([])
          fetchMerchantsRef.current()
        } catch (err: unknown) {
          toast.error('操作失败')
          console.error('Error batch auditing merchants:', err)
        }
      }
    )
  }

  const handleBatchEnable = async () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要启用的商家')
      return
    }
    showConfirm(
      '批量启用',
      `确认启用选中的 ${selectedIds.length} 个商家?`,
      'success',
      async () => {
        try {
          const response = await fetch('/api/admin/merchants/batch/status', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids: selectedIds, status: 'approved' })
          })
          if (!response.ok) throw new Error('操作失败')
          toast.success('批量启用成功')
          setSelectedIds([])
          fetchMerchantsRef.current()
        } catch (err: unknown) {
          toast.error('操作失败')
          console.error('Error batch enabling merchants:', err)
        }
      }
    )
  }

  const handleBatchDisable = async () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要禁用的商家')
      return
    }
    showConfirm(
      '批量禁用',
      `确认禁用选中的 ${selectedIds.length} 个商家?`,
      'warning',
      async () => {
        try {
          const response = await fetch('/api/admin/merchants/batch/status', {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids: selectedIds, status: 'disabled' })
          })
          if (!response.ok) throw new Error('操作失败')
          toast.success('批量禁用成功')
          setSelectedIds([])
          fetchMerchantsRef.current()
        } catch (err: unknown) {
          toast.error('操作失败')
          console.error('Error batch disabling merchants:', err)
        }
      }
    )
  }

  const handleBatchDelete = async () => {
    if (selectedIds.length === 0) {
      toast.warning('请先选择要删除的商家')
      return
    }
    showConfirm(
      '批量删除',
      `确定要删除选中的 ${selectedIds.length} 个商家吗?此操作不可恢复。`,
      'danger',
      async () => {
        try {
          const response = await fetch('/api/admin/merchants/batch', {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify({ ids: selectedIds })
          })
          if (!response.ok) throw new Error('操作失败')
          toast.success('批量删除成功')
          setSelectedIds([])
          fetchMerchantsRef.current()
        } catch (err: unknown) {
          toast.error('操作失败')
          console.error('Error batch deleting merchants:', err)
        }
      }
    )
  }

  useEffect(() => {
    fetchMerchantsRef.current()
  }, [])

  useEffect(() => {
    setPagination(prev => ({ ...prev, total: filteredMerchants.length }))
  }, [filteredMerchants.length])

  return (
    <div className="merchants-page space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <a onClick={() => navigate('/admin/dashboard')} className="flex items-center hover:text-foreground transition-colors cursor-pointer">
          <Home className="h-4 w-4" />
        </a>
        <span>/</span>
        <span className="flex items-center text-foreground font-medium">
          <Store className="h-4 w-4 mr-1" />
          商家管理
        </span>
      </nav>

      <Card>
        <CardHeader className="pb-4">
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap items-end gap-4">
            <div className="flex-1 min-w-[250px]">
              <label className="text-sm font-medium mb-2 block">关键词搜索</label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  placeholder="请输入商家名称/联系人/手机号"
                  className="pl-10"
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                />
              </div>
            </div>
            <div className="w-[180px]">
              <label className="text-sm font-medium mb-2 block">状态筛选</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger>
                  <SelectValue placeholder="全部状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">全部</SelectItem>
                  <SelectItem value="pending">待审核</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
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
        <CardContent className="pt-6">
          <div className="flex items-center gap-4 mb-4 pb-4 border-b">
            <Button
              variant="default"
              size="sm"
              className="bg-green-600 hover:bg-green-700"
              disabled={selectedIds.length === 0}
              onClick={handleBatchAudit}
            >
              <Check className="h-4 w-4 mr-2" />
              批量审核
            </Button>
            <Button
              variant="default"
              size="sm"
              disabled={selectedIds.length === 0}
              onClick={handleBatchEnable}
            >
              <Check className="h-4 w-4 mr-2" />
              批量启用
            </Button>
            <Button
              variant="default"
              size="sm"
              className="bg-yellow-600 hover:bg-yellow-700"
              disabled={selectedIds.length === 0}
              onClick={handleBatchDisable}
            >
              <X className="h-4 w-4 mr-2" />
              批量禁用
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
          </div>

          <div className="rounded-md border">
            <div className="relative">
              {loading && (
                <div className="absolute inset-0 bg-background/50 flex items-center justify-center z-10">
                  <div className="flex items-center gap-2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                    <span className="text-sm text-muted-foreground">加载中...</span>
                  </div>
                </div>
              )}
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b bg-muted/50">
                    <th className="h-12 px-4 text-left align-middle font-medium w-[55px]">
                      <Checkbox
                        checked={selectedIds.length === paginatedMerchants.length && paginatedMerchants.length > 0}
                        onChange={toggleSelectAll}
                      />
                    </th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[80px]">商家ID</th>
                    <th className="h-12 px-4 text-left align-middle font-medium min-w-[150px]">商家名称</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[120px]">联系人</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[130px]">手机号</th>
                    <th className="h-12 px-4 text-left align-middle font-medium min-w-[180px]">地址</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[100px]">状态</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[180px]">创建时间</th>
                    <th className="h-12 px-4 text-left align-middle font-medium w-[280px]">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedMerchants.map((merchant) => (
                    <tr
                      key={merchant.id}
                      className="border-b transition-colors hover:bg-muted/50"
                    >
                      <td className="p-4">
                        <Checkbox
                          checked={isMerchantSelected(merchant)}
                          onChange={() => toggleMerchantSelection(merchant)}
                        />
                      </td>
                      <td className="p-4">{merchant.id}</td>
                      <td className="p-4 font-medium">{merchant.name}</td>
                      <td className="p-4 text-muted-foreground">{merchant.contactPerson || '-'}</td>
                      <td className="p-4 text-muted-foreground">{merchant.phone || '-'}</td>
                      <td className="p-4 text-muted-foreground">{merchant.address || '-'}</td>
                      <td className="p-4">
                        <Badge
                          variant={statusMap[merchant.status]?.variant || 'outline'}
                          className={
                            merchant.status === 'pending' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' :
                            merchant.status === 'approved' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                            merchant.status === 'rejected' ? 'bg-red-100 text-red-800 hover:bg-red-100' : ''
                          }
                        >
                          {statusMap[merchant.status]?.label || merchant.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-muted-foreground">{merchant.createTime}</td>
                      <td className="p-4">
                        <div className="flex items-center gap-2 flex-wrap">
                          {merchant.status === 'pending' && (
                            <>
                              <Button
                                variant="default"
                                size="sm"
                                className="bg-green-600 hover:bg-green-700"
                                onClick={() => handleApprove(merchant)}
                              >
                                <Check className="h-4 w-4 mr-1" />
                                通过
                              </Button>
                              <Button
                                variant="destructive"
                                size="sm"
                                onClick={() => handleReject(merchant)}
                              >
                                <X className="h-4 w-4 mr-1" />
                                拒绝
                              </Button>
                            </>
                          )}
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleViewDetail(merchant)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            详情
                          </Button>
                          <Button
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(merchant)}
                          >
                            <Trash2 className="h-4 w-4 mr-1" />
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {paginatedMerchants.length === 0 && !loading && (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-muted-foreground">
                        暂无数据
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <span>共 {pagination.total} 条</span>
              <span>每页</span>
              <select
                value={pagination.pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="h-8 w-16 rounded-md border border-input bg-background px-2 text-sm"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>条</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current === 1}
                onClick={() => handlePageChange(1)}
              >
                <ChevronsLeft className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current === 1}
                onClick={() => handlePageChange(pagination.current - 1)}
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1 mx-2">
                <span className="text-sm">{pagination.current}</span>
                <span className="text-sm text-muted-foreground">/</span>
                <span className="text-sm text-muted-foreground">{totalPages || 1}</span>
              </div>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current >= totalPages}
                onClick={() => handlePageChange(pagination.current + 1)}
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8"
                disabled={pagination.current >= totalPages}
                onClick={() => handlePageChange(totalPages)}
              >
                <ChevronsRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitleComponent>商家详情</DialogTitleComponent>
          </DialogHeader>
          {selectedMerchant && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">商家ID</label>
                  <p className="text-sm">{selectedMerchant.id}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">商家名称</label>
                  <p className="text-sm">{selectedMerchant.name}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">联系人</label>
                  <p className="text-sm">{selectedMerchant.contactPerson || '-'}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">手机号</label>
                  <p className="text-sm">{selectedMerchant.phone || '-'}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">地址</label>
                  <p className="text-sm">{selectedMerchant.address || '-'}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">描述</label>
                  <p className="text-sm">{selectedMerchant.description || '-'}</p>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">状态</label>
                  <div>
                    <Badge
                      variant={statusMap[selectedMerchant.status]?.variant || 'outline'}
                      className={
                        selectedMerchant.status === 'pending' ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-100' :
                        selectedMerchant.status === 'approved' ? 'bg-green-100 text-green-800 hover:bg-green-100' :
                        selectedMerchant.status === 'rejected' ? 'bg-red-100 text-red-800 hover:bg-red-100' : ''
                      }
                    >
                      {statusMap[selectedMerchant.status]?.label || selectedMerchant.status}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-sm font-medium text-muted-foreground">评分</label>
                  <p className="text-sm">{selectedMerchant.rating || '-'}</p>
                </div>
                <div className="space-y-1 col-span-2">
                  <label className="text-sm font-medium text-muted-foreground">创建时间</label>
                  <p className="text-sm">{selectedMerchant.createTime}</p>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>关闭</Button>
            {selectedMerchant?.status === 'pending' && (
              <>
                <Button
                  variant="default"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => handleApprove(selectedMerchant)}
                >
                  审核通过
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleReject(selectedMerchant)}
                >
                  审核拒绝
                </Button>
              </>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={rejectDialogVisible} onOpenChange={setRejectDialogVisible}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitleComponent>拒绝原因</DialogTitleComponent>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">请填写拒绝原因</label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="请输入拒绝原因"
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRejectDialogVisible(false)}>取消</Button>
            <Button variant="destructive" onClick={confirmReject}>确认拒绝</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={confirmDialog.visible} onOpenChange={(open) => setConfirmDialog(prev => ({ ...prev, visible: open }))}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitleComponent>{confirmDialog.title}</DialogTitleComponent>
            <DialogDescription>{confirmDialog.message}</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(prev => ({ ...prev, visible: false }))}>
              取消
            </Button>
            <Button
              variant={confirmDialog.type === 'danger' ? 'destructive' : 'default'}
              className={confirmDialog.type === 'success' ? 'bg-green-600 hover:bg-green-700' : ''}
              onClick={handleConfirm}
            >
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MerchantManage
