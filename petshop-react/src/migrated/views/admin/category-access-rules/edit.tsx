// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-access-rules/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getCategoryAccessRuleDetail,
  createCategoryAccessRule,
  updateCategoryAccessRule,
  getServiceCategories
} from '@/api/categoryAccessRule'
import { useRouter, useRoute } from '@/migration/compat/router'
import { Plus, Trash2, Check, X, FolderTree } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { cn } from '@/lib/utils'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
interface Condition {
  id?: number
  conditionType: string
  operator: string
  value: string | number | string[]
  description?: string
}

interface CategoryAccessRule {
  id?: number
  ruleName: string
  description: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCombination: 'AND' | 'OR'
  conditions: Condition[]
  enabled: boolean
}

interface CategoryNode {
  id: number
  name: string
  children?: CategoryNode[]
}

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const saving = ref(false)
const ruleForm = ref<CategoryAccessRule>({
  ruleName: '',
  description: '',
  categoryIds: [],
  categoryNames: [],
  ruleType: '',
  conditionCombination: 'AND',
  conditions: [],
  enabled: true
})

const categoryTree = ref<CategoryNode[]>([])
const categoryDialogVisible = ref(false)
const tempSelectedCategories = ref<number[]>([])
const expandedCategories = ref<Set<number>>(new Set())

const ruleTypeOptions = [
  { value: 'QUALIFICATION', label: '资质类型' },
  { value: 'CERTIFICATION', label: '认证状态' },
  { value: 'BUSINESS_YEARS', label: '经营年限' },
  { value: 'CREDIT_SCORE', label: '信用评分' },
  { value: 'SERVICE_COUNT', label: '服务数量' },
  { value: 'SALES_AMOUNT', label: '销售金额' }
]

const conditionTypeOptions = [
  { value: 'HAS_QUALIFICATION', label: '拥有资质' },
  { value: 'CERTIFICATION_STATUS', label: '认证状态' },
  { value: 'BUSINESS_YEARS_GREATER', label: '经营年限大于' },
  { value: 'BUSINESS_YEARS_LESS', label: '经营年限小于' },
  { value: 'CREDIT_SCORE_GREATER', label: '信用评分大于' },
  { value: 'CREDIT_SCORE_LESS', label: '信用评分小于' },
  { value: 'SERVICE_COUNT_GREATER', label: '服务数量大于' },
  { value: 'SERVICE_COUNT_LESS', label: '服务数量小于' },
  { value: 'SALES_AMOUNT_GREATER', label: '销售金额大于' },
  { value: 'SALES_AMOUNT_LESS', label: '销售金额小于' }
]

const operatorOptions = [
  { value: '=', label: '等于' },
  { value: '!=', label: '不等于' },
  { value: '>', label: '大于' },
  { value: '<', label: '小于' },
  { value: '>=', label: '大于等于' },
  { value: '<=', label: '小于等于' },
  { value: 'IN', label: '包含在' },
  { value: 'NOT_IN', label: '不包含在' }
]

const qualificationOptions = [
  { value: 'BUSINESS_LICENSE', label: '营业执照' },
  { value: 'TRADE_LICENSE', label: '行业许可证' },
  { value: 'TAX_REGISTRATION', label: '税务登记证' },
  { value: 'ORGANIZATION_CODE', label: '组织机构代码证' },
  { value: 'SPECIAL_PERMIT', label: '特殊经营许可证' }
]

const certificationStatusOptions = [
  { value: 'CERTIFIED', label: '已认证' },
  { value: 'UNCERTIFIED', label: '未认证' },
  { value: 'PENDING', label: '认证中' },
  { value: 'REJECTED', label: '认证失败' }
]

const isEdit = computed(() => !!route.query.id)

const loadRuleDetail = async () => {
  const id = route.query.id as string
  if (!id) return

  loading.value = true
  try {
    const data = await getCategoryAccessRuleDetail(id)
    ruleForm.value = {
      ...data,
      categoryNames: data.categoryNames || []
    }
  } catch (error: any) {
    toast.error(error.message || '加载规则详情失败')
    console.error('Error loading rule detail:', error)
  } finally {
    loading.value = false
  }
}

