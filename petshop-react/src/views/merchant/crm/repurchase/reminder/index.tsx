import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Bell, Send, ChevronLeft, ChevronRight } from 'lucide-react'
import { getRepurchaseReminders, sendRepurchaseReminder, RepurchaseReminder } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const ReminderList = () => {
  const [reminderList, setReminderList] = useState<RepurchaseReminder[]>([])
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待发送', className: 'bg-yellow-100 text-yellow-700' },
    sent: { text: '已发送', className: 'bg-green-100 text-green-700' },
    ignored: { text: '已忽略', className: 'bg-gray-100 text-gray-700' }
  }

  const fetchReminders = async () => {
    setLoading(true)
    try {
      const res: any = await getRepurchaseReminders({ page, pageSize: 10 })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setReminderList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取复购提醒失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchRemindersRef = useRef(fetchReminders)
  fetchRemindersRef.current = fetchReminders

  const handleSend = async (reminder: RepurchaseReminder) => {
    try {
      await sendRepurchaseReminder({
        customerId: reminder.customerId,
        productId: reminder.productId,
        serviceId: reminder.serviceId,
        channel: 'wechat'
      })
      toast.success('提醒发送成功')
      fetchReminders()
    } catch (error) {
      toast.error('提醒发送失败')
    }
  }

  useEffect(() => {
    fetchRemindersRef.current()
  }, [page, fetchRemindersRef])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-orange-500" />
            <CardTitle>复购提醒</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>客户</TableHead>
                    <TableHead>商品/服务</TableHead>
                    <TableHead className="w-[120px]">上次购买</TableHead>
                    <TableHead className="w-[120px]">预计复购</TableHead>
                    <TableHead className="w-[100px] text-right">剩余天数</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {reminderList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.customerName}</TableCell>
                      <TableCell>{row.productName || row.serviceName || '-'}</TableCell>
                      <TableCell>{dayjs(row.lastPurchaseTime).format('YYYY-MM-DD')}</TableCell>
                      <TableCell>{dayjs(row.estimatedRepurchaseTime).format('YYYY-MM-DD')}</TableCell>
                      <TableCell className="text-right">
                        <span className={row.daysUntilRepurchase <= 3 ? 'text-red-600 font-medium' : ''}>
                          {row.daysUntilRepurchase}天
                        </span>
                      </TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {row.status === 'pending' && (
                          <Button variant="link" size="sm" onClick={() => handleSend(row)}>
                            <Send className="h-4 w-4 mr-1" />
                            发送
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                  {reminderList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无复购提醒</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {total > 0 && (
                <div className="flex justify-end items-center gap-2 mt-4">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">第 {page} 页</span>
                  <Button variant="outline" size="sm" disabled={page * 10 >= total} onClick={() => setPage(prev => prev + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ReminderList
