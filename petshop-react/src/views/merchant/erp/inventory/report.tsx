import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Package, DollarSign, AlertTriangle, TrendingUp } from 'lucide-react'
import * as echarts from 'echarts'
import { useRef, useCallback } from 'react'

interface InventoryStats {
  totalSkus: number
  totalInventoryValue: number
  warningCount: number
  totalInCount: number
  totalOutCount: number
}

interface TurnoverData {
  productId: number
  productName: string
  inventoryValue: number
  salesValue: number
  turnoverRate: number
}

interface SlowMovingProduct {
  productId: number
  productName: string
  currentStock: number
  inventoryValue: number
  daysWithoutSale: number
  slowMovingLevel: string
}

const InventoryReport = () => {
  const [activeTab, setActiveTab] = useState('summary')
  const [stats, setStats] = useState<InventoryStats | null>(null)
  const [turnoverData, setTurnoverData] = useState<TurnoverData[]>([])
  const [slowMovingProducts, setSlowMovingProducts] = useState<SlowMovingProduct[]>([])
  const [slowMovingDays, setSlowMovingDays] = useState(90)
  const chartRef = useRef<HTMLDivElement>(null)
  const chartInstance = useRef<echarts.ECharts | null>(null)

  const fetchStats = async () => {
    setStats({
      totalSkus: 1250,
      totalInventoryValue: 856000,
      warningCount: 45,
      totalInCount: 3200,
      totalOutCount: 2800
    })
  }
  const fetchStatsRef = useRef(fetchStats)
  fetchStatsRef.current = fetchStats

  const fetchTurnover = async () => {
    setTurnoverData(Array.from({ length: 10 }, (_, i) => ({
      productId: i + 1,
      productName: `商品${i + 1}`,
      inventoryValue: Math.floor(Math.random() * 50000) + 10000,
      salesValue: Math.floor(Math.random() * 40000) + 8000,
      turnoverRate: Math.random() * 0.8 + 0.2
    })))
  }
  const fetchTurnoverRef = useRef(fetchTurnover)
  fetchTurnoverRef.current = fetchTurnover

  const fetchSlowMoving = async () => {
    setSlowMovingProducts(Array.from({ length: 8 }, (_, i) => ({
      productId: i + 1,
      productName: `滞销商品${i + 1}`,
      currentStock: Math.floor(Math.random() * 200) + 50,
      inventoryValue: Math.floor(Math.random() * 30000) + 5000,
      daysWithoutSale: Math.floor(Math.random() * 120) + 30,
      slowMovingLevel: ['轻度滞销', '中度滞销', '重度滞销'][Math.floor(Math.random() * 3)]
    })))
  }
  const fetchSlowMovingRef = useRef(fetchSlowMoving)
  fetchSlowMovingRef.current = fetchSlowMoving

  const initChart = useCallback(() => {
    if (!chartRef.current) return
    
    chartInstance.current = echarts.init(chartRef.current)
    
    const option: echarts.EChartsOption = {
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' }
      },
      legend: {
        data: ['库存价值', '销售金额'],
        bottom: 0
      },
      grid: {
        left: '3%',
        right: '4%',
        bottom: '15%',
        top: '3%',
        containLabel: true
      },
      xAxis: {
        type: 'category',
        data: turnoverData.slice(0, 10).map(item => item.productName),
        axisLabel: { rotate: 45, interval: 0 }
      },
      yAxis: { type: 'value', name: '金额' },
      series: [
        {
          name: '库存价值',
          type: 'bar',
          data: turnoverData.slice(0, 10).map(item => item.inventoryValue),
          itemStyle: { color: '#3b82f6' }
        },
        {
          name: '销售金额',
          type: 'bar',
          data: turnoverData.slice(0, 10).map(item => item.salesValue),
          itemStyle: { color: '#22c55e' }
        }
      ]
    }
    
    chartInstance.current.setOption(option)
  }, [turnoverData])

  useEffect(() => {
    fetchStatsRef.current()
    fetchTurnoverRef.current()
    fetchSlowMovingRef.current()
  }, [])

  useEffect(() => {
    if (activeTab === 'turnover' && turnoverData.length > 0) {
      const timer = setTimeout(initChart, 100)
      return () => clearTimeout(timer)
    }
  }, [activeTab, turnoverData, initChart])

  useEffect(() => {
    const handleResize = () => chartInstance.current?.resize()
    window.addEventListener('resize', handleResize)
    return () => {
      window.removeEventListener('resize', handleResize)
      chartInstance.current?.dispose()
    }
  }, [])

  const formatCurrency = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`

  const getSlowMovingLevelVariant = (level: string) => {
    const map: Record<string, 'default' | 'secondary' | 'destructive'> = {
      '严重滞销': 'destructive',
      '重度滞销': 'destructive',
      '中度滞销': 'secondary',
      '轻度滞销': 'default'
    }
    return map[level] || 'default'
  }

  return (
    <div className="p-6">
      <div className="mb-6">
        <div className="flex gap-2 border-b">
          {['summary', 'turnover', 'slow-moving', 'abc', 'age', 'structure'].map((tab) => (
            <Button
              key={tab}
              variant={activeTab === tab ? 'default' : 'ghost'}
              onClick={() => setActiveTab(tab)}
              className="rounded-t-lg"
            >
              {tab === 'summary' && '库存概览'}
              {tab === 'turnover' && '库存周转率'}
              {tab === 'slow-moving' && '滞销品分析'}
              {tab === 'abc' && 'ABC 分析'}
              {tab === 'age' && '库龄分析'}
              {tab === 'structure' && '库存结构'}
            </Button>
          ))}
        </div>
      </div>

      {activeTab === 'summary' && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
          <Card className="rounded-xl">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
                <Package className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted-foreground mb-2">总库存 SKU 数</div>
                <div className="text-2xl font-semibold">{stats?.totalSkus || 0}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
                <DollarSign className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted-foreground mb-2">库存总金额</div>
                <div className="text-2xl font-semibold">{formatCurrency(stats?.totalInventoryValue || 0)}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted-foreground mb-2">预警商品数</div>
                <div className="text-2xl font-semibold text-yellow-500">{stats?.warningCount || 0}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-gray-500 to-gray-400 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted-foreground mb-2">期间入库数</div>
                <div className="text-2xl font-semibold">{stats?.totalInCount || 0}</div>
              </div>
            </CardContent>
          </Card>

          <Card className="rounded-xl">
            <CardContent className="p-4 flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-red-500 to-red-400 flex items-center justify-center flex-shrink-0">
                <TrendingUp className="w-8 h-8 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm text-muted-foreground mb-2">期间出库数</div>
                <div className="text-2xl font-semibold">{stats?.totalOutCount || 0}</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'turnover' && (
        <Card>
          <CardHeader>
            <CardTitle>库存周转率分析</CardTitle>
          </CardHeader>
          <CardContent>
            <div ref={chartRef} className="h-[400px] w-full mb-6"></div>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>商品名称</TableHead>
                  <TableHead className="w-[120px]">库存价值</TableHead>
                  <TableHead className="w-[120px]">销售金额</TableHead>
                  <TableHead className="w-[100px]">周转率</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {turnoverData.map((row) => (
                  <TableRow key={row.productId}>
                    <TableCell className="font-medium">{row.productName}</TableCell>
                    <TableCell>{formatCurrency(row.inventoryValue)}</TableCell>
                    <TableCell>{formatCurrency(row.salesValue)}</TableCell>
                    <TableCell>{(row.turnoverRate * 100).toFixed(2)}%</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'slow-moving' && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>滞销品分析</CardTitle>
              <Select value={slowMovingDays.toString()} onValueChange={(v) => setSlowMovingDays(parseInt(v))}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="30">30 天</SelectItem>
                  <SelectItem value="60">60 天</SelectItem>
                  <SelectItem value="90">90 天</SelectItem>
                  <SelectItem value="180">180 天</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>商品名称</TableHead>
                  <TableHead className="w-[100px]">当前库存</TableHead>
                  <TableHead className="w-[120px]">库存价值</TableHead>
                  <TableHead className="w-[120px]">未销售天数</TableHead>
                  <TableHead className="w-[100px]">滞销等级</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {slowMovingProducts.map((row) => (
                  <TableRow key={row.productId}>
                    <TableCell className="font-medium">{row.productName}</TableCell>
                    <TableCell>{row.currentStock}</TableCell>
                    <TableCell>{formatCurrency(row.inventoryValue)}</TableCell>
                    <TableCell>{row.daysWithoutSale} 天</TableCell>
                    <TableCell>
                      <Badge variant={getSlowMovingLevelVariant(row.slowMovingLevel)}>
                        {row.slowMovingLevel}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}

      {activeTab === 'abc' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>ABC 分类占比</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] flex items-center justify-center text-gray-500">
                图表区域 - ABC 分类饼图
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>ABC 分析说明</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="font-medium">A 类商品</div>
                <div className="text-sm text-muted-foreground mt-1">占库存总金额 70% 的商品，需要重点管理</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="font-medium">B 类商品</div>
                <div className="text-sm text-muted-foreground mt-1">占库存总金额 20% 的商品，需要常规管理</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="font-medium">C 类商品</div>
                <div className="text-sm text-muted-foreground mt-1">占库存总金额 10% 的商品，可以简化管理</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'age' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>库龄分布</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] flex items-center justify-center text-gray-500">
                图表区域 - 库龄分布图
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>库龄说明</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-lg border p-4">
                <div className="font-medium">0-30 天</div>
                <div className="text-sm text-muted-foreground mt-1">新鲜库存，周转良好</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="font-medium">31-60 天</div>
                <div className="text-sm text-muted-foreground mt-1">正常库存，需关注周转</div>
              </div>
              <div className="rounded-lg border p-4">
                <div className="font-medium">61-90 天</div>
                <div className="text-sm text-muted-foreground mt-1">较长库存，需促销处理</div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'structure' && (
        <div className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>库存分类结构</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-[400px] flex items-center justify-center text-gray-500">
                图表区域 - 库存结构图
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>结构分析</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">库存结构分析帮助您了解各类商品在总库存中的占比情况。</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}

export default InventoryReport
