import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Download, TrendingUp, DollarSign, ShoppingCart } from 'lucide-react'
import { toast } from 'sonner'

interface SalesStats {
  totalSalesAmount: number
  orderCount: number
  avgOrderValue: number
  customerCount: number
  dayGrowthRate: number
}

interface SalesData {
  date: string
  amount: number
  orderCount: number
}

interface TopProduct {
  name: string
  salesCount: number
  amount: number
}

const SalesStatistics = () => {
  const [stats, setStats] = useState<SalesStats | null>(null)
  const [salesData, setSalesData] = useState<SalesData[]>([])
  const [topProducts, setTopProducts] = useState<TopProduct[]>([])
  const [timeRange, setTimeRange] = useState<'day' | 'week' | 'month'>('day')

  const fetchStats = async () => {
    setStats({
      totalSalesAmount: 125600,
      orderCount: 280,
      avgOrderValue: 448.57,
      customerCount: 245,
      dayGrowthRate: 12.5
    })
  }

  const fetchSalesData = async () => {
    setSalesData(Array.from({ length: 7 }, (_, i) => ({
      date: `2026-05-${String(i + 1).padStart(2, '0')}`,
      amount: Math.floor(Math.random() * 50000) + 20000,
      orderCount: Math.floor(Math.random() * 100) + 50
    })))
  }

  const fetchTopProducts = async () => {
    setTopProducts(Array.from({ length: 10 }, (_, i) => ({
      name: `商品${i + 1}`,
      salesCount: Math.floor(Math.random() * 500) + 100,
      amount: Math.floor(Math.random() * 100000) + 10000
    })))
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`

  const handleExport = () => {
    toast.success('报表导出成功')
  }

  useEffect(() => {
    fetchStats()
    fetchSalesData()
    fetchTopProducts()
  }, [timeRange])

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted-foreground mb-2">销售总额</div>
              <div className="text-2xl font-semibold text-gray-900">{formatCurrency(stats?.totalSalesAmount || 0)}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted-foreground mb-2">订单总数</div>
              <div className="text-2xl font-semibold text-gray-900">{stats?.orderCount || 0}<span className="text-sm font-normal text-gray-500 ml-1">单</span></div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
              <ShoppingCart className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted-foreground mb-2">平均客单价</div>
              <div className="text-2xl font-semibold text-gray-900">{formatCurrency(stats?.avgOrderValue || 0)}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-purple-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted-foreground mb-2">同比增长</div>
              <div className={`text-2xl font-semibold ${stats?.dayGrowthRate && stats.dayGrowthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {stats?.dayGrowthRate && stats.dayGrowthRate >= 0 ? '+' : ''}{stats?.dayGrowthRate || 0}%
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>销售统计报表</CardTitle>
            <div className="flex gap-3">
              <Select value={timeRange} onValueChange={(v) => setTimeRange(v as any)}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="day">今日</SelectItem>
                  <SelectItem value="week">本周</SelectItem>
                  <SelectItem value="month">本月</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                导出报表
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg">
            销售趋势图表区域
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>销售商品 Top 10</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">排名</TableHead>
                <TableHead>商品名称</TableHead>
                <TableHead className="w-28">销售数量</TableHead>
                <TableHead className="w-32">销售金额</TableHead>
                <TableHead className="w-32">占比</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {topProducts.map((product, index) => (
                <TableRow key={index}>
                  <TableCell>
                    <Badge className={index < 3 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                      {index + 1}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{product.name}</TableCell>
                  <TableCell>{product.salesCount}</TableCell>
                  <TableCell className="font-medium text-red-600">{formatCurrency(product.amount)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${stats?.totalSalesAmount ? (product.amount / stats.totalSalesAmount * 100) : 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 w-12 text-right">
                        {stats?.totalSalesAmount ? (product.amount / stats.totalSalesAmount * 100).toFixed(1) : 0}%
                      </span>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default SalesStatistics
