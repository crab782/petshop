// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/rule/risk-model/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Brain, Plus, Edit, Trash2, Check, Search, RefreshCw, Play, Pause } from '@/migration/compat/icons'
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
import { Progress } from '@/components/ui/progress'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { DynamicComponent } from '@/migration/compat/jsx'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface RiskModel {
  id: number
  modelName: string
  modelType: string
  version: string
  description: string
  accuracy: number
  precision: number
  recall: number
  f1Score: number
  status: string
  createTime: string
  updateTime: string
}

const queryForm = reactive({
  keyword: '',
  modelType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

const tableData = ref<RiskModel[]>([])
const loading = ref(false)

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const form = reactive({
  id: undefined as number | undefined,
  modelName: '',
  modelType: '',
  version: '',
  description: '',
  status: 'inactive'
})

const modelTypeOptions = [
  { label: '逻辑回归', value: 'logistic_regression' },
  { label: '决策树', value: 'decision_tree' },
  { label: '随机森林', value: 'random_forest' },
  { label: 'XGBoost', value: 'xgboost' },
  { label: '神经网络', value: 'neural_network' }
]

const getModelTypeText = (type: string) => {
  const option = modelTypeOptions.find(item => item.value === type)
  return option?.label || type
}

const getStatusText = (status: string) => {
  return status === 'active' ? '已部署' : '未部署'
}

const getStatusTag = (status: string) => {
  return status === 'active' ? 'secondary' : 'outline'
}

const fetchData = async () => {
  loading.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    tableData.value = [
      {
        id: 1,
        modelName: '交易风险评估模型',
        modelType: 'xgboost',
        version: 'v1.2.0',
        description: '用于评估交易风险的机器学习模型',
        accuracy: 0.92,
        precision: 0.89,
        recall: 0.94,
        f1Score: 0.91,
        status: 'active',
        createTime: '2024-01-01 10:00:00',
        updateTime: '2024-01-15 14:30:00'
      },
      {
        id: 2,
        modelName: '用户行为分析模型',
        modelType: 'random_forest',
        version: 'v2.0.1',
        description: '分析用户行为模式，识别异常行为',
        accuracy: 0.88,
        precision: 0.85,
        recall: 0.90,
        f1Score: 0.87,
        status: 'inactive',
        createTime: '2024-01-05 09:00:00',
        updateTime: '2024-01-10 11:20:00'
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
  queryForm.modelType = ''
  queryForm.status = ''
  handleSearch()
}

const handleAdd = () => {
  dialogTitle.value = '新增风险模型'
  form.id = undefined
  form.modelName = ''
  form.modelType = ''
  form.version = ''
  form.description = ''
  form.status = 'inactive'
  dialogVisible.value = true
}

const handleEdit = (row: RiskModel) => {
  dialogTitle.value = '编辑风险模型'
  form.id = row.id
  form.modelName = row.modelName
  form.modelType = row.modelType
  form.version = row.version
  form.description = row.description
  form.status = row.status
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.modelName) {
    toast.warning('请输入模型名称')
    return
  }
  if (!form.modelType) {
    toast.warning('请选择模型类型')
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

const handleDelete = async (row: RiskModel) => {
  if (confirm('确定要删除该模型吗？')) {
    try {
      await new Promise(resolve => setTimeout(resolve, 300))
      toast.success('删除成功')
      fetchData()
    } catch (error) {
      toast.error('删除失败')
    }
  }
}

const handleDeploy = async (row: RiskModel) => {
  try {
    await new Promise(resolve => setTimeout(resolve, 500))
    toast.success(row.status === 'active' ? '已下线' : '部署成功')
    fetchData()
  } catch (error) {
    toast.error('操作失败')
  }
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-eaeqdd p-5 space-y-5"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><Brain className={"w-5 h-5 text-violet-500"} />
 风险模型管理 </CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 items-end mb-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>模型名称</label>
<Input className={"w-48"} value={queryForm.keyword ?? ''} onChange={(e) => { queryForm.keyword = e.target?.value ?? e }} placeholder={"请输入模型名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>模型类型</label>
<Select value={queryForm.modelType} onValueChange={(v) => { queryForm.modelType = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent >{(modelTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>状态</label>
<Select value={queryForm.status} onValueChange={(v) => { queryForm.status = v }} onValueChange={(v) => { handleSearch }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"active"}>已部署</SelectItem>
<SelectItem value={"inactive"}>未部署</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"mb-4"}><Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 新增模型 </Button></div>
<div className={"overflow-x-auto"}><table className={"w-full border-collapse"}><thead ><tr className={"bg-muted/50 border-b"}><th className={"p-3 text-left font-medium"}>模型名称</th>
<th className={"p-3 text-left font-medium w-28"}>模型类型</th>
<th className={"p-3 text-left font-medium w-20"}>版本</th>
<th className={"p-3 text-center font-medium w-24"}>准确率</th>
<th className={"p-3 text-center font-medium w-24"}>精确率</th>
<th className={"p-3 text-center font-medium w-24"}>召回率</th>
<th className={"p-3 text-center font-medium w-24"}>F1分数</th>
<th className={"p-3 text-left font-medium w-24"}>状态</th>
<th className={"p-3 text-left font-medium w-52"}>操作</th></tr></thead>
<tbody >{(tableData.value)?.map((row) => (<tr className={"border-b hover:bg-muted/50 transition-colors"} key={row.id}><td className={"p-3"}><div className={"font-medium"}>{row.modelName}</div>
<div className={"text-sm text-muted-foreground"}>{row.description}</div></td>
<td className={"p-3"}><Badge variant={"outline"}>{getModelTypeText(row.modelType)}</Badge></td>
<td className={"p-3 font-mono text-sm"}>{row.version}</td>
<td className={"p-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Progress className={"w-16 h-2"} value={row.accuracy * 100} />
<span className={"text-sm"}>{(row.accuracy * 100).toFixed(0)}
%</span></div></td>
<td className={"p-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Progress className={"w-16 h-2"} value={row.precision * 100} />
<span className={"text-sm"}>{(row.precision * 100).toFixed(0)}
%</span></div></td>
<td className={"p-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Progress className={"w-16 h-2"} value={row.recall * 100} />
<span className={"text-sm"}>{(row.recall * 100).toFixed(0)}
%</span></div></td>
<td className={"p-3 text-center"}><div className={"flex items-center justify-center gap-2"}><Progress className={"w-16 h-2"} value={row.f1Score * 100} />
<span className={"text-sm"}>{(row.f1Score * 100).toFixed(0)}
%</span></div></td>
<td className={"p-3"}><Badge variant={getStatusTag(row.status)}>{getStatusText(row.status)}</Badge></td>
<td className={"p-3"}><div className={"flex gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4 mr-1"} />
 编辑 </Button>
<Button variant={"link"} size={"sm"} onClick={(e) => { handleDeploy(row) }} className={cn("", row.status === 'active' ? 'text-orange-600' : 'text-green-600')}><DynamicComponent className={"w-4 h-4 mr-1"} is={row.status === 'active' ? Pause : Play} />
 
{row.status === 'active' ? '下线' : '部署'}</Button>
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
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-xl"}><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>模型名称 
<span className={"text-destructive"}>*</span></label>
<Input value={form.modelName ?? ''} onChange={(e) => { form.modelName = e.target?.value ?? e }} placeholder={"请输入模型名称"} /></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>模型类型 
<span className={"text-destructive"}>*</span></label>
<Select value={form.modelType} onValueChange={(v) => { form.modelType = v }}><SelectTrigger ><SelectValue placeholder={"请选择模型类型"} /></SelectTrigger>
<SelectContent >{(modelTypeOptions)?.map((item) => (<SelectItem key={item.value} value={item.value}>{item.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>版本号</label>
<Input value={form.version ?? ''} onChange={(e) => { form.version = e.target?.value ?? e }} placeholder={"如: v1.0.0"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>描述</label>
<textarea className={"w-full h-20 p-2 border rounded-md resize-none"} value={form.description ?? ''} onChange={(e) => { form.description = e.target.value }} placeholder={"请输入模型描述"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button loading={formLoading.value} onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
