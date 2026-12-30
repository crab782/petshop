import { useRef } from 'react'
import React, { useState, useEffect, useMemo } from 'react'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, Eye, Edit, Calendar, Clock, Users, XCircle, Video } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/Dialog'
import { Label } from '@/components/ui/Label'
import { getMeetings, createMeeting, updateMeeting, cancelMeeting, type Meeting } from '@/api/oa'

const statusOptions = [
  { value: 'all', label: '全部' },
  { value: 'scheduled', label: '已安排' },
  { value: 'in_progress', label: '进行中' },
  { value: 'completed', label: '已完成' },
  { value: 'cancelled', label: '已取消' }
]

const MeetingsPage: React.FC = () => {
  const [meetings, setMeetings] = useState<Meeting[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogVisible, setDialogVisible] = useState(false)
  const [detailVisible, setDetailVisible] = useState(false)
  const [selectedMeeting, setSelectedMeeting] = useState<Meeting | null>(null)
  const [isEdit, setIsEdit] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)

  const [searchKeyword, setSearchKeyword] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [formData, setFormData] = useState({
    title: '',
    startTime: '',
    endTime: '',
    location: '',
    attendees: '',
    agenda: '',
    notes: ''
  })

  const fetchMeetings = async () => {
    setLoading(true)
    try {
      const res = await getMeetings({
        page: page - 1,
        pageSize,
        status: filterStatus !== 'all' ? filterStatus : undefined,
        keyword: searchKeyword || undefined
      })

      if (res && (res as any).data && (res as any).data.list) {
        setMeetings((res as any).data.list)
        setTotal((res as any).data.total || 0)
      } else {
        setMeetings([])
        setTotal(0)
      }
    } catch (error) {
      toast.error('获取会议列表失败')
      setMeetings([])
      setTotal(0)
    } finally {
      setLoading(false)
    }
  }
  const fetchMeetingsRef = useRef(fetchMeetings)
  fetchMeetingsRef.current = fetchMeetings

  useEffect(() => {
    fetchMeetingsRef.current()
  }, [page, pageSize, fetchMeetingsRef])

  const filteredMeetings = useMemo(() => {
    let result = meetings

    if (searchKeyword) {
      const keyword = searchKeyword.toLowerCase()
      result = result.filter(item =>
        item.title.toLowerCase().includes(keyword) ||
        (item.location && item.location.toLowerCase().includes(keyword))
      )
    }

    if (filterStatus !== 'all') {
      result = result.filter(item => item.status === filterStatus)
    }

    return result
  }, [meetings, searchKeyword, filterStatus])

  const paginatedMeetings = useMemo(() => {
    const start = (page - 1) * pageSize
    const end = start + pageSize
    return filteredMeetings.slice(start, end)
  }, [filteredMeetings, page, pageSize])

  const handleCreate = () => {
    setIsEdit(false)
    setEditingId(null)
    setFormData({
      title: '',
      startTime: '',
      endTime: '',
      location: '',
      attendees: '',
      agenda: '',
      notes: ''
    })
    setDialogVisible(true)
  }

  const handleEdit = (row: Meeting) => {
    setIsEdit(true)
    setEditingId(row.id)
    setFormData({
      title: row.title,
      startTime: row.startTime ? row.startTime.slice(0, 16) : '',
      endTime: row.endTime ? row.endTime.slice(0, 16) : '',
      location: row.location || '',
      attendees: row.attendees?.join(',') || '',
      agenda: row.agenda || '',
      notes: row.notes || ''
    })
    setDialogVisible(true)
  }

  const handleSave = async () => {
    if (!formData.title) {
      toast.error('请输入会议标题')
      return
    }
    if (!formData.startTime) {
      toast.error('请选择开始时间')
      return
    }
    if (!formData.endTime) {
      toast.error('请选择结束时间')
      return
    }

    setLoading(true)
    try {
      const data = {
        title: formData.title,
        startTime: formData.startTime,
        endTime: formData.endTime,
        location: formData.location,
        attendees: formData.attendees ? formData.attendees.split(',').map(s => s.trim()) : [],
        agenda: formData.agenda,
        notes: formData.notes,
        status: 'scheduled' as const,
        organizerId: 1,
        organizerName: '当前用户'
      }

      if (isEdit && editingId) {
        await updateMeeting(editingId, data)
        toast.success('会议更新成功')
      } else {
        await createMeeting(data)
        toast.success('会议创建成功')
      }
      setDialogVisible(false)
      fetchMeetings()
    } catch (error) {
      toast.error(isEdit ? '更新会议失败' : '创建会议失败')
    } finally {
      setLoading(false)
    }
  }

  const handleViewDetail = (row: Meeting) => {
    setSelectedMeeting(row)
    setDetailVisible(true)
  }

  const handleCancel = async (row: Meeting) => {
    if (!confirm(`确定要取消会议"${row.title}"吗？`)) return

    try {
      await cancelMeeting(row.id)
      toast.success('会议已取消')
      fetchMeetings()
    } catch (error) {
      toast.error('取消会议失败')
    }
  }

  const resetFilters = () => {
    setSearchKeyword('')
    setFilterStatus('all')
    setPage(1)
    fetchMeetings()
  }

  const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
    const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
      scheduled: 'outline',
      in_progress: 'default',
      completed: 'secondary',
      cancelled: 'destructive'
    }
    return map[status] || 'secondary'
  }

  const getStatusText = (status: string) => {
    const map: Record<string, string> = {
      scheduled: '已安排',
      in_progress: '进行中',
      completed: '已完成',
      cancelled: '已取消'
    }
    return map[status] || status
  }

  const formatDateTime = (date: string) => {
    if (!date) return '-'
    return new Date(date).toLocaleString('zh-CN')
  }

  const stats = useMemo(() => {
    const scheduled = meetings.filter(m => m.status === 'scheduled').length
    const inProgress = meetings.filter(m => m.status === 'in_progress').length
    const completed = meetings.filter(m => m.status === 'completed').length
    const cancelled = meetings.filter(m => m.status === 'cancelled').length

    return { scheduled, inProgress, completed, cancelled, total: meetings.length }
  }, [meetings])

  return (
    <div className="p-6 space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.total}</div>
                <div className="text-sm text-gray-500">总会议数</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.scheduled}</div>
                <div className="text-sm text-gray-500">已安排</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <Video className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.inProgress}</div>
                <div className="text-sm text-gray-500">进行中</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.completed}</div>
                <div className="text-sm text-gray-500">已完成</div>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center">
                <XCircle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{stats.cancelled}</div>
                <div className="text-sm text-gray-500">已取消</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <CardTitle>会议管理</CardTitle>
            <div className="flex items-center gap-2">
              <Button onClick={handleCreate}>
                <Plus className="w-4 h-4 mr-2" />
                新建会议
              </Button>
              <Button variant="outline" onClick={fetchMeetings}>
                <RefreshCw className="w-4 h-4 mr-2" />
                刷新
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-6">
            <Input value={searchKeyword} onChange={(e) => setSearchKeyword(e.target.value)} placeholder="搜索会议标题/地点" className="w-48" onKeyDown={(e) => e.key === 'Enter' && fetchMeetings()} />
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue placeholder="会议状态" />
              </SelectTrigger>
              <SelectContent>
                {statusOptions.map(status => (
                  <SelectItem key={status.value} value={status.value}>{status.label}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={resetFilters}>重置</Button>
          </div>

          <div className="border rounded-lg overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-48">会议标题</TableHead>
                  <TableHead className="w-36">开始时间</TableHead>
                  <TableHead className="w-36">结束时间</TableHead>
                  <TableHead className="w-32">会议地点</TableHead>
                  <TableHead className="w-24">组织人</TableHead>
                  <TableHead className="w-24">状态</TableHead>
                  <TableHead className="w-40">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedMeetings.map(row => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.title}</TableCell>
                    <TableCell>{formatDateTime(row.startTime)}</TableCell>
                    <TableCell>{formatDateTime(row.endTime)}</TableCell>
                    <TableCell>{row.location || '-'}</TableCell>
                    <TableCell>{row.organizerName}</TableCell>
                    <TableCell>
                      <Badge variant={getStatusVariant(row.status)}>{getStatusText(row.status)}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => handleViewDetail(row)}>
                          <Eye className="w-4 h-4 mr-1" />
                          详情
                        </Button>
                        {(row.status === 'scheduled') && (
                          <>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(row)}>
                              <Edit className="w-4 h-4 mr-1" />
                              编辑
                            </Button>
                            <Button variant="ghost" size="sm" className="text-red-600" onClick={() => handleCancel(row)}>
                              取消
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {paginatedMeetings.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无会议数据</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>

          <div className="flex items-center justify-between mt-4">
            <div className="text-sm text-gray-500">共 {total} 条记录</div>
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
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                上一页
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page >= Math.ceil(total / pageSize)} onClick={() => setPage(prev => prev + 1)}>
                下一页
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Dialog open={dialogVisible} onOpenChange={setDialogVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{isEdit ? '编辑会议' : '新建会议'}</DialogTitle>
            <DialogDescription>请填写会议信息</DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="space-y-2">
              <Label>会议标题</Label>
              <Input value={formData.title} onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))} placeholder="请输入会议标题" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>开始时间</Label>
                <Input value={formData.startTime} onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))} type="datetime-local" />
              </div>
              <div className="space-y-2">
                <Label>结束时间</Label>
                <Input value={formData.endTime} onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))} type="datetime-local" />
              </div>
            </div>
            <div className="space-y-2">
              <Label>会议地点</Label>
              <Input value={formData.location} onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))} placeholder="请输入会议地点" />
            </div>
            <div className="space-y-2">
              <Label>参会人员 (逗号分隔)</Label>
              <Input value={formData.attendees} onChange={(e) => setFormData(prev => ({ ...prev, attendees: e.target.value }))} placeholder="如：张三,李四,王五" />
            </div>
            <div className="space-y-2">
              <Label>会议议程</Label>
              <textarea value={formData.agenda} onChange={(e) => setFormData(prev => ({ ...prev, agenda: e.target.value }))} placeholder="请输入会议议程" rows={3} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" />
            </div>
            <div className="space-y-2">
              <Label>会议备注</Label>
              <textarea value={formData.notes} onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))} placeholder="请输入会议备注" rows={2} className="w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogVisible(false)}>取消</Button>
            <Button disabled={loading} onClick={handleSave}>保存</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={detailVisible} onOpenChange={setDetailVisible}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{selectedMeeting?.title}</DialogTitle>
          </DialogHeader>
          {selectedMeeting && (
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-gray-500">开始时间</Label>
                  <p className="font-medium">{formatDateTime(selectedMeeting.startTime)}</p>
                </div>
                <div>
                  <Label className="text-gray-500">结束时间</Label>
                  <p className="font-medium">{formatDateTime(selectedMeeting.endTime)}</p>
                </div>
                <div>
                  <Label className="text-gray-500">会议地点</Label>
                  <p className="font-medium">{selectedMeeting.location || '-'}</p>
                </div>
                <div>
                  <Label className="text-gray-500">组织人</Label>
                  <p className="font-medium">{selectedMeeting.organizerName}</p>
                </div>
                <div>
                  <Label className="text-gray-500">状态</Label>
                  <p><Badge variant={getStatusVariant(selectedMeeting.status)}>{getStatusText(selectedMeeting.status)}</Badge></p>
                </div>
                <div>
                  <Label className="text-gray-500">参会人员</Label>
                  <p className="font-medium">{selectedMeeting.attendees?.join(', ') || '-'}</p>
                </div>
              </div>
              <div>
                <Label className="text-gray-500">会议议程</Label>
                <p className="mt-1 whitespace-pre-wrap">{selectedMeeting.agenda || '-'}</p>
              </div>
              <div>
                <Label className="text-gray-500">会议备注</Label>
                <p className="mt-1 whitespace-pre-wrap">{selectedMeeting.notes || '-'}</p>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDetailVisible(false)}>关闭</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default MeetingsPage
