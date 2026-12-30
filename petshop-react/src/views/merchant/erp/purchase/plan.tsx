import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react'
import { PurchasePlan } from '@/api/erp'
import dayjs from 'dayjs'

const PlanPage = () => {
  const [planList] = useState<PurchasePlan[]>([
    { id: 1, planNo: 'PP202605001', name: '5月采购计划', startDate: '2026-05-01', endDate: '2026-05-31', status: 'active', totalBudget: 50000, usedBudget: 25000, items: [], createTime: '2026-05-01T00:00:00' },
    { id: 2, planNo: 'PP202604001', name: '4月采购计划', startDate: '2026-04-01', endDate: '2026-04-30', status: 'completed', totalBudget: 45000, usedBudget: 42000, items: [], createTime: '2026-04-01T00:00:00' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const statusMap: Record<string, { text: string; className: string }> = {
    draft: { text: '草稿', className: 'bg-gray-100 text-gray-700' },
    active: { text: '执行中', className: 'bg-green-100 text-green-700' },
    completed: { text: '已完成', className: 'bg-blue-100 text-blue-700' },
    cancelled: { text: '已取消', className: 'bg-red-100 text-red-700' }
  }

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-purple-500" />
              采购计划
            </CardTitle>
            <Button>创建计划</Button>
          </div>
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
                    <TableHead>计划编号</TableHead>
                    <TableHead>计划名称</TableHead>
                    <TableHead className="w-[200px]">计划周期</TableHead>
                    <TableHead className="text-right">预算总额</TableHead>
                    <TableHead className="text-right">已使用</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {planList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.planNo}</TableCell>
                      <TableCell>{row.name}</TableCell>
                      <TableCell className="text-sm">
                        {row.startDate} ~ {row.endDate}
                      </TableCell>
                      <TableCell className="text-right">{formatCurrency(row.totalBudget)}</TableCell>
                      <TableCell className="text-right">{formatCurrency(row.usedBudget)}</TableCell>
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
                  {planList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无采购计划</TableCell>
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

export default PlanPage
