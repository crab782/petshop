// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/compliance/pet-identity/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Plus, Search, RefreshCw, CircleUser } from '@/migration/compat/icons'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import {
  getPetIdentityList,
  deletePetIdentity,
  generateArchive
} from '@/api/compliance/pet-identity'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
// 路由实例
const router = useRouter()

// 加载状态
const loading = ref(false)

// 搜索表单数据
const searchForm = reactive({
  name: '',
  type: '',
  gender: '',
  healthStatus: ''
})

// 分页数据
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 宠物列表数据
const petList = ref<any[]>([])

/**
 * 获取宠物类型标签颜色
 */
const getTypeVariant = (type: string): 'default' | 'warning' | 'secondary' => {
  const typeMap: Record<string, 'default' | 'warning' | 'secondary'> = {
    '猫': 'default',
    '狗': 'warning',
    '其他': 'secondary'
  }
  return typeMap[type] || 'default'
}

/**
 * 获取健康状态标签颜色
 */
const getHealthStatusVariant = (status: string): 'success' | 'destructive' | 'warning' => {
  const statusMap: Record<string, 'success' | 'destructive' | 'warning'> = {
    'healthy': 'success',
    'sick': 'destructive',
    'recovering': 'warning'
  }
  return statusMap[status] || 'default'
}

/**
 * 获取健康状态文本
 */
const getHealthStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': '健康',
    'sick': '患病',
    'recovering': '康复中'
  }
  return statusMap[status] || status
}

/**
 * 加载宠物列表数据
 */
