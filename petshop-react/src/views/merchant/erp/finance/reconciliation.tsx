import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { CheckCircle, ChevronLeft, ChevronRight } from 'lucide-react'
import dayjs from 'dayjs'

const ReconciliationPage = () => {
  const records = [
    { id: 1, date: '2026-05-05', channel: '微信支付', orderCount: 45, totalAmount: 15680.50, reconciledAmount: 15680.50, diff: 0, status: 'matched' },
    { id: 2, date: '2026-05-05', channel: '支付宝', orderCount: 32, totalAmount: 12350.00, reconciledAmount: 12300.00, diff: 50, status: 'diff' },
    { id: 3, date: '2026-05-04', channel: '微信支付', orderCount: 38, totalAmount: 14200.00, reconciledAmount: 14200.00, diff: 0, status: 'matched' },
  ]

  const [page, setPage] = useState(1)

  const statusMap: Record<string, { text: string; className: string }> = {
    matched: { text: '已对账', className: 'bg-green-100 text-green-700' },
    diff: { text: '有差异', className: 'bg-red-100 text-red-700' },
    pending: { text: '待对账', className: 'bg-yellow-100 text-yellow-700' }
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              营收对账
            </CardTitle>
            <Button>开始对账</Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-[120px]">日期</TableHead>
                <TableHead className="w-[120px]">支付渠道</TableHead>
                <TableHead className="w-[100px] text-right">订单数</TableHead>
                <TableHead className="text-right">系统金额</TableHead>
                <TableHead className="text-right">渠道金额</TableHead>
                <TableHead className="text-right">差异</TableHead>
                <TableHead className="w-[100px]">状态</TableHead>
                <TableHead className="w-[100px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {records.map((row) => (
                <TableRow key={row.id}>
                  <TableCell>{row.date}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{row.channel}</Badge>
                  </TableCell>
                  <TableCell className="text-right">{row.orderCount}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.totalAmount)}</TableCell>
                  <TableCell className="text-right">{formatCurrency(row.reconciledAmount)}</TableCell>
                  <TableCell className={`text-right font-medium ${row.diff !== 0 ? 'text-red-600' : ''}`}>
                    {row.diff !== 0 ? formatCurrency(row.diff) : '-'}
                  </TableCell>
                  <TableCell>
                    <Badge className={statusMap[row.status]?.className}>
                      {statusMap[row.status]?.text}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Button variant="link" size="sm">详情</Button>
                  </TableCell>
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
        </CardContent>
      </Card>
    </div>
  )
}

export default ReconciliationPage
