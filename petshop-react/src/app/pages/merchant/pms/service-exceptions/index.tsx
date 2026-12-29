import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Search, RefreshCw, AlertTriangle } from 'lucide-react'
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

interface ServiceException {
  id: number
  serviceName: string
  exceptionType: string
  level: string
  description: string
  occurrenceDate: string
  status: string
  handler: string
}

const getTypeBadgeVariant = (type: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    delay: 'secondary',
    quality: 'destructive',
    complaint: 'destructive',
    equipment: 'default',
    staff: 'outline'
  }
  return map[type] || 'outline'
}

const getLevelBadgeVariant = (level: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    low: 'outline',
    medium: 'secondary',
    high: 'default',
    critical: 'destructive'
  }
  return map[level] || 'outline'
}

export default function ServiceExceptions() {
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<ServiceException[]>([])
  const [stats, setStats] = useState({ total: 0, pending: 0, critical: 0 })
  const [filterForm, setFilterForm] = useState({ exceptionType: '', level: '', status: '', startDate: '', endDate: '' })
  const [pagination, setPagination] = useState({ page: 1, pageSize: 10, total: 0 })

  const fetchData = async () => {
    setLoading(true)
    try {
      const mockData: ServiceException[] = [
        { id: 1, serviceName: '宠物美容', exceptionType: 'delay', level: 'medium', description: '服务延迟 30 分钟', occurrenceDate: '2024-01-15', status: 'pending', handler: '' }
      ]
      setTableData(mockData)
      setPagination(prev => ({ ...prev, total: mockData.length }))
      setStats({ total: mockData.length, pending: mockData.filter(i => i.status === 'pending').length, critical: mockData.filter(i => i.level === 'critical').length })
    } catch (error) {
      toast.error('获取服务异常失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const handleSearch = () => { setPagination(prev => ({ ...prev, page: 1 })); fetchDataRef.current() }
  const handleReset = () => { setFilterForm({ exceptionType: '', level: '', status: '', startDate: '', endDate: '' }); setPagination(prev => ({ ...prev, page: 1 })); fetchDataRef.current() }

  useEffect(() => { fetchDataRef.current() }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card><CardContent className="p-4"><div className="text-center"><div className="text-3xl font-bold text-gray-800 mb-1">{stats.total}</div><div className="text-sm text-gray-500">总异常数</div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-center"><div className="text-3xl font-bold text-yellow-600 mb-1">{stats.pending}</div><div className="text-sm text-gray-500">待处理</div></div></CardContent></Card>
        <Card><CardContent className="p-4"><div className="text-center"><div className="text-3xl font-bold text-red-600 mb-1">{stats.critical}</div><div className="text-sm text-gray-500">严重异常</div></div></CardContent></Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label className="mb-1 block text-sm">异常类型</Label>
              <Select value={filterForm.exceptionType} onValueChange={(value) => setFilterForm(prev => ({ ...prev, exceptionType: value }))}>
                <SelectTrigger className="w-[150px]"><SelectValue placeholder="选择类型" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="delay">服务延迟</SelectItem>
                  <SelectItem value="quality">质量问题</SelectItem>
                  <SelectItem value="complaint">客户投诉</SelectItem>
                  <SelectItem value="equipment">设备故障</SelectItem>
                  <SelectItem value="staff">人员问题</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block text-sm">严重程度</Label>
              <Select value={filterForm.level} onValueChange={(value) => setFilterForm(prev => ({ ...prev, level: value }))}>
                <SelectTrigger className="w-[120px]"><SelectValue placeholder="选择级别" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">低</SelectItem>
                  <SelectItem value="medium">中</SelectItem>
                  <SelectItem value="high">高</SelectItem>
                  <SelectItem value="critical">严重</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="mb-1 block text-sm">状态</Label>
              <Select value={filterForm.status} onValueChange={(value) => setFilterForm(prev => ({ ...prev, status: value }))}>
                <SelectTrigger className="w-[120px]"><SelectValue placeholder="选择状态" /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待处理</SelectItem>
                  <SelectItem value="processing">处理中</SelectItem>
                  <SelectItem value="resolved">已解决</SelectItem>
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
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">异常类型</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">级别</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">描述</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">发生日期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">状态</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">处理人</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(row => (
                  <tr key={row.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-3 text-sm border-r">{row.id}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.serviceName}</td>
                    <td className="px-3 py-3 text-sm border-r"><Badge variant={getTypeBadgeVariant(row.exceptionType)}>{row.exceptionType}</Badge></td>
                    <td className="px-3 py-3 text-sm border-r"><Badge variant={getLevelBadgeVariant(row.level)}>{row.level}</Badge></td>
                    <td className="px-3 py-3 text-sm border-r truncate max-w-[200px]" title={row.description}>{row.description}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.occurrenceDate}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.status}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.handler || '-'}</td>
                    <td className="px-3 py-3"><Button variant="link" className="p-0 h-auto" onClick={() => toast.info('处理功能开发中...')}>处理</Button></td>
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
    </div>
  )
}
