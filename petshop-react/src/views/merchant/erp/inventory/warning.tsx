import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { AlertTriangle, ChevronLeft, ChevronRight } from 'lucide-react'
import { WarningProduct } from '@/api/erp'

const WarningPage = () => {
  const [warningList] = useState<WarningProduct[]>([
    { id: 1, name: '宠物狗粮 5kg', currentStock: 5, warningThreshold: 20, warehouse: '主仓库', warningType: 'low_stock' },
    { id: 2, name: '猫砂 10L', currentStock: 3, warningThreshold: 15, warehouse: '主仓库', warningType: 'low_stock' },
    { id: 3, name: '宠物罐头', currentStock: 50, warningThreshold: 30, warehouse: '分仓库', warningType: 'near_expiry' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const warningTypeMap: Record<string, { text: string; className: string }> = {
    low_stock: { text: '库存不足', className: 'bg-red-100 text-red-700' },
    near_expiry: { text: '即将过期', className: 'bg-yellow-100 text-yellow-700' }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            库存预警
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
                    <TableHead>商品名称</TableHead>
                    <TableHead className="w-[120px]">仓库</TableHead>
                    <TableHead className="text-right">当前库存</TableHead>
                    <TableHead className="text-right">预警阈值</TableHead>
                    <TableHead className="w-[100px]">预警类型</TableHead>
                    <TableHead className="w-[100px]">操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {warningList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.name}</TableCell>
                      <TableCell>{row.warehouse}</TableCell>
                      <TableCell className="text-right text-red-600 font-medium">{row.currentStock}</TableCell>
                      <TableCell className="text-right">{row.warningThreshold}</TableCell>
                      <TableCell>
                        <Badge className={warningTypeMap[row.warningType]?.className}>
                          {warningTypeMap[row.warningType]?.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button variant="link" size="sm">处理</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                  {warningList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无预警商品</TableCell>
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

export default WarningPage
