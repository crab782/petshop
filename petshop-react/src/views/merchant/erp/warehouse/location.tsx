import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { MapPin, ChevronLeft, ChevronRight } from 'lucide-react'
import { WarehouseLocation } from '@/api/erp'

const LocationPage = () => {
  const [locationList] = useState<WarehouseLocation[]>([
    { id: 1, warehouseId: 1, warehouseName: '主仓库', zone: 'A区', shelf: '1号货架', layer: '第1层', position: '01', code: 'A-1-1-01', status: 'partial', productName: '宠物狗粮', quantity: 50, createTime: '2024-01-01' },
    { id: 2, warehouseId: 1, warehouseName: '主仓库', zone: 'A区', shelf: '1号货架', layer: '第2层', position: '01', code: 'A-1-2-01', status: 'full', productName: '猫砂', quantity: 100, createTime: '2024-01-01' },
    { id: 3, warehouseId: 1, warehouseName: '主仓库', zone: 'B区', shelf: '2号货架', layer: '第1层', position: '01', code: 'B-2-1-01', status: 'empty', createTime: '2024-01-01' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const statusMap: Record<string, { text: string; className: string }> = {
    empty: { text: '空闲', className: 'bg-gray-100 text-gray-700' },
    partial: { text: '部分占用', className: 'bg-yellow-100 text-yellow-700' },
    full: { text: '已满', className: 'bg-red-100 text-red-700' }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MapPin className="h-5 w-5 text-green-500" />
            库位管理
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
                    <TableHead>库位编码</TableHead>
                    <TableHead className="w-[100px]">仓库</TableHead>
                    <TableHead className="w-[80px]">区域</TableHead>
                    <TableHead className="w-[100px]">货架</TableHead>
                    <TableHead className="w-[80px]">层</TableHead>
                    <TableHead className="w-[80px]">位置</TableHead>
                    <TableHead>存放商品</TableHead>
                    <TableHead className="text-right">数量</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {locationList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.code}</TableCell>
                      <TableCell>{row.warehouseName}</TableCell>
                      <TableCell>{row.zone}</TableCell>
                      <TableCell>{row.shelf}</TableCell>
                      <TableCell>{row.layer}</TableCell>
                      <TableCell>{row.position}</TableCell>
                      <TableCell>{row.productName || '-'}</TableCell>
                      <TableCell className="text-right">{row.quantity || '-'}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {locationList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center py-8 text-gray-500">暂无库位数据</TableCell>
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

export default LocationPage
