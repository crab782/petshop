// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/warning/config/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Bell, Plus, Edit, Trash2, Check, X, Search, RefreshCw } from '@/migration/compat/icons'
import {
  getWarningConfigList,
  createWarningConfig,
  updateWarningConfig,
  deleteWarningConfig,
  toggleWarningConfig,
  type WarningConfig
} from '@/api/risk/warning-management'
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
const queryForm = reactive({
  keyword: '',
  warningType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<WarningConfig[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const form = reactive({
  id: undefined as number | undefined,
  name: '',
  warningType: '',
  warningLevel: 'medium',
  description: '',
  threshold: 0,
  checkFrequency: 'daily',
  notifyMethods: [] as string[],
  notifyTargets: [] as string[],
  status: 'active'
})

const rules = {
  name: [{ required: true, message: '请输入预警名称', trigger: 'blur' }],
  warningType: [{ required: true, message: '请选择预警类型', trigger: 'change' }],
  warningLevel: [{ required: true, message: '请选择预警级别', trigger: 'change' }],
  threshold: [{ required: true, message: '请输入阈值', trigger: 'blur' }],
  checkFrequency: [{ required: true, message: '请选择检测频率', trigger: 'change' }]
}

const warningTypeOptions = [
  { label: '交易预警', value: 'transaction' },
  { label: '内容预警', value: 'content' },
  { label: '资质预警', value: 'qualification' },
  { label: '数据预警', value: 'data' },
  { label: '安全预警', value: 'security' },
  { label: '用户预警', value: 'user' },
  { label: '商家预警', value: 'merchant' },
  { label: '系统预警', value: 'system' }
]

const warningLevelOptions = [
  { label: '低', value: 'low' },
  { label: '中', value: 'medium' },
  { label: '高', value: 'high' },
  { label: '严重', value: 'critical' }
]

const checkFrequencyOptions = [
  { label: '实时', value: 'realtime' },
  { label: '每小时', value: 'hourly' },
  { label: '每天', value: 'daily' },
  { label: '每周', value: 'weekly' },
  { label: '每月', value: 'monthly' }
]

const notifyMethodOptions = [
  { label: '站内信', value: 'system' },
  { label: '邮件', value: 'email' },
  { label: '短信', value: 'sms' },
  { label: '微信', value: 'wechat' }
]

const notifyTargetOptions = [
  { label: '平台管理员', value: 'admin' },
  { label: '风控人员', value: 'risk_controller' },
  { label: '客服人员', value: 'customer_service' },
  { label: '商家', value: 'merchant' }
]

const getWarningTypeText = (type: string) => {
  const option = warningTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getWarningLevelText = (level: string) => {
  const option = warningLevelOptions.find(item => item.value === level)
  return option?.label || level
}

const getWarningLevelTag = (level: string) => {
  const tagMap: Record<string, string> = {
    low: 'secondary',
    medium: 'outline',
    high: 'destructive',
    critical: 'destructive'
  }
  return tagMap[level] || 'default'
}

const getCheckFrequencyText = (frequency: string) => {
  const option = checkFrequencyOptions.find(item => item.value === frequency)
  return option?.label || frequency
}

const getStatusText = (status: string) => {
  return status === 'active' ? '启用' : '禁用'
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      pageSize: pagination.pageSize,
      keyword: queryForm.keyword,
      warningType: queryForm.warningType,
      status: queryForm.status
    }
    const res = await getWarningConfigList(params as any)
    tableData.value = res as any
    pagination.total = tableData.value.length
  } catch (error) {
    toast.error('获取配置列表失败')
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
  queryForm.warningType = ''
  queryForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增预警配置'
  form.id = undefined
  form.name = ''
  form.warningType = ''
  form.warningLevel = 'medium'
  form.description = ''
  form.threshold = 0
  form.checkFrequency = 'daily'
  form.notifyMethods = []
  form.notifyTargets = []
  form.status = 'active'
  dialogVisible.value = true
}

const handleEdit = (row: WarningConfig) => {
  dialogTitle.value = '编辑预警配置'
  form.id = row.id
  form.name = row.name
  form.warningType = row.warningType
  form.warningLevel = row.warningLevel
  form.description = row.description || ''
  form.threshold = row.threshold
  form.checkFrequency = row.checkFrequency
  form.notifyMethods = row.notifyMethods ? row.notifyMethods.split(',') : []
  form.notifyTargets = row.notifyTargets ? row.notifyTargets.split(',') : []
  form.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.name) {
    toast.warning('请输入预警名称')
    return
  }
  if (!form.warningType) {
    toast.warning('请选择预警类型')
    return
  }
  if (!form.warningLevel) {
    toast.warning('请选择预警级别')
    return
  }
  if (!form.threshold) {
    toast.warning('请输入阈值')
    return
  }
  if (!form.checkFrequency) {
    toast.warning('请选择检测频率')
    return
  }

  formLoading.value = true
  try {
    const data = {
      ...form,
      notifyMethods: form.notifyMethods.join(','),
      notifyTargets: form.notifyTargets.join(',')
    }
    if (form.id) {
      await updateWarningConfig(form.id, data as any)
      toast.success('更新成功')
    } else {
      await createWarningConfig(data as any)
      toast.success('创建成功')
    }
    dialogVisible.value = false
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  } finally {
    formLoading.value = false
  }
}

const handleDelete = async (row: WarningConfig) => {
  if (confirm('确定要删除该预警配置吗？')) {
    try {
      await deleteWarningConfig(row.id)
      toast.success('删除成功')
      fetchData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleToggleStatus = async (row: WarningConfig) => {
  try {
    const newStatus = row.status === 'active' ? 'inactive' : 'active'
    await toggleWarningConfig(row.id, newStatus)
    toast.success('状态更新成功')
    fetchData()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const toggleNotifyMethod = (method: string) => {
  const index = form.notifyMethods.indexOf(method)
  if (index > -1) {
    form.notifyMethods.splice(index, 1)
  } else {
    form.notifyMethods.push(method)
  }
}

const toggleNotifyTarget = (target: string) => {
  const index = form.notifyTargets.indexOf(target)
  if (index > -1) {
    form.notifyTargets.splice(index, 1)
  } else {
    form.notifyTargets.push(target)
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-ngc6oo p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Bell className={"w-5 h-5"} />
 预警配置管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>预警名称</label>
<Input className={"w-48"} value={queryForm.keyword ?? ''} onChange={(e) => { queryForm.keyword = e.target?.value ?? e }} placeholder={"请输入预警名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警类型</label>
<Select value={queryForm.warningType} onValueChange={(v) => { queryForm.warningType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(warningTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>启用</SelectItem>
<SelectItem value={"inactive"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增配置 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>预警名称</th>
<th className={"p-3 text-left font-medium w-28"}>预警类型</th>
<th className={"p-3 text-left font-medium w-24"}>预警级别</th>
<th className={"p-3 text-center font-medium w-24"}>阈值</th>
<th className={"p-3 text-left font-medium w-28"}>检测频率</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-36"}>创建时间</th>
<th className={"p-3 text-left font-medium w-52"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50 transition-colors"} key={row.id}><td className={"p-3"}><div className={"font-medium"}>{row.name}</div>
<div className={"text-sm text-muted-foreground"}>{row.description}</div></td>
<td className={"p-3"}><Badge variant={"outline"}>{getWarningTypeText(row.warningType)}</Badge></td>
<td className={"p-3"}><Badge variant={getWarningLevelTag(row.warningLevel)}>{getWarningLevelText(row.warningLevel)}</Badge></td>
<td className={"p-3 text-center"}>{row.threshold}</td>
<td className={"p-3"}>{getCheckFrequencyText(row.checkFrequency)}</td>
<td className={"p-3"}><Switch checked={row.status === 'active'} onCheckedChange={(e) => { handleToggleStatus(row) }} /></td>
<td className={"p-3"}>{row.createTime}</td>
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
<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>预警名称 
<span className={"text-destructive"}>*</span></label>
<Input value={form.name ?? ''} onChange={(e) => { form.name = e.target?.value ?? e }} placeholder={"请输入预警名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警类型 
<span className={"text-destructive"}>*</span></label>
<Select value={form.warningType} onValueChange={(v) => { form.warningType = v }}><SelectTrigger ><SelectValue placeholder={"请选择预警类型"} /></SelectTrigger>
<SelectContent >{(warningTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>预警级别 
<span className={"text-destructive"}>*</span></label>
<Select value={form.warningLevel} onValueChange={(v) => { form.warningLevel = v }}><SelectTrigger ><SelectValue placeholder={"请选择预警级别"} /></SelectTrigger>
<SelectContent >{(warningLevelOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>阈值 
<span className={"text-destructive"}>*</span></label>
<Input value={form.threshold ?? ''} onChange={(e) => { form.threshold = e.target?.value ?? e }} type={"number"} placeholder={"请输入阈值"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>检测频率 
<span className={"text-destructive"}>*</span></label>
<Select value={form.checkFrequency} onValueChange={(v) => { form.checkFrequency = v }}><SelectTrigger ><SelectValue placeholder={"请选择检测频率"} /></SelectTrigger>
<SelectContent >{(checkFrequencyOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={form.status} onValueChange={(v) => { form.status = v }}><SelectTrigger ><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>启用</SelectItem>
<SelectItem value={"inactive"}>禁用</SelectItem></SelectContent></Select></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>描述</label>
<textarea className={"w-full h-20 p-2 border rounded-md resize-none"} value={form.description ?? ''} onChange={(e) => { form.description = e.target.value }} placeholder={"请输入描述"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>通知方式</label>
<div className={"flex flex-wrap gap-2"}>{(notifyMethodOptions)?.map((item) => (<Button key={item.value} variant={form.notifyMethods.includes(item.value) ? 'default' : 'outline'} size={"sm"} onClick={(e) => { toggleNotifyMethod(item.value) }}>{form.notifyMethods.includes(item.value) ? (<Check className={"w-4 h-4 mr-1"} />) : null}
 
{item.label}</Button>))}</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>通知对象</label>
<div className={"flex flex-wrap gap-2"}>{(notifyTargetOptions)?.map((item) => (<Button key={item.value} variant={form.notifyTargets.includes(item.value) ? 'default' : 'outline'} size={"sm"} onClick={(e) => { toggleNotifyTarget(item.value) }}>{form.notifyTargets.includes(item.value) ? (<Check className={"w-4 h-4 mr-1"} />) : null}
 
{item.label}</Button>))}</div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button loading={formLoading.value} onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
