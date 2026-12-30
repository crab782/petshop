import { useState, useEffect , useRef } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/Table'
import { ClipboardList, ChevronLeft, ChevronRight } from 'lucide-react'
import { getServiceSurveys, ServiceSurvey } from '@/api/crm'
import dayjs from 'dayjs'

const SurveysList = () => {
  const [surveyList, setSurveyList] = useState<ServiceSurvey[]>([])
  const [loading, setLoading] = useState(false)

  const [page, setPage] = useState(1)
  const [total, setTotal] = useState(0)

  const typeMap: Record<string, string> = {
    service: '服务调查',
    product: '产品调查',
    overall: '综合调查'
  }

  const statusMap: Record<string, { text: string; className: string }> = {
    draft: { text: '草稿', className: 'bg-gray-100 text-gray-700' },
    active: { text: '进行中', className: 'bg-green-100 text-green-700' },
    ended: { text: '已结束', className: 'bg-blue-100 text-blue-700' }
  }

  const fetchSurveys = async () => {
    setLoading(true)
    try {
      const res: any = await getServiceSurveys({ page, pageSize: 10 })
      const list = Array.isArray(res) ? res : (res?.data ?? [])
      setSurveyList(list)
      setTotal(Array.isArray(res) ? list.length : (res?.total ?? 0))
    } catch (error) {
      console.error('获取调查列表失败:', error)
    } finally {
      setLoading(false)
    }
  }
  const fetchSurveysRef = useRef(fetchSurveys)
  fetchSurveysRef.current = fetchSurveys

  useEffect(() => {
    fetchSurveysRef.current()
  }, [page, fetchSurveysRef])

  return (
    <div className="p-6">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <ClipboardList className="h-5 w-5 text-blue-500" />
            <CardTitle>满意度调查</CardTitle>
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
                    <TableHead>调查标题</TableHead>
                    <TableHead className="w-[100px]">类型</TableHead>
                    <TableHead className="w-[100px] text-right">问题数</TableHead>
                    <TableHead className="w-[100px] text-right">响应数</TableHead>
                    <TableHead className="w-[100px] text-right">平均满意度</TableHead>
                    <TableHead className="w-[200px]">调查时间</TableHead>
                    <TableHead className="w-[100px]">状态</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {surveyList.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell className="font-medium">{row.title}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{typeMap[row.type] || row.type}</Badge>
                      </TableCell>
                      <TableCell className="text-right">{row.questions?.length || 0}</TableCell>
                      <TableCell className="text-right">{row.responseCount || 0}</TableCell>
                      <TableCell className="text-right">
                        {row.avgSatisfaction ? `${row.avgSatisfaction.toFixed(1)}分` : '-'}
                      </TableCell>
                      <TableCell className="text-sm">
                        {dayjs(row.startTime).format('YYYY-MM-DD')} ~ {dayjs(row.endTime).format('YYYY-MM-DD')}
                      </TableCell>
                      <TableCell>
                        <Badge className={statusMap[row.status]?.className}>
                          {statusMap[row.status]?.text}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))}
                  {surveyList.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={7} className="text-center py-8 text-gray-500">暂无调查数据</TableCell>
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

export default SurveysList
