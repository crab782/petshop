import { useCallback, useEffect, useState } from 'react'
import { toast } from 'sonner'
import { Search, RefreshCw, Download } from 'lucide-react'
import {
  getUserAnalysis,
  getUserRetentionAnalysis,
  getUserConversionFunnel,
} from '@/api/bi/analysis'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { MapDataTable, extractMapRows, exportCsv } from '../../components/utils'

const fmtDate = (d: Date) => d.toISOString().slice(0, 10)
const defaultEnd = () => fmtDate(new Date())
const defaultStart = () => {
  const d = new Date()
  d.setDate(d.getDate() - 30)
  return fmtDate(d)
}

const dimensionOptions = [
  { label: '全部维度', value: 'all' },
  { label: '日期', value: 'date' },
  { label: '地区', value: 'region' },
  { label: '渠道', value: 'channel' },
]

export default function BiAnalysisUsersPage() {
  const [startDate, setStartDate] = useState(defaultStart)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [dimension, setDimension] = useState('all')
  const [loading, setLoading] = useState(false)
  const [analysis, setAnalysis] = useState<any>({})
  const [retention, setRetention] = useState<any>({})
  const [funnel, setFunnel] = useState<any>({})
  const [tick, setTick] = useState(0)

  const load = useCallback(async () => {
    if (!startDate || !endDate) {
      toast.warning('请选择开始日期和结束日期')
      return
    }
    setLoading(true)
    try {
      const [analysisRes, retentionRes, funnelRes] = await Promise.all([
        getUserAnalysis({ startDate, endDate, dimension: dimension === 'all' ? undefined : dimension }).catch(() => ({})),
        getUserRetentionAnalysis({ startDate, endDate }).catch(() => ({})),
        getUserConversionFunnel({ startDate, endDate }).catch(() => ({})),
      ])
      setAnalysis(analysisRes || {})
      setRetention(retentionRes || {})
      setFunnel(funnelRes || {})
    } catch {
      toast.error('加载用户分析失败')
    } finally {
      setLoading(false)
    }
  }, [startDate, endDate, dimension, tick])

  useEffect(() => {
    load()
  }, [load])

  const handleExport = () => {
    const blocks: Array<[string, any]> = [
      ['用户分析', analysis],
      ['用户留存', retention],
      ['转化漏斗', funnel],
    ]
    const rows: any[][] = []
    blocks.forEach(([name, data]) => {
      extractMapRows(data).forEach((row) => {
        rows.push([name, JSON.stringify(row)])
      })
    })
    if (rows.length === 0) {
      toast.info('当前无可导出的数据')
      return
    }
    exportCsv('用户分析', ['分析模块', '数据'], rows)
    toast.success('导出成功')
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>开始日期</Label>
              <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>结束日期</Label>
              <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>分析维度</Label>
              <Select value={dimension} onValueChange={setDimension}>
                <SelectTrigger>
                  <SelectValue placeholder="选择维度" />
                </SelectTrigger>
                <SelectContent>
                  {dimensionOptions.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={() => setTick((t) => t + 1)} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 查询
              </Button>
              <Button variant="outline" onClick={() => setTick((t) => t + 1)} disabled={loading}>
                <RefreshCw className="mr-1 h-4 w-4" /> 刷新
              </Button>
              <Button variant="outline" onClick={handleExport}>
                <Download className="mr-1 h-4 w-4" /> 导出
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">用户分析</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <MapDataTable title="用户分析结果" data={analysis} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">用户留存分析</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <MapDataTable title="留存分析结果" data={retention} />
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">用户转化漏斗</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="rounded-lg border px-4 py-8 text-center text-muted-foreground">加载中...</div>
          ) : (
            <MapDataTable title="转化漏斗结果" data={funnel} />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
