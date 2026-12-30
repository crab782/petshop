import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Phone, MessageSquare, Mail, User, Plus, Search, RefreshCw, ChevronLeft, ChevronRight } from 'lucide-react'
import { getFollowups, createFollowup, Followup } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const FollowupList = () => {
  const [followupList, setFollowupList] = useState<Followup[]>([])
  const [loading, setLoading] = useState(false)
  const [dialogOpen, setDialogOpen] = useState(false)

  const [page, setPage] = useState(1)
  const [pageSize] = useState(10)
  const [total, setTotal] = useState(0)

  const [searchForm, setSearchForm] = useState({
    keyword: '',
    status: ''
  })

  const [formData, setFormData] = useState({
    customerId: 0,
    customerName: '',
    type: 'phone' as 'phone' | 'visit' | 'wechat' | 'email',
    content: '',
    followUpTime: '',
    nextFollowUpTime: '',
    status: 'pending' as 'pending' | 'completed' | 'cancelled'
  })

  const typeMap: Record<string, { text: string; icon: React.ReactNode; color: string }> = {
    phone: { text: '电话', icon: <Phone className="h-4 w-4" />, color: 'bg-blue-100 text-blue-700' },
    wechat: { text: '微信', icon: <MessageSquare className="h-4 w-4" />, color: 'bg-green-100 text-green-700' },
    visit: { text: '上门', icon: <User className="h-4 w-4" />, color: 'bg-orange-100 text-orange-700' },
    email: { text: '邮件', icon: <Mail className="h-4 w-4" />, color: 'bg-purple-100 text-purple-700' }
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待处理', className: 'bg-yellow-100 text-yellow-700' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-700' },
    cancelled: { text: '已取消', className: 'bg-gray-100 text-gray-700' }
  }

  const fetchFollowups = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getFollowups({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined
      })
      const followups: Followup[] = Array.isArray(res) ? res : (res?.data ?? [])
      setFollowupList(followups)
      setTotal(Array.isArray(res) ? followups.length : (res?.total ?? followups.length))
    } catch (error) {
      console.error('获取回访记录失败:', error)
      toast.error('获取回访记录失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm.keyword, searchForm.status])

  const handleSearch = () => {
    setPage(1)
    fetchFollowups()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: '' })
    setPage(1)
    fetchFollowups()
  }

  const handleAdd = () => {
    setFormData({
      customerId: 0,
      customerName: '',
      type: 'phone',
      content: '',
      followUpTime: '',
      nextFollowUpTime: '',
      status: 'pending'
    })
    setDialogOpen(true)
  }

  const handleSubmit = async () => {
    if (!formData.customerName) {
      toast.warning('请填写客户名称')
      return
    }
    if (!formData.content) {
      toast.warning('请填写回访内容')
      return
    }

    try {
      await createFollowup(formData)
      toast.success('添加回访记录成功')
      setDialogOpen(false)
      fetchFollowups()
    } catch (error) {
      toast.error('添加回访记录失败')
    }
  }

  useEffect(() => {
    fetchFollowups()
  }, [fetchFollowups])

  return (
    <div className="p-6">
      <Card className="mb-4">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>回访记录</CardTitle>
            <Button onClick={handleAdd}>
              <Plus className="h-4 w-4 mr-1" />
              添加回访
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 mb-4 p-4 bg-gray-50 rounded-lg">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索客户名称"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.status}
              onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="">全部状态</option>
              <option value="pending">待处理</option>
              <option value="completed">已完成</option>
              <option value="cancelled">已取消</option>
            </select>
            <Button onClick={handleSearch}>
              <Search className="h-4 w-4 mr-1" />
              搜索
            </Button>
            <Button variant="outline" onClick={handleReset}>
              <RefreshCw className="h-4 w-4 mr-1" />
              重置
            </Button>
          </div>

          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>客户</TableHead>
                  <TableHead className="w-[120px]">回访方式</TableHead>
                  <TableHead>内容</TableHead>
                  <TableHead className="w-[160px]">回访时间</TableHead>
                  <TableHead className="w-[160px]">下次回访</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {followupList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.customerName}</TableCell>
                    <TableCell>
                      <Badge className={typeMap[row.type]?.color}>
                        {typeMap[row.type]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell className="max-w-[200px] truncate" title={row.content}>{row.content}</TableCell>
                    <TableCell>{dayjs(row.followUpTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                    <TableCell>{row.nextFollowUpTime ? dayjs(row.nextFollowUpTime).format('YYYY-MM-DD HH:mm') : '-'}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[row.status]?.className}>
                        {statusMap[row.status]?.text}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
                {followupList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无回访记录</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}

          {total > 0 && (
            <div className="flex justify-end items-center gap-2 mt-4">
              <span className="text-sm text-gray-500">共 {total} 条</span>
              <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">第 {page} 页</span>
              <Button variant="outline" size="sm" disabled={page * pageSize >= total} onClick={() => setPage(prev => prev + 1)}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>添加回访记录</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">客户名称</label>
              <Input
                value={formData.customerName}
                onChange={(e) => setFormData(prev => ({ ...prev, customerName: e.target.value }))}
                placeholder="请输入客户名称"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">回访方式</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as 'phone' | 'visit' | 'wechat' | 'email' }))}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="phone">电话回访</option>
                <option value="wechat">微信回访</option>
                <option value="visit">上门拜访</option>
                <option value="email">邮件回访</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">回访时间</label>
              <input
                type="datetime-local"
                value={formData.followUpTime}
                onChange={(e) => setFormData(prev => ({ ...prev, followUpTime: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">下次回访时间</label>
              <input
                type="datetime-local"
                value={formData.nextFollowUpTime}
                onChange={(e) => setFormData(prev => ({ ...prev, nextFollowUpTime: e.target.value }))}
                className="w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">回访内容</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                rows={4}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入回访内容"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleSubmit}>提交</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default FollowupList
