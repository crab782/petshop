import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { FileSpreadsheet, Download, ChevronLeft, ChevronRight } from 'lucide-react'

const ReportsPage = () => {
  const reports = [
    { id: 1, name: '月度财务报表', period: '2026年5月', type: 'monthly', status: 'generated', createTime: '2026-05-05' },
    { id: 2, name: '季度财务报表', period: '2026年Q1', type: 'quarterly', status: 'generated', createTime: '2026-04-05' },
    { id: 3, name: '年度财务报表', period: '2025年', type: 'yearly', status: 'generated', createTime: '2026-01-05' },
  ]

  const [page, setPage] = useState(1)

  const typeMap: Record<string, string> = {
    monthly: '月报',
    quarterly: '季报',
    yearly: '年报'
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    generated: { text: '已生成', className: 'bg-green-100 text-green-700' },
    pending: { text: '生成中', className: 'bg-yellow-100 text-yellow-700' }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5 text-blue-500" />
              财务报表
            </CardTitle>
            <Button>
              生成报表
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>报表名称</TableHead>
                <TableHead className="w-[150px]">报表周期</TableHead>
                <TableHead className="w-[100px]">报表类型</TableHead>
                <TableHead className="w-[100px]">状态</TableHead>
                <TableHead className="w-[120px]">生成时间</TableHead>
                <TableHead className="w-[100px]">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {reports.map((row) => (
                <TableRow key={row.id}>
                  <TableCell className="font-medium">{row.name}</TableCell>
                  <TableCell>{row.period}</TableCell>
                  <TableCell>
                    <Badge variant="outline">{typeMap[row.type]}</Badge>
                  </TableCell>
                  <TableCell>
                    <Badge className={statusMap[row.status]?.className}>
                      {statusMap[row.status]?.text}
                    </Badge>
                  </TableCell>
                  <TableCell>{row.createTime}</TableCell>
                  <TableCell>
                    <Button variant="link" size="sm">
                      <Download className="h-4 w-4 mr-1" />
                      下载
                    </Button>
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

export default ReportsPage
