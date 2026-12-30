// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-categories/attributes.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, watch } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  getCategoryAttributes,
  deleteCategoryAttribute,
  toggleCategoryAttribute
} from '@/api/productCategory'
import { getProductCategories } from '@/api/productCategory'
import { ArrowLeft, Plus, Edit, Trash2, Search, RefreshCw } from '@/migration/compat/icons'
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

export const Attributes = AttributesPage
export default function AttributesPage() {
  const __vm = useCompatSetup(() => {
interface CategoryAttribute {
  id: number
  name: string
  categoryId: number
  categoryName: string
  type: string
  required: boolean
  searchable: boolean
  sortable: boolean
  filterable: boolean
  valueCount: number
  sort: number
  status: boolean
  createdAt: string
}

interface Category {
  id: number
  name: string
  children?: Category[]
}

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const attributesList = ref<CategoryAttribute[]>([])
const categoryTree = ref<Category[]>([])
const selectedCategoryId = ref<number | null>(null)
const searchKeyword = ref('')
const selectedType = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const attributeTypeMap: Record<string, string> = {
  text: '文本',
  number: '数字',
  select: '单选',
  multi_select: '多选',
  date: '日期',
  datetime: '日期时间',
  boolean: '布尔值',
  color: '颜色',
  image: '图片'
}

const loadCategoryTree = async () => {
  try {
    const data = await getProductCategories()
    categoryTree.value = data || []
  } catch (error: any) {
    console.error('Error loading category tree:', error)
  }
}

const loadAttributesList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      categoryId: selectedCategoryId.value || undefined,
      type: selectedType.value || undefined
    }
    
    const data = await getCategoryAttributes(params)
    attributesList.value = data.records || []
    total.value = data.total || 0
  } catch (error: any) {
    toast.error(error.message || '加载属性列表失败')
    console.error('Error loading attributes list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadAttributesList()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedType.value = ''
  page.value = 1
  loadAttributesList()
}

const handleBack = () => {
  router.push({ path: '/admin/product-categories' })
}

const handleAdd = () => {
  if (!selectedCategoryId.value) {
    toast.warning('请先选择类目')
    return
  }
  const category = findCategory(categoryTree.value, selectedCategoryId.value)
  router.push({ 
    path: '/admin/product-categories/attribute-edit',
    query: { 
      categoryId: selectedCategoryId.value,
      categoryName: category?.name
    }
  })
}

const findCategory = (categories: Category[], id: number): Category | null => {
  for (const cat of categories) {
    if (cat.id === id) return cat
    if (cat.children) {
      const found = findCategory(cat.children, id)
      if (found) return found
    }
  }
  return null
}

const handleEdit = (row: CategoryAttribute) => {
  router.push({ 
    path: '/admin/product-categories/attribute-edit',
    query: { id: row.id }
  })
}

const handleDelete = (row: CategoryAttribute) => {
  if (!confirm(`确定要删除属性"${row.name}"吗？此操作不可恢复！`)) return
  
  const deleteAction = async () => {
    try {
      await deleteCategoryAttribute(row.id)
      toast.success('删除成功')
      loadAttributesList()
    } catch (error: any) {
      toast.error(error.message || '删除失败，请重试')
      console.error('Error deleting attribute:', error)
    }
  }
  deleteAction()
}

const handleToggleStatus = async (row: CategoryAttribute) => {
  try {
    await toggleCategoryAttribute(row.id)
    row.status = !row.status
    toast.success(row.status ? '启用成功' : '禁用成功')
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error toggling attribute:', error)
  }
}

const handleCategoryChange = () => {
  page.value = 1
  loadAttributesList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadAttributesList()
}

const handleCurrentChange = (currentPage: number) => {
  page.value = currentPage
  loadAttributesList()
}

watch(() => route.query.categoryId, (newVal) => {
  if (newVal) {
    selectedCategoryId.value = Number(newVal)
    loadAttributesList()
  }
}, { immediate: true })

onMounted(() => {
  loadCategoryTree()
  if (route.query.categoryId) {
    selectedCategoryId.value = Number(route.query.categoryId)
  }
  loadAttributesList()
})

    return { __jsx: () => (
<div className={"vs-x0qtno p-6"}><div className={"flex justify-between items-center mb-6"}><div className={"flex items-center gap-4"}><Button variant={"ghost"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<h2 className={"text-xl font-semibold"}>类目属性管理</h2></div>
<Button onClick={handleAdd} disabled={!selectedCategoryId.value}><Plus className={"h-4 w-4 mr-2"} />
 新建属性 </Button></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>选择类目</label>
<Select value={selectedCategoryId.value} onValueChange={(v) => { selectedCategoryId.value = v }} onValueChange={(v) => { handleCategoryChange }}><SelectTrigger className={"w-48"}><SelectValue placeholder={"请选择类目"} /></SelectTrigger>
<SelectContent >{(categoryTree.value)?.map((category) => (<SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>))}</SelectContent></Select></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>关键字搜索</label>
<Input className={"w-48"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"请输入属性名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>属性类型</label>
<Select value={selectedType.value} onValueChange={(v) => { selectedType.value = v }}><SelectTrigger className={"w-32"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent >{(attributeTypeMap)?.map((label, value) => (<SelectItem key={value} value={value}>{label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20"}>属性 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>属性名称</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-28"}>所属类目</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-24"}>属性类型</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>必填</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>可搜索</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>可筛选</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>状态</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>排序</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-40"}>操作</th></tr></thead>
<tbody >{(attributesList.value)?.map((row) => (<tr className={"border-b last:border-0 hover:bg-muted/50"} key={row.id}><td className={"py-3 px-4 text-sm"}>{row.id}</td>
<td className={"py-3 px-4 text-sm font-medium"}>{row.name}</td>
<td className={"py-3 px-4 text-sm"}>{row.categoryName}</td>
<td className={"py-3 px-4"}><Badge variant={"secondary"}>{attributeTypeMap[row.type] || row.type}</Badge></td>
<td className={"py-3 px-4 text-center"}><Badge variant={row.required ? 'default' : 'secondary'}>{row.required ? '是' : '否'}</Badge></td>
<td className={"py-3 px-4 text-center"}><Badge variant={row.searchable ? 'success' : 'secondary'}>{row.searchable ? '是' : '否'}</Badge></td>
<td className={"py-3 px-4 text-center"}><Badge variant={row.filterable ? 'success' : 'secondary'}>{row.filterable ? '是' : '否'}</Badge></td>
<td className={"py-3 px-4 text-center"}><Switch modelValue={row.status} onUpdate={(v) => { handleToggleStatus(row) }} /></td>
<td className={"py-3 px-4 text-sm text-center"}>{row.sort}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
<Button className={"text-destructive hover:text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></td></tr>))}
{attributesList.value?.length === 0 ? (<tr ><td className={"py-8 text-center text-muted-foreground"} colSpan={"10"}>{selectedCategoryId.value ? '暂无数据' : '请先选择类目'}</td></tr>) : null}</tbody></table></div>)}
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
