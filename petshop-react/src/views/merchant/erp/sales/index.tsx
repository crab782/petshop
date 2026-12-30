import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { TrendingUp, DollarSign, ShoppingCart, Users, ChevronLeft, ChevronRight } from 'lucide-react'
import { getSalesStats, SalesStats, getSalesRanking, SalesRanking } from '@/api/erp'
import { toast } from 'sonner'

const SalesIndex = () => {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<SalesStats | null>(null)
  const [rankingList, setRankingList] = useState<SalesRanking[]>([])
  const [page, setPage] = useState(1)

  const fetchStats = async () => {
    try {
      const res = await getSalesStats()
      setStats(res)
    } catch (error) {
      console.error('获取销售统计失败:', error)
    }
  }
  const fetchStatsRef = useRef(fetchStats)
  fetchStatsRef.current = fetchStats

  const fetchRanking = async () => {
    setLoading(true)
    try {
      const res = await getSalesRanking({ limit: 10 })
      setRankingList(res || [])
    } catch (error) {
      toast.error('获取销售排行失败')
    } finally {
      setLoading(false)
    }
  }
  const fetchRankingRef = useRef(fetchRanking)
  fetchRankingRef.current = fetchRanking

  useEffect(() => {
    fetchStatsRef.current()
    fetchRankingRef.current()
  }, [])

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">今日销售</div>
              <div className="text-2xl font-bold text-green-600">{formatCurrency(stats?.todaySales || 0)}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <ShoppingCart className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">今日订单</div>
              <div className="text-2xl font-bold">{stats?.todayOrders || 0}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <TrendingUp className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">月销售额</div>
              <div className="text-2xl font-bold text-orange-600">{formatCurrency(stats?.monthSales || 0)}</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-500 flex items-center justify-center">
              <Users className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">客单价</div>
              <div className="text-2xl font-bold text-purple-600">{formatCurrency(stats?.avgOrderValue || 0)}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>商品销售排行</CardTitle>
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
                    <TableHead className="w-[60px]">排名</TableHead>
                    <TableHead>商品名称</TableHead>
                    <TableHead className="w-[100px]">分类</TableHead>
                    <TableHead className="text-right">销售数量</TableHead>
                    <TableHead className="text-right">销售金额</TableHead>
                    <TableHead className="text-right">订单数</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {rankingList.map((row, index) => (
                    <TableRow key={row.productId}>
                      <TableCell>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-medium ${index < 3 ? 'bg-yellow-500 text-white' : 'bg-gray-200 text-gray-700'}`}>
                          {row.rank}
                        </div>
                      </TableCell>
                      <TableCell className="font-medium">{row.productName}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{row.category}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.salesQuantity}</TableCell>
                      <TableCell className="text-right font-medium text-green-600">{formatCurrency(row.salesAmount)}</TableCell>
                      <TableCell className="text-right">{row.orderCount}</TableCell>
                    </TableRow>
                  ))}
                  {rankingList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无销售数据</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              <div className="flex justify-end items-center gap-2 mt-4">
                <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">第 {page} 页</span>
                <Button variant="outline" size="sm" onClick={() => setPage(prev => prev + 1)}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default SalesIndex
