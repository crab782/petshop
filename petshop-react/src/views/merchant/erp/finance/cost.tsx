import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { DollarSign, TrendingDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { getCostRecords, CostRecord } from '@/api/erp'
import dayjs from 'dayjs'

const CostPage = () => {
  const [costList, setCostList] = useState<CostRecord[]>([])
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const fetchCosts = async () => {
    setLoading(true)
    try {
      const res = await getCostRecords({ page, pageSize: 10 })
      setCostList((res as any).data.data || [])
      setTotal((res as any).data?.total || 0)
    } catch (error) {
      console.error('获取成本记录失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchCostsRef = useRef(fetchCosts)
  fetchCostsRef.current = fetchCosts

  useEffect(() => {
    fetchCostsRef.current()
  }, [page, fetchCostsRef])

  const formatCurrency = (value: number) => `¥${value.toLocaleString()}`

  return (
    <div className="p-6">
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center">
              <TrendingDown className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">本月成本</div>
              <div className="text-2xl font-bold">¥45,200.00</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-orange-500 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">采购成本</div>
              <div className="text-2xl font-bold text-orange-600">¥28,500.00</div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center">
              <DollarSign className="h-6 w-6 text-white" />
            </div>
            <div>
              <div className="text-sm text-gray-500">运营成本</div>
              <div className="text-2xl font-bold text-blue-600">¥16,700.00</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>成本记录</CardTitle>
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
                    <TableHead>成本类别</TableHead>
                    <TableHead>子类别</TableHead>
                    <TableHead className="text-right">金额</TableHead>
                    <TableHead>说明</TableHead>
                    <TableHead>发生日期</TableHead>
                    <TableHead>关联类型</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {costList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>
                        <Badge variant="outline">{row.category}</Badge>
                      </TableCell>
                      <TableCell>{row.subCategory || '-'}</TableCell>
                      <TableCell className="text-right font-medium text-red-600">{formatCurrency(row.amount)}</TableCell>
                      <TableCell className="max-w-[200px] truncate" title={row.description}>{row.description || '-'}</TableCell>
                      <TableCell>{dayjs(row.occurredDate).format('YYYY-MM-DD')}</TableCell>
                      <TableCell>{row.relatedType || '-'}</TableCell>
                    </TableRow>
                  ))}
                  {costList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-8 text-gray-500">暂无成本记录</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>

              {total > 0 && (
                <div className="flex justify-end items-center gap-2 mt-4">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(prev => prev - 1)}>
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-sm">第 {page} 页</span>
                  <Button variant="outline" size="sm" disabled={page * 10 >= total} onClick={() => setPage(prev => prev + 1)}>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

export default CostPage
