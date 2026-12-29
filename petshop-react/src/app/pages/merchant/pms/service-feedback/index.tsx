import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Search, RefreshCw } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface ServiceFeedback {
  id: number
  serviceName: string
  customerName: string
  rating: number
  content: string
  feedbackDate: string
  status: string
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    processed: 'default',
    ignored: 'outline'
  }
  return map[status] || 'outline'
}

export default function ServiceFeedback() {
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<ServiceFeedback[]>([])
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [currentFeedback, setCurrentFeedback] = useState<ServiceFeedback | null>(null)

  const [stats, setStats] = useState({
    total: 0,
    avgRating: 0,
    pending: 0
  })

  const [filterForm, setFilterForm] = useState({
    rating: '',
    status: '',
    startDate: '',
    endDate: ''
  })

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const mockData: ServiceFeedback[] = [
        { id: 1, serviceName: '宠物美容', customerName: '张先生', rating: 5, content: '服务很好，技师很专业', feedbackDate: '2024-01-15', status: 'pending' }
      ]
      setTableData(mockData)
      setPagination(prev => ({ ...prev, total: mockData.length }))
      calculateStats(mockData)
    } catch (error) {
      toast.error('获取服务反馈失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const calculateStats = (data: ServiceFeedback[]) => {
    const total = data.length
    const avgRating = total > 0 ? data.reduce((sum, f) => sum + f.rating, 0) / total : 0
    const pending = data.filter(f => f.status === 'pending').length
    setStats({ total, avgRating: Math.round(avgRating * 10) / 10, pending })
  }

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleReset = () => {
    setFilterForm({ rating: '', status: '', startDate: '', endDate: '' })
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleViewDetail = (row: ServiceFeedback) => {
    setCurrentFeedback(row)
    setDetailDialogVisible(true)
  }

  useEffect(() => {
    fetchDataRef.current()
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800 mb-1">{stats.total}</div>
              <div className="text-sm text-gray-500">总反馈数</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-1">{stats.avgRating}</div>
              <div className="text-sm text-gray-500">平均评分</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">{stats.pending}</div>
              <div className="text-sm text-gray-500">待处理</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label className="mb-1 block text-sm">评分</Label>
              <Select value={filterForm.rating} onValueChange={(value) => setFilterForm(prev => ({ ...prev, rating: value }))}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="选择评分" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5 星</SelectItem>
                  <SelectItem value="4">4 星</SelectItem>
                  <SelectItem value="3">3 星</SelectItem>
                  <SelectItem value="2">2 星</SelectItem>
                  <SelectItem value="1">1 星</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">状态</Label>
              <Select value={filterForm.status} onValueChange={(value) => setFilterForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待处理</SelectItem>
                  <SelectItem value="processed">已处理</SelectItem>
                  <SelectItem value="ignored">已忽略</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">日期范围</Label>
              <div className="flex gap-2">
                <Input type="date" value={filterForm.startDate} onChange={(e) => setFilterForm(prev => ({ ...prev, startDate: e.target.value }))} className="w-[140px]" />
                <span className="text-gray-400 self-center">至</span>
                <Input type="date" value={filterForm.endDate} onChange={(e) => setFilterForm(prev => ({ ...prev, endDate: e.target.value }))} className="w-[140px]" />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}><Search className="w-4 h-4 mr-1" />搜索</Button>
              <Button variant="outline" onClick={handleReset}><RefreshCw className="w-4 h-4 mr-1" />重置</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-4">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-50 border-b">
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">ID</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">服务项目</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">客户</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">评分</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">反馈内容</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">日期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">状态</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(row => (
                  <tr key={row.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-3 text-sm border-r">{row.id}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.serviceName}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.customerName}</td>
                    <td className="px-3 py-3 text-sm border-r">
                      <div className="flex text-yellow-500">
                        {'★'.repeat(row.rating)}{'☆'.repeat(5 - row.rating)}
                      </div>
                    </td>
                    <td className="px-3 py-3 text-sm border-r truncate max-w-[300px]" title={row.content}>{row.content}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.feedbackDate}</td>
                    <td className="px-3 py-3 border-r">
                      <Badge variant={getStatusBadgeVariant(row.status)}>{row.status === 'pending' ? '待处理' : row.status === 'processed' ? '已处理' : '已忽略'}</Badge>
                    </td>
                    <td className="px-3 py-3">
                      <Button variant="link" className="p-0 h-auto" onClick={() => handleViewDetail(row)}>详情</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end items-center gap-4 mt-4">
            <span className="text-sm text-gray-600">共 {pagination.total} 条</span>
            <div className="flex gap-1">
              <Button variant="outline" size="sm" disabled={pagination.page === 1} onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}>上一页</Button>
              <Button variant="outline" size="sm" disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}>下一页</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>反馈详情</DialogTitle>
          </DialogHeader>
          {currentFeedback && (
            <div className="py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">服务项目</span>
                  <span>{currentFeedback.serviceName}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">客户</span>
                  <span>{currentFeedback.customerName}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">评分</span>
                  <div className="flex text-yellow-500">{'★'.repeat(currentFeedback.rating)}{'☆'.repeat(5 - currentFeedback.rating)}</div>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">日期</span>
                  <span>{currentFeedback.feedbackDate}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">状态</span>
                  <Badge variant={getStatusBadgeVariant(currentFeedback.status)}>{currentFeedback.status}</Badge>
                </div>
                <div className="flex border-b pb-2 col-span-2">
                  <span className="text-gray-500 w-24">反馈内容</span>
                  <span>{currentFeedback.content}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
