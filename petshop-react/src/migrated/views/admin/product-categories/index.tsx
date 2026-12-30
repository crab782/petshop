// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/product-categories/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  getProductCategories,
  deleteProductCategory,
  toggleProductCategory
} from '@/api/productCategory'
import { Plus, Edit, Trash2, Settings, Upload, Download, Search, RefreshCw } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Switch } from '@/components/ui/switch'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Category {
  id: number
  name: string
  icon: string
  sort: number
  status: boolean
  children?: Category[]
  productCount: number
  createdAt: string
}

const router = useRouter()
const loading = ref(false)
const categoryTree = ref<Category[]>([])
const searchKeyword = ref('')
const expandedKeys = ref<Set<number>>(new Set())

const loadCategoryTree = async () => {
  loading.value = true
  try {
    const data = await getProductCategories({ keyword: searchKeyword.value })
    categoryTree.value = data || []
    expandedKeys.value = new Set(data.map((c: Category) => c.id))
  } catch (error: any) {
    toast.error(error.message || '加载类目列表失败')
    console.error('Error loading category tree:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  loadCategoryTree()
}

const handleReset = () => {
  searchKeyword.value = ''
  loadCategoryTree()
}

const handleAdd = () => {
  router.push({ path: '/admin/product-categories/edit' })
}

const handleEdit = (row: Category) => {
  router.push({ path: '/admin/product-categories/edit', query: { id: row.id } })
}

const handleManageAttributes = (row: Category) => {
  router.push({ 
    path: '/admin/product-categories/attributes',
    query: { categoryId: row.id }
  })
}

const handleDelete = (row: Category) => {
  if (row.children && row.children.length > 0) {
    toast.warning('该类目下有子类目，无法删除')
    return
  }
  
  if (!confirm(`确定要删除类目"${row.name}"吗？此操作不可恢复！`)) return
  
  const deleteAction = async () => {
    try {
      await deleteProductCategory(row.id)
      toast.success('删除成功')
      loadCategoryTree()
    } catch (error: any) {
      toast.error(error.message || '删除失败，请重试')
      console.error('Error deleting category:', error)
    }
  }
  deleteAction()
}

const handleToggleStatus = async (row: Category) => {
  try {
    await toggleProductCategory(row.id)
    row.status = !row.status
    toast.success(row.status ? '启用成功' : '禁用成功')
  } catch (error: any) {
    toast.error(error.message || '操作失败，请重试')
    console.error('Error toggling category:', error)
  }
}

const handleImport = () => {
  router.push({ path: '/admin/product-categories/import' })
}

const handleExport = async () => {
  try {
    const response = await fetch('/api/admin/product-categories/export')
    const blob = await response.blob()
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '商品类目导出.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败，请重试')
    console.error('Error exporting categories:', error)
  }
}

const toggleExpand = (id: number) => {
  if (expandedKeys.value.has(id)) {
    expandedKeys.value.delete(id)
  } else {
    expandedKeys.value.add(id)
  }
}

const isExpanded = (id: number): boolean => {
  return expandedKeys.value.has(id)
}

onMounted(() => {
  loadCategoryTree()
})

    return { __jsx: () => (
<div className={"vs-l62yxp p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-xl font-semibold"}>商品类目管理</h2>
<div className={"flex gap-3"}><Button onClick={handleAdd}><Plus className={"h-4 w-4 mr-2"} />
 新建类目 </Button>
<Button variant={"outline"} onClick={handleImport}><Upload className={"h-4 w-4 mr-2"} />
 导入 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button></div></div>
<Card className={"mb-4"}><CardContent className={"pt-6"}><div className={"flex gap-4 items-end"}><div className={"space-y-1"}><label className={"text-sm text-muted-foreground"}>关键字搜索</label>
<Input className={"w-64"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"请输入类目名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardContent className={"pt-6"}>{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b"}><th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-20"}>类目 ID</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground"}>类目名称</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>商品数量</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-20"}>排序</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-24"}>状态</th>
<th className={"py-3 px-4 text-center text-sm font-medium text-muted-foreground w-40"}>创建时间</th>
<th className={"py-3 px-4 text-left text-sm font-medium text-muted-foreground w-64"}>操作</th></tr></thead>
<tbody >{(categoryTree.value)?.map((category) => (<><tr className={"border-b last:border-0 hover:bg-muted/50"}><td className={"py-3 px-4 text-sm"}>{category.id}</td>
<td className={"py-3 px-4"}><div className={"flex items-center gap-2"}>{category.children && category.children.length > 0 ? (<button className={"text-muted-foreground hover:text-foreground"} onClick={(e) => { toggleExpand(category.id) }}>{isExpanded(category.id) ? (<span >▼</span>) : (<span >▶</span>)}
null</button>) : (<span className={"w-4"} />)}
null
<span className={"font-medium"}>{category.name}</span></div></td>
<td className={"py-3 px-4 text-sm text-center"}>{category.productCount}</td>
<td className={"py-3 px-4 text-sm text-center"}>{category.sort}</td>
<td className={"py-3 px-4 text-center"}><Switch modelValue={category.status} onUpdate={(v) => { handleToggleStatus(category) }} /></td>
<td className={"py-3 px-4 text-sm text-center"}>{category.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(category) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleManageAttributes(category) }}><Settings className={"h-3 w-3 mr-1"} />
 属性 </Button>
<Button className={"text-destructive hover:text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(category) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></td></tr>
<>{(category.children)?.map((child) => (<tr className={"border-b last:border-0 hover:bg-muted/50 bg-muted/30"} key={child.id}><td className={"py-3 px-4 text-sm pl-8"}>{child.id}</td>
<td className={"py-3 px-4 pl-8"}><span className={"font-medium"}>└ 
{child.name}</span></td>
<td className={"py-3 px-4 text-sm text-center"}>{child.productCount}</td>
<td className={"py-3 px-4 text-sm text-center"}>{child.sort}</td>
<td className={"py-3 px-4 text-center"}><Switch modelValue={child.status} onUpdate={(v) => { handleToggleStatus(child) }} /></td>
<td className={"py-3 px-4 text-sm text-center"}>{child.createdAt}</td>
<td className={"py-3 px-4"}><div className={"flex gap-1"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(child) }}><Edit className={"h-3 w-3 mr-1"} />
 编辑 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleManageAttributes(child) }}><Settings className={"h-3 w-3 mr-1"} />
 属性 </Button>
<Button className={"text-destructive hover:text-destructive"} variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(child) }}><Trash2 className={"h-3 w-3 mr-1"} />
 删除 </Button></div></td></tr>))}</></>))}
{categoryTree.value?.length === 0 ? (<tr ><td className={"py-8 text-center text-muted-foreground"} colSpan={"7"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
