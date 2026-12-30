// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/content/shop-content/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { contentControlApi } from '@/api/risk/content-control'
import { useRouter } from '@/migration/compat/router'
import {
  Card
} from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Badge } from '@/components/ui/badge'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert'
import { Icon } from '@/migration/compat/icons'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface ShopContentItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  shopAddress: string
  contactPerson: string
  phone: string
  title: string
  description: string
  images?: string[]
  status: string
  aiDetection?: {
    imageViolation: boolean
    imageViolationTypes?: string[]
    imageConfidence?: number
    imageDescription?: string
    falseAdvertising: boolean
    falseAdvertisingWords?: string[]
    falseAdvertisingDescription?: string
    exaggerated: boolean
    exaggeratedWords?: string[]
  }
  createdAt: string
}

interface Statistics {
  pending: number
  todayApproved: number
  todayRejected: number
  violationRate: number
}

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('店铺宣传详情')
const selectedRows = ref<ShopContentItem[]>([])

const filterForm = reactive({
  shopName: '',
  status: '',
  violationType: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  todayApproved: 0,
  todayRejected: 0,
  violationRate: 0
})

const tableData = ref<ShopContentItem[]>([])

const currentDetail = ref<ShopContentItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  shopAddress: '',
  contactPerson: '',
  phone: '',
  title: '',
  description: '',
  status: '',
  createdAt: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'needs_revision' | 'rejected',
  reason: ''
})

