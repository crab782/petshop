import { useState, useEffect, useCallback } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Input } from '@/components/ui/Input'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/Dialog'
import { Search, RefreshCw, Bell, Clock, AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'
import { getMembers, Member } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const defaultTemplates = {
  sms: '尊敬的{username}，您的会员资格即将于{expiryDate}到期，请及时续费以继续享受会员权益。退订回T',
  wechat: '尊敬的{username}，您的会员资格即将到期，请及时续费以继续享受专属优惠和服务！',
  email: '尊敬的{username}：您的会员资格即将于{expiryDate}到期。请及时续费以继续享受我们的优质服务和专属优惠。'
}

const ExpiringMembers = () => {
  const [memberList, setMemberList] = useState<Member[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [searchForm, setSearchForm] = useState({ keyword: '', status: 'active' })
  const [dialogOpen, setDialogOpen] = useState(false)
  const [currentMember, setCurrentMember] = useState<Member | null>(null)
  const [formData, setFormData] = useState({ channel: 'sms' as 'sms' | 'wechat' | 'email', content: '' })

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '活跃', className: 'bg-green-100 text-green-700' },
    inactive: { text: '不活跃', className: 'bg-orange-100 text-orange-700' },
    frozen: { text: '冻结', className: 'bg-red-100 text-red-700' }
  }

  const fetchExpiringMembers = useCallback(async () => {
    setLoading(true)
    try {
      const res: any = await getMembers({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        status: searchForm.status || undefined
      })
      const list: Member[] = Array.isArray(res) ? res : (res?.data ?? [])
      setMemberList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? list.length))
    } catch (error) {
      console.error('获取即将过期会员失败:', error)
      toast.error('获取即将过期会员失败，请稍后重试')
      setMemberList([])
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm])

  const handleSearch = () => {
    setPage(1)
    fetchExpiringMembers()
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', status: 'active' })
    setPage(1)
    fetchExpiringMembers()
  }

  const handleSendReminder = (member: Member) => {
    setCurrentMember(member)
    setFormData({ channel: 'sms', content: '' })
    setDialogOpen(true)
  }

  const handleChannelChange = (channel: 'sms' | 'wechat' | 'email') => {
    setFormData(prev => ({ ...prev, channel, content: prev.content || '' }))
  }

  const handleConfirmSend = () => {
    if (!formData.content) {
      toast.warning('请输入提醒内容')
      return
    }
    toast.success(`已向 ${currentMember?.username || '会员'} 发送提醒`)
    setDialogOpen(false)
  }

  useEffect(() => {
    fetchExpiringMembers()
  }, [fetchExpiringMembers])

  return (
    <div className="p-6">
      <Card className="mb-4">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            <CardTitle>即将过期会员</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3 p-4 bg-gray-50 rounded-lg mb-4">
            <Input
              value={searchForm.keyword}
              onChange={(e) => setSearchForm(prev => ({ ...prev, keyword: e.target.value }))}
              placeholder="搜索会员名称/手机号"
              className="max-w-xs"
              onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
            />
            <select
              value={searchForm.status}
              onChange={(e) => setSearchForm(prev => ({ ...prev, status: e.target.value }))}
              className="px-3 py-2 border rounded-md text-sm"
            >
              <option value="active">活跃</option>
              <option value="inactive">不活跃</option>
              <option value="frozen">冻结</option>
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
                  <TableHead>会员名称</TableHead>
                  <TableHead className="w-[120px]">手机号</TableHead>
                  <TableHead className="w-[100px]">等级</TableHead>
                  <TableHead className="w-[120px] text-right">累计消费</TableHead>
                  <TableHead className="w-[120px]">最后消费</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
                  <TableHead className="w-[120px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {memberList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell className="font-medium">{row.username}</TableCell>
                    <TableCell>{row.phone}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{row.levelName || '普通会员'}</Badge>
                    </TableCell>
                    <TableCell className="text-right">¥{row.consumedAmount?.toFixed(2)}</TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1 text-yellow-600">
                        <Clock className="h-4 w-4" />
                        {row.lastOrderTime ? dayjs(row.lastOrderTime).format('YYYY-MM-DD') : '从未消费'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge className={statusMap[row.status]?.className}>
                        {statusMap[row.status]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Button variant="link" size="sm" onClick={() => handleSendReminder(row)}>
                        <Bell className="h-4 w-4 mr-1" />
                        发送提醒
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
                {memberList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无即将过期会员</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}

          {total > 0 && (
            <div className="flex justify-end items-center gap-2 mt-4">
              <span className="text-sm text-gray-500">共 {total} 条</span>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1) }}
                className="rounded-md border px-2 py-1 text-sm"
              >
                <option value={10}>10条/页</option>
                <option value={20}>20条/页</option>
              </select>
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
        <DialogContent className="max-w-[520px]">
          <DialogHeader>
            <DialogTitle>发送续费提醒</DialogTitle>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div>
              <label className="text-sm font-medium mb-1 block">接收会员</label>
              <div className="text-sm">{currentMember?.username}（{currentMember?.phone}）</div>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">发送渠道</label>
              <select
                value={formData.channel}
                onChange={(e) => handleChannelChange(e.target.value as 'sms' | 'wechat' | 'email')}
                className="w-full px-3 py-2 border rounded-md"
              >
                <option value="sms">短信</option>
                <option value="wechat">微信</option>
                <option value="email">邮件</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">提醒内容</label>
              <textarea
                value={formData.content}
                onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                rows={5}
                className="w-full px-3 py-2 border rounded-md resize-none"
                placeholder={defaultTemplates[formData.channel].replace(/\{username\}/g, currentMember?.username || '').replace(/\{expiryDate\}/g, '')}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>取消</Button>
            <Button onClick={handleConfirmSend}>
              <Bell className="h-4 w-4 mr-1" />
              发送
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ExpiringMembers
