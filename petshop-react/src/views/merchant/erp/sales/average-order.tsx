import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { DollarSign, TrendingUp } from 'lucide-react'

interface AverageOrderData {
  date: string
  avgOrderValue: number
  orderCount: number
  totalAmount: number
  customerCount: number
}

const AverageOrder = () => {
  const [data, setData] = useState<AverageOrderData[]>([])

  const fetchData = async () => {
    const mockData: AverageOrderData[] = Array.from({ length: 14 }, (_, i) => ({
      date: `2026-05-${String(i + 1).padStart(2, '0')}`,
      avgOrderValue: Math.floor(Math.random() * 300) + 200,
      orderCount: Math.floor(Math.random() * 200) + 50,
      totalAmount: Math.floor(Math.random() * 50000) + 20000,
      customerCount: Math.floor(Math.random() * 150) + 40
    }))
    setData(mockData)
  }
  const fetchDataRef = useRef(fetchData)
  fetchDataRef.current = fetchData

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  const getAvgOrderValueLevel = (value: number) => {
    if (value >= 400) return { text: '高', className: 'bg-green-100 text-green-800' }
    if (value >= 300) return { text: '中', className: 'bg-blue-100 text-blue-800' }
    return { text: '低', className: 'bg-yellow-100 text-yellow-800' }
  }

  useEffect(() => {
    fetchDataRef.current()
  }, [])

  return (
    <div className="p-6">
      <div className="grid grid-cols-4 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-blue-500 to-blue-400 flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">平均客单价</div>
              <div className="text-2xl font-semibold">
                {formatCurrency(data.reduce((sum, item) => sum + item.avgOrderValue, 0) / (data.length || 1))}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-green-500 to-green-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">总订单数</div>
              <div className="text-2xl font-semibold">
                {data.reduce((sum, item) => sum + item.orderCount, 0)}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-purple-500 to-purple-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">总销售额</div>
              <div className="text-2xl font-semibold">
                {formatCurrency(data.reduce((sum, item) => sum + item.totalAmount, 0))}
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-500 to-orange-400 flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-8 h-8 text-white" />
            </div>
            <div>
              <div className="text-sm text-muted-foreground mb-2">总客户数</div>
              <div className="text-2xl font-semibold">
                {data.reduce((sum, item) => sum + item.customerCount, 0)}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>客单价分析</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-32">日期</TableHead>
                <TableHead className="text-right">平均客单价</TableHead>
                <TableHead className="text-right">订单数</TableHead>
                <TableHead className="text-right">销售总额</TableHead>
                <TableHead className="text-right">客户数</TableHead>
                <TableHead className="w-24">水平</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.map((row) => {
                const level = getAvgOrderValueLevel(row.avgOrderValue)
                return (
                  <TableRow key={row.date}>
                    <TableCell className="font-medium">{row.date}</TableCell>
                    <TableCell className="text-right font-medium text-red-600">
                      {formatCurrency(row.avgOrderValue)}
                    </TableCell>
                    <TableCell className="text-right">{row.orderCount}</TableCell>
                    <TableCell className="text-right font-medium">
                      {formatCurrency(row.totalAmount)}
                    </TableCell>
                    <TableCell className="text-right">{row.customerCount}</TableCell>
                    <TableCell className="text-right">
                      <Badge className={level.className}>{level.text}</Badge>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

export default AverageOrder
