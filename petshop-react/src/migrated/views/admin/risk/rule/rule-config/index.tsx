// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/rule/rule-config/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Settings, Plus, Edit, Trash2, Check, Search, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface RuleConfig {
  id: number
  ruleName: string
  ruleType: string
  ruleLevel: string
  description: string
  conditions: string
  actions: string
  status: string
  createTime: string
  updateTime: string
}

const queryForm = reactive({
  keyword: '',
  ruleType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<RuleConfig[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const form = reactive({
  id: undefined as number | undefined,
  ruleName: '',
  ruleType: '',
  ruleLevel: 'medium',
  description: '',
  conditions: '',
  actions: '',
  status: 'active'
})

const ruleTypeOptions = [
  { label: '交易规则', value: 'transaction' },
  { label: '行为规则', value: 'behavior' },
  { label: '内容规则', value: 'content' },
  { label: '安全规则', value: 'security' },
  { label: '数据规则', value: 'data' }
]

const ruleLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const getRuleTypeText = (type: string) => {
  const option = ruleTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getRuleLevelText = (level: string) => {
  const option = ruleLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getRuleLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        ruleName: '大额交易监控规则',
        ruleType: 'transaction',
        ruleLevel: 'high',
        description: '监控单笔交易金额超过阈值的订单',
        conditions: '{"amount": 10000, "timeRange": "24h"}',
        actions: '{"alert": true, "block": false}',
        status: 'active',
        createTime: '2024-01-01 10:00:00',
        updateTime: '2024-01-01 10:00:00'
      },
      {
        id: 2,
        ruleName: '频繁登录检测规则',
        ruleType: 'behavior',
        ruleLevel: 'medium',
        description: '检测短时间内频繁登录行为',
        conditions: '{"loginCount": 5, "timeRange": "1h"}',
        actions: '{"alert": true, "captcha": true}',
        status: 'active',
        createTime: '2024-01-01 11:00:00',
        updateTime: '2024-01-01 11:00:00'
      }
    ]
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  queryForm.keyword = ''
  queryForm.ruleType = ''
  queryForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增规则配置'
  form.id = undefined
  form.ruleName = ''
  form.ruleType = ''
  form.ruleLevel = 'medium'
  form.description = ''
  form.conditions = ''
  form.actions = ''
  form.status = 'active'
  dialogVisible.value = true
}

const handleEdit = (row: RuleConfig) => {
  dialogTitle.value = '编辑规则配置'
  form.id = row.id
  form.ruleName = row.ruleName
  form.ruleType = row.ruleType
  form.ruleLevel = row.ruleLevel
  form.description = row.description
  form.conditions = row.conditions
  form.actions = row.actions
  form.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.ruleName) {
    toast.warning('请输入规则名称')
    return
  }
  if (!form.ruleType) {
    toast.warning('请选择规则类型')
    return
  }
  
  formLoading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(form.id ? '更新成功' : '创建成功')
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleDelete = async (row: RuleConfig) => {
  if (confirm('确定要删除该规则吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('删除成功')
      fetchData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: RuleConfig) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 300))
    toast.success('状态更新成功')
    fetchData()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-faxdl9 p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Settings className={"w-5 h-5 text-indigo-500"} />
 规则配置管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>规则名称</label>
<Input className={"w-48"} value={queryForm.keyword ?? ''} onChange={(e) => { queryForm.keyword = e.target?.value ?? e }} placeholder={"请输入规则名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>规则类型</label>
<Select value={queryForm.ruleType} onValueChange={(v) => { queryForm.ruleType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(ruleTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>启用</SelectItem>
<SelectItem value={"inactive"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增规则 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>规则名称</th>
<th className={"p-3 text-left font-medium w-28"}>规则类型</th>
<th className={"p-3 text-left font-medium w-24"}>规则级别</th>
<th className={"p-3 text-left font-medium"}>描述</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>更新时间</th>
<th className={"p-3 text-left font-medium w-40"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50 transition-colors"} key={row.id}><td className={"p-3 font-medium"}>{row.ruleName}</td>
<td className={"p-3"}><Badge variant={"outline"}>{getRuleTypeText(row.ruleType)}</Badge></td>
<td className={"p-3"}><Badge variant={getRuleLevelTag(row.ruleLevel)}>{getRuleLevelText(row.ruleLevel)}</Badge></td>
<td className={"p-3 text-sm text-muted-foreground"}>{row.description}</td>
<td className={"p-3"}><Switch checked={row.status === 'active'} onCheckedChange={(e) => { handleToggleStatus(row) }} /></td>
<td className={"p-3"}>{row.updateTime}</td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button className={"text-destructive"} variant={"link"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex items-center justify-between p-4 border-t"}><div className={"text-sm text-muted-foreground"}> 共 
{pagination.total}
 条记录 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>第 
{pagination.page}
 页</span>
<Button variant={"outline"} size={"sm"} disabled={tableData.value?.length < pagination.pageSize} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-2xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>规则名称 
<span className={"text-destructive"}>*</span></label>
<Input value={form.ruleName ?? ''} onChange={(e) => { form.ruleName = e.target?.value ?? e }} placeholder={"请输入规则名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>规则类型 
<span className={"text-destructive"}>*</span></label>
<Select value={form.ruleType} onValueChange={(v) => { form.ruleType = v }}><SelectTrigger ><SelectValue placeholder={"请选择规则类型"} /></SelectTrigger>
<SelectContent >{(ruleTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>规则级别</label>
<Select value={form.ruleLevel} onValueChange={(v) => { form.ruleLevel = v }}><SelectTrigger ><SelectValue placeholder={"请选择规则级别"} /></SelectTrigger>
<SelectContent >{(ruleLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={form.status} onValueChange={(v) => { form.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>启用</SelectItem>
<SelectItem value={"inactive"}>禁用</SelectItem></SelectContent></Select></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>描述</label>
<textarea className={"w-full h-20 p-2 border rounded-md resize-none"} value={form.description ?? ''} onChange={(e) => { form.description = e.target.value }} placeholder={"请输入描述"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>触发条件 (JSON格式)</label>
<textarea className={"w-full h-24 p-2 border rounded-md resize-none font-mono text-sm"} value={form.conditions ?? ''} onChange={(e) => { form.conditions = e.target.value }} placeholder={"{\"amount\": 10000, \"timeRange\": \"24h\"}"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>执行动作 (JSON格式)</label>
<textarea className={"w-full h-24 p-2 border rounded-md resize-none font-mono text-sm"} value={form.actions ?? ''} onChange={(e) => { form.actions = e.target.value }} placeholder={"{\"alert\": true, \"block\": false}"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button loading={formLoading.value} onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
