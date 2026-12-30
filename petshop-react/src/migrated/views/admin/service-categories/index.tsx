// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/service-categories/index.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Download, Upload, Expand, FolderMinus } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  getServiceCategoryTree,
  deleteServiceCategory,
  exportServiceCategories
} from '@/api/serviceCategory'
import { useRouter } from '@/migration/compat/router'
import CategoryTree from '@/migrated/views/admin/service-categories/tree'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const categoryTreeRef = ref<any>(null) /* 自动声明：模板 ref 未在 script 中定义 */









interface ServiceCategory {
  id: number
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
  hasChildren: boolean
  children?: ServiceCategory[]
}

const router = useRouter()
const loading = ref(false)
const categoryTree = ref<ServiceCategory[]>([])
const selectedCategories = ref<ServiceCategory[]>([])
const isExpandAll = ref(true)
const searchKeyword = ref('')

const loadCategoryTree = async () => {
  loading.value = true
  try {
    const data = await getServiceCategoryTree()
    categoryTree.value = data || []
  } catch (error: any) {
    toast.error(error.message || '加载类目树失败')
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

const handleToggleExpand = () => {
  isExpandAll.value = !isExpandAll.value
}

const handleAddRoot = () => {
  router.push({ path: '/admin/service-categories/edit' })
}

const handleEdit = (row: ServiceCategory) => {
  router.push({ path: '/admin/service-categories/edit', query: { id: row.id } })
}

const handleAddChild = (row: ServiceCategory) => {
  router.push({
    path: '/admin/service-categories/edit',
    query: { parentId: row.id, parentName: row.name }
  })
}

const handleDelete = async (row: ServiceCategory) => {
  if (row.hasChildren) {
    toast.warning('该类目下存在子类目，无法删除')
    return
  }

  if (!confirm(`确定要删除类目"${row.name}"吗？此操作不可恢复！`)) return

  try {
    await deleteServiceCategory(row.id)
    toast.success('删除成功')
    loadCategoryTree()
  } catch (error: any) {
    toast.error(error.message || '删除失败，请重试')
    console.error('Error deleting category:', error)
  }
}

const handleExport = async () => {
  try {
    const blob = await exportServiceCategories({})
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `服务类目_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败')
    console.error('Error exporting categories:', error)
  }
}

const handleImport = () => {
  router.push({ path: '/admin/service-categories/import' })
}

const handleNodeChange = () => {
  loadCategoryTree()
}

onMounted(() => {
  loadCategoryTree()
})

    return { __jsx: () => (
<div className={"vs-c0wa09 p-6 space-y-6"}><div className={"flex flex-wrap items-center justify-between gap-4"}><h2 className={"text-2xl font-bold"}>服务类目管理</h2>
<div className={"flex flex-wrap gap-2"}><Button onClick={handleAddRoot}><Plus className={"w-4 h-4 mr-2"} />
 添加根类目 </Button>
<Button variant={"outline"} onClick={handleImport}><Upload className={"w-4 h-4 mr-2"} />
 批量导入 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 批量导出 </Button></div></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 items-center"}><div className={"flex-1 min-w-[250px] max-w-[400px]"}><Input value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"请输入类目名称或编码"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button>
<Button variant={"outline"} onClick={handleToggleExpand}>{!isExpandAll.value ? (<Expand className={"w-4 h-4 mr-2"} />) : (<ElCompat __tag="Fold"></ElCompat>)}
null
 
{isExpandAll.value ? '折叠全部' : '展开全部'}</Button></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle >服务类目树</CardTitle></CardHeader>
<CardContent className={"pt-0"}><CategoryTree ref={__bindRef(categoryTreeRef)} data={categoryTree.value} loading={loading.value} expandAll={isExpandAll.value} onEdit={handleEdit} onAddChild={handleAddChild} onDelete={handleDelete} onNodeChange={handleNodeChange} /></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
