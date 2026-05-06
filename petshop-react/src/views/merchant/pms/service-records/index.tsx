import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Download, Plus, Eye, Check } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { getServiceRecords, updateServiceRecord, type ServiceRecordDTO } from '@/api/pmsServiceRecord'

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const ServiceRecordsPage: React.FC = () => {
  const navigate = useNavigate()
  const [serviceRecords, setServiceRecords] = useState<ServiceRecordDTO[]>([])
  const [loading, setLoading] = useState(false)
  const [searchKeyword, setSearchKeyword] = useState('')
  const [searchStatus, setSearchStatus] = useState('all')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const filteredRecords = useMemo(() => {
    let result = serviceRecords

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.recordNo?.toLowerCase().includes(keyword) ||
        item.userName?.toLowerCase().includes(keyword) ||
        item.petName?.toLowerCase().includes(keyword) ||
        item.serviceItemName?.toLowerCase().includes(keyword) ||
        item.technicianName?.toLowerCase().includes(keyword)
      )
    }

    if (searchStatus !== 'all') {
      result = result.filter(item => item.status === searchStatus)
    }

    if (startDate && endDate) {
      result = result.filter(item => {
        const recordDate = new Date(item.startTime || '')
        return recordDate >= new Date(startDate) && recordDate <= new Date(endDate)
      })
    }

    return result
  }, [serviceRecords, searchKeyword, searchStatus, startDate, endDate])

  const paginatedRecords = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredRecords.slice(start, end)
  }, [filteredRecords, page, pageSize])

  const totalCount = filteredRecords.length

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      in_progress: 'default',
      completed: 'default',
      cancelled: 'secondary'
    }
    return map[status] || 'secondary'
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消'
    }
    return map[status] || status
  }

  const fetchServiceRecords = async () => {
    setLoading(true)
    try {
      const res = await getServiceRecords({
        page: page - 1,
        size: pageSize,
        sortBy: 'createdAt',
        sortDir: 'desc',
        status: searchStatus !== 'all' ? searchStatus : undefined,
        keyword: searchKeyword || undefined
      })

      if (res && res.data && res.data.list) {
        setServiceRecords(res.data.list)
        setTotal(res.data.total || 0)
      } else {
        setServiceRecords([])
        setTotal(0)
      }
    } catch (error) {
      toast.error('获取服务记录列表失败')
      setServiceRecords([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchServiceRecords()
  }, [])

  const handleViewDetail = (row: ServiceRecordDTO) => {
    navigate(`/merchant/pms/service-records/detail?id=${row.id}`)
  }

  const handleComplete = async (row: ServiceRecordDTO) => {
    try {
      await updateServiceRecord(row.id, {
        endTime: new Date().toISOString(),
        status: 'completed'
      })
      toast.success('服务已完成')
      fetchServiceRecords()
    } catch (error) {
      toast.error('完成服务失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setSearchStatus('all')
    setStartDate('')
    setEndDate('')
    setPage(1)
    fetchServiceRecords()
  }

  const exportRecords = () => {
    const data = filteredRecords
    if (data.length === 0) {
      toast.warning('没有可导出的数据')
      return
    }

    const headers = ['记录编号', '预约编号', '用户名称', '宠物名称', '服务名称', '技师', '开始时间', '结束时间', '时长 (分钟)', '状态', '质量评分']
    const rows = data.map(item => [
      item.recordNo || '-',
      item.appointmentNo || '-',
      item.userName || '-',
      item.petName || '-',
      item.serviceItemName || '-',
      item.technicianName || '-',
      item.startTime || '-',
      item.endTime || '-',
      item.actualDuration || '-',
      getStatusText(item.status),
      item.qualityScore ? item.qualityScore.toFixed(1) : '-'
    ])

    const csvContent = [headers, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n')

    const BOM = '\uFEFF'
    const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `服务记录_${new Date().toISOString().split('T')[0]}.csv`
    link.click()
    URL.revokeObjectURL(link.href)
    toast.success('导出成功')
  }

  const inProgressCount = serviceRecords.filter(r => r.status === 'in_progress').length
  const completedCount = serviceRecords.filter(r => r.status === 'completed').length
  const avgScore = useMemo(() => {
    const scored = serviceRecords.filter(r => r.qualityScore)
    return scored.length > 0 ? (scored.reduce((sum, r) => sum + (r.qualityScore || 0), 0) / scored.length).toFixed(1) : '0.0'
  }, [serviceRecords])

  const formatDate = (date: string | undefined) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('zh-CN')
  }

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold">{totalCount}</div>
              <div className="text-sm text-gray-500 mt-1">总记录数</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600">{inProgressCount}</div>
              <div className="text-sm text-gray-500 mt-1">进行中</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-green-600">{completedCount}</div>
              <div className="text-sm text-gray-500 mt-1">已完成</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-orange-600">{avgScore}</div>
              <div className="text-sm text-gray-500 mt-1">平均评分</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>服务记录管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={() => navigate('/merchant/pms/service-records/create')}>
                <Plus className="w-4 h-4 mr-2" />
                添加记录
              </Button>
              <Button variant="outline" onClick={fetchServiceRecords}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
              <Button variant="default" onClick={exportRecords}>
                <Download className="w-4 h-4 mr-2" />
                导出
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索记录编号/用户/宠物/服务/技师" className="w-48" />
            <Select value={searchStatus} onValueChange={setSearchStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="状态筛选" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(option => (
                  <SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Input value={startDate} onChange={(e) => setStartDate(e.target.value)} type="date" className="w-32" />
              <span className="text-gray-500">至</span>
              <Input value={endDate} onChange={(e) => setEndDate(e.target.value)} type="date" className="w-32" />
            </div>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-28">记录编号</TableHead>
                  <TableHead className="w-28">预约编号</TableHead>
                  <TableHead className="w-24">用户名称</TableHead>
                  <TableHead className="w-24">宠物名称</TableHead>
                  <TableHead className="w-36">服务名称</TableHead>
                  <TableHead className="w-24">技师</TableHead>
                  <TableHead className="w-36">开始时间</TableHead>
                  <TableHead className="w-36">结束时间</TableHead>
                  <TableHead className="w-24">时长 (分钟)</TableHead>
                  <TableHead className="w-20">质量评分</TableHead>
                  <TableHead className="w-20">状态</TableHead>
                  <TableHead className="w-32">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedRecords.map(row => (
                  <TableRow key={row.id}>
                    <TableCell>{row.recordNo}</TableCell>
                    <TableCell>{row.appointmentNo}</TableCell>
                    <TableCell>{row.userName}</TableCell>
                    <TableCell>{row.petName}</TableCell>
                    <TableCell>{row.serviceItemName}</TableCell>
                    <TableCell>{row.technicianName}</TableCell>
                    <TableCell>{formatDate(row.startTime)}</TableCell>
                    <TableCell>{row.endTime ? formatDate(row.endTime) : '-'}</TableCell>
                    <TableCell>{row.actualDuration || '-'}</TableCell>
                    <TableCell>
                      {row.qualityScore ? (
                        <Badge variant="default">{row.qualityScore.toFixed(1)}</Badge>
                      ) : '-'}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(row.status)}>
                        {getStatusText(row.status)}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="w-4 h-4 mr-1" />
                          详情
                        </Button>
                        {row.status === 'in_progress' && (
                          <Button variant="ghost" size="sm" className="text-green-600" onClick={() => handleComplete(row)}>
                            <Check className="w-4 h-4 mr-1" />
                            完成
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedRecords.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={12} className="text-center py-8 text-gray-500">暂无服务记录数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {totalCount} 条记录</div>
            <div className="flex items-center gap-2">
              <Select value={pageSize.toString()} onValueChange={(v) => { setPageSize(Number(v)); setPage(1); }}>
                <SelectTrigger className="w-[100px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10条/页</SelectItem>
                  <SelectItem value="20">20条/页</SelectItem>
                  <SelectItem value="50">50条/页</SelectItem>
                </SelectContent>
              </Select>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
                上一页
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(totalCount / pageSize)} onClick={() => setPage(page + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export default ServiceRecordsPage
