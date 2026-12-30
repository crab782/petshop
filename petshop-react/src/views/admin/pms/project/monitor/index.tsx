import { useCallback, useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { RefreshCw, Eye } from 'lucide-react'
import {
  getProjectMonitors,
  getProjectMonitorSummary,
  getProjectMonitorDetail,
} from '@/api/pms/project-control'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/Dialog'
import { Badge } from '@/components/ui/Badge'

export default function ProjectMonitorPage() {
  const [searchParams] = useSearchParams()
  const projectId = searchParams.get('id') || ''
  const [loading, setLoading] = useState(false)
  const [summary, setSummary] = useState<any>({})
  const [list, setList] = useState<any[]>([])
  const [detail, setDetail] = useState<any>(null)
  const [keyword, setKeyword] = useState('')
  const [tick, setTick] = useState(0)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [sumRes, listRes] = await Promise.all([
        getProjectMonitorSummary() as any,
        getProjectMonitors({ keyword: keyword || undefined, projectId: projectId || undefined }) as any,
      ])
      setSummary(sumRes && typeof sumRes === 'object' ? sumRes : {})
      const all: any[] = Array.isArray(listRes) ? listRes : listRes?.list ?? listRes?.data ?? []
      setList(projectId ? all.filter((item) => String(item.id ?? item.projectId) === String(projectId)) : all)
    } catch (error) {
      toast.error('加载项目监控失败')
    } finally {
      setLoading(false)
    }
  }, [keyword, projectId, tick])

  useEffect(() => { loadData() }, [loadData])

  const openDetail = async (row: any) => {
    try {
      const res: any = await getProjectMonitorDetail(row.id ?? row.projectId)
      setDetail(res || row)
    } catch {
      setDetail(row)
    }
  }

  const cards = [
    { label: '项目总数', value: summary.totalProjects ?? list.length },
    { label: '进行中', value: summary.activeProjects ?? summary.inProgressProjects ?? 0 },
    { label: '已完成', value: summary.completedProjects ?? 0 },
    { label: '风险项目', value: summary.riskProjects ?? 0 },
  ]

  return (
    <div className="pms-project-monitor space-y-6">
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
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
        <CardHeader>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <CardTitle className="text-lg">项目运行监控{projectId ? `（项目 #${projectId}）` : ''}</CardTitle>
            <div className="flex items-center gap-2">
              <Input value={keyword} onChange={(e) => setKeyword(e.target.value)} placeholder="项目名称/编号" className="w-52" />
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}><RefreshCw className="mr-2 h-4 w-4" /> 刷新</Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">项目名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">进度</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">风险等级</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">任务完成</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">加载中...</td></tr>
                ) : list.length === 0 ? (
                  <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">暂无数据</td></tr>
                ) : list.map((row, idx) => (
                  <tr key={row.id ?? row.projectId ?? idx} className="hover:bg-muted/50">
                    <td className="px-4 py-3 text-sm">{row.projectName || '-'}</td>
                    <td className="px-4 py-3 text-sm">{row.status || '-'}</td>
                    <td className="px-4 py-3 text-sm">{Number(row.progress ?? 0)}%</td>
                    <td className="px-4 py-3"><Badge variant={row.riskLevel === 'high' ? 'destructive' : 'secondary'}>{row.riskLevel || '正常'}</Badge></td>
                    <td className="px-4 py-3 text-sm">{Number(row.completedTasks ?? 0)}/{Number(row.totalTasks ?? 0)}</td>
                    <td className="px-4 py-3">
                      <Button size="sm" variant="outline" onClick={() => openDetail(row)}><Eye className="mr-1 h-4 w-4" /> 报告</Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(detail)} onOpenChange={(open) => !open && setDetail(null)}>
        <DialogContent className="sm:max-w-[520px]">
          <DialogHeader><DialogTitle>项目监控报告</DialogTitle></DialogHeader>
          {detail && (
            <div className="space-y-2 text-sm">
              <div><span className="text-muted-foreground">项目名称：</span>{detail.projectName || '-'}</div>
              <div><span className="text-muted-foreground">状态：</span>{detail.status || '-'}</div>
              <div><span className="text-muted-foreground">进度：</span>{Number(detail.progress ?? 0)}%</div>
              <div><span className="text-muted-foreground">风险等级：</span>{detail.riskLevel || '-'}</div>
              <div><span className="text-muted-foreground">任务完成：</span>{Number(detail.completedTasks ?? 0)}/{Number(detail.totalTasks ?? 0)}</div>
              <div><span className="text-muted-foreground">负责人：</span>{detail.ownerName || '-'}</div>
              <div><span className="text-muted-foreground">说明：</span>{detail.description || detail.summary || '-'}</div>
            </div>
          )}
          <DialogFooter><Button variant="outline" onClick={() => setDetail(null)}>关闭</Button></DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
