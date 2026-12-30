// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/user-management/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Check, X, Eye, Edit, Trash2, Plus, Download, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import {
  getUsers,
  updateUserStatus,
  addUserTag,
  removeUserTag,
  getUserTags,
  createUserTag
} from '@/api/admin/crm'
import type { CRMUser, UserTag, UserListParams } from '@/api/admin/crm'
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
import { Checkbox } from '@/components/ui/checkbox'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loading = ref(false)
const userList = ref<CRMUser[]>([])
const allTags = ref<UserTag[]>([])
const selectedUsers = ref<CRMUser[]>([])
const selectedIds = ref<number[]>([])

const searchForm = reactive({
  keyword: '',
  phone: '',
  email: '',
  status: '',
  riskLevel: '',
  tagId: undefined as number | undefined,
  startDate: '',
  endDate: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const tagDialogVisible = ref(false)
const currentUserId = ref<number | null>(null)
const selectedTagIds = ref<number[]>([])
const newTagForm = reactive({
  name: '',
  color: '#409EFF'
})
const tagFormVisible = ref(false)

const statusOptions = [
  { label: '正常', value: 'active' },
  { label: '不活跃', value: 'inactive' },
  { label: '已冻结', value: 'frozen' }
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.phone = ''
  searchForm.email = ''
  searchForm.status = ''
  searchForm.riskLevel = ''
  searchForm.tagId = undefined
  searchForm.startDate = ''
  searchForm.endDate = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadUsers()
}

const toggleSelectAll = () => {
  if (selectedIds.value.length === userList.value.length) {
    selectedIds.value = []
    selectedUsers.value = []
  } else {
    selectedIds.value = userList.value.map(u => u.id)
    selectedUsers.value = [...userList.value]
  }
}

const toggleSelect = (user: CRMUser) => {
  const index = selectedIds.value.indexOf(user.id)
  if (index > -1) {
    selectedIds.value.splice(index, 1)
    selectedUsers.value = selectedUsers.value.filter(u => u.id !== user.id)
  } else {
    selectedIds.value.push(user.id)
    selectedUsers.value.push(user)
  }
}

const loadUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      phone: searchForm.phone || undefined,
      email: searchForm.email || undefined,
      status: searchForm.status || undefined,
      riskLevel: searchForm.riskLevel || undefined,
      tagId: searchForm.tagId,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    }
    
    const response = await getUsers(params)
    userList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载用户列表失败')
    console.error('Error loading users:', error)
  } finally {
    loading.value = false
  }
}

const loadTags = async () => {
  try {
    allTags.value = await getUserTags()
  } catch (error) {
    console.error('Error loading tags:', error)
  }
}

const handleStatusChange = async (user: CRMUser) => {
  const newStatus = user.status === 'active' ? 'frozen' : 'active'
  const action = newStatus === 'frozen' ? '冻结' : '解封'
  
  try {
    await updateUserStatus(user.id, newStatus)
    toast.success(`${action}成功`)
    await loadUsers()
  } catch (error) {
    toast.error(`${action}失败`)
    console.error(`Error ${action} user:`, error)
  }
}

const handleViewDetail = (user: CRMUser) => {
  router.push({ name: 'admin-crm-user-detail', params: { id: user.id } })
}

const handleManageTags = (user: CRMUser) => {
  currentUserId.value = user.id
  selectedTagIds.value = user.tags?.map(t => t.id) || []
  tagDialogVisible.value = true
}

const handleSaveTags = async () => {
  if (!currentUserId.value) return
  
  try {
    const user = userList.value.find(u => u.id === currentUserId.value)
    if (!user) return
    
    const currentTagIds = user.tags?.map(t => t.id) || []
    
    for (const tagId of selectedTagIds.value) {
      if (!currentTagIds.includes(tagId)) {
        await addUserTag(currentUserId.value, tagId)
      }
    }
    
    for (const tagId of currentTagIds) {
      if (!selectedTagIds.value.includes(tagId)) {
        await removeUserTag(currentUserId.value, tagId)
      }
    }
    
    toast.success('标签更新成功')
    tagDialogVisible.value = false
    await loadUsers()
  } catch (error) {
    toast.error('更新标签失败')
    console.error('Error updating tags:', error)
  }
}

