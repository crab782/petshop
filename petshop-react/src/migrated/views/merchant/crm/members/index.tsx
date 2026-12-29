// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/members/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, RefreshCw, User, Edit, Eye, TrendingUp, Calendar, ShoppingBag, Star, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import {
  getMembers,
  updateMember,
  getMemberLevels,
  type Member,
  type MemberLevel,
  type MemberListParams
} from '@/api/crm'
import { createPagination } from '@/migration/compat/hooks'
import dayjs from 'dayjs'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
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
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const members = ref<Member[]>([])
const loading = ref(false)
const levels = ref<MemberLevel[]>([])
const dialogVisible = ref(false)
const currentMember = ref<Member | null>(null)
const submitting = ref(false)

const { page, pageSize, total, setTotal, setPage, setPageSize } = createPagination(1, 10)

const queryParams = ref<MemberListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  levelId: undefined,
  status: ''
})

const formData = ref<Partial<Member>>({
  levelId: undefined,
  remark: '',
  status: 'active'
})

const totalPages = computed(() => Math.ceil(total.value / pageSize.value))

const levelMap = computed(() => {
  const map: Record<number, MemberLevel> = {}
  levels.value.forEach(level => {
    map[level.id] = level
  })
  return map
})

const statusMap: Record<string, { text: string; class: string }> = {
  active: { text: '活跃', class: 'bg-green-100 text-green-800' },
  inactive: { text: '不活跃', class: 'bg-yellow-100 text-yellow-800' },
  frozen: { text: '冻结', class: 'bg-red-100 text-red-800' }
}

const fetchLevels = async () => {
  try {
    const res = await getMemberLevels()
    levels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers(queryParams.value)
    members.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取会员列表失败:', error)
    toast.error('获取会员列表失败，请稍后重试')
    members.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchMembers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    status: ''
  }
  setPage(1)
  fetchMembers()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchMembers()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchMembers()
}

const handleEdit = (member: Member) => {
  currentMember.value = member
  formData.value = {
    levelId: member.levelId,
    remark: member.remark,
    status: member.status
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!currentMember.value) return
  
  try {
    submitting.value = true
    await updateMember(currentMember.value.id, formData.value)
    toast.success('更新成功')
    dialogVisible.value = false
    fetchMembers()
  } catch (error: any) {
    console.error('更新失败:', error)
    toast.error('更新失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleViewDetail = (member: Member) => {
  router.push(`/merchant/crm/members/detail/${member.id}`)
}

const handleViewPoints = (member: Member) => {
  router.push(`/merchant/crm/points?memberId=${member.id}`)
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const getLevelColor = (levelName?: string): string => {
  if (!levelName) return 'bg-gray-100 text-gray-800'
  const colors: Record<string, string> = {
    '普通会员': 'bg-gray-100 text-gray-800',
    '白银会员': 'bg-gray-200 text-gray-800',
    '黄金会员': 'bg-yellow-100 text-yellow-800',
    '铂金会员': 'bg-blue-100 text-blue-800',
    '钻石会员': 'bg-green-100 text-green-800'
  }
  return colors[levelName] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  fetchLevels()
  fetchMembers()
})

    return { __jsx: () => (
<div className={"vs-cjdao4 crm-members p-6"}><Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-center mb-4"}><h2 className={"text-lg font-semibold text-gray-900"}>会员管理</h2>
<Button variant={"outline"} onClick={fetchMembers}><RefreshCw className={"h-4 w-4 mr-1"} />
 刷新 </Button></div>
<div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>搜索会员</label>
<Input className={"w-[240px]"} placeholder={"搜索会员名称/手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>会员等级</label>
<Select ><SelectTrigger className={"w-[180px]"}><SelectValue placeholder={"选择会员等级"} /></SelectTrigger>
<SelectContent >{(levels.value)?.map((level) => (<SelectItem key={level.id} value={level.id}>{level.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-gray-700"}>状态</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>活跃</SelectItem>
<SelectItem value={"inactive"}>不活跃</SelectItem>
<SelectItem value={"frozen"}>冻结</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button className={"bg-primary"} onClick={handleSearch}><Search className={"h-4 w-4 mr-1"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-1"} />
 重置 </Button></div></div>
<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>
null
null
<div className={"flex items-center justify-between mt-4 pt-4 border-t"}><div className={"flex items-center gap-2 text-sm text-gray-600"}><span >共 
{total.value}
 条</span>
<span >每页</span>
<Select modelValue={pageSize.value?.toString()} onValueChange={(v) => handleSizeChange(Number(v))}><SelectTrigger className={"w-[70px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem></SelectContent></Select>
<span >条</span></div>
<div className={"flex items-center gap-1"}><Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(1) }}><ChevronsLeft className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === 1} onClick={(e) => { handlePageChange(page.value - 1) }}><ChevronLeft className={"h-4 w-4"} /></Button>
<span className={"px-3 text-sm"}>{page.value}
 / 
{totalPages.value}</span>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(page.value + 1) }}><ChevronRight className={"h-4 w-4"} /></Button>
<Button className={"h-8 w-8"} variant={"outline"} size={"icon"} disabled={page.value === totalPages.value} onClick={(e) => { handlePageChange(totalPages.value) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></CardContent></Card>
<Dialog ><DialogContent ><DialogHeader ><DialogTitle >编辑会员</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >会员等级</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择会员等级"} /></SelectTrigger>
<SelectContent >{(levels.value)?.map((level) => (<SelectItem key={level.id} value={level.id}>{level.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >会员状态</Label>
<Select ><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>活跃</SelectItem>
<SelectItem value={"inactive"}>不活跃</SelectItem>
<SelectItem value={"frozen"}>冻结</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >备注</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} placeholder={"请输入备注"} maxLength={"500"} rows={"3"} />
<p className={"text-xs text-gray-500 text-right"}>{(formData.value?.remark || '').length}
/500</p></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button className={"bg-primary"} onClick={handleSubmit} disabled={submitting.value}> 保存 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
