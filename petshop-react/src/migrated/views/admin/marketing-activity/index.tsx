// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/marketing-activity/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { Search, RefreshCw, Plus, Edit, Trash2, Play, Square, BarChart3 } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import {
  getGroupBuyingActivities,
  getFlashSales,
  createGroupBuyingActivity,
  updateGroupBuyingActivity,
  deleteGroupBuyingActivity,
  startGroupBuying,
  endGroupBuying,
  createFlashSale,
  updateFlashSale,
  deleteFlashSale,
  startFlashSale,
  endFlashSale,
  type GroupBuyingActivity,
  type FlashSale
} from '@/api/platform-operations'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface Activity {
  id: number
  type: 'group' | 'flash'
  title: string
  description?: string
  productId?: number
  serviceName?: string
  groupSize?: number
  groupPrice?: number
  flashPrice?: number
  originalPrice: number
  stock?: number
  soldCount?: number
  participationCount?: number
  successfulGroups?: number
  startDate: string
  endDate: string
  status: 'pending' | 'active' | 'completed' | 'cancelled'
  createdAt: string
  updatedAt: string
}

const loading = ref(false)
const dialogVisible = ref(false)
const statsDialogVisible = ref(false)
const currentActivity = ref<Partial<Activity>>({})
const currentStats = ref<any>(null)

const searchForm = ref({
  keyword: '',
  status: ''
})

const pagination = ref({
  page: 1,
  size: 10,
  total: 0
})

const activityList = ref<Activity[]>([])
const activityType = ref<'group' | 'flash'>('group')

const fetchActivities = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.value.page,
      size: pagination.value.size,
      status: searchForm.value.status || undefined
    }
    
    let response
    if (activityType.value === 'group') {
      response = await getGroupBuyingActivities(params)
      if (response.data && response.data.data) {
        const data = response.data.data as any
        activityList.value = (data.data || []).map((item: GroupBuyingActivity) => ({
          id: item.id,
          type: 'group',
          title: item.title,
          description: item.description,
          productId: item.productId,
          serviceName: item.serviceName,
          groupSize: item.groupSize,
          groupPrice: item.groupPrice,
          originalPrice: item.originalPrice,
          participationCount: item.participationCount,
          successfulGroups: item.successfulGroups,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }))
        pagination.value.total = data.total || 0
      }
    } else {
      response = await getFlashSales(params)
      if (response.data && response.data.data) {
        const data = response.data.data as any
        activityList.value = (data.data || []).map((item: FlashSale) => ({
          id: item.id,
          type: 'flash',
          title: item.title,
          description: item.description,
          productId: item.productId,
          serviceName: item.serviceName,
          flashPrice: item.flashPrice,
          originalPrice: item.originalPrice,
          stock: item.stock,
          soldCount: item.soldCount,
          startDate: item.startDate,
          endDate: item.endDate,
          status: item.status,
          createdAt: item.createdAt,
          updatedAt: item.updatedAt
        }))
        pagination.value.total = data.total || 0
      }
    }
  } catch (error) {
    toast.error('获取活动列表失败')
    console.error('Error fetching activities:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.value.page = 1
  fetchActivities()
}

const handleReset = () => {
  searchForm.value.keyword = ''
  searchForm.value.status = ''
  pagination.value.page = 1
  fetchActivities()
}

const handleAdd = () => {
  currentActivity.value = {
    type: activityType.value,
    status: 'pending'
  }
  dialogVisible.value = true
}

const handleEdit = (row: Activity) => {
  currentActivity.value = { ...row }
  dialogVisible.value = true
}

const handleDelete = async (row: Activity) => {
  if (!confirm('确定要删除该活动吗？')) return
  try {
    if (row.type === 'group') {
      await deleteGroupBuyingActivity(row.id)
    } else {
      await deleteFlashSale(row.id)
    }
    toast.success('删除成功')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('删除失败')
    }
  }
}