const handleCreateTag = () => {
  tagFormVisible.value = true
  newTagForm.name = ''
  newTagForm.color = '#409EFF'
}

const handleSaveNewTag = async () => {
  if (!newTagForm.name.trim()) {
    toast.warning('请输入标签名称')
    return
  }
  
  try {
    await createUserTag(newTagForm)
    toast.success('标签创建成功')
    tagFormVisible.value = false
    await loadTags()
  } catch (error) {
    toast.error('创建标签失败')
    console.error('Error creating tag:', error)
  }
}

const handleBatchFreeze = async () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要冻结的用户')
    return
  }
  
  try {
    const promises = selectedUsers.value
      .filter(u => u.status === 'active')
      .map(u => updateUserStatus(u.id, 'frozen'))
    
    await Promise.all(promises)
    toast.success('批量冻结成功')
    selectedIds.value = []
    selectedUsers.value = []
    await loadUsers()
  } catch (error) {
    toast.error('批量冻结失败')
    console.error('Error batch freeze users:', error)
  }
}

const handleBatchUnfreeze = async () => {
  if (selectedUsers.value.length === 0) {
    toast.warning('请先选择要解封的用户')
    return
  }
  
  try {
    const promises = selectedUsers.value
      .filter(u => u.status === 'frozen')
      .map(u => updateUserStatus(u.id, 'active'))
    
    await Promise.all(promises)
    toast.success('批量解封成功')
    selectedIds.value = []
    selectedUsers.value = []
    await loadUsers()
  } catch (error) {
    toast.error('批量解封失败')
    console.error('Error batch unfreeze users:', error)
  }
}

