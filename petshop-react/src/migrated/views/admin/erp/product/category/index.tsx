// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/product/category/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, Search, Plus, Download, Folder, ChevronRight, Edit, Trash2, Upload, Eye, Save } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { getCategoryList, getCategoryTree, toggleCategoryStatus, deleteCategory, addCategory, updateCategory, importCategories, exportCategories, type CategoryData } from '@/api/admin/erp/productCategory'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const searchQuery = ref('')
const filterStatus = ref<string>('')
const selectedCategories = ref<number[]>([])
const categoryTree = ref<CategoryData[]>([])
const categoryList = ref<CategoryData[]>([])
const pagination = ref({ page: 1, pageSize: 10, total: 0 })
const expandedRows = ref<Set<number>>(new Set())

const dialogVisible = ref(false)
const dialogTitle = ref('')
const isEdit = ref(false)
const categoryForm = ref({
  id: 0,
  name: '',
  icon: '',
  sortOrder: 0,
  parentId: 0,
  status: 1,
  description: ''
})

const statusColor = (status: number) => {
  return status === 1 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
}

const statusText = (status: number) => {
  return status === 1 ? '启用' : '禁用'
}

const loadCategories = async () => {
  try {
    const result = await getCategoryList({
      name: searchQuery.value || undefined,
      status: filterStatus.value || undefined,
      page: pagination.value.page,
      pageSize: pagination.value.pageSize
    })
    categoryList.value = result.list
    pagination.value.total = result.total
  } catch (error) {
    toast.error('加载分类列表失败')
  }
}

const loadCategoryTree = async () => {
  try {
    categoryTree.value = await getCategoryTree()
  } catch (error) {
    toast.error('加载分类树失败')
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  loadCategories()
}

const toggleStatus = async (id: number) => {
  try {
    await toggleCategoryStatus(id)
    toast.success('状态更新成功')
    loadCategories()
  } catch (error) {
    toast.error('状态更新失败')
  }
}

const handleDelete = async (id: number) => {
  if (!confirm('确定要删除该分类吗？')) return
  try {
    await deleteCategory(id)
    toast.success('删除成功')
    loadCategories()
    loadCategoryTree()
  } catch (error) {
    toast.error('删除失败')
  }
}

const handleAdd = (parentId = 0) => {
  isEdit.value = false
  dialogTitle.value = parentId === 0 ? '添加分类' : '添加子分类'
  categoryForm.value = {
    id: 0,
    name: '',
    icon: '',
    sortOrder: 0,
    parentId,
    status: 1,
    description: ''
  }
  dialogVisible.value = true
}

const handleEdit = (category: CategoryData) => {
  isEdit.value = true
  dialogTitle.value = '编辑分类'
  categoryForm.value = { ...category }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!categoryForm.value.name) {
    toast.warning('请输入分类名称')
    return
  }
  try {
    if (isEdit.value) {
      await updateCategory(categoryForm.value.id, categoryForm.value)
    } else {
      await addCategory(categoryForm.value)
    }
    toast.success(isEdit.value ? '更新成功' : '添加成功')
    dialogVisible.value = false
    loadCategories()
    loadCategoryTree()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  }
}

const handleImport = async () => {
  const fileInput = document.createElement('input')
  fileInput.type = 'file'
  fileInput.accept = '.xlsx,.xls'
  fileInput.onchange = async (e: Event) => {
    const file = (e.target as HTMLInputElement).files?.[0]
    if (!file) return
    try {
      await importCategories(file)
      toast.success('导入成功')
      loadCategories()
      loadCategoryTree()
    } catch (error) {
      toast.error('导入失败')
    }
  }
  fileInput.click()
}

const handleExport = async () => {
  try {
    const blob = await exportCategories()
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = 'product_categories.xlsx'
    a.click()
    URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error) {
    toast.error('导出失败')
  }
}

const toggleExpand = (id: number) => {
  const newSet = new Set(expandedRows.value)
  if (newSet.has(id)) {
    newSet.delete(id)
  } else {
    newSet.add(id)
  }
  expandedRows.value = newSet
}

const batchEnable = async () => {
  if (selectedCategories.value.length === 0) {
    toast.warning('请选择要操作的分类')
    return
  }
  for (const id of selectedCategories.value) {
    await toggleCategoryStatus(id)
  }
  toast.success('批量启用成功')
  selectedCategories.value = []
  loadCategories()
}

