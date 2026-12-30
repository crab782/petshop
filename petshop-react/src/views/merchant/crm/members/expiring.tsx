import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Clock, AlertTriangle } from 'lucide-react'
import { getMembers, Member } from '@/api/crm'
import dayjs from 'dayjs'

const ExpiringMembers = () => {
  const [memberList, setMemberList] = useState<Member[]>([])
  const [loading, setLoading] = useState(false)

  const statusMap: Record<string, { text: string; className: string }> = {
    active: { text: '活跃', className: 'bg-green-100 text-green-700' },
    inactive: { text: '不活跃', className: 'bg-orange-100 text-orange-700' },
    frozen: { text: '冻结', className: 'bg-red-100 text-red-700' }
  }

  const fetchMembers = async () => {
    setLoading(true)
    try {
      const res: any = await getMembers({ pageSize: 50 })
      const all = Array.isArray(res) ? res : (res?.data ?? [])
      const expiringMembers = all.filter((m: any) => {
        if (!m.lastOrderTime) return true
        const lastOrder = dayjs(m.lastOrderTime)
        const daysSinceLastOrder = dayjs().diff(lastOrder, 'day')
        return daysSinceLastOrder > 30
      })
      setMemberList(expiringMembers)
    } catch (error) {
      console.error('获取会员列表失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchMembersRef = useRef(fetchMembers)
  fetchMembersRef.current = fetchMembers

  useEffect(() => {
    fetchMembersRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-yellow-500" />
            <CardTitle>即将过期会员</CardTitle>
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
                  <TableHead>会员名称</TableHead>
                  <TableHead className="w-[120px]">手机号</TableHead>
                  <TableHead className="w-[100px]">等级</TableHead>
                  <TableHead className="w-[120px] text-right">累计消费</TableHead>
                  <TableHead className="w-[120px]">最后消费</TableHead>
                  <TableHead className="w-[100px]">状态</TableHead>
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
                  </TableRow>
                ))}
                {memberList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无即将过期会员</TableCell>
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

export default ExpiringMembers
