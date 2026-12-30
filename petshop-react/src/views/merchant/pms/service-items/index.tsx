import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, Settings2, FileText, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Checkbox } from '@/components/ui/Checkbox'
import {
  getServiceItems,
  deleteServiceItem,
  batchUpdateServiceItemsStatus,
  batchDeleteServiceItems,
  type PmsServiceItem
} from '@/api/pms'

const serviceTypes = [
  { value: 'grooming', label: '美容洗护' },
  { value: 'medical', label: '医疗服务' },
  { value: 'boarding', label: '寄养服务' },
  { value: 'training', label: '训练服务' },
  { value: 'transportation', label: '出行服务' },
  { value: 'funeral', label: '殡葬服务' },
  { value: 'other', label: '其他服务' }
]

const serviceTypeColors: Record<string, string> = {
  grooming: 'bg-blue-100 text-blue-800',
  medical: 'bg-red-100 text-red-800',
  boarding: 'bg-yellow-100 text-yellow-800',
  training: 'bg-purple-100 text-purple-800',
  transportation: 'bg-cyan-100 text-cyan-800',
  funeral: 'bg-gray-100 text-gray-800',
  other: 'bg-green-100 text-green-800'
}

const ServiceItemsPage: React.FC = () => {
  const navigate = useNavigate()
  const [serviceItems, setServiceItems] = useState<PmsServiceItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedRows, setSelectedRows] = useState<PmsServiceItem[]>([])
  const [selectAll, setSelectAll] = useState(false)

  const [keyword, setKeyword] = useState('')
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined)
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined)
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all')
  const [statusFilter, setStatusFilter] = useState('all')

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)

  const fetchServiceItems = async () => {
    setLoading(true)
    try {
      const res = await getServiceItems()
      const raw = res as any
      setServiceItems(Array.isArray(raw) ? raw : Array.isArray(raw?.data) ? raw.data : [])
    } catch (error) {
      toast.error('获取服务项目列表失败')
      console.error('获取服务项目列表失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchServiceItemsRef = useRef(fetchServiceItems)
  fetchServiceItemsRef.current = fetchServiceItems

  useEffect(() => {
    fetchServiceItemsRef.current()
  }, [])

  const filteredServiceItems = useMemo(() => {
    let result = [...serviceItems]

    if (keyword) {
      const searchLower = keyword.toLowerCase()
      result = result.filter(s =>
        s.name.toLowerCase().includes(searchLower) ||
        (s.description && s.description.toLowerCase().includes(searchLower)) ||
        (s.code && s.code.toLowerCase().includes(searchLower))
      )
    }

    if (minPrice !== undefined) {
      result = result.filter(s => s.price >= minPrice!)
    }
    if (maxPrice !== undefined) {
      result = result.filter(s => s.price <= maxPrice!)
    }

    if (statusFilter !== 'all') {
      result = result.filter(s => s.status.toString() === statusFilter)
    }

    if (serviceTypeFilter !== 'all') {
      result = result.filter(s => s.type === serviceTypeFilter)
    }

    return result
  }, [serviceItems, keyword, minPrice, maxPrice, statusFilter, serviceTypeFilter])

  const total = filteredServiceItems.length
  const totalPages = Math.ceil(total / pageSize)

  const paginatedServiceItems = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredServiceItems.slice(start, end)
  }, [filteredServiceItems, page, pageSize])

  const filterKey = `${keyword}|${minPrice}|${maxPrice}|${statusFilter}|${serviceTypeFilter}`
  const [prevFilterKey, setPrevFilterKey] = useState(filterKey)
  if (filterKey !== prevFilterKey) {
    setPrevFilterKey(filterKey)
    setPage(1)
  }

  const handleAdd = () => {
    navigate('/merchant/pms/service-items/edit')
  }

  const handleEdit = (row: PmsServiceItem) => {
    navigate(`/merchant/pms/service-items/edit?id=${row.id}`)
  }

  const handleDelete = async (row: PmsServiceItem) => {
    if (!confirm(`确定要删除服务项目"${row.name}"吗？`)) return

    try {
      await deleteServiceItem(row.id)
      toast.success('删除成功')
      fetchServiceItemsRef.current()
    } catch (error: any) {
      toast.error('删除失败')
      console.error('删除失败:', error)
    }
  }

  const handleStatusChange = async (row: PmsServiceItem) => {
    const newStatus = row.status === 1 ? 0 : 1
    try {
      await batchUpdateServiceItemsStatus([row.id], newStatus)
      toast.success(`${newStatus === 1 ? '启用' : '禁用'}成功`)
      setServiceItems(prev => prev.map(item => 
        item.id === row.id ? { ...item, status: newStatus } : item
      ))
    } catch (error) {
      toast.error('状态更新失败')
      console.error('状态更新失败:', error)
    }
  }

  const handleSelectAll = (checked: boolean) => {
    setSelectAll(checked)
    if (checked) {
      setSelectedRows([...paginatedServiceItems])
    } else {
      setSelectedRows([])
    }
  }

  const handleSelectRow = (row: PmsServiceItem, checked: boolean) => {
    if (checked) {
      if (!selectedRows.find(r => r.id === row.id)) {
        setSelectedRows(prev => ([...prev, row]))
      }
    } else {
      setSelectedRows(selectedRows.filter(r => r.id !== row.id))
    }
  }

  const isRowSelected = (row: PmsServiceItem) => {
    return selectedRows.some(r => r.id === row.id)
  }

  const handleBatchEnable = async () => {
    if (selectedRows.length === 0) {
      toast.warning('请先选择服务项目')
      return
    }
    try {
      const ids = selectedRows.map(row => row.id)
      await batchUpdateServiceItemsStatus(ids, 1)
      toast.success('批量启用成功')
      fetchServiceItemsRef.current()
      setSelectedRows([])
    } catch (error) {
      toast.error('批量启用失败')
      console.error('批量启用失败:', error)
    }
  }

  const handleBatchDisable = async () => {
    if (selectedRows.length === 0) {
      toast.warning('请先选择服务项目')
      return
    }
    try {
      const ids = selectedRows.map(row => row.id)
      await batchUpdateServiceItemsStatus(ids, 0)
      toast.success('批量禁用成功')
      fetchServiceItemsRef.current()
      setSelectedRows([])
    } catch (error) {
      toast.error('批量禁用失败')
      console.error('批量禁用失败:', error)
    }
  }

  const handleBatchDelete = async () => {
    if (selectedRows.length === 0) {
      toast.warning('请先选择服务项目')
      return
    }
    if (!confirm(`确定要删除选中的 ${selectedRows.length} 个服务项目吗？`)) return

    try {
      await batchDeleteServiceItems(selectedRows.map(row => row.id))
      toast.success('批量删除成功')
      setSelectedRows([])
      fetchServiceItemsRef.current()
    } catch (error: any) {
      toast.error('批量删除失败')
      console.error('批量删除失败:', error)
    }
  }

  const handleReset = () => {
    setKeyword('')
    setMinPrice(undefined)
    setMaxPrice(undefined)
    setStatusFilter('all')
    setServiceTypeFilter('all')
    setPage(1)
  }

  const formatPrice = (price: number) => {
    return `¥${price.toFixed(2)}`
  }

  const formatDuration = (duration: number | undefined) => {
    if (!duration) return '-'
    if (duration >= 60) {
      const hours = Math.floor(duration / 60)
      const minutes = duration % 60
      return minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`
    }
    return `${duration}分钟`
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const getServiceTypeLabel = (type: string | undefined) => {
    if (!type) return '其他服务'
    const found = serviceTypes.find(s => s.value === type)
    return found ? found.label : '其他服务'
  }

  const handleManageProcess = (row: PmsServiceItem) => {
    navigate(`/merchant/pms/service-process?serviceItemId=${row.id}`)
  }

  const handleManageStandard = (row: PmsServiceItem) => {
    navigate(`/merchant/pms/service-standard?serviceItemId=${row.id}`)
  }

  return (
    <div className="pms-service-items">
      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-900">PMS 服务项目管理</h2>
        <Button className="bg-primary" onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-1" />
          添加服务项目
        </Button>
      </div>

      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">服务名称</label>
              <Input
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="请输入服务名称、编码或描述"
                className="w-[200px]"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">价格区间</label>
              <div className="flex items-center gap-2">
                <Input
                  value={minPrice ?? ''}
                  onChange={(e) => setMinPrice(e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  placeholder="最低价"
                  className="w-[120px]"
                />
                <span className="text-gray-500">-</span>
                <Input
                  value={maxPrice ?? ''}
                  onChange={(e) => setMaxPrice(e.target.value ? Number(e.target.value) : undefined)}
                  type="number"
                  placeholder="最高价"
                  className="w-[120px]"
                />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">服务类型</label>
              <Select value={serviceTypeFilter} onValueChange={setServiceTypeFilter}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {serviceTypes.map(type => (
                    <SelectItem key={type.value} value={type.value}>{type.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">状态</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  <SelectItem value="1">启用</SelectItem>
                  <SelectItem value="0">禁用</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button className="bg-primary" onClick={() => setPage(1)}>
                <Search className="h-4 w-4 mr-1" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="h-4 w-4 mr-1" />
                重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="flex gap-3 mb-4 items-center">
        <Button variant="outline" disabled={selectedRows.length === 0} onClick={handleBatchEnable}>
          批量启用
        </Button>
        <Button variant="outline" disabled={selectedRows.length === 0} onClick={handleBatchDisable}>
          批量禁用
        </Button>
        <Button variant="destructive" disabled={selectedRows.length === 0} onClick={handleBatchDelete}>
          批量删除
        </Button>
        {selectedRows.length > 0 && (
          <span className="text-sm text-gray-500 ml-4">
            已选择 {selectedRows.length} 项
          </span>
        )}
      </div>

      <Card>
        <CardContent className="pt-6">
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : paginatedServiceItems.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无服务项目数据</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 text-left w-12">
                      <Checkbox
                        checked={selectAll}
                        onCheckedChange={handleSelectAll}
                      />
                    </th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">服务图片</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">服务名称</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">服务编码</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">描述</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">服务类型</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">价格</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">时长</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">状态</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">是否热门</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">创建时间</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedServiceItems.map(item => (
                    <tr key={item.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4">
                        <Checkbox
                          checked={isRowSelected(item)}
                          onCheckedChange={(checked) => handleSelectRow(item, !!checked)}
                        />
                      </td>
                      <td className="py-3 px-4">
                        {item.images ? (
                          <img
                            src={item.images.split(',')[0]}
                            alt={item.name}
                            className="w-20 h-20 rounded-lg object-cover"
                          />
                        ) : (
                          <div className="w-20 h-20 rounded-lg bg-gray-100 flex items-center justify-center text-gray-400 text-xs">
                            暂无图片
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{item.name}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{item.code || '-'}</td>
                      <td className="py-3 px-4 text-sm text-gray-700 max-w-[200px] truncate">{item.description || '-'}</td>
                      <td className="py-3 px-4">
                        <Badge className={serviceTypeColors[item.type || 'other']}>
                          {getServiceTypeLabel(item.type)}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm font-medium text-red-600">{formatPrice(item.price)}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{formatDuration(item.duration)}</td>
                      <td className="py-3 px-4">
                        <button
                          className="relative inline-flex h-6 w-11 items-center rounded-full transition-colors"
                          style={{ backgroundColor: item.status === 1 ? 'var(--primary)' : '#d1d5db' }}
                          onClick={() => handleStatusChange(item)}
                        >
                          <span
                            className="inline-block h-4 w-4 transform rounded-full bg-white transition-transform"
                            style={{ transform: item.status === 1 ? 'translateX(24px)' : 'translateX(4px)' }}
                          />
                        </button>
                      </td>
                      <td className="py-3 px-4">
                        {item.isPopular === 1 ? (
                          <Badge variant="destructive">热门</Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{formatDate(item.createdAt)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => handleEdit(item)}>
                            <Edit className="h-4 w-4 mr-1" />
                            编辑
                          </Button>
                          <Button variant="link" size="sm" className="h-auto p-0 text-yellow-600" onClick={() => handleManageProcess(item)}>
                            <Settings2 className="h-4 w-4 mr-1" />
                            流程
                          </Button>
                          <Button variant="link" size="sm" className="h-auto p-0 text-green-600" onClick={() => handleManageStandard(item)}>
                            <FileText className="h-4 w-4 mr-1" />
                            标准
                          </Button>
                          <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => handleDelete(item)}>
                            <Trash2 className="h-4 w-4 mr-1" />
                            删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {total > 0 && (
            <div className="flex items-center justify-between mt-4 pt-4 border-t">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <span>共 {total} 条</span>
                <span>每页</span>
                <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                  <SelectTrigger className="w-[70px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="10">10</SelectItem>
                    <SelectItem value="20">20</SelectItem>
                    <SelectItem value="50">50</SelectItem>
                  </SelectContent>
                </Select>
                <span>条</span>
              </div>
              <div className="flex items-center gap-1">
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === 1} onClick={() => setPage(1)}>
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === 1} onClick={() => setPage(prev => prev - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-3 text-sm">{page} / {totalPages}</span>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === totalPages} onClick={() => setPage(prev => prev + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="icon" className="h-8 w-8" disabled={page === totalPages} onClick={() => setPage(totalPages)}>
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceItemsPage
