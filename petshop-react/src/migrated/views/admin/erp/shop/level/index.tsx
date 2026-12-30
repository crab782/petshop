// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/erp/shop/level/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { DynamicComponent, RouterLinkCompat } from '@/migration/compat/jsx'
import { cn } from '@/lib/utils'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { getShopLevelList, getShopLevelStatistics, updateShopLevel, type ShopLevel } from '@/api/erp/shop-level'
import { Medal, Search, RotateCcw, RefreshCw, Star, Gem, Trophy, Layers, Store } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { Label } from '@/components/ui/label'
import { cn } from '@/lib/utils'
import './index.migrated.css'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'ShopLevel'
})

















const loading = ref(false)
const levels = ref<ShopLevel[]>([])
const statistics = ref<any>({})
const detailDialogVisible = ref(false)
const adjustDialogVisible = ref(false)
const benefitsDialogVisible = ref(false)
const selectedLevel = ref<ShopLevel | null>(null)
const searchKeyword = ref('')
const selectedRows = ref<ShopLevel[]>([])
const currentPage = ref(1)
const pageSize = ref(10)
const total = ref(0)

// 状态筛选
const statusFilter = ref('')

// 统计数据
const statsCards = ref([
  { title: '总等级数', value: 0, icon: Layers, iconColor: 'text-blue-500', bgColor: 'bg-blue-50' },
  { title: '普通店铺', value: 0, icon: Store, iconColor: 'text-gray-500', bgColor: 'bg-gray-50' },
  { title: '优质店铺', value: 0, icon: Star, iconColor: 'text-amber-500', bgColor: 'bg-amber-50' },
  { title: '金牌店铺', value: 0, icon: Trophy, iconColor: 'text-yellow-600', bgColor: 'bg-yellow-50' },
  { title: '钻石店铺', value: 0, icon: Gem, iconColor: 'text-cyan-600', bgColor: 'bg-cyan-50' }
])

const fetchLevelList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: currentPage.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value
    }
    
    if (statusFilter.value) {
      params.status = statusFilter.value
    }
    
    const res = await getShopLevelList(params)
    levels.value = res.data || []
    total.value = res.total || 0
  } catch {
    toast.error('获取店铺等级列表失败')
  } finally {
    loading.value = false
  }
}

const fetchStatistics = async () => {
  try {
    const res = await getShopLevelStatistics()
    statistics.value = res.data || {}
    updateStatsCards()
  } catch (error) {
    console.error('获取统计数据失败:', error)
  }
}

const updateStatsCards = () => {
  if (statistics.value) {
    statsCards.value[0].value = statistics.value.total || 0
    statsCards.value[1].value = statistics.value.normal || 0
    statsCards.value[2].value = statistics.value.quality || 0
    statsCards.value[3].value = statistics.value.gold || 0
    statsCards.value[4].value = statistics.value.diamond || 0
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchLevelList()
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  currentPage.value = 1
  fetchLevelList()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchLevelList()
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  fetchLevelList()
}

const handleSelectionChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const rowId = target.value
  const row = levels.value.find(l => l.id.toString() === rowId)
  if (row && target.checked) {
    if (!selectedRows.value.find(r => r.id === row.id)) {
      selectedRows.value.push(row)
    }
  } else if (row) {
    selectedRows.value = selectedRows.value.filter(r => r.id !== row.id)
  }
}

const handleViewDetail = (row: ShopLevel) => {
  selectedLevel.value = row
  detailDialogVisible.value = true
}

const handleAdjustLevel = (row: ShopLevel) => {
  selectedLevel.value = row
  adjustDialogVisible.value = true
}

const handleViewBenefits = (row: ShopLevel) => {
  selectedLevel.value = row
  benefitsDialogVisible.value = true
}

const handleSaveAdjustment = async () => {
  if (!selectedLevel.value) return
  try {
    await updateShopLevel(selectedLevel.value.id, selectedLevel.value)
    toast.success('等级调整成功')
    adjustDialogVisible.value = false
    fetchLevelList()
    fetchStatistics()
  } catch {
    toast.error('操作失败')
  }
}

// 状态标签颜色
const getStatusVariant = (status: string): Badge['variant'] => {
  switch (status) {
    case 'enabled':
      return 'success'
    case 'disabled':
      return 'secondary'
    default:
      return 'secondary'
  }
}

// 状态文本转换
const getStatusText = (status: string) => {
  switch (status) {
    case 'enabled':
      return '启用'
    case 'disabled':
      return '禁用'
    default:
      return status
  }
}

// 等级徽章样式
const getLevelBadgeClass = (levelCode: string) => {
  switch (levelCode) {
    case 'normal':
      return 'bg-gray-100 text-gray-700'
    case 'quality':
      return 'bg-amber-100 text-amber-700'
    case 'gold':
      return 'bg-yellow-100 text-yellow-700'
    case 'diamond':
      return 'bg-cyan-100 text-cyan-700'
    default:
      return 'bg-gray-100 text-gray-700'
  }
}

// 等级文本
const getLevelText = (levelCode: string) => {
  switch (levelCode) {
    case 'normal':
      return '普通'
    case 'quality':
      return '优质'
    case 'gold':
      return '金牌'
    case 'diamond':
      return '钻石'
    default:
      return levelCode
  }
}

onMounted(() => {
  fetchLevelList()
  fetchStatistics()
})

    return { __jsx: () => (
<div className={"vs-58ghiy level-page p-6 space-y-6"}><div className={"flex items-center space-x-2 text-sm text-muted-foreground"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin"}>首页</RouterLinkCompat>
<span >/</span>
<span >店铺管理</span>
<span >/</span>
<span className={"text-foreground font-medium"}>店铺等级</span></div>
<div className={"grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5"}>{(statsCards.value)?.map((stat, index) => (<Card key={index}><CardContent className={"pt-6"}><div className={"flex items-center gap-4"}><div className={cn("", cn('w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0', stat.bgColor))}><DynamicComponent is={stat.icon} className={cn("", cn('h-7 w-7', stat.iconColor))} /></div>
<div className={"flex-1"}><div className={"text-2xl font-bold"}>{stat.value}</div>
<div className={"text-sm text-muted-foreground"}>{stat.title}</div></div></div></CardContent></Card>))}</div>
<Card ><CardContent className={"pt-6"}><div className={"flex flex-wrap items-center gap-3"}><Input className={"max-w-[300px]"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索等级名称"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleSearch)(e) }} />
<Select value={statusFilter.value} onValueChange={(v) => { statusFilter.value = v }}><SelectTrigger className={"max-w-[120px]"}><SelectValue placeholder={"状态"} /></SelectTrigger>
<SelectContent ><SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-2"}><Button onClick={handleSearch}><Search className={"h-4 w-4 mr-2"} />
 搜索 </Button>
<Button variant={"outline"} onClick={handleReset}><RotateCcw className={"h-4 w-4 mr-2"} />
 重置 </Button></div></div></CardContent></Card>
<Card ><CardHeader ><div className={"flex items-center justify-between"}><CardTitle >店铺等级列表</CardTitle>
<Button onClick={fetchLevelList} loading={loading.value}><RefreshCw className={"h-4 w-4 mr-2"} />
 刷新列表 </Button></div></CardHeader>
<CardContent ><Table ><TableHeader ><TableRow ><TableHead className={"w-[50px]"}>选择</TableHead>
<TableHead className={"w-[80px]"}>等级 ID</TableHead>
<TableHead >等级名称</TableHead>
<TableHead className={"w-[120px]"}>等级代码</TableHead>
<TableHead className={"w-[100px]"}>最低评分</TableHead>
<TableHead className={"w-[120px]"}>最低交易额</TableHead>
<TableHead className={"w-[100px]"}>最低订单数</TableHead>
<TableHead className={"w-[80px]"}>排序</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[220px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(levels.value)?.map((level) => (<TableRow key={level.id}><TableCell ><input className={"h-4 w-4 rounded border-gray-300"} type={"checkbox"} value={level.id} onChange={handleSelectionChange} /></TableCell>
<TableCell className={"font-mono text-sm"}>{level.id}</TableCell>
<TableCell >{level.levelName}</TableCell>
<TableCell ><span className={cn("", ['inline-block px-3 py-1 rounded-full text-xs font-medium', getLevelBadgeClass(level.levelCode)])}>{getLevelText(level.levelCode)}</span></TableCell>
<TableCell >{level.minScore}</TableCell>
<TableCell >¥
{level.minTransactionAmount}</TableCell>
<TableCell >{level.minOrderCount}</TableCell>
<TableCell >{level.sortOrder}</TableCell>
<TableCell ><Badge variant={getStatusVariant(level.status)}>{getStatusText(level.status)}</Badge></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleAdjustLevel(level) }}><Medal className={"h-4 w-4 mr-1"} />
 调整等级 </Button>
<Button variant={"ghost"} size={"sm"} onClick={(e) => { handleViewBenefits(level) }}> 查看权益 </Button></div></TableCell></TableRow>))}</TableBody></Table>
{!loading.value && levels.value?.length === 0 ? (<div className={"flex items-center justify-center py-10"}><p className={"text-muted-foreground"}>暂无店铺等级记录</p></div>) : null}
{total.value > 0 ? (<div className={"flex items-center justify-end gap-2 mt-4"}><div className={"text-sm text-muted-foreground"}> 共 
{total.value}
 条 </div>
<Select value={pageSize.value} onValueChange={(v) => { pageSize.value = v }} onValueChange={(v) => { handleSizeChange }}><SelectTrigger className={"w-[80px]"}><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"10"}>10</SelectItem>
<SelectItem value={"20"}>20</SelectItem>
<SelectItem value={"50"}>50</SelectItem>
<SelectItem value={"100"}>100</SelectItem></SelectContent></Select>
<div className={"flex items-center gap-1"}><Button variant={"outline"} size={"sm"} disabled={currentPage.value === 1} onClick={(e) => { handlePageChange(currentPage.value - 1) }}> 上一页 </Button>
<span className={"text-sm px-2"}>{currentPage.value}
 / 
{Math.ceil(total.value / pageSize.value)}</span>
<Button variant={"outline"} size={"sm"} disabled={currentPage.value >= Math.ceil(total.value / pageSize.value)} onClick={(e) => { handlePageChange(currentPage.value + 1) }}> 下一页 </Button></div></div>) : null}</CardContent></Card>
<Dialog open={detailDialogVisible.value} onOpenChange={(v) => { detailDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >等级详情</DialogTitle>
<DialogDescription >查看店铺等级的详细信息</DialogDescription></DialogHeader>
{selectedLevel.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >等级 ID</Label>
<div className={"text-sm font-mono"}>{selectedLevel.value?.id}</div></div>
<div className={"space-y-1"}><Label >等级名称</Label>
<div className={"text-sm"}>{selectedLevel.value?.levelName}</div></div>
<div className={"space-y-1"}><Label >等级代码</Label>
<div className={"text-sm"}>{selectedLevel.value?.levelCode}</div></div>
<div className={"space-y-1"}><Label >最低评分</Label>
<div className={"text-sm"}>{selectedLevel.value?.minScore}</div></div>
<div className={"space-y-1"}><Label >最低交易额</Label>
<div className={"text-sm"}>¥
{selectedLevel.value?.minTransactionAmount}</div></div>
<div className={"space-y-1"}><Label >最低订单数</Label>
<div className={"text-sm"}>{selectedLevel.value?.minOrderCount}</div></div>
<div className={"space-y-1"}><Label >状态</Label>
<Badge variant={getStatusVariant(selectedLevel.value?.status)}>{getStatusText(selectedLevel.value?.status)}</Badge></div>
<div className={"space-y-1"}><Label >排序</Label>
<div className={"text-sm"}>{selectedLevel.value?.sortOrder}</div></div>
<div className={"col-span-2 space-y-1"}><Label >描述</Label>
<div className={"text-sm"}>{selectedLevel.value?.description || '-'}</div></div></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={adjustDialogVisible.value} onOpenChange={(v) => { adjustDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >调整等级</DialogTitle>
<DialogDescription >修改店铺等级的参数配置</DialogDescription></DialogHeader>
{selectedLevel.value ? (<div className={"space-y-4"}><div className={"space-y-2"}><Label htmlFor={"levelName"}>等级名称</Label>
<Input id={"levelName"} value={selectedLevel.value?.levelName ?? ''} onChange={(e) => { selectedLevel.value.levelName = e.target?.value ?? e }} /></div>
<div className={"space-y-2"}><Label htmlFor={"minScore"}>最低评分</Label>
<Input id={"minScore"} value={selectedLevel.value?.minScore ?? ''} onChange={(e) => { selectedLevel.value.minScore = e.target?.value ?? e }} type={"number"} min={"0"} max={"100"} /></div>
<div className={"space-y-2"}><Label htmlFor={"minTransactionAmount"}>最低交易额</Label>
<Input id={"minTransactionAmount"} value={selectedLevel.value?.minTransactionAmount ?? ''} onChange={(e) => { selectedLevel.value.minTransactionAmount = e.target?.value ?? e }} type={"number"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"minOrderCount"}>最低订单数</Label>
<Input id={"minOrderCount"} value={selectedLevel.value?.minOrderCount ?? ''} onChange={(e) => { selectedLevel.value.minOrderCount = e.target?.value ?? e }} type={"number"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"sortOrder"}>排序</Label>
<Input id={"sortOrder"} value={selectedLevel.value?.sortOrder ?? ''} onChange={(e) => { selectedLevel.value.sortOrder = e.target?.value ?? e }} type={"number"} min={"0"} /></div>
<div className={"space-y-2"}><Label htmlFor={"status"}>状态</Label>
<Select value={selectedLevel.value?.status} onValueChange={(v) => { selectedLevel.value.status = v }}><SelectTrigger ><SelectValue  /></SelectTrigger>
<SelectContent ><SelectItem value={"enabled"}>启用</SelectItem>
<SelectItem value={"disabled"}>禁用</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label htmlFor={"description"}>描述</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm"} id={"description"} value={selectedLevel.value?.description ?? ''} onChange={(e) => { selectedLevel.value.description = e.target.value }} /></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { adjustDialogVisible.value = false }}>取消</Button>
<Button loading={loading.value} onClick={handleSaveAdjustment}> 保存 </Button></DialogFooter></DialogContent></Dialog>
<Dialog open={benefitsDialogVisible.value} onOpenChange={(v) => { benefitsDialogVisible.value = v }}><DialogContent className={"max-w-[700px]"}><DialogHeader ><DialogTitle >等级权益</DialogTitle>
<DialogDescription >查看该等级享有的权益和特权</DialogDescription></DialogHeader>
{selectedLevel.value ? (<div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label >等级名称</Label>
<div className={"text-sm"}>{selectedLevel.value?.levelName}</div></div>
<div className={"space-y-1"}><Label >等级描述</Label>
<div className={"text-sm"}>{selectedLevel.value?.description || '-'}</div></div></div>
<div className={"space-y-2"}><Label >平台权益</Label>
<div className={"flex flex-wrap gap-2"}>{(selectedLevel.value?.benefits)?.map((benefit, index) => (<Badge key={index} variant={"success"}>{benefit}</Badge>))}
{!selectedLevel.value.benefits || selectedLevel.value?.benefits.length === 0 ? (<span className={"text-sm text-muted-foreground"}> 暂无权益 </span>) : null}</div></div>
<div className={"space-y-2"}><Label >特权说明</Label>
<div className={"flex flex-wrap gap-2"}>{(selectedLevel.value?.privileges)?.map((privilege, index) => (<Badge key={index} variant={"warning"}>{privilege}</Badge>))}
{!selectedLevel.value.privileges || selectedLevel.value?.privileges.length === 0 ? (<span className={"text-sm text-muted-foreground"}> 暂无特权 </span>) : null}</div></div></div>) : null}
<DialogFooter ><Button variant={"outline"} onClick={(e) => { benefitsDialogVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