const loadCategoryTree = async () => {
  try {
    const data = await getServiceCategories()
    categoryTree.value = data || []
  } catch (error: any) {
    toast.error(error.message || '加载类目树失败')
    console.error('Error loading category tree:', error)
  }
}

const handleOpenCategorySelect = () => {
  tempSelectedCategories.value = [...ruleForm.value.categoryIds]
  expandedCategories.value = new Set(categoryTree.value.map(c => c.id))
  categoryDialogVisible.value = true
}

const toggleCategory = (categoryId: number) => {
  const index = tempSelectedCategories.value.indexOf(categoryId)
  if (index > -1) {
    tempSelectedCategories.value.splice(index, 1)
  } else {
    tempSelectedCategories.value.push(categoryId)
  }
}

const toggleExpand = (categoryId: number) => {
  if (expandedCategories.value.has(categoryId)) {
    expandedCategories.value.delete(categoryId)
  } else {
    expandedCategories.value.add(categoryId)
  }
}

const isCategorySelected = (categoryId: number) => {
  return tempSelectedCategories.value.includes(categoryId)
}

const isCategoryExpanded = (categoryId: number) => {
  return expandedCategories.value.has(categoryId)
}

const handleConfirmCategories = () => {
  const selectedNames: string[] = []
  const findSelectedNames = (nodes: CategoryNode[]) => {
    for (const node of nodes) {
      if (tempSelectedCategories.value.includes(node.id)) {
        selectedNames.push(node.name)
      }
      if (node.children) {
        findSelectedNames(node.children)
      }
    }
  }
  findSelectedNames(categoryTree.value)
  
  ruleForm.value.categoryIds = [...tempSelectedCategories.value]
  ruleForm.value.categoryNames = selectedNames
  categoryDialogVisible.value = false
}

const addCondition = () => {
  ruleForm.value.conditions.push({
    conditionType: '',
    operator: '=',
    value: ''
  })
}

const removeCondition = (index: number) => {
  ruleForm.value.conditions.splice(index, 1)
}

const getConditionValueInputType = (conditionType: string) => {
  if (conditionType === 'HAS_QUALIFICATION') {
    return 'select'
  }
  if (conditionType === 'CERTIFICATION_STATUS') {
    return 'select'
  }
  if (conditionType.includes('YEARS') || conditionType.includes('COUNT')) {
    return 'number'
  }
  if (conditionType.includes('AMOUNT') || conditionType.includes('SCORE')) {
    return 'number'
  }
  return 'text'
}

const getConditionValueOptions = (conditionType: string) => {
  if (conditionType === 'HAS_QUALIFICATION') {
    return qualificationOptions
  }
  if (conditionType === 'CERTIFICATION_STATUS') {
    return certificationStatusOptions
  }
  return []
}

const validateForm = () => {
  if (!ruleForm.value.ruleName) {
    toast.error('请输入规则名称')
    return false
  }
  if (ruleForm.value.categoryIds.length === 0) {
    toast.error('请选择适用类目')
    return false
  }
  if (!ruleForm.value.ruleType) {
    toast.error('请选择规则类型')
    return false
  }
  if (ruleForm.value.conditions.length === 0) {
    toast.error('请至少添加一个条件')
    return false
  }
  for (const condition of ruleForm.value.conditions) {
    if (!condition.conditionType) {
      toast.error('请选择条件类型')
      return false
    }
    if (condition.value === '' || condition.value === null) {
      toast.error('请设置条件值')
      return false
    }
  }
  return true
}

const handleSubmit = async () => {
  if (!validateForm()) return

  saving.value = true
  try {
    const data = {
      ...ruleForm.value,
      categoryIds: ruleForm.value.categoryIds
    }

    if (isEdit.value && ruleForm.value.id) {
      await updateCategoryAccessRule(ruleForm.value.id, data)
      toast.success('更新成功')
    } else {
      await createCategoryAccessRule(data)
      toast.success('创建成功')
    }
    router.push({ path: '/admin/category-access-rules' })
  } catch (error: any) {
    toast.error(error.message || (isEdit.value ? '更新失败' : '创建失败'))
    console.error('Error saving rule:', error)
  } finally {
    saving.value = false
  }
}

const handleCancel = () => {
  router.push({ path: '/admin/category-access-rules' })
}

