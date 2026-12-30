import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Star } from 'lucide-react'
import {
  getReviewSummaries,
  getReviewSummaryDetail,
  getReviewSummaryStatistics,
} from '@/api/pms/quality-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { DataPagination } from '@/components/business/DataPagination'

export default function ReviewSummaryPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [filters, setFilters] = useState({ keyword: '', rating: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)
  const [detail, setDetail] = useState<any>(null)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [res, statRes] = await Promise.all([
        getReviewSummaries({ keyword: filters.keyword || undefined, rating: filters.rating || undefined }) as any,
        getReviewSummaryStatistics() as any,
      ])
      const all: any[] = Array.isArray(res) ? res : res?.list ?? res?.data ?? []
      const serverPaged = !Array.isArray(res) && (res?.total !== undefined || res?.list !== undefined)
      setList(serverPaged ? all.slice((page - 1) * pageSize, page * pageSize) : all)
      setTotal(serverPaged ? Number(res?.total ?? all.length) : all.length)
      setStats(statRes || {})
    } catch (error) {
      toast.error('加载评价汇总失败')
    } finally {
      setLoading(false)
    }
  }, [filters, page, pageSize, tick])

  useEffect(() => { loadData() }, [loadData])

  const loadDetail = async (row: any) => {
    try {
      const res: any = await getReviewSummaryDetail(row.id)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  return (
    <div className="pms-review-summary space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '评价总数', value: stats.totalReviews ?? 0 },
          { label: '平均评分', value: Number(stats.avgRating ?? 0).toFixed(2) },
          { label: '好评率', value: `${Number(stats.positiveRate ?? 0).toFixed(1)}%` },
          { label: '回复率', value: `${Number(stats.responseRate ?? 0).toFixed(1)}%` },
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
              <Input value={filters.keyword} onChange={(e) => { setFilters({ ...filters, keyword: e.target.value }); setPage(1) }} onKeyUp={(e) => e.key === 'Enter' && setTick((t) => t + 1)} placeholder="商家/服务/评价内容" className="pl-9" />
            </div>
            <Select value={filters.rating || 'all'} onValueChange={(v) => { setFilters({ ...filters, rating: v === 'all' ? '' : v }); setPage(1) }}>
              <SelectTrigger><SelectValue placeholder="全部评分" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部评分</SelectItem>
                {['5', '4', '3', '2', '1'].map((r) => <SelectItem key={r} value={r}>{r} 星</SelectItem>)}
              </SelectContent>
            </Select>
            <Button variant="outline" onClick={() => { setFilters({ keyword: '', rating: '' }); setPage(1); setTick((t) => t + 1) }}>
              <RefreshCw className="mr-2 h-4 w-4" /> 重置
            </Button>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家/服务</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">综合评分</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">评价数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">好评率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">统计周期</th>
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
                    <td className="px-4 py-3 text-sm">{row.merchantName || row.serviceName || row.targetName || '-'}</td>
                    <td className="px-4 py-3 text-sm">
                      <span className="flex items-center gap-1"><Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />{Number(row.avgRating ?? row.rating ?? 0).toFixed(2)}</span>
                    </td>
                    <td className="px-4 py-3 text-sm">{Number(row.totalReviews ?? row.reviewCount ?? 0)}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.positiveRate ?? 0).toFixed(1)}%</td>
                    <td className="px-4 py-3 text-sm">{row.period || row.statDate || '-'}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => loadDetail(row)}><Eye className="mr-1 h-4 w-4" /> 详情</Button>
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
          <DialogHeader><DialogTitle>评价汇总详情</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">商家/服务：</span>{detail.merchantName || detail.serviceName || detail.targetName || '-'}</div>
              <div><span className="text-muted-foreground">综合评分：</span>{Number(detail.avgRating ?? detail.rating ?? 0).toFixed(2)}</div>
              <div><span className="text-muted-foreground">评价数：</span>{Number(detail.totalReviews ?? detail.reviewCount ?? 0)}</div>
              <div><span className="text-muted-foreground">好评率：</span>{Number(detail.positiveRate ?? 0).toFixed(1)}%</div>
              <div><span className="text-muted-foreground">统计周期：</span>{detail.period || detail.statDate || '-'}</div>
              <div><span className="text-muted-foreground">摘要：</span>{detail.summary || detail.description || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