const batchDisable = async () => {
  if (selectedCategories.value.length === 0) {
    toast.warning('请选择要操作的分类')
    return
  }
  for (const id of selectedCategories.value) {
    await toggleCategoryStatus(id)
  }
  toast.success('批量禁用成功')
  selectedCategories.value = []
  loadCategories()
}

onMounted(() => {
  loadCategories()
  loadCategoryTree()
})

    return { __jsx: () => (
<div className={"vs-hgthbh p-6 space-y-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between space-y-0 pb-2"}><div ><CardTitle className={"text-2xl font-bold"}>商品分类管理</CardTitle>
<p className={"text-sm text-muted-foreground mt-1"}>管理平台商品分类体系</p></div>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button></CardHeader></Card>
<div className={"grid grid-cols-1 md:grid-cols-4 gap-4"}><div className={"bg-white rounded-lg border p-4"}><div className={"flex items-center gap-3"}><div className={"p-3 bg-blue-100 rounded-lg"}><Folder className={"w-6 h-6 text-blue-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>分类总数</p>
<p className={"text-2xl font-bold"}>{pagination.value?.total}</p></div></div></div>
<div className={"bg-white rounded-lg border p-4"}><div className={"flex items-center gap-3"}><div className={"p-3 bg-green-100 rounded-lg"}><Folder className={"w-6 h-6 text-green-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>启用分类</p>
<p className={"text-2xl font-bold"}>{categoryList.value?.filter(c => c.status === 1).length}</p></div></div></div>
<div className={"bg-white rounded-lg border p-4"}><div className={"flex items-center gap-3"}><div className={"p-3 bg-red-100 rounded-lg"}><Folder className={"w-6 h-6 text-red-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>禁用分类</p>
<p className={"text-2xl font-bold"}>{categoryList.value?.filter(c => c.status === 0).length}</p></div></div></div>
<div className={"bg-white rounded-lg border p-4"}><div className={"flex items-center gap-3"}><div className={"p-3 bg-purple-100 rounded-lg"}><Folder className={"w-6 h-6 text-purple-600"} /></div>
<div ><p className={"text-sm text-muted-foreground"}>一级分类</p>
<p className={"text-2xl font-bold"}>{categoryTree.value?.length}</p></div></div></div></div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap gap-4 mb-6"}><Input className={"w-64"} value={searchQuery.value ?? ''} onChange={(e) => { searchQuery.value = e.target?.value ?? e }} placeholder={"搜索分类名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={filterStatus.value} onValueChange={(v) => { filterStatus.value = v }}><SelectTrigger className={"w-40"}><SelectValue placeholder={"全部状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={true}>全部状态</SelectItem>
<SelectItem value={"1"}>启用</SelectItem>
<SelectItem value={"0"}>禁用</SelectItem></SelectContent></Select>
<Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<div className={"ml-auto flex gap-2"}><Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 添加分类 </Button>
<Button variant={"outline"} onClick={handleImport}><Upload className={"w-4 h-4 mr-2"} />
 导入 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"w-4 h-4 mr-2"} />
 导出 </Button></div></div>
{selectedCategories.value?.length > 0 ? (<div className={"flex gap-2 mb-4"}><Button variant={"outline"} size={"sm"} onClick={batchEnable}>批量启用</Button>
<Button variant={"outline"} size={"sm"} onClick={batchDisable}>批量禁用</Button>
<span className={"text-sm text-muted-foreground ml-2"}> 已选择 
{selectedCategories.value?.length}
 项 </span></div>) : null}
<Table ><TableHeader ><TableRow ><TableHead className={"w-12"}><Checkbox  /></TableHead>
<TableHead >名称</TableHead>
<TableHead >图标</TableHead>
<TableHead >排序</TableHead>
<TableHead >状态</TableHead>
<TableHead >创建时间</TableHead>
<TableHead >操作</TableHead></TableRow></TableHeader>
<TableBody >{(categoryList.value)?.map((category) => (<><TableRow ><TableCell ><Checkbox checked={selectedCategories.value?.includes(category.id)} onCheckedChange={(e) => { (checked: boolean) => {
                      if (checked) selectedCategories.value?.push(category.id)
                      else selectedCategories.value = selectedCategories.value?.filter(id => id !== category.id)
                    } }} /></TableCell>
<TableCell ><div className={"flex items-center gap-2"}>{category.children && category.children.length > 0 ? (<button className={"p-1 hover:bg-gray-100 rounded"} onClick={(e) => { toggleExpand(category.id) }}><ChevronRight className={cn("", ['w-4 h-4 transition-transform', expandedRows.value?.has(category.id) ? 'rotate-90' : ''])} /></button>) : (<span className={"w-6"} />)}
null
 
{category.name}</div></TableCell>
<TableCell >{category.icon || '-'}</TableCell>
<TableCell >{category.sortOrder}</TableCell>
<TableCell ><Badge className={cn("", statusColor(category.status))}>{statusText(category.status)}</Badge></TableCell>
<TableCell >{new Date(category.createTime).toLocaleString('zh-CN')}</TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(category) }}><Edit className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { toggleStatus(category.id) }}>{category.status === 1 ? '禁用' : '启用'}</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(category.id) }}><Trash2 className={"w-4 h-4 text-red-600"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleAdd(category.id) }}><Plus className={"w-4 h-4"} /></Button></div></TableCell></TableRow>
<>{(category.children)?.map((child) => (<TableRow className={"bg-gray-50"} key={child.id}><TableCell ><Checkbox checked={selectedCategories.value?.includes(child.id)} onCheckedChange={(e) => { (checked: boolean) => {
                        if (checked) selectedCategories.value?.push(child.id)
                        else selectedCategories.value = selectedCategories.value?.filter(id => id !== child.id)
                      } }} /></TableCell>
<TableCell className={"pl-12"}>{child.name}</TableCell>
<TableCell >{child.icon || '-'}</TableCell>
<TableCell >{child.sortOrder}</TableCell>
<TableCell ><Badge className={cn("", statusColor(child.status))}>{statusText(child.status)}</Badge></TableCell>
<TableCell >{new Date(child.createTime).toLocaleString('zh-CN')}</TableCell>
<TableCell ><div className={"flex gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleEdit(child) }}><Edit className={"w-4 h-4"} /></Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { toggleStatus(child.id) }}>{child.status === 1 ? '禁用' : '启用'}</Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleDelete(child.id) }}><Trash2 className={"w-4 h-4 text-red-600"} /></Button></div></TableCell></TableRow>))}</></>))}</TableBody></Table>
<div className={"flex justify-end mt-4 gap-2"}><Button variant={"outline"} disabled={pagination.value?.page <= 1} onClick={(e) => { pagination.value.page--; loadCategories() }}> 上一页 </Button>
<span className={"px-3 py-2 text-sm"}> 第 
{pagination.value?.page}
 / 
{Math.ceil(pagination.value?.total / pagination.value?.pageSize)}
 页 </span>
<Button variant={"outline"} disabled={pagination.value?.page >= Math.ceil(pagination.value?.total / pagination.value?.pageSize)} onClick={(e) => { pagination.value.page++; loadCategories() }}> 下一页 </Button></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >{dialogTitle.value}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >分类名称</Label>
<Input value={categoryForm.value?.name ?? ''} onChange={(e) => { categoryForm.value.name = e.target?.value ?? e }} placeholder={"请输入分类名称"} /></div>
<div className={"space-y-2"}><Label >图标</Label>
<Input value={categoryForm.value?.icon ?? ''} onChange={(e) => { categoryForm.value.icon = e.target?.value ?? e }} placeholder={"请输入图标 class"} /></div>
<div className={"space-y-2"}><Label >排序</Label>
<Input value={categoryForm.value?.sortOrder ?? ''} onChange={(e) => { categoryForm.value.sortOrder = e.target?.value ?? e }} type={"number"} placeholder={"数值越小越靠前"} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<Select value={categoryForm.value?.status} onValueChange={(v) => { categoryForm.value.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={1}>启用</SelectItem>
<SelectItem value={0}>禁用</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >描述</Label>
<Input value={categoryForm.value?.description ?? ''} onChange={(e) => { categoryForm.value.description = e.target?.value ?? e }} placeholder={"请输入分类描述"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}><Save className={"w-4 h-4 mr-2"} />
 保存 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
