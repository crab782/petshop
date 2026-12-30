import { useState } from 'react'
import { toast } from 'sonner'
import { Search } from 'lucide-react'
import {
  getCampaignParticipation,
  getCampaignConversion,
  getCampaignRoi,
  compareCampaigns,
  getChannelEffectiveness,
} from '@/api/bi/analysis'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { MapDataTable } from '../../components/utils'

const fmtDate = (d: Date) => d.toISOString().slice(0, 10)
const defaultEnd = () => fmtDate(new Date())
const defaultStart = () => {
  const d = new Date()
  d.setDate(d.getDate() - 30)
  return fmtDate(d)
}

export default function BiAnalysisMarketingPage() {
  const [startDate, setStartDate] = useState(defaultStart)
  const [endDate, setEndDate] = useState(defaultEnd)
  const [campaignId, setCampaignId] = useState('')
  const [compareIds, setCompareIds] = useState('')
  const [channel, setChannel] = useState('')

  const [loading, setLoading] = useState(false)
  const [participation, setParticipation] = useState<any>({})
  const [conversion, setConversion] = useState<any>({})
  const [roi, setRoi] = useState<any>({})
  const [compareResult, setCompareResult] = useState<any>({})
  const [channelResult, setChannelResult] = useState<any>({})

  const queryCampaign = async () => {
    const id = Number(campaignId)
    if (!campaignId || !Number.isFinite(id) || id <= 0) {
      toast.warning('请输入有效的活动 ID')
      return
    }
    if (!startDate || !endDate) {
      toast.warning('请选择开始日期和结束日期')
      return
    }
    setLoading(true)
    try {
      const params = { startDate, endDate }
      const [partRes, convRes, roiRes] = await Promise.all([
        getCampaignParticipation(id, params).catch(() => ({})),
        getCampaignConversion(id, params).catch(() => ({})),
        getCampaignRoi(id, params).catch(() => ({})),
      ])
      setParticipation(partRes || {})
      setConversion(convRes || {})
      setRoi(roiRes || {})
    } catch {
      toast.error('查询活动分析失败')
    } finally {
      setLoading(false)
    }
  }

  const doCompare = async () => {
    const ids = compareIds.trim()
    if (!ids) {
      toast.warning('请输入活动 ID，多个用逗号分隔')
      return
    }
    setLoading(true)
    try {
      const res = await compareCampaigns({ campaignIds: ids })
      setCompareResult(res || {})
    } catch {
      toast.error('活动对比失败')
    } finally {
      setLoading(false)
    }
  }

  const queryChannel = async () => {
    const ch = channel.trim()
    if (!ch) {
      toast.warning('请输入渠道')
      return
    }
    setLoading(true)
    try {
      const res = await getChannelEffectiveness(ch)
      setChannelResult(res || {})
    } catch {
      toast.error('查询渠道效果失败')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="pt-6 space-y-4">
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
              <Label>活动 ID</Label>
              <Input
                value={campaignId}
                onChange={(e) => setCampaignId(e.target.value)}
                placeholder="请输入活动 ID"
                onKeyUp={(e) => e.key === 'Enter' && queryCampaign()}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={queryCampaign} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 查询活动
              </Button>
            </div>
          </div>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <MapDataTable title="活动参与情况" data={participation} />
            <MapDataTable title="活动转化情况" data={conversion} />
            <MapDataTable title="活动 ROI" data={roi} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">活动对比</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <Label>活动 ID 列表（逗号分隔）</Label>
              <Input
                value={compareIds}
                onChange={(e) => setCompareIds(e.target.value)}
                placeholder="例如：1,2,3"
              />
            </div>
            <div className="flex items-end">
              <Button onClick={doCompare} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 开始对比
              </Button>
            </div>
          </div>
          <MapDataTable title="活动对比结果" data={compareResult} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">渠道效果</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="space-y-2 md:col-span-2">
              <Label>渠道</Label>
              <Input
                value={channel}
                onChange={(e) => setChannel(e.target.value)}
                placeholder="请输入渠道标识"
                onKeyUp={(e) => e.key === 'Enter' && queryChannel()}
              />
            </div>
            <div className="flex items-end">
              <Button onClick={queryChannel} disabled={loading}>
                <Search className="mr-1 h-4 w-4" /> 查询渠道
              </Button>
            </div>
          </div>
          <MapDataTable title="渠道效果结果" data={channelResult} />
        </CardContent>
      </Card>
    </div>
  )
}
