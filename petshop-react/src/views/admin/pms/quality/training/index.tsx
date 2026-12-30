import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye } from 'lucide-react'
import {
  getTrainingRecords,
  getTrainingRecordDetail,
  getTrainingStatistics,
} from '@/api/pms/quality-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const statusLabel: Record<string, string> = {
  ongoing: '进行中',
  completed: '已完成',
  cancelled: '已取消',
  pending: '未开始',
}

export default function TrainingPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes] = await Promise.all([
        getTrainingRecords({ keyword: filters.keyword || undefined, status: filters.status || undefined }) as any,
        getTrainingStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(res?.total ?? all.length) : all.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载培训记录失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const openDetail = async (row: any) => {
    try {
      const res: any = await getTrainingRecordDetail(row.id)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  return (
    <div className="pms-quality-training space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '培训总数', value: stats.total ?? 0 },
          { label: '进行中', value: stats.ongoing ?? 0 },
          { label: '已完成', value: stats.completed ?? 0 },
          { label: '参与人数', value: stats.participants ?? 0 },
        ].map((item) => (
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
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="relative md:col-span-2">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="培训名称/讲师" className="pl-9" />
            </div>
            <Select value={filters.status || 'all'} onValueChange={(v) => { setFilters({ ...filters, status: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部状态" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部状态</SelectItem>
                {Object.keys(statusLabel).map((k) => <SelectItem key={k} value={k}>{statusLabel[k]}</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => { setFilters({ keyword: '', status: '' }); setPage(1); setTick((t) => t + 1) }}>
              <RefreshCw className="mr-2 h-4 w-4" /> 重置
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">培训名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">讲师</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">参与人数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">培训时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.title || row.trainingName || row.name || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.lecturer || row.trainerName || '-'}</td>
                    <td className="px-4 py-3"><Badge variant={row.status === 'completed' ? 'default' : row.status === 'cancelled' ? 'destructive' : 'secondary'}>{statusLabel[row.status] || row.status || '-'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{Number(row.participantCount ?? row.participants ?? 0)}</td>
                    <td className="px-4 py-3 text-sm">{row.startTime || row.trainingTime || row.createTime || '-'}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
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
          <DialogHeader><DialogTitle>培训记录详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">培训名称：</span>{detail.title || detail.trainingName || detail.name || '-'}</div>
              <div><span className="text-muted-foreground">讲师：</span>{detail.lecturer || detail.trainerName || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{statusLabel[detail.status] || detail.status || '-'}</div>
              <div><span className="text-muted-foreground">参与人数：</span>{Number(detail.participantCount ?? detail.participants ?? 0)}</div>
              <div><span className="text-muted-foreground">培训时间：</span>{detail.startTime || detail.trainingTime || '-'}</div>
              <div><span className="text-muted-foreground">培训内容：</span>{detail.content || detail.description || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
