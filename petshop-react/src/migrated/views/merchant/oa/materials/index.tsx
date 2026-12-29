// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/materials/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Download, Delete, Key, RefreshCw } from '@/migration/compat/icons'
import type { Material, MaterialQuery } from '@/api/oa'
import { getMaterials, deleteMaterial, updateMaterialPermission, downloadMaterial } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const $router = getRouter()
const router = getRouter()

const loading = ref(false)
const materialList = ref<Material[]>([])
const total = ref(0)

const queryParams = reactive<MaterialQuery>({
  page: 1,
  pageSize: 10,
  category: undefined,
  keyword: undefined
})

const categoryOptions = [
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'other', label: '其他' }
]

const permissionOptions = [
  { value: 'public', label: '公开' },
  { value: 'internal', label: '内部' },
  { value: 'private', label: '私有' }
]

const getMaterialList = async () => {
  loading.value = true
  try {
    const res = await getMaterials(queryParams)
    materialList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取资料列表失败:', error)
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.category = undefined
  queryParams.keyword = undefined
  getMaterialList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getMaterialList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMaterialList()
}

const viewDetail = (row: Material) => {
  router.push(`/merchant/oa/materials/detail?id=${row.id}`)
}

const handleDownload = async (row: Material) => {
  try {
    await downloadMaterial(row.id)
    toast.success('下载成功')
    getMaterialList()
  } catch (error) {
    console.error('下载失败:', error)
  }
}

const handleDelete = async (row: Material) => {
  if (!confirm('确定要删除该资料吗？')) return

  try {
    await deleteMaterial(row.id)
    toast.success('删除成功')
    getMaterialList()
  } catch (error: any) {
    console.error('删除资料失败:', error)
  }
}

const handlePermissionChange = async (row: Material, permission: string) => {
  try {
    await updateMaterialPermission(row.id, permission)
    toast.success('权限更新成功')
    row.permission = permission as any
  } catch (error) {
    console.error('更新权限失败:', error)
  }
}

const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

const getPermissionVariant = (permission: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const variantMap: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    public: 'default',
    internal: 'secondary',
    private: 'outline'
  }
  return variantMap[permission] || 'outline'
}

onMounted(() => {
  getMaterialList()
})

    return { __jsx: () => (
<div className={"vs-iezxbd p-6"}><Card className={"shadow-sm"}><CardHeader className={"flex flex-row items-center justify-between pb-4"}><CardTitle className={"text-xl"}>资料管理</CardTitle>
<Button variant={"default"} onClick={(e) => { $router.push('/merchant/oa/materials/upload') }}><Plus className={"w-4 h-4 mr-2"} />
 上传资料 </Button></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4 mb-6"}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium"}>资料分类</label>
<Select ><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent >{(categoryOptions)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Input className={"w-[200px]"} placeholder={"搜索资料标题"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (getMaterialList)(e) }} /></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={getMaterialList}><Search className={"w-4 h-4 mr-2"} />
 查询 </Button>
<Button variant={"outline"} onClick={resetQuery}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
<div className={"rounded-md border overflow-hidden"}><div className={"flex items-center justify-center h-40"}><div className={"text-muted-foreground"}>加载中...</div></div>
null</div>
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条记录，每页 
<Select ><SelectTrigger className={"w-[80px] mx-1"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
 条 </div>
<div className={"flex gap-2"}><Button variant={"outline"} size={"sm"} disabled={queryParams.page <= 1} onClick={(e) => { handlePageChange(queryParams.page - 1) }}> 上一页 </Button>
<span className={"flex items-center px-3 text-sm"}>{queryParams.page}
 / 
{Math.ceil(total.value / queryParams.pageSize) || 1}</span>
<Button variant={"outline"} size={"sm"} disabled={queryParams.page >= Math.ceil(total.value / queryParams.pageSize)} onClick={(e) => { handlePageChange(queryParams.page + 1) }}> 下一页 </Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
