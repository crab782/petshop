import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { ArrowLeft, Clock, RefreshCw, Save } from 'lucide-react'
import { getReports, getScheduledReports, scheduleReport } from '@/api/bi/reports'
import type { Report } from '@/api/bi/reports'
import { toList } from '../../components/utils'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'

export default function BiScheduledReportsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [scheduled, setScheduled] = useState<any[]>([])
  const [reports, setReports] = useState<Report[]>([])
  const [reportId, setReportId] = useState('all')
  const [cronExpression, setCronExpression] = useState('')
  const [tick, setTick] = useState(0)

  const loadData = useCallback(async () => {
    setLoading(true)
    try {
      const [scheduledRes, reportsRes] = await Promise.all([
        getScheduledReports() as Promise<any>,
        getReports({ current: 1, size: 100 }) as Promise<any>,
      ])
      setScheduled(toList(scheduledRes))
      setReports(toList(reportsRes) as Report[])
    } catch {
      toast.error('加载定期报表失败')
    } finally {
      setLoading(false)
    }
  }, [tick])

  useEffect(() => {
    loadData()
  }, [loadData])

  const handleSchedule = async () => {
    if (reportId === 'all') {
      toast.warning('请选择要定时的报表')
      return
    }
    const cron = cronExpression.trim()
    if (!cron) {
      toast.warning('请输入 cron 表达式')
      return
    }
    setSubmitting(true)
    try {
      await scheduleReport(Number(reportId), cron)
      toast.success('定时任务已保存')
      setCronExpression('')
      setTick((t) => t + 1)
    } catch {
      toast.error('保存定时任务失败')
    } finally {
      setSubmitting(false)
    }
  }

  const columns = scheduled.length > 0 ? Object.keys(scheduled[0] || {}).slice(0, 10) : []

  return (
    <div className="bi-scheduled-reports space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              <CardTitle>定期报表</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" onClick={() => setTick((t) => t + 1)}>
                <RefreshCw className="mr-2 h-4 w-4" /> 刷新
              </Button>
              <Button variant="outline" onClick={() => navigate('/admin/bi/reports')}>
                <ArrowLeft className="mr-2 h-4 w-4" /> 返回报表列表
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2">
              <Label>选择报表</Label>
              <Select value={reportId} onValueChange={setReportId}>
                <SelectTrigger>
                  <SelectValue placeholder="请选择报表" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">请选择报表</SelectItem>
                  {reports.map((r) => (
                    <SelectItem key={r.id} value={String(r.id)}>
                      {r.reportName || `报表 ${r.id}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Cron 表达式</Label>
              <Input
                value={cronExpression}
                onChange={(e) => setCronExpression(e.target.value)}
                placeholder="如 0 9 * * *"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={handleSchedule} disabled={submitting}>
                <Save className="mr-2 h-4 w-4" /> {submitting ? '保存中...' : '保存定时任务'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">定时任务列表</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="py-8 text-center text-muted-foreground">加载中...</div>
          ) : scheduled.length === 0 ? (
            <div className="py-8 text-center text-muted-foreground">暂无定时任务</div>
          ) : (
            <div className="overflow-auto rounded-lg border">
              <table className="w-full">
                <thead className="bg-muted/50">
                  <tr>
                    {columns.map((k) => (
                      <th key={k} className="px-4 py-3 text-left text-sm font-medium">
                        {k}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {scheduled.map((row, idx) => (
                    <tr key={row?.id ?? idx} className="hover:bg-muted/50">
                      {columns.map((k) => (
                        <td key={k} className="px-4 py-3 text-sm">
                          {typeof row?.[k] === 'object' ? JSON.stringify(row?.[k]) : String(row?.[k] ?? '-')}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