onMounted(async () => {
  await loadCategoryTree()
  if (isEdit.value) {
    await loadRuleDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-49mkl8 category-access-rule-edit-container p-6 space-y-6"}><div className={"page-header"}><h2 className={"text-xl font-semibold text-foreground"}>{isEdit.value ? '编辑准入规则' : '新建准入规则'}</h2></div>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex items-center justify-center py-20"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<form className={"space-y-6"}><div className={"grid grid-cols-1 gap-6"}><div className={"space-y-2"}><Label required={true}>规则名称</Label>
<Input className={"max-w-[400px]"} value={ruleForm.value?.ruleName ?? ''} onChange={(e) => { ruleForm.value.ruleName = e.target?.value ?? e }} placeholder={"请输入规则名称"} /></div>
<div className={"space-y-2"}><Label >规则描述</Label>
<textarea className={"flex min-h-[80px] w-full max-w-[600px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"} value={ruleForm.value?.description ?? ''} onChange={(e) => { ruleForm.value.description = e.target.value }} placeholder={"请输入规则描述"} rows={"3"} /></div>
<div className={"space-y-2"}><Label required={true}>适用类目</Label>
<div className={"flex items-center gap-3"}><Button type={"button"} onClick={handleOpenCategorySelect}><FolderTree className={"h-4 w-4 mr-2"} />
 选择类目 </Button>
{ruleForm.value?.categoryNames.length > 0 ? (<span className={"text-sm text-green-600"}> 已选择：
{ruleForm.value?.categoryNames.join('、')}</span>) : (<span className={"text-sm text-muted-foreground"}> 未选择类目 </span>)}
null</div></div>
<div className={"space-y-2"}><Label required={true}>规则类型</Label>
<Select value={ruleForm.value?.ruleType} onValueChange={(v) => { ruleForm.value.ruleType = v }}><SelectTrigger className={"max-w-[300px]"}><SelectValue placeholder={"请选择规则类型"} /></SelectTrigger>
<SelectContent >{(ruleTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label required={true}>条件组合方式</Label>
<div className={"flex flex-col gap-3"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4 text-primary"} type={"radio"} value={ruleForm.value?.conditionCombination ?? ''} onChange={(e) => { ruleForm.value.conditionCombination = e.target.value }} value={"AND"} />
<span className={"text-sm"}>并且 (AND) - 所有条件都需满足</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"h-4 w-4 text-primary"} type={"radio"} value={ruleForm.value?.conditionCombination ?? ''} onChange={(e) => { ruleForm.value.conditionCombination = e.target.value }} value={"OR"} />
<span className={"text-sm"}>或者 (OR) - 任一条件满足即可</span></label></div></div>
<hr className={"border-border"} />
<div className={"space-y-4"}><div className={"flex items-center justify-between"}><Label required={true}>规则条件配置</Label>
<Button type={"button"} size={"sm"} onClick={addCondition}><Plus className={"h-4 w-4 mr-2"} />
 添加条件 </Button></div>
{(ruleForm.value?.conditions)?.map((condition, index) => (<div className={"bg-muted/50 rounded-lg p-4 space-y-4"} key={index}><div className={"flex items-center justify-between"}><span className={"font-medium text-foreground"}>条件 
{index + 1}</span>
<Button className={"text-destructive hover:text-destructive"} type={"button"} variant={"ghost"} size={"sm"} onClick={(e) => { removeCondition(index) }}><Trash2 className={"h-4 w-4 mr-1"} />
 删除 </Button></div>
<div className={"grid grid-cols-1 md:grid-cols-3 gap-4"}><div className={"space-y-2"}><Label required={true}>条件类型</Label>
<Select value={condition.conditionType} onValueChange={(v) => { condition.conditionType = v }}><SelectTrigger ><SelectValue placeholder={"请选择条件类型"} /></SelectTrigger>
<SelectContent >{(conditionTypeOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label required={true}>操作符</Label>
<Select value={condition.operator} onValueChange={(v) => { condition.operator = v }}><SelectTrigger ><SelectValue placeholder={"请选择操作符"} /></SelectTrigger>
<SelectContent >{(operatorOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-2"}><Label required={true}>条件值</Label>
{getConditionValueInputType(condition.conditionType) === 'text' ? (<Input value={condition.value ?? ''} onChange={(e) => { condition.value = e.target?.value ?? e }} placeholder={"请输入条件值"} />) : ((getConditionValueInputType(condition.conditionType) === 'number' ? (<Input type={"number"} value={condition.value ?? ''} onChange={(e) => { condition.value = e.target?.value ?? e }} placeholder={"请输入数值"} step={"0.01"} min={"0"} />) : ((getConditionValueInputType(condition.conditionType) === 'select' ? (<Select value={condition.value} onValueChange={(v) => { condition.value = v }}><SelectTrigger ><SelectValue placeholder={"请选择条件值"} /></SelectTrigger>
<SelectContent >{(getConditionValueOptions(condition.conditionType))?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>) : null))))}
{getConditionValueInputType(condition.conditionType) === 'number' ? (<Input type={"number"} value={condition.value ?? ''} onChange={(e) => { condition.value = e.target?.value ?? e }} placeholder={"请输入数值"} step={"0.01"} min={"0"} />) : ((getConditionValueInputType(condition.conditionType) === 'select' ? (<Select value={condition.value} onValueChange={(v) => { condition.value = v }}><SelectTrigger ><SelectValue placeholder={"请选择条件值"} /></SelectTrigger>
<SelectContent >{(getConditionValueOptions(condition.conditionType))?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>) : null))}
{getConditionValueInputType(condition.conditionType) === 'select' ? (<Select value={condition.value} onValueChange={(v) => { condition.value = v }}><SelectTrigger ><SelectValue placeholder={"请选择条件值"} /></SelectTrigger>
<SelectContent >{(getConditionValueOptions(condition.conditionType))?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>) : null}</div></div></div>))}
{ruleForm.value?.conditions.length === 0 ? (<div className={"flex flex-col items-center justify-center py-16 text-muted-foreground"}><div className={"text-4xl mb-4"}>📋</div>
<p >暂无条件，请点击「添加条件」按钮添加</p></div>) : null}</div>
<div className={"space-y-2"}><Label >启用状态</Label>
<div className={"flex items-center gap-3"}><Switch modelValue={ruleForm.value?.enabled} onUpdate={(v) => { ruleForm.value.enabled = v }} />
<span className={"text-sm text-muted-foreground"}>{ruleForm.value?.enabled ? '启用' : '禁用'}</span></div></div>
<hr className={"border-border"} />
<div className={"flex items-center gap-3"}><Button type={"button"} disabled={saving.value} onClick={handleSubmit}>{saving.value ? '保存中...' : '保存'}</Button>
<Button type={"button"} variant={"outline"} onClick={handleCancel}>取消</Button></div></div></form>)}
null</CardContent></Card>
<Dialog open={categoryDialogVisible.value} onOpenChange={(v) => { categoryDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >选择适用类目</DialogTitle></DialogHeader>
<div className={"max-h-[400px] overflow-y-auto"}>{categoryTree.value?.length === 0 ? (<div className={"text-center py-8 text-muted-foreground"}> 暂无类目数据 </div>) : (<div className={"space-y-1"}>{(categoryTree.value)?.map((node) => (<><div className={"flex items-center gap-2 py-2 px-3 rounded hover:bg-muted"}>{node.children && node.children.length > 0 ? (<button className={"w-5 h-5 flex items-center justify-center text-muted-foreground hover:text-foreground"} type={"button"} onClick={(e) => { toggleExpand(node.id) }}><span className={cn("", isCategoryExpanded(node.id) ? 'rotate-90' : '')}>▶</span></button>) : (<span className={"w-5"} />)}
null
<input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} checked={isCategorySelected(node.id)} onChange={(e) => { toggleCategory(node.id) }} />
<span className={"text-sm"}>{node.name}</span></div>
{node.children && node.children.length > 0 && isCategoryExpanded(node.id) ? (<div className={"ml-6"}>{(node.children)?.map((child) => (<div className={"flex items-center gap-2 py-2 px-3 rounded hover:bg-muted"} key={child.id}><span className={"w-5"} />
<input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} checked={isCategorySelected(child.id)} onChange={(e) => { toggleCategory(child.id) }} />
<span className={"text-sm"}>{child.name}</span></div>))}</div>) : null}</>))}</div>)}
null</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { categoryDialogVisible.value = false }}>取消</Button>
<Button onClick={handleConfirmCategories}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