const previewImage = (url: string, allImages?: string[]) => {
  const img = document.createElement('img')
  img.src = url
  img.style.position = 'fixed'
  img.style.top = '50%'
  img.style.left = '50%'
  img.style.transform = 'translate(-50%, -50%)'
  img.style.maxWidth = '90vw'
  img.style.maxHeight = '90vh'
  img.style.zIndex = '9999'
  img.style.cursor = 'pointer'
  img.onclick = () => img.remove()
  document.body.appendChild(img)
}

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await contentControlApi.getShopContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getShopContentStatistics()
    statistics.value = stats
  } catch (error) {
    toast.error('获取数据失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchData()
}

const handleReset = () => {
  filterForm.shopName = ''
  filterForm.status = ''
  filterForm.violationType = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: ShopContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '店铺宣传详情'
  
  try {
    const detail = await contentControlApi.getShopContentDetail(row.id)
    currentDetail.value = detail
    auditForm.result = 'approved'
    auditForm.reason = ''
  } catch (error) {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleViewShop = (shopId: number) => {
  router.push(`/admin/merchant-detail?id=${shopId}`)
}

const handleApprove = async (row: ShopContentItem) => {
  try {
    if (!confirm('确认通过该店铺宣传内容？')) return
    await contentControlApi.auditShopContent(row.id, { result: 'approved' })
    toast.success('审核通过')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleRequestRevision = async (row: ShopContentItem) => {
  try {
    const value = prompt('请填写需要修改的内容')
    if (!value) {
      toast.error('请填写说明')
      return
    }
    await contentControlApi.auditShopContent(row.id, { 
      result: 'needs_revision', 
      reason: value 
    })
    toast.success('已要求修改')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleReject = async (row: ShopContentItem) => {
  try {
    const value = prompt('请填写拒绝原因')
    if (!value) {
      toast.error('请填写原因')
      return
    }
    await contentControlApi.auditShopContent(row.id, { 
      result: 'rejected', 
      reason: value 
    })
    toast.success('已拒绝')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitAudit = async () => {
  try {
    await contentControlApi.auditShopContent(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.reason
    })
    toast.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    needs_revision: '需修改'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
    needs_revision: 'secondary'
  }
  return map[status] || 'secondary'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-ysycaz shop-content-audit p-5"}><Card className={"filter-card mb-4"}><form className={"flex flex-wrap gap-4 p-4"} onSubmit={(e) => { e.preventDefault(); return (handleSearch)(e) }}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>店铺名称</label>
<Input className={"w-[200px]"} value={filterForm.shopName ?? ''} onChange={(e) => { filterForm.shopName = e.target?.value ?? e }} placeholder={"搜索店铺名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>状态</label>
<Select className={"w-[150px]"} value={filterForm.status} onValueChange={(v) => { filterForm.status = v }}><SelectValue placeholder={"全部"} />
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"needs_revision"}>需修改</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>违规类型</label>
<Select className={"w-[150px]"} value={filterForm.violationType} onValueChange={(v) => { filterForm.violationType = v }}><SelectValue placeholder={"全部"} />
<SelectContent ><SelectItem value={"image_violation"}>图片违规</SelectItem>
<SelectItem value={"false_advertising"}>虚假宣传</SelectItem>
<SelectItem value={"exaggerated"}>夸大宣传</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button type={"button"} onClick={handleSearch}>查询</Button>
<Button variant={"outline"} type={"button"} onClick={handleReset}>重置</Button></div></form></Card>
<Card className={"table-card"}><div className={"statistics-bar flex justify-around items-center py-5 mb-4 border-b"}><div className={"text-center"}><div className={"text-3xl font-bold text-gray-900"}>{statistics.value?.pending}</div>
<div className={"text-sm text-gray-500 mt-1"}>待审核</div></div>
<div className={"w-px h-10 bg-gray-200"} />
<div className={"text-center"}><div className={"text-3xl font-bold text-green-600"}>{statistics.value?.todayApproved}</div>
<div className={"text-sm text-gray-500 mt-1"}>今日通过</div></div>
<div className={"w-px h-10 bg-gray-200"} />
<div className={"text-center"}><div className={"text-3xl font-bold text-red-600"}>{statistics.value?.todayRejected}</div>
<div className={"text-sm text-gray-500 mt-1"}>今日拒绝</div></div>
<div className={"w-px h-10 bg-gray-200"} />
<div className={"text-center"}><div className={"text-3xl font-bold text-yellow-600"}>{statistics.value?.violationRate}
%</div>
<div className={"text-sm text-gray-500 mt-1"}>违规率</div></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-12"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"border rounded-md"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[250px]"}>店铺信息</TableHead>
<TableHead className={"min-w-[280px]"}>宣传内容</TableHead>
<TableHead className={"w-[150px]"}>宣传图片</TableHead>
<TableHead className={"w-[180px]"}>AI 检测结果</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[160px]"}>提交时间</TableHead>
<TableHead className={"w-[220px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><div className={"shop-info flex items-center gap-3"}><img className={"w-12 h-12 rounded-md object-cover"} src={row.shopLogo} />
<div className={"shop-detail"}><div className={"font-semibold text-gray-900"}>{row.shopName}</div>
<div className={"text-xs text-gray-500"}>{row.shopAddress}</div></div></div></TableCell>
<TableCell ><div className={"content-preview"}><div className={"font-medium mb-1"}>{row.title}</div>
<div className={"text-sm text-gray-600 line-clamp-2"}>{row.description}</div></div></TableCell>
<TableCell ><div className={"image-preview flex flex-wrap items-center"}>{(row.images?.slice(0, 3))?.map((img, index) => (<img className={"w-10 h-10 mr-1 rounded-md cursor-pointer hover:opacity-80 transition-opacity object-cover"} key={index} src={img} onClick={(e) => { previewImage(img, row.images) }} />))}
{row.images && row.images.length > 3 ? (<Badge variant={"secondary"}> +
{row.images.length - 3}</Badge>) : null}</div></TableCell>
<TableCell ><div className={"ai-result flex flex-col gap-1"}>{row.aiDetection?.imageViolation ? (<div className={"flex items-center gap-2"}><Badge variant={"destructive"}>图片违规</Badge></div>) : null}
{row.aiDetection?.falseAdvertising ? (<div className={"flex items-center gap-2"}><Badge variant={"warning"}>虚假宣传</Badge></div>) : null}
{row.aiDetection?.exaggerated ? (<div className={"flex items-center gap-2"}><Badge >夸大宣传</Badge></div>) : null}
{!row.aiDetection?.imageViolation && !row.aiDetection?.falseAdvertising && !row.aiDetection?.exaggerated ? (<div className={"text-xs text-gray-400"}> 正常 </div>) : null}</div></TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{formatTime(row.createdAt)}</TableCell>
<TableCell className={"text-right"}><div className={"flex justify-end gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
<Button className={"text-green-600 hover:text-green-700"} variant={"link"} size={"sm"} onClick={(e) => { handleViewShop(row.shopId) }}>店铺</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"link"} size={"sm"} onClick={(e) => { handleApprove(row) }}> 通过 </Button>) : null}
{row.status === 'pending' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"link"} size={"sm"} onClick={(e) => { handleRequestRevision(row) }}> 修改 </Button>) : null}
{row.status === 'pending' ? (<Button className={"text-red-600 hover:text-red-700"} variant={"link"} size={"sm"} onClick={(e) => { handleReject(row) }}> 拒绝 </Button>) : null}</div></TableCell></TableRow>))}</TableBody></Table></div>)}
null
<div className={"flex justify-end mt-5"}><div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page > 1 && pagination.page-- }}> 上一页 </Button>
<span className={"text-sm"}> 第 
{pagination.page}
 页 / 共 
{Math.ceil(pagination.total / pagination.size)}
 页 </span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page >= Math.ceil(pagination.total / pagination.size)} onClick={(e) => { pagination.page < Math.ceil(pagination.total / pagination.size) && pagination.page++ }}> 下一页 </Button>
<Select className={"w-[100px]"} value={pagination.size} onValueChange={(v) => { pagination.size = v }}><SelectValue  />
<SelectContent ><SelectItem value={"10"}>10 条/页</SelectItem>
<SelectItem value={"20"}>20 条/页</SelectItem>
<SelectItem value={"50"}>50 条/页</SelectItem>
<SelectItem value={"100"}>100 条/页</SelectItem></SelectContent></Select></div></div></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-[900px]"}><DialogHeader ><DialogTitle >{detailTitle.value}</DialogTitle></DialogHeader>
{detailLoading.value ? (<div className={"flex justify-center items-center py-12"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"detail-content"}><div className={"border rounded-md mb-4"}><div className={"grid grid-cols-2 gap-3 p-3"}><div className={"font-medium"}>店铺名称</div>
<div >{currentDetail.value?.shopName}</div>
<div className={"font-medium"}>联系人</div>
<div >{currentDetail.value?.contactPerson}</div>
<div className={"font-medium"}>联系电话</div>
<div >{currentDetail.value?.phone}</div>
<div className={"font-medium"}>提交时间</div>
<div >{formatTime(currentDetail.value?.createdAt)}</div></div></div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-3"}>宣传内容</h4>
<div className={"space-y-4"}><div className={"flex items-start gap-4"}><label className={"font-medium mt-2"}>标题</label>
<div className={"flex-1 bg-gray-50 p-3 rounded-lg"}>{currentDetail.value?.title}</div></div>
<div className={"flex items-start gap-4"}><label className={"font-medium mt-2"}>描述</label>
<div className={"flex-1 bg-gray-50 p-3 rounded-lg whitespace-pre-wrap"}>{currentDetail.value?.description}</div></div></div></div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-3"}>宣传图片</h4>
<div className={"image-gallery flex flex-wrap"}>{(currentDetail.value?.images)?.map((img, index) => (<img className={"w-[150px] h-[150px] mr-3 mb-3 rounded-lg cursor-pointer hover:opacity-90 transition-opacity object-cover"} key={index} src={img} onClick={(e) => { previewImage(img, currentDetail.value?.images) }} />))}</div></div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-3"}>AI 违规检测</h4>
{currentDetail.value?.aiDetection?.imageViolation ? (<Alert className={"mb-3"} variant={"destructive"}><AlertTitle >图片违规检测</AlertTitle>
<AlertDescription className={"mt-2"}><div className={"violation-detail space-y-1 text-sm"}><p >违规类型：
{currentDetail.value?.aiDetection.imageViolationTypes?.join('、')}</p>
<p >置信度：
{currentDetail.value?.aiDetection.imageConfidence}
%</p>
<p >说明：
{currentDetail.value?.aiDetection.imageDescription}</p></div></AlertDescription></Alert>) : null}
{currentDetail.value?.aiDetection?.falseAdvertising ? (<Alert className={"mb-3"} variant={"warning"}><AlertTitle >虚假宣传检测</AlertTitle>
<AlertDescription className={"mt-2"}><div className={"violation-detail space-y-1 text-sm"}><p >疑似虚假内容：
{currentDetail.value?.aiDetection.falseAdvertisingWords?.join('、')}</p>
<p >说明：
{currentDetail.value?.aiDetection.falseAdvertisingDescription}</p></div></AlertDescription></Alert>) : null}
{currentDetail.value?.aiDetection?.exaggerated ? (<Alert className={"mb-3"} variant={"info"}><AlertTitle >夸大宣传检测</AlertTitle>
<AlertDescription className={"mt-2"}><div className={"violation-detail space-y-1 text-sm"}><p >夸大词汇：
{currentDetail.value?.aiDetection.exaggeratedWords?.join('、')}</p></div></AlertDescription></Alert>) : null}
{!currentDetail.value.aiDetection?.imageViolation && !currentDetail.value.aiDetection?.falseAdvertising && !currentDetail.value.aiDetection?.exaggerated ? (<div className={"flex flex-col items-center justify-center py-8 text-gray-400"}><Icon className={"w-12 h-12 mb-2"} name={"check-circle"} />
<p className={"text-sm"}>未检测到违规行为</p></div>) : null}</div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-3"}>审核操作</h4>
<div className={"space-y-4"}><div className={"flex items-center gap-4"}><label className={"font-medium"}>审核结果</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={auditForm.result ?? ''} onChange={(e) => { auditForm.result = e.target.value }} value={"approved"} />
<span >通过</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={auditForm.result ?? ''} onChange={(e) => { auditForm.result = e.target.value }} value={"needs_revision"} />
<span >要求修改</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={auditForm.result ?? ''} onChange={(e) => { auditForm.result = e.target.value }} value={"rejected"} />
<span >拒绝</span></label></div></div>
{auditForm.result !== 'approved' ? (<div className={"flex items-start gap-4"}><label className={"font-medium mt-2"}>原因说明</label>
<textarea className={"flex-1 min-h-[100px] p-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={auditForm.reason ?? ''} onChange={(e) => { auditForm.reason = e.target.value }} placeholder={"请详细说明需要修改或拒绝的原因"} /></div>) : null}</div></div></div>)}
null
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>取消</Button>
<Button onClick={submitAudit}>提交审核</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
