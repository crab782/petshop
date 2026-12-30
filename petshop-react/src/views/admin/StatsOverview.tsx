import { useState, useEffect, useCallback, useMemo } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { RefreshCw, TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package } from 'lucide-react'
import { toast } from 'sonner'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts'

interface StatsOverview {
  totalRevenue: number
  revenueGrowth: number
  totalOrders: number
  ordersGrowth: number
  totalUsers: number
  usersGrowth: number
  totalProducts: number
  productsGrowth: number
  dailyRevenue: Array<{ date: string; revenue: number }>
  orderStatus: Array<{ status: string; count: number }>
  categoryDistribution: Array<{ category: string; count: number }>
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D']

const StatsOverview = () => {
  const [loading, setLoading] = useState(false)
  const [stats, setStats] = useState<StatsOverview | null>(null)
  const [timeRange, setTimeRange] = useState('7d')

  const loadStats = useCallback(async () => {
    setLoading(true)
    try {
      // TODO: 调用实际 API
      // const response = await getStatsOverview({ timeRange })
      // setStats(response.data)
      
      // 模拟数据
      setStats({
        totalRevenue: 1234567.89,
        revenueGrowth: 12.5,
        totalOrders: 45678,
        ordersGrowth: 8.3,
        totalUsers: 12345,
        usersGrowth: 15.2,
        totalProducts: 890,
        productsGrowth: -2.1,
        dailyRevenue: [
          { date: '2026-12-25', revenue: 45000 },
          { date: '2026-12-26', revenue: 52000 },
          { date: '2026-12-27', revenue: 48000 },
          { date: '2026-12-28', revenue: 61000 },
          { date: '2026-12-29', revenue: 55000 },
          { date: '2026-12-30', revenue: 68000 },
          { date: '2026-12-31', revenue: 72000 },
        ],
        orderStatus: [
          { status: '已完成', count: 35000 },
          { status: '配送中', count: 5000 },
          { status: '待付款', count: 3000 },
          { status: '已取消', count: 2000 },
          { status: '已退款', count: 678 },
        ],
        categoryDistribution: [
          { category: '商品销售', count: 45 },
          { category: '服务预约', count: 30 },
          { category: '会员充值', count: 15 },
          { category: '其他', count: 10 },
        ],
      })
    } catch (error: any) {
      console.error('加载统计数据失败:', error)
      toast.error(error.message || '加载统计数据失败')
    } finally {
      setLoading(false)
    }
  }, [timeRange])

  useEffect(() => {
    void loadStats()
  }, [loadStats])

  const statCards = useMemo(() => [
    {
      title: '总营收',
      value: stats?.totalRevenue || 0,
      growth: stats?.revenueGrowth || 0,
      icon: DollarSign,
      format: 'currency',
    },
    {
      title: '总订单',
      value: stats?.totalOrders || 0,
      growth: stats?.ordersGrowth || 0,
      icon: ShoppingCart,
      format: 'number',
    },
    {
      title: '总用户',
      value: stats?.totalUsers || 0,
      growth: stats?.usersGrowth || 0,
      icon: Users,
      format: 'number',
    },
    {
      title: '总商品',
      value: stats?.totalProducts || 0,
      growth: stats?.productsGrowth || 0,
      icon: Package,
      format: 'number',
    },
  ], [stats])

  const formatValue = (value: number, format: string) => {
    if (format === 'currency') {
      return `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    }
    return value.toLocaleString('zh-CN')
  }

  const formatGrowth = (growth: number) => {
    const isPositive = growth >= 0
    return (
      <div className={`flex items-center gap-1 text-sm ${isPositive ? 'text-green-600' : 'text-red-600'}`}>
        {isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
        {Math.abs(growth)}%
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* 时间选择 */}
      <div className="flex items-center justify-between">
        <CardTitle>数据统计概览</CardTitle>
        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-32">
              <SelectValue placeholder="选择时间范围" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">最近 7 天</SelectItem>
              <SelectItem value="30d">最近 30 天</SelectItem>
              <SelectItem value="90d">最近 90 天</SelectItem>
              <SelectItem value="1y">最近 1 年</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={loadStats} disabled={loading}>
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            刷新
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4">
        {statCards.map((card, index) => {
          const Icon = card.icon
          return (
            <Card key={index}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <Icon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? '-' : formatValue(card.value, card.format)}
                </div>
                <div className="mt-2">
                  {loading ? '-' : formatGrowth(card.growth)}
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* 图表 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 营收趋势 */}
        <Card>
          <CardHeader>
            <CardTitle>营收趋势</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || !stats ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={stats.dailyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#8884d8"
                    strokeWidth={2}
                    name="营收"
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* 订单状态分布 */}
        <Card>
          <CardHeader>
            <CardTitle>订单状态分布</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || !stats ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.orderStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, percent }) => `${status}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {stats.orderStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* 订单量趋势 */}
        <Card>
          <CardHeader>
            <CardTitle>订单量趋势</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || !stats ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={stats.dailyRevenue}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="revenue" fill="#82ca9d" name="订单量" />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>

        {/* 品类分布 */}
        <Card>
          <CardHeader>
            <CardTitle>品类分布</CardTitle>
          </CardHeader>
          <CardContent>
            {loading || !stats ? (
              <div className="h-80 flex items-center justify-center">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={stats.categoryDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percent }) => `${category}: ${(percent * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {stats.categoryDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </div>

      {/* 数据明细表 */}
      <Card>
        <CardHeader>
          <CardTitle>数据明细</CardTitle>
        </CardHeader>
        <CardContent>
          {loading || !stats ? (
            <div className="text-center py-8 text-muted-foreground">加载中...</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">日均营收</div>
                  <div className="text-xl font-bold mt-1">
                    ¥{(stats.totalRevenue / 7).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">日均订单</div>
                  <div className="text-xl font-bold mt-1">
                    {Math.round(stats.totalOrders / 7).toLocaleString('zh-CN')}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">客单价</div>
                  <div className="text-xl font-bold mt-1">
                    ¥{(stats.totalRevenue / stats.totalOrders).toLocaleString('zh-CN', { minimumFractionDigits: 2 })}
                  </div>
                </div>
                <div className="p-4 border rounded-lg">
                  <div className="text-sm text-muted-foreground">订单完成率</div>
                  <div className="text-xl font-bold mt-1">
                    {((stats.orderStatus.find(s => s.status === '已完成')?.count || 0) / stats.totalOrders * 100).toFixed(1)}%
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default StatsOverview
