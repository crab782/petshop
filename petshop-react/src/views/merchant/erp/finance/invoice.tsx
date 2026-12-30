import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { FileText, ChevronLeft, ChevronRight } from 'lucide-react'
import { Invoice } from '@/api/erp'
import dayjs from 'dayjs'

const InvoicePage = () => {
  const [invoiceList] = useState<Invoice[]>([
    { id: 1, invoiceNo: 'INV202605001', type: 'sales', customerName: '张三', amount: 5000, taxAmount: 300, totalAmount: 5300, status: 'issued', issueDate: '2026-05-05', createTime: '2026-05-05T10:00:00' },
    { id: 2, invoiceNo: 'INV202605002', type: 'purchase', supplierName: '供应商A', amount: 10000, taxAmount: 600, totalAmount: 10600, status: 'received', issueDate: '2026-05-04', createTime: '2026-05-04T14:30:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const typeMap: Record<string, { text: string; className: string }> = {
    sales: { text: '销售发票', className: 'bg-blue-100 text-blue-700' },
    purchase: { text: '采购发票', className: 'bg-green-100 text-green-700' }
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    draft: { text: '草稿', className: 'bg-gray-100 text-gray-700' },
    issued: { text: '已开具', className: 'bg-blue-100 text-blue-700' },
    received: { text: '已收到', className: 'bg-green-100 text-green-700' },
    paid: { text: '已付款', className: 'bg-purple-100 text-purple-700' },
    cancelled: { text: '已作废', className: 'bg-red-100 text-red-700' }
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-blue-500" />
            发票管理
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
                    <TableHead>发票号</TableHead>
                    <TableHead className="w-[100px]">类型</TableHead>
                    <TableHead>客户/供应商</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead className="text-right">税额</TableHead>
                    <TableHead className="text-right">价税合计</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[120px]">开票日期</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoiceList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.invoiceNo}</TableCell>
                      <TableCell>
                        <Badge className={typeMap[row.type]?.className}>
                          {typeMap[row.type]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{row.customerName || row.supplierName}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.amount)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.taxAmount)}</TableCell>
                      <TableCell className="text-right font-medium">{formatCurrency(row.totalAmount)}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>{dayjs(row.issueDate).format('YYYY-MM-DD')}</TableCell>
                    </TableRow>
                  ))}
                  {invoiceList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-gray-500">暂无发票数据</TableCell>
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

export default InvoicePage
