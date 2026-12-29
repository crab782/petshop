import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import { Search, RefreshCw, Plus } from 'lucide-react'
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

interface Leave {
  id: number
  technicianId: number
  technicianName: string
  leaveType: string
  startDate: string
  endDate: string
  days: number
  reason: string
  status: string
  approvalDate: string
  approver: string
}

const getTypeLabel = (type: string): string => {
  const map: Record<string, string> = {
    sick: '病假',
    annual: '年假',
    personal: '事假',
    maternity: '产假',
    paternity: '陪产假',
    marriage: '婚假',
    bereavement: '丧假'
  }
  return map[type] || type
}

const getStatusLabel = (status: string): string => {
  const map: Record<string, string> = {
    pending: '待审批',
    approved: '已通过',
    rejected: '已拒绝'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    pending: 'secondary',
    approved: 'default',
    rejected: 'destructive'
  }
  return map[status] || 'outline'
}

export default function TechnicianLeave() {
  const [loading, setLoading] = useState(false)
  const [tableData, setTableData] = useState<Leave[]>([])
  const [technicianList, setTechnicianList] = useState<Technician[]>([])
  const [leaveDialogVisible, setLeaveDialogVisible] = useState(false)
  const [detailDialogVisible, setDetailDialogVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [currentLeave, setCurrentLeave] = useState<Leave | null>(null)

  const [stats, setStats] = useState({
    totalLeaves: 0,
    pendingLeaves: 0,
    totalDays: 0
  })

  const [filterForm, setFilterForm] = useState({
    technicianId: null as number | null,
    leaveType: '',
    status: '',
    startDate: '',
    endDate: ''
  })

  const [leaveForm, setLeaveForm] = useState({
    technicianId: null as number | null,
    leaveType: 'annual',
    startDate: '',
    endDate: '',
    reason: ''
  })

  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 10,
    total: 0
  })

  const fetchData = async () => {
    setLoading(true)
    try {
      const mockData: Leave[] = [
        { id: 1, technicianId: 1, technicianName: '张师傅', leaveType: 'annual', startDate: '2024-01-15', endDate: '2024-01-17', days: 3, reason: '个人原因', status: 'pending', approvalDate: '', approver: '' }
      ]
      setTableData(mockData)
      setPagination(prev => ({ ...prev, total: mockData.length }))
      calculateStats(mockData)
    } catch (error) {
      toast.error('获取请假记录失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const calculateStats = (data: Leave[]) => {
    setStats({
      totalLeaves: data.length,
      pendingLeaves: data.filter(l => l.status === 'pending').length,
      totalDays: data.reduce((sum, l) => sum + l.days, 0)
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
      leaveType: '',
      status: '',
      startDate: '',
      endDate: ''
    })
    setPagination(prev => ({ ...prev, page: 1 }))
    fetchDataRef.current()
  }

  const handleAddLeave = () => {
    setLeaveForm({
      technicianId: null,
      leaveType: 'annual',
      startDate: '',
      endDate: '',
      reason: ''
    })
    setLeaveDialogVisible(true)
  }

  const handleViewDetail = (row: Leave) => {
    setCurrentLeave(row)
    setDetailDialogVisible(true)
  }

  const handleLeaveSubmit = async () => {
    try {
      setSubmitting(true)
      toast.success('提交成功')
      setLeaveDialogVisible(false)
      fetchDataRef.current()
    } catch (error: any) {
      toast.error(error.message || '提交失败')
    } finally {
      setSubmitting(false)
    }
  }

  const handleApprove = async (id: number, approved: boolean) => {
    try {
      toast.success(approved ? '已通过' : '已拒绝')
      fetchDataRef.current()
    } catch (error: any) {
      toast.error(error.message || '操作失败')
    }
  }

  useEffect(() => {
    fetchTechniciansRef.current()
    fetchDataRef.current()
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-gray-800 mb-1">{stats.totalLeaves}</div>
              <div className="text-sm text-gray-500">总请假数</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-600 mb-1">{stats.pendingLeaves}</div>
              <div className="text-sm text-gray-500">待审批</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-600 mb-1">{stats.totalDays}</div>
              <div className="text-sm text-gray-500">总天数</div>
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
              <Label className="mb-1 block text-sm">请假类型</Label>
              <Select
                value={filterForm.leaveType}
                onValueChange={(value) => setFilterForm(prev => ({ ...prev, leaveType: value }))}
              >
                <SelectTrigger className="w-[150px]">
                  <SelectValue placeholder="选择类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sick">病假</SelectItem>
                  <SelectItem value="annual">年假</SelectItem>
                  <SelectItem value="personal">事假</SelectItem>
                  <SelectItem value="maternity">产假</SelectItem>
                  <SelectItem value="paternity">陪产假</SelectItem>
                  <SelectItem value="marriage">婚假</SelectItem>
                  <SelectItem value="bereavement">丧假</SelectItem>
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
                  <SelectItem value="pending">待审批</SelectItem>
                  <SelectItem value="approved">已通过</SelectItem>
                  <SelectItem value="rejected">已拒绝</SelectItem>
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
              <Button onClick={handleAddLeave}>
                <Plus className="w-4 h-4 mr-1" />
                申请请假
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
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">类型</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">开始日期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">结束日期</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">天数</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">原因</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">状态</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600 border-r">审批人</th>
                  <th className="px-3 py-3 text-left text-sm font-medium text-gray-600">操作</th>
                </tr>
              </thead>
              <tbody>
                {tableData.map(row => (
                  <tr key={row.id} className="border-b hover:bg-gray-50">
                    <td className="px-3 py-3 text-sm border-r">{row.id}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.technicianName}</td>
                    <td className="px-3 py-3 text-sm border-r">
                      <Badge variant="outline">{getTypeLabel(row.leaveType)}</Badge>
                    </td>
                    <td className="px-3 py-3 text-sm border-r">{row.startDate}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.endDate}</td>
                    <td className="px-3 py-3 text-sm border-r">{row.days}天</td>
                    <td className="px-3 py-3 text-sm border-r truncate max-w-[200px]" title={row.reason}>{row.reason}</td>
                    <td className="px-3 py-3 border-r">
                      <Badge variant={getStatusBadgeVariant(row.status)}>
                        {getStatusLabel(row.status)}
                      </Badge>
                    </td>
                    <td className="px-3 py-3 text-sm border-r">{row.approver || '-'}</td>
                    <td className="px-3 py-3">
                      <div className="flex gap-2">
                        <Button variant="link" className="p-0 h-auto" onClick={() => handleViewDetail(row)}>详情</Button>
                        {row.status === 'pending' && (
                          <>
                            <Button variant="link" className="p-0 h-auto text-green-600" onClick={() => handleApprove(row.id, true)}>通过</Button>
                            <Button variant="link" className="p-0 h-auto text-red-600" onClick={() => handleApprove(row.id, false)}>拒绝</Button>
                          </>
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
              <Button variant="outline" size="sm" disabled={pagination.page === 1} onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}>上一页</Button>
              <Button variant="outline" size="sm" disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}>下一页</Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={leaveDialogVisible} onOpenChange={setLeaveDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>申请请假</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label className="mb-1 block">技师</Label>
              <Select
                value={leaveForm.technicianId?.toString() || ''}
                onValueChange={(value) => setLeaveForm(prev => ({ ...prev, technicianId: value ? Number(value) : null }))}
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
              <Label className="mb-1 block">请假类型</Label>
              <Select
                value={leaveForm.leaveType}
                onValueChange={(value) => setLeaveForm(prev => ({ ...prev, leaveType: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="选择请假类型" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sick">病假</SelectItem>
                  <SelectItem value="annual">年假</SelectItem>
                  <SelectItem value="personal">事假</SelectItem>
                  <SelectItem value="maternity">产假</SelectItem>
                  <SelectItem value="paternity">陪产假</SelectItem>
                  <SelectItem value="marriage">婚假</SelectItem>
                  <SelectItem value="bereavement">丧假</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label className="mb-1 block">开始日期</Label>
                <Input
                  type="date"
                  value={leaveForm.startDate}
                  onChange={(e) => setLeaveForm(prev => ({ ...prev, startDate: e.target.value }))}
                />
              </div>
              <div>
                <Label className="mb-1 block">结束日期</Label>
                <Input
                  type="date"
                  value={leaveForm.endDate}
                  onChange={(e) => setLeaveForm(prev => ({ ...prev, endDate: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <Label className="mb-1 block">请假原因</Label>
              <textarea
                value={leaveForm.reason}
                onChange={(e) => setLeaveForm(prev => ({ ...prev, reason: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="请输入请假原因"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setLeaveDialogVisible(false)}>取消</Button>
            <Button disabled={submitting} onClick={handleLeaveSubmit}>
              {submitting ? '提交中...' : '确定'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailDialogVisible} onOpenChange={setDetailDialogVisible}>
        <DialogContent className="max-w-[600px]">
          <DialogHeader>
            <DialogTitle>请假详情</DialogTitle>
          </DialogHeader>
          {currentLeave && (
            <div className="py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">技师</span>
                  <span>{currentLeave.technicianName}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">请假类型</span>
                  <span>{getTypeLabel(currentLeave.leaveType)}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">开始日期</span>
                  <span>{currentLeave.startDate}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">结束日期</span>
                  <span>{currentLeave.endDate}</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">天数</span>
                  <span>{currentLeave.days}天</span>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">状态</span>
                  <Badge variant={getStatusBadgeVariant(currentLeave.status)}>
                    {getStatusLabel(currentLeave.status)}
                  </Badge>
                </div>
                <div className="flex border-b pb-2">
                  <span className="text-gray-500 w-24">审批人</span>
                  <span>{currentLeave.approver || '-'}</span>
                </div>
                <div className="flex border-b pb-2 col-span-2">
                  <span className="text-gray-500 w-24">请假原因</span>
                  <span>{currentLeave.reason}</span>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}
