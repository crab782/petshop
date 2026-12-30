import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Play, Pause } from 'lucide-react'
import { getCampaigns, deleteCampaign, updateCampaignStatus } from '@/api/admin/crm'
import { Button } from '@/components/ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import { Label } from '@/components/ui/Label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/Select'
import { Badge } from '@/components/ui/Badge'
import { DataPagination } from '@/components/business/DataPagination'

const typeOptions = [
  { label: '满减活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '会员活动', value: 'member' },
  { label: '新用户活动', value: 'newuser' },
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '进行中', value: 'active' },
  { label: '已暂停', value: 'paused' },
  { label: '已结束', value: 'ended' },
]

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    discount: { variant: 'default', label: '满减' },
    coupon: { variant: 'secondary', label: '优惠券' },
    points: { variant: 'outline', label: '积分' },
    member: { variant: 'default', label: '会员' },
    newuser: { variant: 'destructive', label: '新用户' },
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    draft: { variant: 'outline', label: '草稿' },
    active: { variant: 'default', label: '进行中' },
    paused: { variant: 'secondary', label: '已暂停' },
    ended: { variant: 'destructive', label: '已结束' },
    completed: { variant: 'destructive', label: '已结束' },
  }
  return map[status] || { variant: 'secondary', label: status }
}

export default function CampaignsPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [campaignList, setCampaignList] = useState<any[]>([])
  const [searchForm, setSearchForm] = useState({ keyword: '', type: '', status: '' })
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [total, setTotal] = useState(0)
  const [tick, setTick] = useState(0)

  const loadCampaigns = useCallback(async () => {
    setLoading(true)
    try {
      const response: any = await getCampaigns({
        page,
        pageSize,
        keyword: searchForm.keyword || undefined,
        type: searchForm.type || undefined,
        status: searchForm.status || undefined,
      })
      setCampaignList(Array.isArray(response) ? response : response?.data ?? [])
      setTotal(Array.isArray(response) ? response.length : response?.total ?? 0)
    } catch (error) {
      toast.error('加载活动列表失败')
      console.error('Error loading campaigns:', error)
    } finally {
      setLoading(false)
    }
  }, [page, pageSize, searchForm, tick])

  useEffect(() => {
    loadCampaigns()
  }, [loadCampaigns])

  const handleSearch = () => {
    setPage(1)
    if (page === 1) setTick((t) => t + 1)
  }

  const handleReset = () => {
    setSearchForm({ keyword: '', type: '', status: '' })
    setPage(1)
    setTick((t) => t + 1)
  }

  const handleCreate = () => navigate('/admin/crm/marketing/campaign-edit')

  const handleEdit = (campaign: any) => navigate(`/admin/crm/marketing/campaign-edit?id=${campaign.id}`)

  const handleToggleStatus = async (campaign: any) => {
    const newStatus = campaign.status === 'active' ? 'paused' : 'active'
    try {
      await updateCampaignStatus(campaign.id, newStatus)
      toast.success(newStatus === 'active' ? '活动已启动' : '活动已暂停')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('操作失败')
      console.error('Error updating campaign status:', error)
    }
  }

  const handleDelete = async (campaign: any) => {
    if (!window.confirm(`确定要删除活动「${campaign.name}」吗？`)) return
    try {
      await deleteCampaign(campaign.id)
      toast.success('删除成功')
      setTick((t) => t + 1)
    } catch (error) {
      toast.error('删除失败')
      console.error('Error deleting campaign:', error)
    }
  }

  return (
    <div className="campaign-management space-y-6">
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
        <span>首页</span>
        <span>/</span>
        <span>CRM 管理</span>
        <span>/</span>
        <span className="text-foreground">营销活动</span>
      </nav>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">搜索筛选</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
            <div className="space-y-2">
              <Label>关键词</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchForm.keyword}
                  onChange={(e) => setSearchForm({ ...searchForm, keyword: e.target.value })}
                  onKeyUp={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="活动名称"
                  className="pl-9"
                />
              </div>
            </div>
            <div className="space-y-2">
              <Label>活动类型</Label>
              <Select
                value={searchForm.type || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, type: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {typeOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>状态</Label>
              <Select
                value={searchForm.status || 'all'}
                onValueChange={(v) => setSearchForm({ ...searchForm, status: v === 'all' ? '' : v })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="全部" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">全部</SelectItem>
                  {statusOptions.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-end gap-2">
              <Button onClick={handleSearch}>
                <Search className="mr-2 h-4 w-4" /> 搜索
              </Button>
              <Button variant="outline" onClick={handleReset}>
                <RefreshCw className="mr-2 h-4 w-4" /> 重置
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg">活动列表</CardTitle>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" /> 新建活动
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-hidden rounded-lg border">
            <table className="w-full">
              <thead className="bg-muted/50">
                <tr>
                  <th className="px-4 py-3 text-left text-sm font-medium">活动 ID</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">活动名称</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">类型</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">状态</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">活动时间</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">参与人数</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">转化率</th>
                  <th className="px-4 py-3 text-left text-sm font-medium">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {loading ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      加载中...
                    </td>
                  </tr>
                ) : campaignList.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-muted-foreground">
                      暂无数据
                    </td>
                  </tr>
                ) : (
                  campaignList.map((campaign) => (
                    <tr key={campaign.id} className="hover:bg-muted/50">
                      <td className="px-4 py-3 text-sm">{campaign.id}</td>
                      <td className="px-4 py-3 text-sm">{campaign.name}</td>
                      <td className="px-4 py-3">
                        <Badge variant={getTypeBadge(campaign.type).variant}>{getTypeBadge(campaign.type).label}</Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={getStatusBadge(campaign.status).variant}>
                          {getStatusBadge(campaign.status).label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm">
                        <div>{campaign.startTime || campaign.startDate || '-'}</div>
                        <div className="text-muted-foreground">至 {campaign.endTime || campaign.endDate || '-'}</div>
                      </td>
                      <td className="px-4 py-3 text-sm">{campaign.participants || 0}</td>
                      <td className="px-4 py-3 text-sm">{Number(campaign.conversionRate || 0).toFixed(2)}%</td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Button size="sm" variant="outline" onClick={() => handleEdit(campaign)}>
                            <Edit className="mr-1 h-4 w-4" /> 编辑
                          </Button>
                          {(campaign.status === 'active' || campaign.status === 'paused') && (
                            <Button size="sm" variant="outline" onClick={() => handleToggleStatus(campaign)}>
                              {campaign.status === 'active' ? (
                                <Pause className="mr-1 h-4 w-4" />
                              ) : (
                                <Play className="mr-1 h-4 w-4" />
                              )}
                              {campaign.status === 'active' ? '暂停' : '启动'}
                            </Button>
                          )}
                          <Button size="sm" variant="destructive" onClick={() => handleDelete(campaign)}>
                            <Trash2 className="mr-1 h-4 w-4" /> 删除
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <DataPagination
              currentPage={page}
              pageSize={pageSize}
              total={total}
              onPageChange={setPage}
              onSizeChange={(size) => {
                setPageSize(size)
                setPage(1)
              }}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
