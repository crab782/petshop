// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/exception-management/rules/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getExceptionRules,
  createExceptionRule,
  updateExceptionRule,
  deleteExceptionRule,
  toggleExceptionRule,
  type ExceptionRule
} from '@/api/admin/exception-management'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Pencil, Trash2, Loader2, Mail, MessageSquare, Bell } from '@/migration/compat/icons'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const loading = ref(false)
const rules = ref<ExceptionRule[]>([])
const dialogVisible = ref(false)
const dialogTitle = ref('新增规则')
const editingRuleId = ref<number | null>(null)
const confirmDialog = ref({
  visible: false,
  title: '',
  message: '',
  onConfirm: () => {}
})

const ruleForm = reactive<Partial<ExceptionRule>>({
  name: '',
  description: '',
  type: 'system',
  level: 'warning',
  module: '',
  errorCodePattern: '',
  keywords: [],
  threshold: 1,
  timeWindow: 60,
  autoAssign: false,
  assignedTo: undefined,
  notifyEmail: false,
  notifySms: false,
  notifyDingtalk: false,
  escalationLevel: 1,
  escalationThreshold: 5,
  escalationTime: 30,
  enabled: true,
  priority: 0
})

const exceptionTypeOptions = [
  { value: 'system', label: '系统异常' },
  { value: 'business', label: '业务异常' },
  { value: 'data', label: '数据异常' },
  { value: 'security', label: '安全异常' },
  { value: 'performance', label: '性能异常' },
  { value: 'other', label: '其他异常' }
]

const exceptionLevelOptions = [
  { value: 'critical', label: '严重' },
  { value: 'major', label: '主要' },
  { value: 'minor', label: '次要' },
  { value: 'warning', label: '警告' },
  { value: 'info', label: '提示' }
]