const handleSubmit = async () => {
  try {
    const data: any = {
      title: currentActivity.value.title,
      description: currentActivity.value.description,
      originalPrice: Number(currentActivity.value.originalPrice),
      startDate: currentActivity.value.startDate,
      endDate: currentActivity.value.endDate,
      status: currentActivity.value.status
    }
    
    if (activityType.value === 'group') {
      data.groupSize = Number(currentActivity.value.groupSize)
      data.groupPrice = Number(currentActivity.value.groupPrice)
      if (currentActivity.value.id) {
        await updateGroupBuyingActivity(currentActivity.value.id, data)
      } else {
        await createGroupBuyingActivity(data)
      }
    } else {
      data.flashPrice = Number(currentActivity.value.flashPrice)
      data.stock = Number(currentActivity.value.stock || 0)
      if (currentActivity.value.id) {
        await updateFlashSale(currentActivity.value.id, data)
      } else {
        await createFlashSale(data)
      }
    }
    
    toast.success('保存成功')
    dialogVisible.value = false
    fetchActivities()
  } catch (error) {
    toast.error('保存失败')
    console.error('Error saving activity:', error)
  }
}

const handleStart = async (row: Activity) => {
  if (!confirm('确定要启动该活动吗？')) return
  try {
    if (row.type === 'group') {
      await startGroupBuying(row.id)
    } else {
      await startFlashSale(row.id)
    }
    toast.success('活动已启动')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('启动失败')
    }
  }
}

const handleEnd = async (row: Activity) => {
  if (!confirm('确定要结束该活动吗？')) return
  try {
    if (row.type === 'group') {
      await endGroupBuying(row.id)
    } else {
      await endFlashSale(row.id)
    }
    toast.success('活动已结束')
    fetchActivities()
  } catch (error: any) {
    if (error !== 'cancel') {
      toast.error('结束失败')
    }
  }
}

const handleViewStats = async (row: Activity) => {
  currentStats.value = row
  statsDialogVisible.value = true
}

const handlePageChange = (page: number) => {
  pagination.value.page = page
  fetchActivities()
}

const handleSizeChange = (size: number) => {
  pagination.value.size = size
  pagination.value.page = 1
  fetchActivities()
}

const getStatusBadgeClass = (status: string) => {
  const classMap: Record<string, string> = {
    pending: 'bg-gray-100 text-gray-800',
    active: 'bg-green-100 text-green-800',
    completed: 'bg-blue-100 text-blue-800',
    cancelled: 'bg-red-100 text-red-800'
  }
  return classMap[status] || 'bg-gray-100 text-gray-800'
}

const getStatusLabel = (status: string) => {
  const textMap: Record<string, string> = {
    pending: '未开始',
    active: '进行中',
    completed: '已结束',
    cancelled: '已取消'
  }
  return textMap[status] || status
}

const switchActivityType = () => {
  activityType.value = activityType.value === 'group' ? 'flash' : 'group'
  pagination.value.page = 1
  fetchActivities()
}