const loadPetList = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getPetIdentityList(params)
    if (res.code === 0) {
      petList.value = res.data?.list || []
      pagination.total = res.data?.total || 0
    } else {
      toast.error(res.message || '获取宠物列表失败')
    }
  } catch (error) {
    console.error('获取宠物列表失败:', error)
    toast.error('获取宠物列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 搜索操作
 */
const handleSearch = () => {
  pagination.page = 1
  loadPetList()
}

/**
 * 重置操作
 */
const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.gender = ''
  searchForm.healthStatus = ''
  handleSearch()
}

/**
 * 分页大小改变
 */
const handleSizeChange = () => {
  pagination.page = 1
  loadPetList()
}

/**
 * 页码改变
 */
const handlePageChange = () => {
  loadPetList()
}

/**
 * 创建宠物身份
 */
const handleCreate = () => {
  router.push('/compliance/pet-identity/create')
}

/**
 * 查看详情
 */
const handleViewDetail = (row: any) => {
  router.push(`/compliance/pet-identity/detail?id=${row.id}`)
}

/**
 * 编辑宠物身份
 */
const handleEdit = (row: any) => {
  router.push(`/compliance/pet-identity/create?id=${row.id}`)
}

/**
 * 生成电子档案
 */
const handleGenerateArchive = async (row: any) => {
  try {
    const res = await generateArchive(row.id)
    if (res.code === 0) {
      toast.success('档案生成成功')
      router.push(`/compliance/pet-identity/archive?id=${row.id}`)
    } else {
      toast.error(res.message || '档案生成失败')
    }
  } catch (error) {
    console.error('档案生成失败:', error)
    toast.error('档案生成失败')
  }
}

/**
 * 删除宠物身份
 */
const handleDelete = (row: any) => {
  if (confirm(`确定要删除宠物"${row.name}"的身份信息吗？此操作不可恢复。`)) {
    deletePetIdentity(row.id).then(async (res) => {
      if (res.code === 0) {
        toast.success('删除成功')
        loadPetList()
      } else {
        toast.error(res.message || '删除失败')
      }
    }).catch((error) => {
      console.error('删除失败:', error)
      toast.error('删除失败')
    })
  }
}

// 组件挂载时加载数据
onMounted(() => {
  loadPetList()
})

    return { __jsx: () => (
<div className={"vs-n2nt2r p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-semibold text-foreground"}>宠物身份备案</h2>
<Button onClick={handleCreate}><Plus className={"w-4 h-4 mr-2"} />
 录入宠物身份 </Button></div>
<Card className={"mb-6"}><CardHeader ><div className={"flex flex-wrap gap-4 items-end"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>宠物名称</label>
<Input className={"w-[200px]"} value={searchForm.name ?? ''} onChange={(e) => { searchForm.name = e.target?.value ?? e }} placeholder={"请输入宠物名称"} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>宠物类型</label>
<Select value={searchForm.type} onValueChange={(v) => { searchForm.type = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"猫"}>猫</SelectItem>
<SelectItem value={"狗"}>狗</SelectItem>
<SelectItem value={"其他"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>性别</label>
<Select value={searchForm.gender} onValueChange={(v) => { searchForm.gender = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择性别"} /></SelectTrigger>
<SelectContent ><SelectItem value={"male"}>雄性</SelectItem>
<SelectItem value={"female"}>雌性</SelectItem></SelectContent></Select></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>健康状态</label>
<Select value={searchForm.healthStatus} onValueChange={(v) => { searchForm.healthStatus = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"healthy"}>健康</SelectItem>
<SelectItem value={"sick"}>患病</SelectItem>
<SelectItem value={"recovering"}>康复中</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button variant={"default"} onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div></CardHeader></Card>
<Card ><CardContent className={"p-0"}>{loading.value ? (<div className={"flex justify-center items-center py-12"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-primary"} /></div>) : (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b bg-muted/50"}><th className={"px-4 py-3 text-center text-sm font-medium w-[60px]"}>序号</th>
<th className={"px-4 py-3 text-center text-sm font-medium w-[80px]"}>头像</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[120px]"}>宠物名称</th>
<th className={"px-4 py-3 text-center text-sm font-medium w-[80px]"}>类型</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[120px]"}>品种</th>
<th className={"px-4 py-3 text-center text-sm font-medium w-[80px]"}>年龄</th>
<th className={"px-4 py-3 text-center text-sm font-medium w-[80px]"}>性别</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[100px]"}>颜色</th>
<th className={"px-4 py-3 text-center text-sm font-medium w-[80px]"}>体重</th>
<th className={"px-4 py-3 text-center text-sm font-medium w-[100px]"}>健康状态</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[150px]"}>芯片编码</th>
<th className={"px-4 py-3 text-left text-sm font-medium fixed right-0 bg-card w-[280px]"}>操作</th></tr></thead>
<tbody >{(petList.value)?.map((row, index) => (<tr className={"border-b hover:bg-muted/50"} key={row.id}><td className={"px-4 py-3 text-center text-sm"}>{(pagination.page - 1) * pagination.pageSize + index + 1}</td>
<td className={"px-4 py-3 text-center"}>{row.avatar ? (<img className={"w-[50px] h-[50px] rounded-full object-cover mx-auto"} src={row.avatar} />) : (<CircleUser className={"w-10 h-10 mx-auto text-muted-foreground"} />)}
null</td>
<td className={"px-4 py-3 text-sm"}>{row.name}</td>
<td className={"px-4 py-3 text-center"}><Badge variant={getTypeVariant(row.type)}>{row.type}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.breed}</td>
<td className={"px-4 py-3 text-center text-sm"}>{row.age}
岁</td>
<td className={"px-4 py-3 text-center"}><Badge variant={row.gender === 'male' ? 'default' : 'secondary'}>{row.gender === 'male' ? '公' : '母'}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.color}</td>
<td className={"px-4 py-3 text-center text-sm"}>{row.weight}
kg</td>
<td className={"px-4 py-3 text-center"}><Badge variant={getHealthStatusVariant(row.healthStatus)}>{getHealthStatusText(row.healthStatus)}</Badge></td>
<td className={"px-4 py-3 text-sm"}>{row.chipCode}</td>
<td className={"px-4 py-3"}><div className={"flex gap-2"}><Button className={"h-auto p-0"} variant={"link"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"h-auto p-0 text-blue-600"} variant={"link"} onClick={(e) => { handleEdit(row) }}>编辑</Button>
<Button className={"h-auto p-0 text-green-600"} variant={"link"} onClick={(e) => { handleGenerateArchive(row) }}>生成档案</Button>
<Button className={"h-auto p-0 text-red-600"} variant={"link"} onClick={(e) => { handleDelete(row) }}>删除</Button></div></td></tr>))}
{petList.value?.length === 0 ? (<tr ><td className={"px-4 py-12 text-center text-muted-foreground"} colSpan={"12"}>暂无数据</td></tr>) : null}</tbody></table></div>)}
null
{petList.value?.length > 0 ? (<div className={"flex justify-end items-center gap-4 p-4"}><span className={"text-sm text-muted-foreground"}>共 
{pagination.total}
 条</span>
<select className={"border rounded px-2 py-1 text-sm"} value={pagination.pageSize} onChange={handleSizeChange}><option value={10}>10条/页</option>
<option value={20}>20条/页</option>
<option value={50}>50条/页</option>
<option value={100}>100条/页</option></select>
<div className={"flex gap-1"}><button className={"px-3 py-1 border rounded text-sm disabled:opacity-50"} disabled={pagination.page <= 1} onClick={(e) => { pagination.page--; loadPetList() }}> 上一页 </button>
<span className={"px-3 py-1 text-sm"}>{pagination.page}
 / 
{Math.ceil(pagination.total / pagination.pageSize) || 1}</span>
<button className={"px-3 py-1 border rounded text-sm disabled:opacity-50"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.pageSize)} onClick={(e) => { pagination.page++; loadPetList() }}> 下一页 </button></div></div>) : null}</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
