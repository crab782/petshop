import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Bell, RefreshCw, Download } from 'lucide-react'
import RiskListPage, { StatusBadge, exportCsv, toList } from '../../components/RiskListPage'
import {
  getQualificationExpiryReminders,
  getExpiredQualifications,
  sendExpiryReminderNotification,
  batchSendExpiryReminderNotifications,
  getQualificationStatistics,
} from '@/api/risk/qualification-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { Checkbox } from '@/components/ui/Checkbox'
import { DataPagination } from '@/components/business/DataPagination'

export default function QualificationExpiryPage() {
  const [loading, setLoading] = useState(false)
  const [list, setList] = useState<any[]>([])
  const [stats, setStats] = useState<any>({})
  const [days, setDays] = useState('30')
  const [view, setView] = useState('expiring')
  const [keyword, setKeyword] = useState('')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [tick, setTick] = useState(0)
  const [selected, setSelected] = useState<number[]>([])

  const load = async () => {
    setLoading(true)
    try {
      const fetcher = view === 'expired' ? getExpiredQualifications : getQualificationExpiryReminders
      const [res, st]: any = await Promise.all([
        fetcher({ page: 1, size: 1000, days: Number(days) }),
        getQualificationStatistics().catch(() => ({})),
      ])
      setStats(st || {})
      setList(toList(res))
      setSelected([])
    } catch {
      toast.error('加载资质到期数据失败')
      setList([])
    } finally {
      setLoading(false)
    }
  }
  useEffect(() => { load() }, [tick])

  const filtered = keyword
    ? list.filter((r) => [r.merchantName, r.qualificationName, r.qualificationType].some((v) => String(v ?? '').toLowerCase().includes(keyword.toLowerCase())))
    : list
  const paged = filtered.slice((page - 1) * pageSize, page * pageSize)

  const notify = async (row: any) => {
    try { await sendExpiryReminderNotification(row.id); toast.success('提醒已发送') } catch { toast.error('提醒发送失败') }
  }
  const notifyBatch = async () => {
    if (selected.length === 0) { toast.warning('请先选择记录'); return }
    try { await batchSendExpiryReminderNotifications(selected); toast.success('批量提醒已发送'); setTick((t) => t + 1) } catch { toast.error('批量提醒失败') }
  }
  const doExport = () => {
    exportCsv('资质到期提醒', ['商家', '资质名称', '到期日期', '状态'], filtered.map((r) => [r.merchantName, r.qualificationName || r.qualificationType, r.expiryDate, r.status || r.auditStatus]))
    toast.success('导出成功')
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: '资质总数', value: stats.totalCount ?? 0 },
          { label: '即将到期', value: stats.expiringCount ?? 0 },
          { label: '已过期', value: stats.expiredCount ?? 0 },
          { label: '已发送提醒', value: stats.notifiedCount ?? 0 },
        ].map((s) => (
          <Card key={s.label}><CardContent className="p-4"><div className="text-sm text-muted-foreground">{s.label}</div><div className="text-2xl font-bold">{s.value}</div></CardContent></Card>
        ))}
      </div>
      <Card>
        <CardContent className="pt-6">
          <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-5">
            <div className="space-y-2"><Label>关键词</Label><Input value={keyword} onChange={(e) => { setKeyword(e.target.value); setPage(1) }} placeholder="商家/资质名称" /></div>
            <div className="space-y-2"><Label>视图</Label>
              <Select value={view} onValueChange={(v) => { setView(v); setPage(1) }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="expiring">即将到期</SelectItem><SelectItem value="expired">已过期</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="space-y-2"><Label>提前天数</Label>
              <Select value={days} onValueChange={(v) => { setDays(v); setPage(1) }}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="7">7 天</SelectItem><SelectItem value="15">15 天</SelectItem><SelectItem value="30">30 天</SelectItem><SelectItem value="90">90 天</SelectItem></SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2 md:col-span-2">
              <Button onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 查询</Button>
              <Button variant="outline" onClick={notifyBatch}><Bell className="mr-2 h-4 w-4" /> 批量提醒</Button>
              <Button variant="outline" onClick={doExport}><Download className="mr-2 h-4 w-4" /> 导出</Button>
            </div>
          </div>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left"><Checkbox checked={paged.length > 0 && paged.every((r) => selected.includes(r.id))} onCheckedChange={(c) => setSelected(c ? paged.map((r) => r.id) : [])} /></th>
                  <th className="px-4 py-3 text-left text-sm font-medium">商家</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">资质名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">资质类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">到期日期</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">剩余天数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr> : paged.length === 0 ? <tr><td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr> : paged.map((row, idx) => (
                  <tr key={row.id ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3"><Checkbox checked={selected.includes(row.id)} onCheckedChange={(c) => setSelected((prev) => (c ? [...prev, row.id] : prev.filter((x) => x !== row.id)))} /></td>
                    <td className="px-4 py-3 text-sm">{row.merchantName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.qualificationName || row.qualificationType || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.qualificationType || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.expiryDate || '-'}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.remainingDays ?? 0)}</td>
                    <td className="px-4 py-3"><Badge variant={Number(row.remainingDays ?? 1) <= 0 ? 'destructive' : 'secondary'}>{row.status || row.auditStatus || '-'}</Badge></td>
                    <td className="px-4 py-3"><Button size="sm" onClick={() => notify(row)}><Bell className="mr-1 h-4 w-4" /> 发送提醒</Button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="mt-4"><DataPagination currentPage={page} pageSize={pageSize} total={filtered.length} onPageChange={setPage} onSizeChange={(s) => { setPageSize(s); setPage(1) }} /></div>
        </CardContent>
      </Card>
    </div>
  )
}
