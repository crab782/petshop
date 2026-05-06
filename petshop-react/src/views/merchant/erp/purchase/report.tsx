import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Download, BarChart3, TrendingUp, DollarSign } from 'lucide-react'
import { toast } from 'sonner'

interface PurchaseStats {
  monthPurchaseAmount: number
  orderCount: number
  avgOrderValue: number
  supplierCount: number
  monthGrowthRate: number
}

interface SupplierData {
  name: string
  amount: number
  orderCount: number
}

const PurchaseReport = () => {
  const [stats, setStats] = useState<PurchaseStats | null>(null)
  const [supplierData, setSupplierData] = useState<SupplierData[]>([])
  const [timeRange, setTimeRange] = useState<'month' | 'quarter' | 'year'>('month')

  const fetchStats = async () => {
    setStats({
      monthPurchaseAmount: 125600,
      orderCount: 28,
      avgOrderValue: 4485.71,
      supplierCount: 24,
      monthGrowthRate: 12.5
    })
  }

  const fetchSupplierData = async () => {
    setSupplierData([
      { name: '宠物食品有限公司', amount: 45800, orderCount: 8 },
      { name: '宠物用品批发商', amount: 38600, orderCount: 10 },
      { name: '宠物医疗器材公司', amount: 34500, orderCount: 6 },
      { name: '宠物玩具供应商', amount: 28900, orderCount: 7 },
      { name: '宠物服装供应商', amount: 18700, orderCount: 5 }
    ])
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString('zh-CN', { minimumFractionDigits: 2 })}`

  const handleExport = () => {
    toast.success('报表导出成功')
  }

  useEffect(() => {
    fetchStats()
    fetchSupplierData()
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
              <div className="text-sm text-muted-foreground mb-2">本月采购金额</div>
              <div className="text-2xl font-semibold text-gray-900">{formatCurrency(stats?.monthPurchaseAmount || 0)}</div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted-foreground mb-2">本月订单数</div>
              <div className="text-2xl font-semibold text-gray-900">{stats?.orderCount || 0}<span className="text-sm font-normal text-gray-500 ml-1">单</span></div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-yellow-500 to-yellow-400 flex items-center justify-center flex-shrink-0">
              <BarChart3 className="w-8 h-8 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm text-muted-foreground mb-2">平均订单金额</div>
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
              <div className="text-sm text-muted-foreground mb-2">供应商数量</div>
              <div className="text-2xl font-semibold text-gray-900">{stats?.supplierCount || 0}<span className="text-sm font-normal text-gray-500 ml-1">家</span></div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>采购报表</CardTitle>
            <div className="flex gap-3">
              <Button variant="outline" onClick={() => setTimeRange('month')}>
                本月
              </Button>
              <Button variant="outline" onClick={() => setTimeRange('quarter')}>
                本季度
              </Button>
              <Button variant="outline" onClick={() => setTimeRange('year')}>
                本年
              </Button>
              <Button onClick={handleExport}>
                <Download className="w-4 h-4 mr-2" />
                导出报表
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80 flex items-center justify-center text-gray-500 bg-gray-50 rounded-lg mb-6">
            采购趋势图表区域
          </div>

          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-16">排名</TableHead>
                <TableHead>供应商名称</TableHead>
                <TableHead className="w-32">采购金额</TableHead>
                <TableHead className="w-24">订单数</TableHead>
                <TableHead className="w-32">占比</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {supplierData.map((row, index) => (
                <TableRow key={row.name}>
                  <TableCell>
                    <Badge className={index < 3 ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                      {index + 1}
                    </Badge>
                  </TableCell>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell className="font-medium text-red-600">
                    {formatCurrency(row.amount)}
                  </TableCell>
                  <TableCell>{row.orderCount}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-blue-500 rounded-full" 
                          style={{ width: `${stats?.monthPurchaseAmount ? (row.amount / stats.monthPurchaseAmount * 100) : 0}%` }}
                        />
                      </div>
                      <span className="text-xs text-gray-500 w-12 text-right">
                        {stats?.monthPurchaseAmount ? (row.amount / stats.monthPurchaseAmount * 100).toFixed(1) : 0}%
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

export default PurchaseReport