onMounted(() => {
  fetchActivities()
})

    return { __jsx: () => (
<div className={"vs-odtit5 p-6 space-y-6"}><nav className={"flex items-center space-x-2 text-sm text-gray-600"}><ElCompat __tag="RouterLink">首页</ElCompat>
<span >/</span>
<span >营销运营</span>
<span >/</span>
<span className={"text-gray-900 font-medium"}>营销活动管理</span></nav>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><div className={"flex items-center gap-4"}><CardTitle >营销活动管理</CardTitle>
<div className={"flex rounded-md overflow-hidden border"}><button onClick={switchActivityType} className={cn("", [
                  'px-3 py-1.5 text-sm transition-colors',
                  activityType.value === 'group'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                ])}> 拼团活动 </button>
<button onClick={switchActivityType} className={cn("", [
                  'px-3 py-1.5 text-sm transition-colors',
                  activityType.value === 'flash'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-50'
                ])}> 秒杀活动 </button></div></div>
<Button onClick={handleAdd}><Plus className={"w-4 h-4 mr-2"} />
 创建活动 </Button></div></CardHeader>
<CardContent ><div className={"flex flex-wrap items-end gap-4 mb-4"}><div className={"space-y-2"}><Label >活动名称</Label>
<div className={"relative"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<Input className={"pl-10 w-[200px]"} value={searchForm.value?.keyword ?? ''} onChange={(e) => { searchForm.value.keyword = e.target?.value ?? e }} placeholder={"请输入活动名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} /></div></div>
<div className={"space-y-2"}><Label >活动状态</Label>
<Select value={searchForm.value?.status} onValueChange={(v) => { searchForm.value.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"请选择状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>未开始</SelectItem>
<SelectItem value={"active"}>进行中</SelectItem>
<SelectItem value={"completed"}>已结束</SelectItem>
<SelectItem value={"cancelled"}>已取消</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button onClick={handleSearch}><Search className={"w-4 h-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RefreshCw className={"w-4 h-4 mr-2"} />
 重置 </Button></div></div>
{loading.value ? (<div className={"flex justify-center py-8"}><div className={"animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"} /></div>) : (<Table ><TableHeader ><TableRow ><TableHead className={"w-[80px]"}>活动 ID</TableHead>
<TableHead >活动名称</TableHead>
{activityType.value === 'group' ? (<TableHead className={"w-[200px]"}>价格信息</TableHead>) : null}
{activityType.value === 'group' ? (<TableHead className={"w-[150px]"}>成团信息</TableHead>) : null}
{activityType.value === 'flash' ? (<TableHead className={"w-[200px]"}>价格信息</TableHead>) : null}
{activityType.value === 'flash' ? (<TableHead className={"w-[150px]"}>库存销量</TableHead>) : null}
<TableHead className={"w-[160px]"}>开始时间</TableHead>
<TableHead className={"w-[160px]"}>结束时间</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[280px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(activityList.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.id}</TableCell>
<TableCell >{row.title}</TableCell>
<><TableCell ><div >原价：¥
{row.originalPrice}</div>
<div className={"text-red-600"}>拼团价：¥
{row.groupPrice}</div></TableCell>
<TableCell ><div >{row.groupSize}
人团</div>
<div >参与：
{row.participationCount}</div></TableCell></>
<><TableCell ><div >原价：¥
{row.originalPrice}</div>
<div className={"text-red-600"}>秒杀价：¥
{row.flashPrice}</div></TableCell>
<TableCell ><div >库存：
{row.stock}</div>
<div >已售：
{row.soldCount}</div></TableCell></>
<TableCell >{new Date(row.startDate).toLocaleString('zh-CN')}</TableCell>
<TableCell >{new Date(row.endDate).toLocaleString('zh-CN')}</TableCell>
<TableCell ><Badge className={cn("", getStatusBadgeClass(row.status))}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell className={"text-right space-x-2"}>{row.status === 'pending' ? (<Button size={"sm"} variant={"success"} onClick={(e) => { handleStart(row) }}><Play className={"w-4 h-4"} />
<span className={"ml-1"}>启动</span></Button>) : null}
{row.status === 'active' ? (<Button size={"sm"} variant={"warning"} onClick={(e) => { handleEnd(row) }}><Square className={"w-4 h-4"} />
<span className={"ml-1"}>结束</span></Button>) : null}
<Button size={"sm"} onClick={(e) => { handleEdit(row) }}><Edit className={"w-4 h-4"} />
<span className={"ml-1"}>编辑</span></Button>
<Button size={"sm"} onClick={(e) => { handleViewStats(row) }}><BarChart3 className={"w-4 h-4"} />
<span className={"ml-1"}>统计</span></Button>
<Button size={"sm"} variant={"destructive"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"w-4 h-4"} />
<span className={"ml-1"}>删除</span></Button></TableCell></TableRow>))}</TableBody></Table>)}
null
<div className={"flex items-center justify-between mt-4"}><div className={"text-sm text-gray-500"}> 共 
{pagination.value?.total}
 条记录 </div>
<div className={"flex items-center gap-4"}><Select modelValue={String(pagination.value?.size)} onValueChange={(v) => { handleSizeChange(Number(v)) }}><SelectTrigger className={"w-[100px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.value?.page === 1} onClick={(e) => { handlePageChange(pagination.value?.page - 1) }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.value?.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.value?.page * pagination.value?.size >= pagination.value?.total} onClick={(e) => { handlePageChange(pagination.value?.page + 1) }}> 下一页 </Button></div></div></div></CardContent></Card>
<Dialog open={dialogVisible.value} onOpenChange={(v) => { dialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >{currentActivity.value?.id ? '编辑活动' : '创建活动'}</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"space-y-2"}><Label >活动标题 
<span className={"text-red-500"}>*</span></Label>
<Input value={currentActivity.value?.title ?? ''} onChange={(e) => { currentActivity.value.title = e.target?.value ?? e }} placeholder={"请输入活动标题"} /></div>
<div className={"space-y-2"}><Label >活动描述</Label>
<textarea className={"w-full min-h-[80px] p-2 border rounded-md resize-none"} value={currentActivity.value?.description ?? ''} onChange={(e) => { currentActivity.value.description = e.target.value }} rows={"3"} placeholder={"请输入活动描述"} /></div>
<div className={"space-y-2"}><Label >原价 
<span className={"text-red-500"}>*</span></Label>
<Input value={currentActivity.value?.originalPrice ?? ''} onChange={(e) => { currentActivity.value.originalPrice = e.target?.value ?? e }} type={"number"} min={0} step={0.01} /></div>
<><div className={"space-y-2"}><Label >拼团价格 
<span className={"text-red-500"}>*</span></Label>
<Input value={currentActivity.value?.groupPrice ?? ''} onChange={(e) => { currentActivity.value.groupPrice = e.target?.value ?? e }} type={"number"} min={0} step={0.01} /></div>
<div className={"space-y-2"}><Label >成团人数 
<span className={"text-red-500"}>*</span></Label>
<Input value={currentActivity.value?.groupSize ?? ''} onChange={(e) => { currentActivity.value.groupSize = e.target?.value ?? e }} type={"number"} min={2} /></div></>
<><div className={"space-y-2"}><Label >秒杀价格 
<span className={"text-red-500"}>*</span></Label>
<Input value={currentActivity.value?.flashPrice ?? ''} onChange={(e) => { currentActivity.value.flashPrice = e.target?.value ?? e }} type={"number"} min={0} step={0.01} /></div>
<div className={"space-y-2"}><Label >库存数量 
<span className={"text-red-500"}>*</span></Label>
<Input value={currentActivity.value?.stock ?? ''} onChange={(e) => { currentActivity.value.stock = e.target?.value ?? e }} type={"number"} min={0} /></div></>
<div className={"space-y-2"}><Label >开始时间 
<span className={"text-red-500"}>*</span></Label>
<input className={"w-full p-2 border rounded-md"} type={"datetime-local"} value={currentActivity.value?.startDate ?? ''} onChange={(e) => { currentActivity.value.startDate = e.target.value }} /></div>
<div className={"space-y-2"}><Label >结束时间 
<span className={"text-red-500"}>*</span></Label>
<input className={"w-full p-2 border rounded-md"} type={"datetime-local"} value={currentActivity.value?.endDate ?? ''} onChange={(e) => { currentActivity.value.endDate = e.target.value }} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmit}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={statsDialogVisible.value} onOpenChange={(v) => { statsDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >活动效果统计</DialogTitle></DialogHeader>
{currentStats.value ? (<div className={"py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>活动名称</span>
<p className={"font-medium"}>{currentStats.value?.title}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>活动状态</span>
<p ><Badge className={cn("", getStatusBadgeClass(currentStats.value?.status))}>{getStatusLabel(currentStats.value?.status)}</Badge></p></div>
<><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>参与人数</span>
<p className={"font-medium"}>{currentStats.value?.participationCount || 0}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>成团数量</span>
<p className={"font-medium"}>{currentStats.value?.successfulGroups || 0}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>拼团价格</span>
<p className={"font-medium"}>¥
{currentStats.value?.groupPrice}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>成团人数</span>
<p className={"font-medium"}>{currentStats.value?.groupSize}
人</p></div></>
<><div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>库存数量</span>
<p className={"font-medium"}>{currentStats.value?.stock || 0}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>已售数量</span>
<p className={"font-medium"}>{currentStats.value?.soldCount || 0}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>秒杀价格</span>
<p className={"font-medium"}>¥
{currentStats.value?.flashPrice}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>原价</span>
<p className={"font-medium"}>¥
{currentStats.value?.originalPrice}</p></div></>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>开始时间</span>
<p className={"font-medium"}>{new Date(currentStats.value?.startDate).toLocaleString('zh-CN')}</p></div>
<div className={"p-3 bg-gray-50 rounded"}><span className={"text-sm text-gray-500"}>结束时间</span>
<p className={"font-medium"}>{new Date(currentStats.value?.endDate).toLocaleString('zh-CN')}</p></div></div></div>) : null}
<DialogFooter ><Button onClick={(e) => { statsDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
