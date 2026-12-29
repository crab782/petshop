import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Search, RefreshCw, Plus, Download } from 'lucide-react'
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
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

interface Technician {
  id: number
  name: string
}

interface Commission {
  id: number
  technicianId: number
  technicianName: string
  settlementCycle: string
  startDate: string
  endDate: string
  serviceCount: number
  totalRevenue: number
  commissionRate: number
  actualCommission: number
  status: string
  settlementDate: string
  remark: string
}

const getCycleLabel = (type: string): string => {
  const map: Record<string, string> = {
    weekly: '周结',
    monthly: '月结',
    quarterly: '季结',
    yearly: '年结'
  }
  return map[type] || type
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待结算',
    settled: '已结算',
    cancelled: '已取消'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    settled: 'default',
    cancelled: 'outline'
  }
  return map[status] || 'outline'
}

export default function TechnicianCommission() {
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<Commission[]>([])
  const [technicianList, setTechnicianList] = useState<Technician[]>([])
  const [commissionDialogVisible, setCommissionDialogVisible] = useState(false)
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [currentCommission, setCurrentCommission] = useState<Commission | null>(null)

  const [stats, setStats] = useState({
    totalRevenue: 0,
    totalCommission: 0,
    pendingCommission: 0,
    totalServices: 0
  })

  const [filterForm, setFilterForm] = useState({
    technicianId: null as number | null,
    settlementCycle: '',
    status: '',
    startDate: '',
    endDate: ''
  })

  const [commissionForm, setCommissionForm] = useState({
    technicianId: null as number | null,
    settlementCycle: 'monthly',
    startDate: '',
    endDate: '',
    serviceCount: 0,
    totalRevenue: 0,
    commissionRate: 10,
    remark: ''
  })

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const mockData: Commission[] = [
        { id: 1, technicianId: 1, technicianName: '张师傅', settlementCycle: 'monthly', startDate: '2024-01-01', endDate: '2024-01-31', serviceCount: 50, totalRevenue: 15000, commissionRate: 10, actualCommission: 1500, status: 'pending', settlementDate: '', remark: '' }
      ]
      setTableData(mockData)
      setPagination(prev => ({ ...prev, total: mockData.length }))
      calculateStats(mockData)
    } catch (error) {
      toast.error('获取佣金记录失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const calculateStats = (data: Commission[]) => {
    setStats({
      totalServices: data.reduce((sum, c) => sum + c.serviceCount, 0),
      totalRevenue: data.reduce((sum, c) => sum + c.totalRevenue, 0),
      totalCommission: data.reduce((sum, c) => sum + c.actualCommission, 0),
      pendingCommission: data.filter(c => c.status === 'pending').reduce((sum, c) => sum + c.actualCommission, 0)
    })
  }

  const fetchTechnicians = async () => {
    try {
      setTechnicianList([
        { id: 1, name: '张师傅' },
        { id: 2, name: '李师傅' }
      ])
    } catch (error) {
      toast.error('获取技师列表失败')
    }
  }
  const fetchTechniciansRef = useRef(fetchTechnicians)
  fetchTechniciansRef.current = fetchTechnicians

  const handleSearch = () => {
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleReset = () => {
    setFilterForm({
      technicianId: null,
      settlementCycle: '',
      status: '',
      startDate: '',
      endDate: ''
    })
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleAddCommission = () => {
    setCommissionForm({
      technicianId: null,
      settlementCycle: 'monthly',
      startDate: '',
      endDate: '',
      serviceCount: 0,
      totalRevenue: 0,
      commissionRate: 10,
      remark: ''
    })
    setCommissionDialogVisible(true)
  }

  const handleViewDetail = (row: Commission) => {
    setCurrentCommission(row)
    setDetailDialogVisible(true)
  }

  const handleCommissionSubmit = async () => {
    try {
      setSubmitting(true)
      toast.success('创建成功')
      setCommissionDialogVisible(false)
      fetchDataRef.current()
    } catch (error: any) {
      toast.error(error.message || '创建失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleExport = () => {
    toast.success('导出功能开发中...')
  }

  useEffect(() => {
    fetchTechniciansRef.current()
    fetchDataRef.current()
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600 mb-1">¥{stats.totalRevenue.toFixed(2)}</div>
              <div className="text-sm text-gray-500">总收入</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 mb-1">¥{stats.totalCommission.toFixed(2)}</div>
              <div className="text-sm text-gray-500">总佣金</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600 mb-1">¥{stats.pendingCommission.toFixed(2)}</div>
              <div className="text-sm text-gray-500">待结算</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-800 mb-1">{stats.totalServices}</div>
              <div className="text-sm text-gray-500">服务次数</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex flex-wrap gap-4 items-end">
            <div>
              <Label className="mb-1 block text-sm">技师</Label>
              <Select
                value={filterForm.technicianId?.toString() || ''}
                onValueChange={(value) => setFilterForm(prev => ({ ...prev, technicianId: value ? Number(value) : null }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="选择技师" />
                </SelectTrigger>
                <SelectContent>
                  {technicianList.map(tech => (
                    <SelectItem key={tech.id} value={tech.id.toString()}>
                      {tech.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">结算周期</Label>
              <Select
                value={filterForm.settlementCycle}
                onValueChange={(value) => setFilterForm(prev => ({ ...prev, settlementCycle: value }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="选择周期" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">周结</SelectItem>
                  <SelectItem value="monthly">月结</SelectItem>
                  <SelectItem value="quarterly">季结</SelectItem>
                  <SelectItem value="yearly">年结</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">状态</Label>
              <Select
                value={filterForm.status}
                onValueChange={(value) => setFilterForm(prev => ({ ...prev, status: value }))}
              >
                <SelectTrigger className="w-[120px]">
                  <SelectValue placeholder="选择状态" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pending">待结算</SelectItem>
                  <SelectItem value="settled">已结算</SelectItem>
                  <SelectItem value="cancelled">已取消</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block text-sm">日期范围</Label>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={filterForm.startDate}
                  onChange={(e) => setFilterForm(prev => ({ ...prev, startDate: e.target.value }))}
                  className="w-[140px]"
                />
                <span className="text-gray-400 self-center">至</span>
                <Input
                  type="date"
                  value={filterForm.endDate}
                  onChange={(e) => setFilterForm(prev => ({ ...prev, endDate: e.target.value }))}
                  className="w-[140px]"
                />
              </div>
            </div>

            <div className="flex gap-2">
              <Button onClick={handleSearch}>
                <Search className="w-4 h-4 mr-1" />
                搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="w-4 h-4 mr-1" />
                重置
              </Button>
              <Button onClick={handleAddCommission}>
                <Plus className="w-4 h-4 mr-1" />
                创建结算
              </Button>
              <Button variant="secondary" onClick={handleExport}>
                <Download className="w-4 h-4 mr-1" />
                导出报表
              </Button>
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
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">技师</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">结算周期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">周期开始</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">周期结束</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">服务次数</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">总收入</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">佣金比例</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">应发佣金</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">状态</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">结算日期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(row => (
                  <tr key={row.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-3 text-sm border-r">{row.id}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.technicianName}</td>
                    <td className="px-3 py-3 text-sm border-r">
                      <Badge variant="outline">{getCycleLabel(row.settlementCycle)}</Badge>
                    </td>
                    <td className="px-3 py-3 text-sm border-r">{row.startDate}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.endDate}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.serviceCount}</td>
                    <td className="px-3 py-3 text-sm border-r">¥{row.totalRevenue.toFixed(2)}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.commissionRate}%</td>
                    <td className="px-3 py-3 text-sm text-green-600 font-bold border-r">¥{row.actualCommission.toFixed(2)}</td>
                    <td className="px-3 py-3 border-r">
                      <Badge variant={getStatusBadgeVariant(row.status)}>
                        {getStatusLabel(row.status)}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-sm border-r">{row.settlementDate || '-'}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <Button variant="link" className="p-0 h-auto" onClick={() => handleViewDetail(row)}>详情</Button>
                        {row.status === 'pending' && (
                          <Button variant="link" className="p-0 h-auto text-green-600" onClick={() => toast.success('结算成功')}>
                            结算
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end items-center gap-4 mt-4">
            <span className="text-sm text-gray-600">共 {pagination.total} 条</span>
            <div className="flex gap-1">
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
              >
                上一页
              </Button>
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page * pagination.pageSize >= pagination.total}
                onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
              >
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={commissionDialogVisible} onOpenChange={setCommissionDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>创建佣金结算</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="mb-1 block">技师</Label>
              <Select
                value={commissionForm.technicianId?.toString() || ''}
                onValueChange={(value) => setCommissionForm(prev => ({ ...prev, technicianId: value ? Number(value) : null }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择技师" />
                </SelectTrigger>
                <SelectContent>
                  {technicianList.map(tech => (
                    <SelectItem key={tech.id} value={tech.id.toString()}>
                      {tech.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="mb-1 block">结算周期</Label>
              <Select
                value={commissionForm.settlementCycle}
                onValueChange={(value) => setCommissionForm(prev => ({ ...prev, settlementCycle: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择结算周期" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="weekly">周结</SelectItem>
                  <SelectItem value="monthly">月结</SelectItem>
                  <SelectItem value="quarterly">季结</SelectItem>
                  <SelectItem value="yearly">年结</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1 block">周期开始</Label>
                <Input
                  type="date"
                  value={commissionForm.startDate}
                  onChange={(e) => setCommissionForm(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label className="mb-1 block">周期结束</Label>
                <Input
                  type="date"
                  value={commissionForm.endDate}
                  onChange={(e) => setCommissionForm(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1 block">服务次数</Label>
                <Input
                  type="number"
                  min="0"
                  value={commissionForm.serviceCount}
                  onChange={(e) => setCommissionForm(prev => ({ ...prev, serviceCount: Number(e.target.value) }))}
                />
              </div>
              <div>
                <Label className="mb-1 block">总收入</Label>
                <Input
                  type="number"
                  min="0"
                  step="100"
                  value={commissionForm.totalRevenue}
                  onChange={(e) => setCommissionForm(prev => ({ ...prev, totalRevenue: Number(e.target.value) }))}
                />
              </div>
            </div>

            <div>
              <Label className="mb-1 block">佣金比例 (%)</Label>
              <Input
                type="number"
                min="0"
                max="100"
                step="1"
                value={commissionForm.commissionRate}
                onChange={(e) => setCommissionForm(prev => ({ ...prev, commissionRate: Number(e.target.value) }))}
              />
            </div>

            <div>
              <Label className="mb-1 block">备注</Label>
              <textarea
                value={commissionForm.remark}
                onChange={(e) => setCommissionForm(prev => ({ ...prev, remark: e.target.value }))}
                rows={3}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入备注"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCommissionDialogVisible(false)}>取消</Button>
            <Button disabled={submitting} onClick={handleCommissionSubmit}>
              {submitting ? '提交中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-[700px]">
          <DialogHeader>
            <DialogTitle>佣金结算详情</DialogTitle>
          </DialogHeader>
          {currentCommission && (
            <div className="py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">技师</span>
                  <span>{currentCommission.technicianName}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">结算周期</span>
                  <span>{getCycleLabel(currentCommission.settlementCycle)}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">周期开始</span>
                  <span>{currentCommission.startDate}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">周期结束</span>
                  <span>{currentCommission.endDate}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">服务次数</span>
                  <span>{currentCommission.serviceCount}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">总收入</span>
                  <span>¥{currentCommission.totalRevenue.toFixed(2)}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">佣金比例</span>
                  <span>{currentCommission.commissionRate}%</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">应发佣金</span>
                  <span className="text-green-600 font-bold">¥{currentCommission.actualCommission.toFixed(2)}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">状态</span>
                  <Badge variant={getStatusBadgeVariant(currentCommission.status)}>
                    {getStatusLabel(currentCommission.status)}
                  </Badge>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">结算日期</span>
                  <span>{currentCommission.settlementDate || '-'}</span>
                </div>
                <div className="flex border-b pb-2 col-span-2">
                  <span className="text-gray-500 w-24">备注</span>
                  <span>{currentCommission.remark || '-'}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
