// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/marketing/campaigns.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Eye, Edit, Trash2, Play, Pause, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import {
  getCampaigns,
  deleteCampaign,
  updateCampaignStatus
} from '@/api/admin/crm'
import type { Campaign, CampaignListParams } from '@/api/admin/crm'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Campaigns = CampaignsPage
export default function CampaignsPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const campaignList = ref<Campaign[]>([])

const searchForm = reactive({
  keyword: '',
  type: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const typeOptions = [
  { label: '满减活动', value: 'discount' },
  { label: '优惠券活动', value: 'coupon' },
  { label: '积分活动', value: 'points' },
  { label: '会员活动', value: 'member' },
  { label: '新用户活动', value: 'newuser' }
]

const statusOptions = [
  { label: '草稿', value: 'draft' },
  { label: '进行中', value: 'active' },
  { label: '已暂停', value: 'paused' },
  { label: '已结束', value: 'ended' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadCampaigns()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.type = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadCampaigns()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadCampaigns()
}

const loadCampaigns = async () => {
  loading.value = true
  try {
    const params: CampaignListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      type: searchForm.type || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getCampaigns(params)
    campaignList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载活动列表失败')
    console.error('Error loading campaigns:', error)
  } finally {
    loading.value = false
  }
}

const handleCreate = () => {
  router.push({ name: 'admin-crm-campaign-edit' })
}

const handleEdit = (campaign: Campaign) => {
  router.push({ name: 'admin-crm-campaign-edit', params: { id: campaign.id } })
}

const handleToggleStatus = async (campaign: Campaign) => {
  const newStatus = campaign.status === 'active' ? 'paused' : 'active'
  
  try {
    await updateCampaignStatus(campaign.id, newStatus)
    toast.success(newStatus === 'active' ? '活动已启动' : '活动已暂停')
    await loadCampaigns()
  } catch (error) {
    toast.error('操作失败')
    console.error('Error updating campaign status:', error)
  }
}

const handleDelete = async (campaign: Campaign) => {
  if (!confirm(`确定要删除活动「${campaign.name}」吗？`)) return
  
  try {
    await deleteCampaign(campaign.id)
    toast.success('删除成功')
    await loadCampaigns()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting campaign:', error)
  }
}

const getTypeBadge = (type: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    discount: { variant: 'default', label: '满减' },
    coupon: { variant: 'secondary', label: '优惠券' },
    points: { variant: 'outline', label: '积分' },
    member: { variant: 'default', label: '会员' },
    newuser: { variant: 'destructive', label: '新用户' }
  }
  return map[type] || { variant: 'secondary', label: type }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    draft: { variant: 'outline', label: '草稿' },
    active: { variant: 'default', label: '进行中' },
    paused: { variant: 'secondary', label: '已暂停' },
    ended: { variant: 'destructive', label: '已结束' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadCampaigns()
})

    return { __jsx: () => (
<div className={"vs-dmcg6f campaign-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>营销活动</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"活动名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >活动类型</Label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(typeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>活动列表</CardTitle>
<Button onClick={handleCreate}><Plus className={"h-4 w-4 mr-2"} />
 新建活动 </Button></div></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>活动 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>活动名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>活动时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>参与人数</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>转化率</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 加载中... </td></tr>) : ((campaignList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null))}
{campaignList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"8"}> 暂无数据 </td></tr>) : null}
{(campaignList.value)?.map((campaign) => (<tr className={"hover:bg-muted/50"} key={campaign.id}><td className={"px-4 py-3 text-sm"}>{campaign.id}</td>
<td className={"px-4 py-3 text-sm"}>{campaign.name}</td>
<td className={"px-4 py-3"}><Badge variant={getTypeBadge(campaign.type).variant}>{getTypeBadge(campaign.type).label}</Badge></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(campaign.status).variant}>{getStatusBadge(campaign.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}><div >{campaign.startTime}</div>
<div className={"text-muted-foreground"}>至 
{campaign.endTime}</div></td>
<td className={"px-4 py-3 text-sm"}>{campaign.participants || 0}</td>
<td className={"px-4 py-3 text-sm"}>{(campaign.conversionRate || 0).toFixed(2)}
%</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleEdit(campaign) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
{campaign.status === 'active' || campaign.status === 'paused' ? (<Button size={"sm"} variant={"outline"} onClick={(e) => { handleToggleStatus(campaign) }}>{campaign.status === 'active' ? (<Pause className={"h-4 w-4 mr-1"} />) : (<Play className={"h-4 w-4 mr-1"} />)}
null
 
{campaign.status === 'active' ? '暂停' : '启动'}</Button>) : null}
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(campaign) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Select value={pagination.value?.pageSize} onValueChange={(v) => { pagination.value.pageSize = v }} onValueChange={(v) => { handlePageSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current === 1} onClick={(e) => { handlePageChange(pagination.value?.current - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-4 text-sm"}>{pagination.value?.current}
 / 
{totalPages()}</span>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(pagination.value?.current + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
