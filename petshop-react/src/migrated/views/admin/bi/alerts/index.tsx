// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/bi/alerts/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  Bell,
  AlertTriangle,
  Pencil,
  Trash2,
  Copy,
  Play,
  Power,
  RefreshCw,
  Download,
  Search,
  Plus
} from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import type { Alert, AlertRule } from '@/api/bi/alerts'
import {
  getAlerts,
  getAlertRules,
  deleteAlertRule,
  toggleAlertRule,
  testAlertRule,
  exportAlerts,
  acknowledgeAlert,
  resolveAlert
} from '@/api/bi/alerts'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const loading = ref(false)
const alertList = ref<Alert[]>([])
const ruleList = ref<AlertRule[]>([])
const activeTab = ref('alerts')

const searchForm = reactive({
  keyword: '',
  type: '',
  level: '',
  status: '',
  category: '',
  startDate: '',
  endDate: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const loadAlerts = async () => {
  loading.value = true
  try {
    const res = await getAlerts({
      type: searchForm.type as any || undefined,
      level: searchForm.level as any || undefined,
      status: searchForm.status as any || undefined,
      category: searchForm.category as any || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    alertList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    toast.error('加载告警列表失败')
  } finally {
    loading.value = false
  }
}

const loadRules = async () => {
  loading.value = true
  try {
    const res = await getAlertRules({
      page: pagination.page,
      pageSize: pagination.pageSize
    })
    ruleList.value = res.list || []
    pagination.total = res.total || 0
  } catch (error) {
    toast.error('加载告警规则失败')
  } finally {
    loading.value = false
  }
}

const handleAcknowledge = async (row: Alert) => {
  try {
    await acknowledgeAlert(row.id)
    toast.success('确认成功')
    loadAlerts()
  } catch (error) {
    toast.error('确认失败')
  }
}

const handleResolve = async (row: Alert) => {
  try {
    await resolveAlert(row.id)
    toast.success('解决成功')
    loadAlerts()
  } catch (error) {
    toast.error('解决失败')
  }
}

const handleDeleteRule = async (row: AlertRule) => {
  try {
    await deleteAlertRule(row.id)
    toast.success('删除成功')
    loadRules()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleToggleRule = async (row: AlertRule) => {
  try {
    await toggleAlertRule(row.id, !row.enabled)
    toast.success('状态更新成功')
    loadRules()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handleTestRule = async (row: AlertRule) => {
  try {
    const res = await testAlertRule(row.id)
    if (res.success) {
      toast.success(res.message || '测试成功')
    } else {
      toast.warning(res.message || '测试未触发告警')
    }
  } catch (error) {
    toast.error('测试失败')
  }
}

const handleCopyRule = (row: AlertRule) => {
  router.push({
    name: 'bi-alerts-create',
    query: { copyFrom: row.id }
  })
}

const handleEditRule = (row: AlertRule) => {
  router.push({
    name: 'bi-alerts-create',
    query: { edit: row.id }
  })
}

const handleCreateRule = () => {
  router.push({ name: 'bi-alerts-create' })
}

const handleExport = async () => {
  try {
    const res = await exportAlerts({
      type: searchForm.type || undefined,
      level: searchForm.level || undefined,
      status: searchForm.status || undefined,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined,
      format: 'excel'
    })
    
    if (res.downloadUrl) {
      const link = document.createElement('a')
      link.href = res.downloadUrl
      link.download = res.fileName
      link.click()
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

const getLevelBadgeClass = (level: string) => {
  const classes: Record<string, string> = {
    critical: 'bg-red-500 text-white',
    high: 'bg-orange-500 text-white',
    medium: 'bg-yellow-500 text-white',
    low: 'bg-gray-500 text-white'
  }
  return classes[level] || 'bg-gray-500 text-white'
}

const getLevelText = (level: string) => {
  const texts: Record<string, string> = {
    critical: '严重',
    high: '高',
    medium: '中',
    low: '低'
  }
  return texts[level] || level
}

const getStatusBadgeClass = (status: string) => {
  const classes: Record<string, string> = {
    active: 'bg-red-100 text-red-700',
    acknowledged: 'bg-yellow-100 text-yellow-700',
    resolved: 'bg-green-100 text-green-700',
    suppressed: 'bg-gray-100 text-gray-700'
  }
  return classes[status] || 'bg-gray-100 text-gray-700'
}

const getStatusText = (status: string) => {
  const texts: Record<string, string> = {
    active: '活跃',
    acknowledged: '已确认',
    resolved: '已解决',
    suppressed: '已抑制'
  }
  return texts[status] || status
}

const handleReset = () => {
  Object.assign(searchForm, {
    keyword: '',
    type: '',
    level: '',
    status: '',
    category: '',
    startDate: '',
    endDate: ''
  })
  pagination.page = 1
  if (activeTab.value === 'alerts') {
    loadAlerts()
  } else {
    loadRules()
  }
}

onMounted(() => {
  loadAlerts()
  loadRules()
})

    return { __jsx: () => (
<div className={"vs-6zqnqq p-6"}><h2 className={"text-2xl font-bold text-gray-900 mb-6"}>预警中心</h2>
<div className={"flex gap-4 mb-6 border-b border-gray-200"}><button onClick={(e) => { activeTab.value = 'alerts' }} className={cn("pb-3 px-1 text-sm font-medium transition-colors", activeTab.value === 'alerts' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700')}> 告警列表 </button>
<button onClick={(e) => { activeTab.value = 'rules' }} className={cn("pb-3 px-1 text-sm font-medium transition-colors", activeTab.value === 'rules' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700')}> 告警规则 </button></div>
{activeTab.value === 'alerts' ? (<Card ><CardContent className={"pt-6"}><div className={"flex justify-between items-start mb-4 flex-wrap gap-4"}><div className={"flex flex-wrap gap-3 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>关键字</label>
<Input className={"w-48"} value={searchForm.keyword ?? ''} onChange={(e) => { searchForm.keyword = e.target?.value ?? e }} placeholder={"告警标题/内容"} /></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>级别</label>
<Select value={searchForm.level} onValueChange={(v) => { searchForm.level = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"critical"}>严重</SelectItem>
<SelectItem value={"high"}>高</SelectItem>
<SelectItem value={"medium"}>中</SelectItem>
<SelectItem value={"low"}>低</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>状态</label>
<Select value={searchForm.status} onValueChange={(v) => { searchForm.status = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>活跃</SelectItem>
<SelectItem value={"acknowledged"}>已确认</SelectItem>
<SelectItem value={"resolved"}>已解决</SelectItem>
<SelectItem value={"suppressed"}>已抑制</SelectItem></SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"revenue"}>营收</SelectItem>
<SelectItem value={"order"}>订单</SelectItem>
<SelectItem value={"inventory"}>库存</SelectItem>
<SelectItem value={"quality"}>质量</SelectItem>
<SelectItem value={"compliance"}>合规</SelectItem>
<SelectItem value={"system"}>系统</SelectItem>
<SelectItem value={"security"}>安全</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2 items-end"}><div className={"space-y-1"}><label className={"text-sm text-gray-500"}>开始日期</label>
<Input className={"w-40"} type={"date"} value={searchForm.startDate ?? ''} onChange={(e) => { searchForm.startDate = e.target?.value ?? e }} /></div>
<span className={"text-gray-500 pb-2"}>至</span>
<div className={"space-y-1"}><label className={"text-sm text-gray-500"}>结束日期</label>
<Input className={"w-40"} type={"date"} value={searchForm.endDate ?? ''} onChange={(e) => { searchForm.endDate = e.target?.value ?? e }} /></div></div>
<Button onClick={loadAlerts}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button>
<Button variant={"outline"} onClick={loadAlerts}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-20"}>级别</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>告警标题</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>告警内容</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>分类</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>告警时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-48"}>操作</th></tr></thead>
<tbody >{(alertList.value)?.map((row, index) => (<tr className={"border-b last:border-0 hover:bg-gray-50"} key={index}><td className={"py-3 px-4"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getLevelBadgeClass(row.level))}>{getLevelText(row.level)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.title}</td>
<td className={"py-3 px-4 text-sm text-gray-500 truncate max-w-xs"}>{row.message}</td>
<td className={"py-3 px-4"}><Badge variant={"outline"}>{row.category === 'business' ? '业务' : row.category === 'technical' ? '技术' : row.category === 'security' ? '安全' : '合规'}</Badge></td>
<td className={"py-3 px-4"}><span className={cn("inline-flex items-center px-2 py-1 rounded text-xs font-medium", getStatusBadgeClass(row.status))}>{getStatusText(row.status)}</span></td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-2"}>{row.status === 'active' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleAcknowledge(row) }}> 确认 </Button>) : null}
{row.status !== 'resolved' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"ghost"} size={"sm"} onClick={(e) => { handleResolve(row) }}> 解决 </Button>) : null}
<Button className={"text-red-600 hover:text-red-700"} variant={"ghost"} size={"sm"}> 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2 items-center"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { loadAlerts }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-gray-500"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; loadAlerts() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; loadAlerts() }}>下一页</Button></div></div></div></CardContent></Card>) : null}
{activeTab.value === 'rules' ? (<Card ><CardContent className={"pt-6"}><div className={"flex justify-end mb-4"}><div className={"flex gap-2"}><Button onClick={handleCreateRule}><Plus className={"w-4 h-4 mr-2"} />
 新建规则 </Button>
<Button variant={"outline"} onClick={loadRules}><RefreshCw className={"w-4 h-4 mr-2"} />
 刷新 </Button></div></div>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>规则名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>规则类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500"}>分类</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-24"}>状态</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-48"}>条件</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-gray-500 w-64"}>操作</th></tr></thead>
<tbody >{(ruleList.value)?.map((row, index) => (<tr className={"border-b last:border-0 hover:bg-gray-50"} key={index}><td className={"py-3 px-4 text-sm text-gray-900"}>{row.name}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.type}</td>
<td className={"py-3 px-4 text-sm text-gray-900"}>{row.category}</td>
<td className={"py-3 px-4"}><Badge variant={row.enabled ? 'default' : 'secondary'}>{row.enabled ? '已启用' : '已禁用'}</Badge></td>
<td className={"py-3 px-4"}><div className={"flex flex-wrap gap-1"}>{(row.conditions)?.map((condition, idx) => (<Badge className={"text-xs"} key={idx} variant={"outline"}>{condition.metric}
 
{condition.operator}
 
{condition.threshold}</Badge>))}</div></td>
<td className={"py-3 px-4 text-sm text-gray-500"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1 flex-wrap"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleToggleRule(row) }}><Power className={"w-4 h-4 mr-1"} />
 
{row.enabled ? '禁用' : '启用'}</Button>
<Button className={"text-yellow-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleTestRule(row) }}><Play className={"w-4 h-4 mr-1"} />
 测试 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEditRule(row) }}><Pencil className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button className={"text-green-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleCopyRule(row) }}><Copy className={"w-4 h-4 mr-1"} />
 复制 </Button>
<Button className={"text-red-600"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteRule(row) }}><Trash2 className={"w-4 h-4 mr-1"} />
 删除 </Button></div></td></tr>))}</tbody></table></div>
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-gray-500"}>共 
{pagination.total}
 条</span>
<div className={"flex gap-2 items-center"}><Select value={pagination.pageSize} onValueChange={(v) => { pagination.pageSize = v }} onValueChange={(v) => { loadRules }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-gray-500"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; loadRules() }}>上一页</Button>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.pageSize >= pagination.total} onClick={(e) => { pagination.page++; loadRules() }}>下一页</Button></div></div></div></CardContent></Card>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
