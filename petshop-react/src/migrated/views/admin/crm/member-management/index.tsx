// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/member-management/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Eye, Edit, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Star, Crown, Award } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import {
  getMembers,
  getMemberStats,
  adjustMemberPoints,
  adjustMemberLevel
} from '@/api/admin/crm'
import type { Member, MemberStats, MemberListParams } from '@/api/admin/crm'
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
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const memberList = ref<Member[]>([])
const memberStats = ref<MemberStats | null>(null)
const selectedMembers = ref<Member[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  level: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const pointsDialogVisible = ref(false)
const levelDialogVisible = ref(false)
const currentMember = ref<Member | null>(null)
const pointsForm = reactive({
  points: 0,
  reason: ''
})
const levelForm = reactive({
  level: 1
})

const levelOptions = [
  { label: '普通会员', value: 1 },
  { label: '银卡会员', value: 2 },
  { label: '金卡会员', value: 3 },
  { label: '钻石会员', value: 4 },
  { label: '至尊会员', value: 5 }
]

const statusOptions = [
  { label: '正常', value: 'active' },
  { label: '已过期', value: 'expired' },
  { label: '已冻结', value: 'frozen' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadMembers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.level = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadMembers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadMembers()
}

const loadMembers = async () => {
  loading.value = true
  try {
    const params: MemberListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      level: searchForm.level ? Number(searchForm.level) : undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getMembers(params)
    memberList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载会员列表失败')
    console.error('Error loading members:', error)
  } finally {
    loading.value = false
  }
}

const loadMemberStats = async () => {
  try {
    memberStats.value = await getMemberStats()
  } catch (error) {
    console.error('Error loading member stats:', error)
  }
}

const handleViewDetail = (member: Member) => {
  router.push({ name: 'admin-crm-member-detail', params: { id: member.id } })
}

const handleOpenPointsDialog = (member: Member) => {
  currentMember.value = member
  pointsForm.points = 0
  pointsForm.reason = ''
  pointsDialogVisible.value = true
}

const handleAdjustPoints = async () => {
  if (!currentMember.value) return
  if (pointsForm.points === 0) {
    toast.warning('请输入积分调整数量')
    return
  }
  
  try {
    await adjustMemberPoints(currentMember.value.id, pointsForm.points, pointsForm.reason)
    toast.success('积分调整成功')
    pointsDialogVisible.value = false
    await loadMembers()
  } catch (error) {
    toast.error('积分调整失败')
    console.error('Error adjusting points:', error)
  }
}

const handleOpenLevelDialog = (member: Member) => {
  currentMember.value = member
  levelForm.level = member.level
  levelDialogVisible.value = true
}

const handleAdjustLevel = async () => {
  if (!currentMember.value) return
  
  try {
    await adjustMemberLevel(currentMember.value.id, levelForm.level)
    toast.success('等级调整成功')
    levelDialogVisible.value = false
    await loadMembers()
    await loadMemberStats()
  } catch (error) {
    toast.error('等级调整失败')
    console.error('Error adjusting level:', error)
  }
}

const getLevelBadge = (level: number) => {
  const map: Record<number, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string; icon: any }> = {
    1: { variant: 'outline', label: '普通', icon: Star },
    2: { variant: 'secondary', label: '银卡', icon: Star },
    3: { variant: 'default', label: '金卡', icon: Crown },
    4: { variant: 'default', label: '钻石', icon: Crown },
    5: { variant: 'destructive', label: '至尊', icon: Award }
  }
  return map[level] || { variant: 'outline', label: '未知', icon: Star }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    expired: { variant: 'secondary', label: '已过期' },
    frozen: { variant: 'destructive', label: '已冻结' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadMembers()
  loadMemberStats()
})

    return { __jsx: () => (
<div className={"vs-5106vc member-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>会员管理</span></nav>
<div className={"grid grid-cols-1 md:grid-cols-5 gap-4"}><Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-blue-100"}><Star className={"h-6 w-6 text-blue-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{memberStats.value?.totalMembers || 0}</p>
<p className={"text-sm text-muted-foreground"}>会员总数</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-gray-100"}><Star className={"h-6 w-6 text-gray-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{memberStats.value?.silverMembers || 0}</p>
<p className={"text-sm text-muted-foreground"}>银卡会员</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-yellow-100"}><Crown className={"h-6 w-6 text-yellow-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{memberStats.value?.goldMembers || 0}</p>
<p className={"text-sm text-muted-foreground"}>金卡会员</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-purple-100"}><Crown className={"h-6 w-6 text-purple-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{memberStats.value?.diamondMembers || 0}</p>
<p className={"text-sm text-muted-foreground"}>钻石会员</p></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={"p-3 rounded-full bg-red-100"}><Award className={"h-6 w-6 text-red-600"} /></div>
<div ><p className={"text-2xl font-bold"}>{memberStats.value?.supremeMembers || 0}</p>
<p className={"text-sm text-muted-foreground"}>至尊会员</p></div></div></CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"用户名/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >会员等级</Label>
<Select value={searchForm.level} onValueChange={(v) => { searchForm.level = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(levelOptions)?.map((opt) => (<SelectItem key={opt.value} value={String(opt.value)}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>会员 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户名</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>手机号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>会员等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>积分</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>成长值</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>消费金额</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>到期时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 加载中... </td></tr>) : ((memberList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null))}
{memberList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null}
{(memberList.value)?.map((member) => (<tr className={"hover:bg-muted/50"} key={member.id}><td className={"px-4 py-3 text-sm"}>{member.id}</td>
<td className={"px-4 py-3 text-sm"}>{member.username}</td>
<td className={"px-4 py-3 text-sm"}>{member.phone || '-'}</td>
<td className={"px-4 py-3"}><Badge variant={getLevelBadge(member.level).variant}>{getLevelBadge(member.level).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{member.points}</td>
<td className={"px-4 py-3 text-sm"}>{member.growthValue}</td>
<td className={"px-4 py-3 text-sm"}>¥
{(member.totalConsumption || 0).toFixed(2)}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(member.status).variant}>{getStatusBadge(member.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{member.expireTime || '-'}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(member) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenPointsDialog(member) }}> 积分 </Button>
<DropdownMenu ><DropdownMenuTrigger as-child={true}><Button size={"sm"} variant={"outline"}> 等级 </Button></DropdownMenuTrigger>
<DropdownMenuContent >{(levelOptions)?.map((opt) => (<DropdownMenuItem key={opt.value} onClick={(e) => { handleAdjustLevel(member) }}>{opt.label}</DropdownMenuItem>))}</DropdownMenuContent></DropdownMenu></div></td></tr>))}</tbody></table></div>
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
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={pointsDialogVisible.value} onOpenChange={(v) => { pointsDialogVisible.value = v }}><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >积分调整 - 
{currentMember.value?.username}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >当前积分</Label>
<p className={"text-lg font-medium"}>{currentMember.value?.points || 0}</p></div>
<div className={"space-y-2"}><Label >调整数量 (正数增加，负数减少)</Label>
<Input value={pointsForm.points ?? ''} onChange={(e) => { pointsForm.points = e.target?.value ?? e }} type={"number"} placeholder={"请输入调整数量"} /></div>
<div className={"space-y-2"}><Label >调整原因</Label>
<Input value={pointsForm.reason ?? ''} onChange={(e) => { pointsForm.reason = e.target?.value ?? e }} placeholder={"请输入调整原因"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { pointsDialogVisible.value = false }}>取消</Button>
<Button onClick={handleAdjustPoints}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={levelDialogVisible.value} onOpenChange={(v) => { levelDialogVisible.value = v }}><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >等级调整 - 
{currentMember.value?.username}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >当前等级</Label>
<Badge variant={getLevelBadge(currentMember.value?.level || 1).variant}>{getLevelBadge(currentMember.value?.level || 1).label}</Badge></div>
<div className={"space-y-2"}><Label >调整等级</Label>
<Select value={levelForm.level} onValueChange={(v) => { levelForm.level = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(levelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { levelDialogVisible.value = false }}>取消</Button>
<Button onClick={handleAdjustLevel}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
