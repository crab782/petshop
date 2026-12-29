import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Star, TrendingUp } from 'lucide-react'
import { getRepurchaseCustomers, RepurchaseCustomer } from '@/api/crm'

const RecommendationList = () => {
  const [customerList, setCustomerList] = useState<RepurchaseCustomer[]>([])
  const [loading, setLoading] = useState(false)

  const fetchCustomers = async () => {
    setLoading(true)
    try {
      const res = await getRepurchaseCustomers({ limit: 20 })
      setCustomerList(res || [])
    } catch (error) {
      console.error('获取推荐客户失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchCustomersRef = useRef(fetchCustomers)
  fetchCustomersRef.current = fetchCustomers

  useEffect(() => {
    fetchCustomersRef.current()
  }, [])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            <CardTitle>复购推荐客户</CardTitle>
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
                  <TableHead>客户名称</TableHead>
                  <TableHead className="w-[120px]">手机号</TableHead>
                  <TableHead className="w-[100px] text-right">订单数</TableHead>
                  <TableHead className="w-[120px] text-right">累计消费</TableHead>
                  <TableHead className="w-[100px] text-right">复购率</TableHead>
                  <TableHead className="w-[150px]">偏好品类</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {customerList.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-medium">{row.customerName}</TableCell>
                    <TableCell>{row.phone || '-'}</TableCell>
                    <TableCell className="text-right">{row.orderCount}</TableCell>
                    <TableCell className="text-right">¥{row.totalConsumption.toLocaleString()}</TableCell>
                    <TableCell className="text-right">
                      <div className="flex items-center justify-end gap-1">
                        <TrendingUp className="h-4 w-4 text-green-500" />
                        <span className="text-green-600 font-medium">{(row.repurchaseRate * 100).toFixed(1)}%</span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {row.favoriteCategories?.slice(0, 2).map((cat, i) => (
                          <Badge key={i} variant="outline" className="text-xs">{cat}</Badge>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {customerList.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无推荐客户</TableCell>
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

export default RecommendationList
