import { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { Thermometer, ChevronLeft, ChevronRight } from 'lucide-react'
import { ColdChainRecord } from '@/api/erp'
import dayjs from 'dayjs'

const ColdChainPage = () => {
  const [recordList] = useState<ColdChainRecord[]>([
    { id: 1, warehouseName: '冷库A', locationCode: 'A-1-1', temperature: 4.5, humidity: 65, recordTime: '2026-05-05T10:00:00', operatorName: '张三', status: 'normal' },
    { id: 2, warehouseName: '冷库A', locationCode: 'A-1-2', temperature: 8.2, humidity: 70, recordTime: '2026-05-05T09:00:00', operatorName: '张三', status: 'warning' },
    { id: 3, warehouseName: '冷库B', locationCode: 'B-1-1', temperature: -18.5, humidity: 45, recordTime: '2026-05-05T10:00:00', operatorName: '李四', status: 'normal' },
  ])
  const [loading] = useState(false)
  const [page, setPage] = useState(1)

  const statusMap: Record<string, { text: string; className: string }> = {
    normal: { text: '正常', className: 'bg-green-100 text-green-700' },
    warning: { text: '预警', className: 'bg-yellow-100 text-yellow-700' },
    abnormal: { text: '异常', className: 'bg-red-100 text-red-700' }
  }

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Thermometer className="h-5 w-5 text-blue-500" />
              冷链监控
            </CardTitle>
            <Button>记录温度</Button>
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
                    <TableHead className="w-[120px]">仓库</TableHead>
                    <TableHead className="w-[100px]">库位</TableHead>
                    <TableHead className="text-right">温度(°C)</TableHead>
                    <TableHead className="text-right">湿度(%)</TableHead>
                    <TableHead className="w-[160px]">记录时间</TableHead>
                    <TableHead className="w-[100px]">记录人</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recordList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{row.warehouseName}</TableCell>
                      <TableCell>{row.locationCode || '-'}</TableCell>
                      <TableCell className={`text-right font-medium ${row.status !== 'normal' ? 'text-red-600' : ''}`}>
                        {row.temperature}°C
                      </TableCell>
                      <TableCell className="text-right">{row.humidity || '-'}</TableCell>
                      <TableCell>{dayjs(row.recordTime).format('YYYY-MM-DD HH:mm')}</TableCell>
                      <TableCell>{row.operatorName}</TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {recordList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无冷链记录</TableCell>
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

export default ColdChainPage
