// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/category-access-rules/validate.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import {
  validateCategoryAccess,
  getMerchants,
  getServiceCategories
} from '@/api/categoryAccessRule'
import { Search, RefreshCw, Check, X, AlertCircle } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'

export const Validate = ValidatePage
export default function ValidatePage() {
  const __vm = useCompatSetup(() => {
interface ValidationResult {
  passed: boolean
  merchantId: number
  merchantName: string
  categoryId: number
  categoryName: string
  failedRules: FailedRule[]
  passedRules: PassedRule[]
  validatedAt: string
}

interface FailedRule {
  ruleId: number
  ruleName: string
  ruleType: string
  failedConditions: FailedCondition[]
}

interface FailedCondition {
  conditionType: string
  operator: string
  expectedValue: string | number
  actualValue: string | number
  description: string
}

interface PassedRule {
  ruleId: number
  ruleName: string
  ruleType: string
}

const loading = ref(false)
const validating = ref(false)
const validationResult = ref<ValidationResult | null>(null)

const searchForm = reactive({
  merchantId: undefined as number | undefined,
  merchantName: '',
  categoryId: undefined as number | undefined,
  categoryName: ''
})

const merchantsList = ref<any[]>([])
const categoryTree = ref<any[]>([])
const merchantDialogVisible = ref(false)
const categoryDialogVisible = ref(false)

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const loadMerchants = async () => {
  try {
    const params = {
      page: 1,
      pageSize: 100,
      status: 'approved'
    }
    const data = await getMerchants(params)
    merchantsList.value = data.records || []
  } catch (error: any) {
    toast.error(error.message || '加载商家列表失败')
    console.error('Error loading merchants:', error)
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

const handleOpenMerchantSelect = () => {
  merchantDialogVisible.value = true
}

const handleSelectMerchant = (merchant: any) => {
  searchForm.merchantId = merchant.id
  searchForm.merchantName = merchant.name
  merchantDialogVisible.value = false
}

const handleOpenCategorySelect = () => {
  categoryDialogVisible.value = true
}

const handleSelectCategory = (category: any) => {
  searchForm.categoryId = category.id
  searchForm.categoryName = category.name
  categoryDialogVisible.value = false
}

const handleSearch = async () => {
  if (!searchForm.merchantId) {
    toast.error('请选择商家')
    return
  }
  if (!searchForm.categoryId) {
    toast.error('请选择类目')
    return
  }

  validating.value = true
  validationResult.value = null
  try {
    const params = {
      merchantId: searchForm.merchantId,
      categoryId: searchForm.categoryId
    }
    const data = await validateCategoryAccess(params)
    validationResult.value = data
  } catch (error: any) {
    toast.error(error.message || '校验失败')
    console.error('Error validating category access:', error)
  } finally {
    validating.value = false
  }
}

const handleReset = () => {
  searchForm.merchantId = undefined
  searchForm.merchantName = ''
  searchForm.categoryId = undefined
  searchForm.categoryName = ''
  validationResult.value = null
}

loadMerchants()
loadCategoryTree()

    return { __jsx: () => (
<div className={"vs-sld2h4 p-6"}><div className={"mb-6"}><h2 className={"text-xl font-semibold"}>商家资质校验</h2></div>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"space-y-4"}><div className={"space-y-2"}><Label required={true}>选择商家</Label>
<div className={"flex items-center gap-3"}><Button type={"button"} onClick={handleOpenMerchantSelect}> 选择商家 </Button>
{searchForm.merchantName ? (<span className={"text-sm text-green-600"}> 已选择：
{searchForm.merchantName}</span>) : (<span className={"text-sm text-muted-foreground"}> 未选择商家 </span>)}
null</div></div>
<div className={"space-y-2"}><Label required={true}>选择类目</Label>
<div className={"flex items-center gap-3"}><Button type={"button"} onClick={handleOpenCategorySelect}> 选择类目 </Button>
{searchForm.categoryName ? (<span className={"text-sm text-green-600"}> 已选择：
{searchForm.categoryName}</span>) : (<span className={"text-sm text-muted-foreground"}> 未选择类目 </span>)}
null</div></div>
<div className={"flex gap-3"}><Button disabled={validating.value} onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 
{validating.value ? '校验中...' : '开始校验'}</Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
{validationResult.value ? (<Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >校验结果</CardTitle>
<Badge className={"text-sm px-3 py-1"} variant={validationResult.value?.passed ? 'success' : 'destructive'}>{validationResult.value?.passed ? (<Check className={"h-4 w-4 mr-1"} />) : (<X className={"h-4 w-4 mr-1"} />)}
null
 
{validationResult.value?.passed ? '校验通过' : '校验不通过'}</Badge></div></CardHeader>
<CardContent className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>商家名称</span>
<div className={"font-medium"}>{validationResult.value?.merchantName}</div></div>
<div className={"space-y-1"}><span className={"text-sm text-muted-foreground"}>适用类目</span>
<div className={"font-medium"}>{validationResult.value?.categoryName}</div></div>
<div className={"space-y-1 col-span-2"}><span className={"text-sm text-muted-foreground"}>校验时间</span>
<div >{validationResult.value?.validatedAt}</div></div></div>
{validationResult.value?.passedRules.length > 0 ? (<hr className={"border-border"} />) : null}
{validationResult.value?.passedRules.length > 0 ? (<div ><h4 className={"font-medium mb-4 flex items-center gap-2"}><Check className={"h-4 w-4 text-green-500"} />
 通过的规则 (
{validationResult.value?.passedRules.length}
) </h4>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24"}>规则 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>规则名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32"}>规则类型</th></tr></thead>
<tbody >{(validationResult.value?.passedRules)?.map((rule) => (<tr className={"border-b last:border-0 hover:bg-muted/50"} key={rule.ruleId}><td className={"py-3 px-4 text-sm"}>{rule.ruleId}</td>
<td className={"py-3 px-4 text-sm"}>{rule.ruleName}</td>
<td className={"py-3 px-4 text-sm"}>{ruleTypeMap[rule.ruleType] || rule.ruleType}</td></tr>))}</tbody></table></div></div>) : null}
{validationResult.value?.failedRules.length > 0 ? (<hr className={"border-border"} />) : null}
{validationResult.value?.failedRules.length > 0 ? (<div ><h4 className={"font-medium mb-4 flex items-center gap-2"}><X className={"h-4 w-4 text-red-500"} />
 未通过的规则 (
{validationResult.value?.failedRules.length}
) </h4>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24"}>规则 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>规则名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-32"}>规则类型</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>失败原因</th></tr></thead>
<tbody >{(validationResult.value?.failedRules)?.map((rule) => (<tr className={"border-b last:border-0"} key={rule.ruleId}><td className={"py-3 px-4 text-sm"}>{rule.ruleId}</td>
<td className={"py-3 px-4 text-sm"}>{rule.ruleName}</td>
<td className={"py-3 px-4 text-sm"}>{ruleTypeMap[rule.ruleType] || rule.ruleType}</td>
<td className={"py-3 px-4"}>{(rule.failedConditions)?.map((condition, index) => (<div className={"mb-2 last:mb-0"} key={index}><div className={"flex items-start gap-2 p-2 bg-red-50 dark:bg-red-950 rounded text-sm"}><AlertCircle className={"h-4 w-4 text-red-500 flex-shrink-0 mt-0.5"} />
<div className={"flex flex-wrap gap-x-4 gap-y-1"}><span className={"font-medium"}>{condition.conditionType}</span>
<span className={"text-blue-500 font-medium"}>{condition.operator}</span>
<span className={"text-green-600"}>期望值：
{condition.expectedValue}</span>
<span className={"text-red-500"}>实际值：
{condition.actualValue}</span></div></div></div>))}</td></tr>))}</tbody></table></div></div>) : null}
{validationResult.value?.passed && validationResult.value?.passedRules.length === 0 ? (<div className={"py-8 text-center text-muted-foreground"}> 该类目下暂无准入规则 </div>) : null}</CardContent></Card>) : null}
<Dialog open={merchantDialogVisible.value} onOpenChange={(v) => { merchantDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >选择商家</DialogTitle></DialogHeader>
<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20"}>商家 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>商家名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28"}>联系人</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-36"}>联系电话</th></tr></thead>
<tbody >{(merchantsList.value)?.map((merchant) => (<tr className={"border-b last:border-0 hover:bg-muted/50 cursor-pointer"} key={merchant.id} onClick={(e) => { handleSelectMerchant(merchant) }}><td className={"py-3 px-4 text-sm"}>{merchant.id}</td>
<td className={"py-3 px-4 text-sm"}>{merchant.name}</td>
<td className={"py-3 px-4 text-sm"}>{merchant.contactPerson}</td>
<td className={"py-3 px-4 text-sm"}>{merchant.phone}</td></tr>))}</tbody></table></div></DialogContent></Dialog>
<Dialog open={categoryDialogVisible.value} onOpenChange={(v) => { categoryDialogVisible.value = v }}><DialogContent className={"max-w-[500px]"}><DialogHeader ><DialogTitle >选择类目</DialogTitle></DialogHeader>
<div className={"max-h-[400px] overflow-y-auto"}>{(categoryTree.value)?.map((node) => (<div key={node.id}><div className={"py-2 px-3 hover:bg-muted rounded cursor-pointer"} onClick={(e) => { handleSelectCategory(node) }}>{node.name}</div>
{node.children && node.children.length > 0 ? (<div className={"ml-4"}>{(node.children)?.map((child) => (<div className={"py-2 px-3 hover:bg-muted rounded cursor-pointer"} key={child.id} onClick={(e) => { handleSelectCategory(child) }}>{child.name}</div>))}</div>) : null}</div>))}</div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
