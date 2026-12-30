import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { BarChart3, ChevronLeft, ChevronRight } from 'lucide-react'
import { SalesAnalysis } from '@/api/erp'

const AnalysisPage = () => {
  const [analysisData] = useState<SalesAnalysis[]>([
    { date: '2026-05-05', sales: 15680, orders: 45, customers: 38, avgOrderValue: 348 },
    { date: '2026-05-04', sales: 12350, orders: 32, customers: 28, avgOrderValue: 386 },
    { date: '2026-05-03', sales: 14200, orders: 38, customers: 32, avgOrderValue: 374 },
    { date: '2026-05-02', sales: 18900, orders: 52, customers: 45, avgOrderValue: 363 },
    { date: '2026-05-01', sales: 13500, orders: 35, customers: 30, avgOrderValue: 386 },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  const maxSales = Math.max(...analysisData.map(d => d.sales))

  return (
    <div className="p-6">
      <Card className="mb-6">
        <CardHeader>
          <CardTitle>销售趋势</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-end justify-around h-48 pt-4">
            {analysisData.map((item, index) => (
              <div key={index} className="flex flex-col items-center gap-1">
                <div className="text-sm font-medium text-green-600">¥{(item.sales / 1000).toFixed(1)}k</div>
                <div
                  className="w-10 bg-gradient-to-t from-green-400 to-green-600 rounded-t transition-all"
                  style={{ height: `${(item.sales / maxSales) * 150}px` }}
                />
                <span className="text-xs text-gray-500">{item.date.slice(5)}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            销售分析明细
          </CardTitle>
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
                    <TableHead className="w-[120px]">日期</TableHead>
                    <TableHead className="text-right">销售额</TableHead>
                    <TableHead className="text-right">订单数</TableHead>
                    <TableHead className="text-right">客户数</TableHead>
                    <TableHead className="text-right">客单价</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {analysisData.map((row, index) => (
                    <TableRow key={index}>
                      <TableCell>{row.date}</TableCell>
                      <TableCell className="text-right font-medium text-green-600">{formatCurrency(row.sales)}</TableCell>
                      <TableCell className="text-right">{row.orders}</TableCell>
                      <TableCell className="text-right">{row.customers}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.avgOrderValue)}</TableCell>
                    </TableRow>
                  ))}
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

export default AnalysisPage
