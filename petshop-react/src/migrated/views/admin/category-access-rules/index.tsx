// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-access-rules/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getCategoryAccessRules,
  deleteCategoryAccessRule,
  toggleCategoryAccessRule
} from '@/api/categoryAccessRule'
import { Search, RefreshCw, Plus, Edit, Trash2, Settings, Eye } from '@/migration/compat/icons'
import { useRouter } from '@/migration/compat/router'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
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
interface CategoryAccessRule {
  id: number
  ruleName: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCount: number
  conditionCombination: 'AND' | 'OR'
  enabled: boolean
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const loading = ref(false)
const rulesList = ref<CategoryAccessRule[]>([])
const searchKeyword = ref('')
const selectedCategory = ref('')
const selectedRuleType = ref('')
const selectedStatus = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const loadRulesList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      categoryId: selectedCategory.value || undefined,
      ruleType: selectedRuleType.value || undefined,
      enabled: selectedStatus.value !== '' ? selectedStatus.value === 'true' : undefined
    }
    
    const data = await getCategoryAccessRules(params)
    rulesList.value = data.records || []
    total.value = data.total || 0
  } catch (error: any) {
    toast.error(error.message || '加载规则列表失败')
    console.error('Error loading rules list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadRulesList()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedCategory.value = ''
  selectedRuleType.value = ''
  selectedStatus.value = ''
  page.value = 1
  loadRulesList()
}

const handleAdd = () => {
  router.push({ path: '/admin/category-access-rules/edit' })
}

const handleEdit = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: row.id } })
}

const handleView = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/detail', query: { id: row.id } })
}

const handleConfigConditions = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: row.id, tab: 'conditions' } })
}

const handleValidate = () => {
  router.push({ path: '/admin/category-access-rules/validate' })
}

const handleDelete = (row: CategoryAccessRule) => {
  if (!confirm(`确定要删除规则"${row.ruleName}"吗？此操作不可恢复！`)) return
  
  const deleteAction = async () => {
    try {
      await deleteCategoryAccessRule(row.id)
      toast.success('删除成功')
      loadRulesList()
    } catch (error: any) {
      toast.error(error.message || '删除失败，请重试')
      console.error('Error deleting rule:', error)
    }
  }
  deleteAction()
}

const handleToggleEnabled = async (row: CategoryAccessRule) => {
  try {
    await toggleCategoryAccessRule(row.id)
    row.enabled = !row.enabled
    toast.success(row.enabled ? '启用成功' : '禁用成功')
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error toggling rule:', error)
  }
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadRulesList()
}

const handleCurrentChange = (currentPage: number) => {
  page.value = currentPage
  loadRulesList()
}

onMounted(() => {
  loadRulesList()
})

    return { __jsx: () => (
<div className={"vs-8gnats p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-xl font-semibold"}>类目准入规则管理</h2>
<div className={"flex gap-3"}><Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 新建规则 </Button>
<Button variant={"outline"} onClick={handleValidate}><Eye className={"h-4 w-4 mr-2"} />
 资质校验 </Button></div></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>关键字搜索</label>
<Input className={"w-48"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"请输入规则名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>规则类型</label>
<Select value={selectedRuleType.value} onValueChange={(v) => { selectedRuleType.value = v }}><SelectTrigger className={"w-36"}><SelectValue placeholder={"请选择规则类型"} /></SelectTrigger>
<SelectContent >{(ruleTypeMap)?.map((label, value) => (<SelectItem key={value} value={value}>{label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>状态</label>
<Select value={selectedStatus.value} onValueChange={(v) => { selectedStatus.value = v }}><SelectTrigger className={"w-28"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"true"}>启用</SelectItem>
<SelectItem value={"false"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20"}>规则 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>规则名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>适用类目</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28"}>规则类型</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>条件数量</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>组合方式</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>状态</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-64"}>操作</th></tr></thead>
<tbody >{(rulesList.value)?.map((row) => (<tr className={"border-b last:border-0 hover:bg-muted/50"} key={row.id}><td className={"py-3 px-4 text-sm"}>{row.id}</td>
<td className={"py-3 px-4 text-sm font-medium"}>{row.ruleName}</td>
<td className={"py-3 px-4"}><div className={"flex flex-wrap gap-1"}>{(row.categoryNames)?.map((name, index) => (<Badge key={index} variant={"secondary"}>{name}</Badge>))}</div></td>
<td className={"py-3 px-4 text-sm"}>{ruleTypeMap[row.ruleType] || row.ruleType}</td>
<td className={"py-3 px-4 text-sm text-center"}>{row.conditionCount}</td>
<td className={"py-3 px-4 text-center"}><Badge variant={row.conditionCombination === 'AND' ? 'default' : 'warning'}>{row.conditionCombination}</Badge></td>
<td className={"py-3 px-4 text-center"}><Switch modelValue={row.enabled} onUpdate={(v) => { handleToggleEnabled(row) }} /></td>
<td className={"py-3 px-4 text-sm text-center"}>{row.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleConfigConditions(row) }}><Settings className={"h-3 w-3 mr-1"} />
 配置条件 </Button>
<Button className={"text-destructive hover:text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></td></tr>))}
{rulesList.value?.length === 0 ? (<tr ><td className={"py-8 text-center text-muted-foreground"} colSpan={"9"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null
<div className={"flex justify-between items-center mt-4"}><span className={"text-sm text-muted-foreground"}>共 
{total.value}
 条</span>
<div className={"flex gap-2 items-center"}><Select modelValue={pageSize.value} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-20"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={10}>10</SelectItem>
<SelectItem value={20}>20</SelectItem>
<SelectItem value={50}>50</SelectItem>
<SelectItem value={100}>100</SelectItem></SelectContent></Select>
<span className={"text-sm text-muted-foreground"}>条/页</span>
<div className={"flex gap-1"}><Button variant={"outline"} size={"sm"} disabled={page.value <= 1} onClick={(e) => { handleCurrentChange(page.value - 1) }}> 上一页 </Button>
<span className={"px-3 py-1 text-sm text-muted-foreground"}>{page.value}</span>
<Button variant={"outline"} size={"sm"} disabled={page.value * pageSize.value >= total.value} onClick={(e) => { handleCurrentChange(page.value + 1) }}> 下一页 </Button></div></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
