import { useState, useEffect, useCallback , useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Plus, Edit, Trash2, Search, RefreshCw, Eye, Users, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from 'lucide-react'
import {
  getCustomers, deleteCustomer, Customer, CustomerListParams,
  getCustomerStats, CustomerStats, addCustomerTag, removeCustomerTag
} from '@/api/crm'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Badge } from '@/components/ui/Badge'
import { Card, CardContent } from '@/components/ui/Card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'

const CustomerList = () => {
  const navigate = useNavigate()

  const [customers, setCustomers] = useState<Customer[]>([])
  const [customerStats, setCustomerStats] = useState<CustomerStats | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [tagDialogVisible, setTagDialogVisible] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  const availableTags = [
    { id: 1, name: 'VIP 客户', color: 'bg-yellow-500' },
    { id: 2, name: '普通客户', color: 'bg-blue-500' },
    { id: 3, name: '新客户', color: 'bg-green-500' },
    { id: 4, name: '沉睡客户', color: 'bg-gray-500' },
    { id: 5, name: '投诉客户', color: 'bg-red-500' }
  ]

  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [queryParams, setQueryParams] = useState<CustomerListParams>({
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    tagId: undefined,
    source: undefined,
    gender: undefined,
    minConsumption: undefined,
    maxConsumption: undefined,
    startDate: undefined,
    endDate: undefined,
    status: undefined
  })

  const totalPages = Math.ceil(total / pageSize)

  const loadCustomerStats = async () => {
    try {
      const stats = await getCustomerStats()
      setCustomerStats(stats)
    } catch (err) {
      console.error('获取客户统计失败:', err)
    }
  }
  const loadCustomerStatsRef = useRef(loadCustomerStats)
  loadCustomerStatsRef.current = loadCustomerStats

  const fetchCustomers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params: CustomerListParams = {
        page: page - 1,
        pageSize,
        keyword: queryParams.keyword || undefined,
        levelId: queryParams.levelId,
        tagId: queryParams.tagId,
        source: queryParams.source,
        gender: queryParams.gender,
        minConsumption: queryParams.minConsumption,
        maxConsumption: queryParams.maxConsumption,
        startDate: queryParams.startDate,
        endDate: queryParams.endDate,
        status: queryParams.status
      }

      const result = await getCustomers(params)
      const customers = Array.isArray(result) ? result : []
      setCustomers(customers)
      setTotal(customers.length)
    } catch (err) {
      console.error('获取客户列表失败:', err)
      setError('获取客户列表失败')
      toast.error('获取客户列表失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, queryParams])

  const handleSearch = () => {
    setPage(1)
    fetchCustomers()
  }

  const handleReset = () => {
    setQueryParams({
      page: 1,
      pageSize: 10,
      keyword: '',
      levelId: undefined,
      tagId: undefined,
      source: undefined,
      gender: undefined,
      minConsumption: undefined,
      maxConsumption: undefined,
      startDate: undefined,
      endDate: undefined,
      status: undefined
    })
    setPage(1)
    fetchCustomers()
  }

  const handlePageChange = (newPage: number) => {
    setPage(newPage)
  }

  const handleSizeChange = (size: number) => {
    setPageSize(size)
    fetchCustomers()
  }

  const handleDelete = async (row: Customer) => {
    if (!window.confirm(`确定要删除客户「${row.name}」吗？`)) return

    try {
      await deleteCustomer(row.id)
      toast.success('删除成功')

      if (customers.length === 1 && page > 1) {
        setPage(prev => prev - 1)
      }
      fetchCustomers()
      loadCustomerStatsRef.current()
    } catch (err: any) {
      toast.error(err.message || '删除失败')
    }
  }

  const handleView = (row: Customer) => {
    navigate(`/merchant/crm/customers/detail?id=${row.id}`)
  }

  const handleEdit = (row: Customer) => {
    navigate(`/merchant/crm/customers/edit?id=${row.id}`)
  }

  const handleAdd = () => {
    navigate('/merchant/crm/customers/edit')
  }

  const handleAddTag = async (customerId: number, tagId: number) => {
    try {
      await addCustomerTag(customerId, tagId)
      toast.success('添加标签成功')
      fetchCustomers()
    } catch (err: any) {
      toast.error(err.message || '添加标签失败')
    }
  }

  const handleRemoveTag = async (customerId: number, tagId: number) => {
    try {
      await removeCustomerTag(customerId, tagId)
      toast.success('删除标签成功')
      fetchCustomers()
    } catch (err: any) {
      toast.error(err.message || '删除标签失败')
    }
  }

  const formatCurrency = (value: number) => {
    if (value === undefined || value === null) return '-'
    return `¥${value.toFixed(2)}`
  }

  const formatDate = (date: string | undefined) => {
    if (!date) return '-'
    return new Date(date).toLocaleDateString('zh-CN')
  }

  const getGenderLabel = (gender: string | undefined) => {
    if (!gender) return '未知'
    return gender === 'male' ? '男' : '女'
  }

  const getLevelTagClass = (level: string | undefined): string => {
    if (!level) return 'bg-gray-100 text-gray-800'
    const levelMap: Record<string, string> = {
      'VIP': 'bg-red-100 text-red-800',
      '黄金': 'bg-yellow-100 text-yellow-800',
      '白银': 'bg-green-100 text-green-800',
      '普通': 'bg-gray-100 text-gray-800'
    }
    return levelMap[level] || 'bg-gray-100 text-gray-800'
  }

  const getTagColorClass = (color: string): string => {
    const colorMap: Record<string, string> = {
      '#E6A23C': 'bg-yellow-500',
      '#409EFF': 'bg-blue-500',
      '#67C23A': 'bg-green-500',
      '#909399': 'bg-gray-500',
      '#F56C6C': 'bg-red-500'
    }
    return colorMap[color] || 'bg-gray-500'
  }

  useEffect(() => {
    loadCustomerStatsRef.current()
  }, [])

  useEffect(() => {
    fetchCustomers()
  }, [fetchCustomers])

  return (
    <div className="crm-customers p-6">
      <div className="grid grid-cols-4 gap-5 mb-6">
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-blue-500 flex items-center justify-center">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{customerStats?.totalCustomers || 0}</div>
                <div className="text-sm text-gray-500">总客户数</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-green-500 flex items-center justify-center">
                <Plus className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{customerStats?.newCustomersThisMonth || 0}</div>
                <div className="text-sm text-gray-500">本月新增</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-yellow-500 flex items-center justify-center">
                <Eye className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{customerStats?.activeCustomers || 0}</div>
                <div className="text-sm text-gray-500">活跃客户</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-lg bg-red-500 flex items-center justify-center">
                <Users className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{customerStats?.highValueCustomers || 0}</div>
                <div className="text-sm text-gray-500">高价值客户</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-between items-center mb-5">
        <h2 className="text-xl font-semibold text-gray-900">客户管理</h2>
        <Button className="bg-primary" onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-1" />
          添加客户
        </Button>
      </div>

      <Card className="mb-4">
        <CardContent className="pt-6">
          <div className="flex flex-wrap gap-4 items-end">
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">关键字</label>
              <Input
                value={queryParams.keyword || ''}
                onChange={(e) => setQueryParams(prev => ({ ...prev, keyword: e.target.value }))}
                placeholder="客户姓名/电话"
                className="w-[180px]"
                onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">客户等级</label>
              <Select value={queryParams.levelId?.toString() || ''} onValueChange={(v) => setQueryParams(prev => ({ ...prev, levelId: v ? Number(v) : undefined }))}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1">VIP</SelectItem>
                  <SelectItem value="2">黄金</SelectItem>
                  <SelectItem value="3">白银</SelectItem>
                  <SelectItem value="4">普通</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-gray-700">性别</label>
              <Select value={queryParams.gender || ''} onValueChange={(v) => setQueryParams(prev => ({ ...prev, gender: v || undefined }))}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">男</SelectItem>
                  <SelectItem value="female">女</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex gap-2">
              <Button className="bg-primary" onClick={handleSearch}>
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

      <Card>
        <CardContent className="pt-6">
          {loading && (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          )}

          {error && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">加载失败，请重试</p>
            </div>
          )}

          {!loading && !error && customers.length === 0 && (
            <div className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                <AlertCircle className="w-8 h-8 text-gray-400" />
              </div>
              <p className="text-gray-500">暂无数据</p>
            </div>
          )}

          {!loading && !error && customers.length > 0 && (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">客户信息</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">等级</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">积分</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">消费统计</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">标签</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">最后到店</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">注册时间</th>
                    <th className="py-3 px-4 text-left text-sm font-medium text-gray-600">操作</th>
                  </tr>
                </thead>
                <tbody>
                  {customers.map((row) => (
                    <tr key={row.id} className="border-b border-gray-100 hover:bg-gray-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                            <Users className="w-5 h-5" />
                          </div>
                          <div>
                            <div className="font-medium text-gray-900">{row.name}</div>
                            <div className="text-xs text-gray-500">{row.phone}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {row.level ? (
                          <Badge className={getLevelTagClass(row.level)}>
                            {row.level}
                          </Badge>
                        ) : (
                          <span className="text-gray-400">-</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{row.points || 0}</td>
                      <td className="py-3 px-4">
                        <div>
                          <div className="text-red-600 font-medium">{formatCurrency(row.totalConsumption || 0)}</div>
                          <div className="text-xs text-gray-500">{row.orderCount || 0}单</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex flex-wrap gap-1">
                          {row.tags?.map((tag) => (
                            <Badge
                              key={tag.id}
                              className={`${getTagColorClass(tag.color || '')} text-white border-0`}
                            >
                              {tag.name}
                            </Badge>
                          ))}
                          {(!row.tags || row.tags.length < 3) && (
                            <Button
                              variant="link"
                              size="sm"
                              className="h-auto p-0 text-primary"
                              onClick={() => { setSelectedCustomer(row); setTagDialogVisible(true) }}
                            >
                              + 添加
                            </Button>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-sm text-gray-700">{formatDate(row.lastVisitTime)}</td>
                      <td className="py-3 px-4 text-sm text-gray-700">{formatDate(row.createTime)}</td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => handleView(row)}>
                            <Eye className="h-4 w-4 mr-1" />
                            详情
                          </Button>
                          <Button variant="link" size="sm" className="h-auto p-0 text-primary" onClick={() => handleEdit(row)}>
                            <Edit className="h-4 w-4 mr-1" />
                            编辑
                          </Button>
                          <Button variant="link" size="sm" className="h-auto p-0 text-red-600" onClick={() => handleDelete(row)}>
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
                <Select value={pageSize.toString()} onValueChange={(v) => handleSizeChange(Number(v))}>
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
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page === 1}
                  onClick={() => handlePageChange(1)}
                >
                  <ChevronsLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page === 1}
                  onClick={() => handlePageChange(page - 1)}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="px-3 text-sm">
                  {page} / {totalPages}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page === totalPages}
                  onClick={() => handlePageChange(page + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8"
                  disabled={page === totalPages}
                  onClick={() => handlePageChange(totalPages)}
                >
                  <ChevronsRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={tagDialogVisible} onOpenChange={setTagDialogVisible}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>选择标签</DialogTitle>
          </DialogHeader>

          <div className="flex flex-wrap gap-2 py-4">
            {availableTags.map((tag) => (
              <Badge
                key={tag.id}
                className={`${tag.color} text-white border-0 cursor-pointer hover:opacity-80`}
                onClick={() => selectedCustomer && handleAddTag(selectedCustomer.id, tag.id)}
              >
                {tag.name}
              </Badge>
            ))}
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setTagDialogVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default CustomerList
