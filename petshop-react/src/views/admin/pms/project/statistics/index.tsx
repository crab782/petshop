import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { RefreshCw, Eye } from 'lucide-react'
import {
  getProjectStatisticsSummary,
  getProjectStatistics,
  getProjectStatisticsDetail,
} from '@/api/pms/project-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

export default function ProjectStatisticsPage() {
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<any>({})
  const [list, setList] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [sumRes, listRes] = await Promise.all([
        getProjectStatisticsSummary() as any,
        getProjectStatistics({ page, pageSize }) as any,
      ])
      setSummary(sumRes && typeof sumRes === 'object' ? sumRes : {})
      const all: any[] = Array.isArray(listRes) ? listRes : listRes?.list ?? listRes?.data ?? []
      const serverPaged = !Array.isArray(listRes) && (listRes?.total !== undefined || listRes?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(listRes?.total ?? all.length) : all.length)
    } catch (error) {
      toast.error('加载项目统计失败')
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const openDetail = async (row: any) => {
    try {
      const res: any = await getProjectStatisticsDetail(row.id ?? row.projectId)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  const cards = [
    { label: '项目总数', value: summary.totalProjects ?? 0 },
    { label: '活跃项目', value: summary.activeProjects ?? 0 },
    { label: '已完成项目', value: summary.completedProjects ?? 0 },
    { label: '预约总数', value: summary.totalAppointments ?? 0 },
    { label: '服务总数', value: summary.totalServices ?? 0 },
    { label: '总营收', value: `¥${Number(summary.totalRevenue ?? 0).toFixed(2)}` },
  ]

  return (
    <div className="pms-project-statistics space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-6">
        {cards.map((item) => (
          <Card key={item.label}>
            <CardContent className="p-4">
              <div className="text-sm text-muted-foreground">{item.label}</div>
              <div className="text-2xl font-bold">{item.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 flex items-center justify-between">
            <div className="text-base font-medium">项目统计明细</div>
            <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">项目名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">进度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">预约数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">服务数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">营收</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row, idx) => (
                  <tr key={row.id ?? row.projectId ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.projectName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.status || '-'}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.progress ?? 0)}%</td>
                    <td className="px-4 py-3 text-sm">{Number(row.appointmentCount ?? row.totalAppointments ?? 0)}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.serviceCount ?? row.totalServices ?? 0)}</td>
                    <td className="px-4 py-3 text-sm">¥{Number(row.revenue ?? row.totalRevenue ?? 0).toFixed(2)}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openDetail(row)}><Eye className="mr-1 h-4 w-4" /> 报告</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination currentPage={page} pageSize={pageSize} total={total} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} />
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>项目统计报告</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">项目名称：</span>{detail.projectName || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{detail.status || '-'}</div>
              <div><span className="text-muted-foreground">进度：</span>{Number(detail.progress ?? 0)}%</div>
              <div><span className="text-muted-foreground">预约数：</span>{Number(detail.appointmentCount ?? detail.totalAppointments ?? 0)}</div>
              <div><span className="text-muted-foreground">服务数：</span>{Number(detail.serviceCount ?? detail.totalServices ?? 0)}</div>
              <div><span className="text-muted-foreground">营收：</span>¥{Number(detail.revenue ?? detail.totalRevenue ?? 0).toFixed(2)}</div>
              <div><span className="text-muted-foreground">说明：</span>{detail.description || detail.summary || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
