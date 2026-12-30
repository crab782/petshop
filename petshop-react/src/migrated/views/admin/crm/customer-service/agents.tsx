// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/crm/customer-service/agents.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from '@/migration/compat/icons'
import {
  getAgents,
  createAgent,
  updateAgent,
  deleteAgent
} from '@/api/admin/crm'
import type { Agent, AgentListParams, AgentParams } from '@/api/admin/crm'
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Agents = AgentsPage
export default function AgentsPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const agentList = ref<Agent[]>([])

const searchForm = reactive({
  keyword: '',
  status: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const dialogVisible = ref(false)
const isEdit = ref(false)
const currentAgent = ref<Agent | null>(null)
const agentForm = reactive<AgentParams>({
  name: '',
  email: '',
  phone: '',
  avatar: '',
  status: 'online',
  maxTickets: 10,
  skills: []
})

const skillInput = ref('')

const statusOptions = [
  { label: '在线', value: 'online' },
  { label: '忙碌', value: 'busy' },
  { label: '离线', value: 'offline' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadAgents()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadAgents()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadAgents()
}

const loadAgents = async () => {
  loading.value = true
  try {
    const params: AgentListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined
    }
    
    const response = await getAgents(params)
    agentList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    toast.error('加载客服列表失败')
    console.error('Error loading agents:', error)
  } finally {
    loading.value = false
  }
}

const handleOpenCreate = () => {
  isEdit.value = false
  currentAgent.value = null
  agentForm.name = ''
  agentForm.email = ''
  agentForm.phone = ''
  agentForm.avatar = ''
  agentForm.status = 'online'
  agentForm.maxTickets = 10
  agentForm.skills = []
  skillInput.value = ''
  dialogVisible.value = true
}

const handleOpenEdit = (agent: Agent) => {
  isEdit.value = true
  currentAgent.value = agent
  agentForm.name = agent.name
  agentForm.email = agent.email
  agentForm.phone = agent.phone || ''
  agentForm.avatar = agent.avatar || ''
  agentForm.status = agent.status
  agentForm.maxTickets = agent.maxTickets
  agentForm.skills = agent.skills || []
  skillInput.value = ''
  dialogVisible.value = true
}

const handleAddSkill = () => {
  if (skillInput.value.trim() && !agentForm.skills.includes(skillInput.value.trim())) {
    agentForm.skills.push(skillInput.value.trim())
    skillInput.value = ''
  }
}

const handleRemoveSkill = (index: number) => {
  agentForm.skills.splice(index, 1)
}

const handleSubmit = async () => {
  if (!agentForm.name.trim()) {
    toast.warning('请输入客服名称')
    return
  }
  if (!agentForm.email.trim()) {
    toast.warning('请输入邮箱')
    return
  }
  
  try {
    if (isEdit.value && currentAgent.value) {
      await updateAgent(currentAgent.value.id, agentForm)
      toast.success('更新成功')
    } else {
      await createAgent(agentForm)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    await loadAgents()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
    console.error('Error saving agent:', error)
  }
}

const handleDelete = async (agent: Agent) => {
  if (!confirm(`确定要删除客服「${agent.name}」吗？`)) return
  
  try {
    await deleteAgent(agent.id)
    toast.success('删除成功')
    await loadAgents()
  } catch (error) {
    toast.error('删除失败')
    console.error('Error deleting agent:', error)
  }
}

const getStatusBadge = (status: string) => {
  const map: Record<string, { variant: 'default' | 'secondary' | 'destructive' | 'outline'; label: string }> = {
    online: { variant: 'default', label: '在线' },
    busy: { variant: 'secondary', label: '忙碌' },
    offline: { variant: 'outline', label: '离线' }
  }
  return map[status] || { variant: 'secondary', label: status }
}

const totalPages = () => Math.ceil(pagination.value.total / pagination.value.pageSize)

onMounted(() => {
  loadAgents()
})

    return { __jsx: () => (
<div className={"vs-uj8kwm agent-management space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span >/</span>
<span >CRM 管理</span>
<span >/</span>
<span className={"text-foreground"}>客服管理</span></nav>
<Card ><CardHeader ><CardTitle className={"text-lg"}>搜索筛选</CardTitle></CardHeader>
<CardContent ><div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-2"}><Label >关键词</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"客服名称/邮箱"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger ><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-end gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle className={"text-lg"}>客服列表</CardTitle>
<Button onClick={handleOpenCreate}><Plus className={"h-4 w-4 mr-2"} />
 新增客服 </Button></div></CardHeader>
<CardContent ><div className={"border rounded-lg overflow-hidden"}><table className={"w-full"}><thead className={"bg-muted/50"}><tr ><th className={"px-4 py-3 text-left text-sm font-medium"}>ID</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>头像</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>邮箱</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>电话</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>当前工单</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>最大工单</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>技能</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>操作</th></tr></thead>
<tbody className={"divide-y"}>{loading.value ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 加载中... </td></tr>) : ((agentList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null))}
{agentList.value?.length === 0 ? (<tr ><td className={"px-4 py-8 text-center text-muted-foreground"} colSpan={"10"}> 暂无数据 </td></tr>) : null}
{(agentList.value)?.map((agent) => (<tr className={"hover:bg-muted/50"} key={agent.id}><td className={"px-4 py-3 text-sm"}>{agent.id}</td>
<td className={"px-4 py-3"}><Avatar className={"h-10 w-10"}><AvatarImage src={agent.avatar} />
<AvatarFallback >{agent.name?.charAt(0)?.toUpperCase()}</AvatarFallback></Avatar></td>
<td className={"px-4 py-3 text-sm"}>{agent.name}</td>
<td className={"px-4 py-3 text-sm"}>{agent.email}</td>
<td className={"px-4 py-3 text-sm"}>{agent.phone || '-'}</td>
<td className={"px-4 py-3"}><Badge variant={getStatusBadge(agent.status).variant}>{getStatusBadge(agent.status).label}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{agent.currentTickets || 0}</td>
<td className={"px-4 py-3 text-sm"}>{agent.maxTickets}</td>
<td className={"px-4 py-3"}><div className={"flex flex-wrap gap-1"}>{(agent.skills)?.map((skill) => (<Badge className={"text-xs"} key={skill} variant={"outline"}>{skill}</Badge>))}</div></td>
<td className={"px-4 py-3"}><div className={"flex items-center gap-2"}><Button size={"sm"} variant={"outline"} onClick={(e) => { handleOpenEdit(agent) }}><Edit className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(agent) }}><Trash2 className={"h-4 w-4 mr-1"} />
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
<Button variant={"outline"} size={"icon"} disabled={pagination.value?.current >= totalPages()} onClick={(e) => { handlePageChange(totalPages()) }}><ChevronsRight className={"h-4 w-4"} /></Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[500px]"}><DialogHeader ><DialogTitle >{isEdit.value ? '编辑客服' : '新增客服'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><Label >客服名称</Label>
<Input value={agentForm.name ?? ''} onChange={(e) => { agentForm.name = e.target?.value ?? e }} placeholder={"请输入客服名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >邮箱</Label>
<Input value={agentForm.email ?? ''} onChange={(e) => { agentForm.email = e.target?.value ?? e }} type={"email"} placeholder={"请输入邮箱"} /></div>
<div className={"space-y-2"}><Label >电话</Label>
<Input value={agentForm.phone ?? ''} onChange={(e) => { agentForm.phone = e.target?.value ?? e }} placeholder={"请输入电话"} /></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >状态</Label>
<Select value={agentForm.status} onValueChange={(v) => { agentForm.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent >{(statusOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label >最大工单数</Label>
<Input value={agentForm.maxTickets ?? ''} onChange={(e) => { agentForm.maxTickets = e.target?.value ?? e }} type={"number"} placeholder={"最大工单数"} /></div></div>
<div className={"space-y-2"}><Label >技能标签</Label>
<div className={"flex gap-2"}><Input value={skillInput.value ?? ''} onChange={(e) => { skillInput.value = e.target?.value ?? e }} placeholder={"输入技能后回车添加"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleAddSkill)(e) }} />
<Button variant={"outline"} onClick={handleAddSkill}>添加</Button></div>
<div className={"flex flex-wrap gap-2 mt-2"}>{(agentForm.skills)?.map((skill, index) => (<Badge className={"cursor-pointer"} key={index} variant={"secondary"} onClick={(e) => { handleRemoveSkill(index) }}>{skill}
 × </Badge>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
