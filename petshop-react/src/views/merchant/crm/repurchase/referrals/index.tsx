import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Gift, Send } from 'lucide-react'
import { getReferrals, sendReferralReward, Referral } from '@/api/crm'
import { toast } from 'sonner'
import dayjs from 'dayjs'

const ReferralsList = () => {
  const [referralList, setReferralList] = useState<Referral[]>([])
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const statusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待完成', className: 'bg-yellow-100 text-yellow-700' },
    completed: { text: '已完成', className: 'bg-green-100 text-green-700' },
    invalid: { text: '无效', className: 'bg-gray-100 text-gray-700' }
  }

  const rewardStatusMap: Record<string, { text: string; className: string }> = {
    pending: { text: '待发放', className: 'bg-yellow-100 text-yellow-700' },
    sent: { text: '已发放', className: 'bg-green-100 text-green-700' },
    failed: { text: '发放失败', className: 'bg-red-100 text-red-700' }
  }

  const fetchReferrals = async () => {
    setLoading(true)
    try {
      const res: any = await getReferrals({ page, pageSize: 10 })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setReferralList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取推荐记录失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchReferralsRef = useRef(fetchReferrals)
  fetchReferralsRef.current = fetchReferrals

  const handleSendReward = async (referral: Referral) => {
    try {
      await sendReferralReward(referral.id)
      toast.success('奖励发放成功')
      fetchReferrals()
    } catch (error) {
      toast.error('奖励发放失败')
    }
  }

  useEffect(() => {
    fetchReferralsRef.current()
  }, [page, fetchReferralsRef])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Gift className="h-5 w-5 text-purple-500" />
            <CardTitle>推荐记录</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>推荐人</TableHead>
                  <TableHead>被推荐人</TableHead>
                  <TableHead className="w-[100px]">被推荐人电话</TableHead>
                  <TableHead className="w-[100px] text-right">奖励金额</TableHead>
                  <TableHead className="w-[100px]">推荐状态</TableHead>
                  <TableHead className="w-[100px]">奖励状态</TableHead>
                  <TableHead className="w-[160px]">创建时间</TableHead>
                  <TableHead className="w-[100px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {referralList.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.referrerName}</TableCell>
                    <TableCell>{row.referredName}</TableCell>
                    <TableCell>{row.referredPhone || '-'}</TableCell>
                    <TableCell className="text-right">¥{row.rewardAmount || 0}</TableCell>
                    <TableCell>
                      <Badge className={statusMap[row.status]?.className}>
                        {statusMap[row.status]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <Badge className={rewardStatusMap[row.rewardStatus]?.className}>
                        {rewardStatusMap[row.rewardStatus]?.text}
                      </Badge>
                    </TableCell>
                    <TableCell>{dayjs(row.createTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                    <TableCell>
                      {row.status === 'completed' && row.rewardStatus === 'pending' && (
                        <Button variant="link" size="sm" onClick={() => handleSendReward(row)}>
                          <Send className="h-4 w-4 mr-1" />
                          发放奖励
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
                {referralList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无推荐记录</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default ReferralsList