const fetchRules = async () => {
  loading.value = true
  try {
    rules.value = await getExceptionRules()
  } catch (error) {
    toast.error('获取规则列表失败')
    console.error('Error fetching rules:', error)
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  dialogTitle.value = '新增规则'
  editingRuleId.value = null
  resetForm()
  dialogVisible.value = true
}

const handleEdit = (row: ExceptionRule) => {
  dialogTitle.value = '编辑规则'
  editingRuleId.value = row.id
  Object.assign(ruleForm, row)
  dialogVisible.value = true
}

const handleSave = async () => {
  if (!ruleForm.name) {
    toast.error('请输入规则名称')
    return
  }
  
  try {
    if (editingRuleId.value) {
      await updateExceptionRule(editingRuleId.value, ruleForm)
      toast.success('更新成功')
    } else {
      await createExceptionRule(ruleForm)
      toast.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchRules()
  } catch (error) {
    toast.error('保存失败')
  }
}

const showConfirm = (title: string, message: string, onConfirm: () => void) => {
  confirmDialog.value = {
    visible: true,
    title,
    message,
    onConfirm
  }
}

const handleConfirm = () => {
  confirmDialog.value.onConfirm()
  confirmDialog.value.visible = false
}

const handleDelete = async (row: ExceptionRule) => {
  showConfirm(
    '删除确认',
    '确定要删除此规则吗？',
    async () => {
      try {
        await deleteExceptionRule(row.id)
        toast.success('删除成功')
        fetchRules()
      } catch (error) {
        toast.error('删除失败')
      }
    }
  )
}

const handleToggle = async (row: ExceptionRule) => {
  try {
    await toggleExceptionRule(row.id)
    toast.success('操作成功')
    fetchRules()
  } catch (error) {
    toast.error('操作失败')
  }
}

const resetForm = () => {
  Object.assign(ruleForm, {
    name: '',
    description: '',
    type: 'system',
    level: 'warning',
    module: '',
    errorCodePattern: '',
    keywords: [],
    threshold: 1,
    timeWindow: 60,
    autoAssign: false,
    assignedTo: undefined,
    notifyEmail: false,
    notifySms: false,
    notifyDingtalk: false,
    escalationLevel: 1,
    escalationThreshold: 5,
    escalationTime: 30,
    enabled: true,
    priority: 0
  })
}

onMounted(() => {
  fetchRules()
})

    return { __jsx: () => (
<div className={"vs-qfm5l8 exception-rules-page space-y-6"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle className={"text-lg"}>异常规则配置</CardTitle>
<Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 新增规则 </Button></div></CardHeader>
<CardContent ><div className={"rounded-md border"}><div className={"relative"}>{loading.value ? (<div className={"absolute inset-0 bg-background/50 flex items-center justify-center z-10"}><div className={"flex items-center gap-2"}><Loader2 className={"h-4 w-4 animate-spin"} />
<span className={"text-sm text-muted-foreground"}>加载中...</span></div></div>) : null}
<table className={"w-full text-sm"}><thead ><tr className={"border-b bg-muted/50"}><th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>ID</th>
<th className={"h-12 px-4 text-left align-middle font-medium min-w-[150px]"}>规则名称</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>类型</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>级别</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[120px]"}>模块</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>阈值</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[100px]"}>时间窗口 (秒)</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[150px]"}>通知方式</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>状态</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[80px]"}>优先级</th>
<th className={"h-12 px-4 text-left align-middle font-medium w-[220px]"}>操作</th></tr></thead>
<tbody >{(rules.value)?.map((row) => (<tr className={"border-b transition-colors hover:bg-muted/50"} key={row.id}><td className={"p-4"}>{row.id}</td>
<td className={"p-4 font-medium"}>{row.name}</td>
<td className={"p-4"}>{exceptionTypeOptions.find((opt) => opt.value === row.type)?.label}</td>
<td className={"p-4"}>{exceptionLevelOptions.find((opt) => opt.value === row.level)?.label}</td>
<td className={"p-4 text-muted-foreground"}>{row.module || '-'}</td>
<td className={"p-4"}>{row.threshold}</td>
<td className={"p-4"}>{row.timeWindow}</td>
<td className={"p-4"}><div className={"flex flex-wrap gap-1"}>{row.notifyEmail ? (<Badge className={"text-xs"} variant={"outline"}>邮件</Badge>) : null}
{row.notifySms ? (<Badge className={"text-xs"} variant={"outline"}>短信</Badge>) : null}
{row.notifyDingtalk ? (<Badge className={"text-xs"} variant={"outline"}>钉钉</Badge>) : null}</div></td>
<td className={"p-4"}><Badge variant={row.enabled ? 'default' : 'secondary'} className={cn("", row.enabled ? 'bg-green-100 text-green-800 hover:bg-green-100' : '')}>{row.enabled ? '启用' : '禁用'}</Badge></td>
<td className={"p-4"}>{row.priority}</td>
<td className={"p-4"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Pencil className={"h-4 w-4 mr-1"} />
 编辑 </Button>
<Switch checked={row.enabled} onCheckedChange={(e) => { handleToggle(row) }} />
<Button variant={"destructive"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div></td></tr>))}
{rules.value?.length === 0 && !loading.value ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"11"}> 暂无数据 </td></tr>) : null}</tbody></table></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"sm:max-w-[800px] max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"grid grid-cols-2 gap-4 py-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>规则名称 
<span className={"text-red-500"}>*</span></label>
<Input value={ruleForm.name ?? ''} onChange={(e) => { ruleForm.name = e.target?.value ?? e }} placeholder={"请输入规则名称"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>优先级 
<span className={"text-red-500"}>*</span></label>
<Input value={ruleForm.priority ?? ''} onChange={(e) => { ruleForm.priority = e.target?.value ?? e }} type={"number"} min={0} max={100} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>异常类型 
<span className={"text-red-500"}>*</span></label>
<Select value={ruleForm.type} onValueChange={(v) => { ruleForm.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择异常类型"} /></SelectTrigger>
<SelectContent >{(exceptionTypeOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>异常级别 
<span className={"text-red-500"}>*</span></label>
<Select value={ruleForm.level} onValueChange={(v) => { ruleForm.level = v }}><SelectTrigger ><SelectValue placeholder={"请选择异常级别"} /></SelectTrigger>
<SelectContent >{(exceptionLevelOptions)?.map((opt) => (<SelectItem key={opt.value} value={opt.value}>{opt.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"col-span-2 space-y-2"}><label className={"text-sm font-medium"}>规则描述</label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={ruleForm.description ?? ''} onChange={(e) => { ruleForm.description = e.target.value }} placeholder={"请输入规则描述"} rows={3} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>模块</label>
<Input value={ruleForm.module ?? ''} onChange={(e) => { ruleForm.module = e.target?.value ?? e }} placeholder={"匹配模块，留空匹配所有"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>错误码模式</label>
<Input value={ruleForm.errorCodePattern ?? ''} onChange={(e) => { ruleForm.errorCodePattern = e.target?.value ?? e }} placeholder={"错误码正则表达式"} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>触发阈值</label>
<Input value={ruleForm.threshold ?? ''} onChange={(e) => { ruleForm.threshold = e.target?.value ?? e }} type={"number"} min={1} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>时间窗口 (秒)</label>
<Input value={ruleForm.timeWindow ?? ''} onChange={(e) => { ruleForm.timeWindow = e.target?.value ?? e }} type={"number"} min={1} /></div>
<div className={"col-span-2 space-y-2"}><label className={"text-sm font-medium"}>自动分配</label>
<div className={"flex items-center gap-3"}><Switch modelValue={ruleForm.autoAssign} onUpdate={(v) => { ruleForm.autoAssign = v }} />
<span className={"text-sm text-muted-foreground"}>启用后自动分配给指定处理人</span></div></div>
<div className={"col-span-2 space-y-2"}><label className={"text-sm font-medium"}>通知方式</label>
<div className={"flex items-center gap-6"}><label className={"flex items-center gap-2 cursor-pointer"}><Checkbox modelValue={ruleForm.notifyEmail} onUpdate={(v) => { ruleForm.notifyEmail = v }} />
<Mail className={"h-4 w-4"} />
<span className={"text-sm"}>邮件通知</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><Checkbox modelValue={ruleForm.notifySms} onUpdate={(v) => { ruleForm.notifySms = v }} />
<MessageSquare className={"h-4 w-4"} />
<span className={"text-sm"}>短信通知</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><Checkbox modelValue={ruleForm.notifyDingtalk} onUpdate={(v) => { ruleForm.notifyDingtalk = v }} />
<Bell className={"h-4 w-4"} />
<span className={"text-sm"}>钉钉通知</span></label></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>升级级别</label>
<Input value={ruleForm.escalationLevel ?? ''} onChange={(e) => { ruleForm.escalationLevel = e.target?.value ?? e }} type={"number"} min={1} max={5} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>升级阈值</label>
<Input value={ruleForm.escalationThreshold ?? ''} onChange={(e) => { ruleForm.escalationThreshold = e.target?.value ?? e }} type={"number"} min={1} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSave}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={confirmDialog.value?.visible} onOpenChange={(v) => { confirmDialog.value.visible = v }}><DialogContent className={"sm:max-w-[425px]"}><DialogHeader ><DialogTitle >{confirmDialog.value?.title}</DialogTitle>
<DialogDescription >{confirmDialog.value?.message}</DialogDescription></DialogHeader>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { confirmDialog.value.visible = false }}> 取消 </Button>
<Button variant={"destructive"} onClick={handleConfirm}> 确定 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