const handleExport = () => {
  toast.info('导出功能开发中')
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    active: { variant: 'default', label: '正常' },
    frozen: { variant: 'destructive', label: '冻结' },
    inactive: { variant: 'secondary', label: '不活跃' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const getRiskBadge = (level: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    high: { variant: 'destructive', label: '高' },
    medium: { variant: 'outline', label: '中' },
    low: { variant: 'default', label: '低' }
  }
  return map[level] || { variant: 'secondary', label: '-' }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadUsers()
  loadTags()
})

    return { __jsx: () => (
<div className={"vs-mzuyjr user-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>用户管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"用户名/手机号/邮箱"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >手机号</Label>
<Input value={searchForm.phone ?? ''} onChange={(e) => { searchForm.phone = e.target?.value ?? e }} placeholder={"请输入手机号"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><Label >邮箱</Label>
<Input value={searchForm.email ?? ''} onChange={(e) => { searchForm.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >风险等级</Label>
<Select value={searchForm.riskLevel} onValueChange={(v) => { searchForm.riskLevel = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(riskLevelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >标签</Label>
<Select value={searchForm.tagId} onValueChange={(v) => { searchForm.tagId = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(allTags.value)?.map((tag) => (<SelectItem key={tag.id} value={tag.id}>{tag.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >开始日期</Label>
<Input value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >结束日期</Label>
<Input value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} type={"date"} /></div></div>
<div className={"flex gap-2 mt-4"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}><div className={"flex items-center justify-between mb-4"}><div className={"flex items-center gap-4"}><span className={"text-sm text-muted-foreground"}>已选择 
{selectedUsers.value?.length}
 项</span>
<Button variant={"outline"} size={"sm"} disabled={!selectedUsers.value?.some(u => u.status === 'active')} onClick={handleBatchFreeze}> 批量冻结 </Button>
<Button variant={"outline"} size={"sm"} disabled={!selectedUsers.value?.some(u => u.status === 'frozen')} onClick={handleBatchUnfreeze}> 批量解封 </Button>
<Button variant={"outline"} size={"sm"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button></div></div>
<div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"w-12 px-4 py-3 text-left"}><Checkbox checked={selectedIds.value?.length === userList.value?.length && userList.value?.length > 0} onCheckedChange={toggleSelectAll} /></th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户 ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>用户名</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>头像</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>手机号</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>邮箱</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>标签</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>风险等级</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>消费统计</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>注册时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"12"}> 加载中... </td></tr>) : ((userList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"12"}> 暂无数据 </td></tr>) : null))}
{userList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"12"}> 暂无数据 </td></tr>) : null}
{(userList.value)?.map((user) => (<tr className={"hover:bg-muted/50"} key={user.id}><td className={"px-4 py-3"}><Checkbox checked={selectedIds.value?.includes(user.id)} onCheckedChange={(e) => { toggleSelect(user) }} /></td>
<td className={"px-4 py-3 text-sm"}>{user.id}</td>
<td className={"px-4 py-3 text-sm"}>{user.username}</td>
<td className={"px-4 py-3"}><Avatar className={"h-10 w-10"}><AvatarImage src={user.avatar} />
<AvatarFallback >{user.username?.charAt(0)?.toUpperCase()}</AvatarFallback></Avatar></td>
<td className={"px-4 py-3 text-sm"}>{user.phone || '-'}</td>
<td className={"px-4 py-3 text-sm"}>{user.email || '-'}</td>
<td className={"px-4 py-3"}><div className={"flex flex-wrap gap-1"}>{(user.tags)?.map((tag) => (<Badge className={"text-xs"} key={tag.id} variant={"outline"} style={[{ borderColor: tag.color, color: tag.color }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag.name}</Badge>))}</div></td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(user.status).variant}>{user.status === 'active' ? (<Check className={"h-3 w-3 mr-1"} />) : ((user.status === 'frozen' ? (<X className={"h-3 w-3 mr-1"} />) : null))}
{user.status === 'frozen' ? (<X className={"h-3 w-3 mr-1"} />) : null}
 
{getStatusBadge(user.status).label}</Badge></td>
<td className={"px-4 py-3"}>{user.riskLevel ? (<Badge variant={getRiskBadge(user.riskLevel).variant}>{getRiskBadge(user.riskLevel).label}</Badge>) : (<span className={"text-muted-foreground"}>-</span>)}
null</td>
<td className={"px-4 py-3 text-sm"}><div >订单：
{user.orderCount || 0}</div>
<div >金额：¥
{(user.totalConsumption || 0).toFixed(2)}</div></td>
<td className={"px-4 py-3 text-sm"}>{user.createTime}</td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleViewDetail(user) }}><Eye className={"h-4 w-4 mr-1"} />
 详情 </Button>
<Button size={"sm"} variant={"outline"} onClick={(e) => { handleManageTags(user) }}> 标签 </Button>
{user.status === 'active' ? (<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleStatusChange(user) }}> 冻结 </Button>) : (<Button size={"sm"} variant={"default"} onClick={(e) => { handleStatusChange(user) }}> 解封 </Button>)}
null</div></td></tr>))}</tbody></table></div>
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
<Dialog open={tagDialogVisible.value} onOpenChange={(v) => { tagDialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >用户标签管理</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >用户标签</Label>
<div className={"flex flex-wrap gap-2"}>{(allTags.value)?.map((tag) => (<label className={"flex items-center gap-2 cursor-pointer"} key={tag.id}><Checkbox checked={selectedTagIds.value?.includes(tag.id)} onCheckedChange={(e) => { (checked) => {
                    if (checked) {
                      selectedTagIds.value?.push(tag.id)
                    } else {
                      selectedTagIds.value = selectedTagIds.value?.filter(id => id !== tag.id)
                    }
                  } }} />
<Badge style={[{ backgroundColor: tag.color, color: '#fff' }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{tag.name}</Badge></label>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={handleCreateTag}><Plus className={"h-4 w-4 mr-2"} />
 新建标签 </Button>
<Button variant={"outline"} onClick={(e) => { tagDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSaveTags}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={tagFormVisible.value} onOpenChange={(v) => { tagFormVisible.value = v }}><DialogContent className={"sm:max-w-[400px]"}><DialogHeader ><DialogTitle >新建标签</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >标签名称</Label>
<Input value={newTagForm.name ?? ''} onChange={(e) => { newTagForm.name = e.target?.value ?? e }} placeholder={"请输入标签名称"} /></div>
<div className={"space-y-2"}><Label >标签颜色</Label>
<Input value={newTagForm.color ?? ''} onChange={(e) => { newTagForm.color = e.target?.value ?? e }} type={"color"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { tagFormVisible.value = false }}>取消</Button>
<Button onClick={handleSaveNewTag}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
