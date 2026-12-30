// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/content/product-content/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { contentControlApi } from '@/api/risk/content-control'
import { useRouter } from '@/migration/compat/router'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
  CardFooter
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
  DialogDescription,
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
interface ProductContentItem {
  id: number
  productId: number
  shopId: number
  productName: string
  shopName: string
  mainImage: string
  images?: string[]
  shortDescription: string
  description: string
  price: number
  stock: number
  sales: number
  status: string
  priceWarning: boolean
  violations?: {
    contraband: boolean
    contrabandWords?: string[]
    contrabandRules?: string[]
    priceFraud: boolean
    priceFraudType?: string
    priceFraudReason?: string
    marketPrice?: number
    averagePrice?: number
    falseDescription: boolean
    falseWords?: string[]
    falseDescriptionReason?: string
  }
  auditTime?: string
  createdAt: string
}

interface Statistics {
  pending: number
  onSale: number
  offSale: number
  needsRevision: number
  contrabandDetected: number
}

interface Specification {
  name: string
  value: string
}

const router = useRouter()
const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('商品详情')

const filterForm = reactive({
  productName: '',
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
  onSale: 0,
  offSale: 0,
  needsRevision: 0,
  contrabandDetected: 0
})

const tableData = ref<ProductContentItem[]>([])

const currentDetail = ref<ProductContentItem & {
  category: string
  specifications: Specification[]
}>({
  id: 0,
  productId: 0,
  shopId: 0,
  productName: '',
  shopName: '',
  mainImage: '',
  shortDescription: '',
  description: '',
  price: 0,
  stock: 0,
  sales: 0,
  status: '',
  priceWarning: false,
  createdAt: '',
  category: '',
  specifications: []
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'needs_revision' | 'off_sale',
  reason: ''
})

const previewImage = (url: string) => {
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
    const res = await contentControlApi.getProductContentList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await contentControlApi.getProductContentStatistics()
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
  filterForm.productName = ''
  filterForm.shopName = ''
  filterForm.status = ''
  filterForm.violationType = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: ProductContentItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '商品详情'
  
  try {
    const detail = await contentControlApi.getProductContentDetail(row.id)
    currentDetail.value = {
      ...detail,
      category: detail.category || '未分类',
      specifications: detail.specifications || []
    }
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

const handleApprove = async (row: ProductContentItem) => {
  try {
    if (!confirm('确认通过该商品审核审核？')) return
    await contentControlApi.auditProductContent(row.id, { result: 'approved' })
    toast.success('审核通过')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleRequestRevision = async (row: ProductContentItem) => {
  try {
    const value = prompt('请填写需要修改的内容')
    if (!value) {
      toast.error('请填写说明')
      return
    }
    await contentControlApi.auditProductContent(row.id, { 
      result: 'needs_revision', 
      reason: value 
    })
    toast.success('已要求修改')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleTakeDown = async (row: ProductContentItem) => {
  try {
    const value = prompt('请填写下架原因')
    if (!value) {
      toast.error('请填写原因')
      return
    }
    await contentControlApi.auditProductContent(row.id, { 
      result: 'off_sale', 
      reason: value 
    })
    toast.success('已下架')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitAudit = async () => {
  try {
    await contentControlApi.auditProductContent(currentDetail.value.id, {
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
    on_sale: '已上架',
    off_sale: '已下架',
    needs_revision: '需修改'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    on_sale: 'success',
    off_sale: 'secondary',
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
<div className={"vs-ism0 product-content-audit p-5"}><Card className={"filter-card mb-4"}><form className={"flex flex-wrap gap-4 p-4"} onSubmit={(e) => { e.preventDefault(); return (handleSearch)(e) }}><div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>商品名称</label>
<Input className={"w-[200px]"} value={filterForm.productName ?? ''} onChange={(e) => { filterForm.productName = e.target?.value ?? e }} placeholder={"搜索商品名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>店铺</label>
<Input className={"w-[150px]"} value={filterForm.shopName ?? ''} onChange={(e) => { filterForm.shopName = e.target?.value ?? e }} placeholder={"店铺名称"} /></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>状态</label>
<Select className={"w-[150px]"} value={filterForm.status} onValueChange={(v) => { filterForm.status = v }}><SelectValue placeholder={"全部"} />
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"on_sale"}>已上架</SelectItem>
<SelectItem value={"off_sale"}>已下架</SelectItem>
<SelectItem value={"needs_revision"}>需修改</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><label className={"text-sm font-medium whitespace-nowrap"}>违规类型</label>
<Select className={"w-[150px]"} value={filterForm.violationType} onValueChange={(v) => { filterForm.violationType = v }}><SelectValue placeholder={"全部"} />
<SelectContent ><SelectItem value={"contraband"}>违禁品</SelectItem>
<SelectItem value={"price_fraud"}>价格欺诈</SelectItem>
<SelectItem value={"false_description"}>虚假描述</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>
<div className={"flex gap-2"}><Button type={"button"} onClick={handleSearch}>查询</Button>
<Button variant={"outline"} type={"button"} onClick={handleReset}>重置</Button></div></form></Card>
<Card className={"table-card"}><div className={"flex justify-between items-center mb-4"}><div className={"flex items-center gap-2"}><Badge variant={"warning"}>待审核：
{statistics.value?.pending}</Badge>
<Badge variant={"success"}>已上架：
{statistics.value?.onSale}</Badge>
<Badge variant={"destructive"}>已下架：
{statistics.value?.offSale}</Badge>
<Badge >需修改：
{statistics.value?.needsRevision}</Badge></div>
<div className={"w-[200px]"}><div className={"relative h-4 bg-gray-200 rounded-full overflow-hidden"}><div className={"absolute top-0 left-0 h-full bg-red-500 transition-all duration-300"} style={[{ width: `${statistics.contrabandDetected}%` }].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></div>
<div className={"text-xs text-gray-600 mt-1"}> 违禁品检测 
{statistics.value?.contrabandDetected}
 件 </div></div></div>
{loading.value ? (<div className={"flex justify-center items-center py-12"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"border rounded-md"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[100px]"}>商品图片</TableHead>
<TableHead className={"min-w-[250px]"}>商品信息</TableHead>
<TableHead className={"w-[150px]"}>价格/库存</TableHead>
<TableHead className={"w-[200px]"}>违规检测</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead className={"w-[160px]"}>审核时间</TableHead>
<TableHead className={"w-[220px] text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><img className={"w-[60px] h-[60px] rounded-md object-cover cursor-pointer hover:opacity-80 transition-opacity"} src={row.mainImage} onClick={(e) => { previewImage(row.mainImage) }} /></TableCell>
<TableCell ><div className={"product-info"}><div className={"font-semibold text-gray-900 mb-1"}>{row.productName}</div>
<div className={"text-sm text-gray-500 mb-1"}>{row.shopName}</div>
<div className={"text-xs text-gray-600 line-clamp-2"}>{row.shortDescription}</div></div></TableCell>
<TableCell ><div className={"price-stock"}><div className={"mb-2"}><span className={"text-gray-500 text-sm mr-1"}>价格：</span>
<span className={cn("font-semibold text-red-500 text-base", { 'text-yellow-500': row.priceWarning })}> ¥
{row.price.toFixed(2)}</span></div>
<div ><span className={"text-gray-500 text-sm mr-1"}>库存：</span>
<span className={cn("text-gray-700", { 'text-red-500 font-semibold': row.stock < 10 })}>{row.stock}
件 </span></div></div></TableCell>
<TableCell ><div className={"violation-detection flex flex-col gap-1"}>{row.violations?.contraband ? (<div className={"flex items-center gap-2"}><Badge className={"flex items-center gap-1"} variant={"destructive"}><Icon className={"w-3 h-3"} name={"alert-triangle"} />
 违禁品 </Badge>
<span className={"text-xs text-gray-500"}>{row.violations.contrabandWords?.join('、')}</span></div>) : null}
{row.violations?.priceFraud ? (<div className={"flex items-center gap-2"}><Badge className={"flex items-center gap-1"} variant={"warning"}><Icon className={"w-3 h-3"} name={"dollar-sign"} />
 价格异常 </Badge>
<span className={"text-xs text-gray-500"}>{row.violations.priceFraudReason}</span></div>) : null}
{row.violations?.falseDescription ? (<div className={"flex items-center gap-2"}><Badge className={"flex items-center gap-1"}><Icon className={"w-3 h-3"} name={"file-text"} />
 描述存疑 </Badge></div>) : null}
{!row.violations || (!row.violations.contraband && !row.violations.priceFraud && !row.violations.falseDescription) ? (<div className={"text-xs text-gray-400"}> 正常 </div>) : null}</div></TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{row.auditTime ? formatTime(row.auditTime) : '-'}</TableCell>
<TableCell className={"text-right"}><div className={"flex justify-end gap-2"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button className={"text-green-600 hover:text-green-700"} variant={"link"} size={"sm"} onClick={(e) => { handleApprove(row) }}> 通过 </Button>) : null}
{row.status === 'pending' || row.status === 'needs_revision' ? (<Button className={"text-yellow-600 hover:text-yellow-700"} variant={"link"} size={"sm"} onClick={(e) => { handleRequestRevision(row) }}> 修改 </Button>) : null}
{row.status === 'on_sale' ? (<Button className={"text-red-600 hover:text-red-700"} variant={"link"} size={"sm"} onClick={(e) => { handleTakeDown(row) }}> 下架 </Button>) : null}</div></TableCell></TableRow>))}</TableBody></Table></div>)}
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
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-[1000px]"}><DialogHeader ><DialogTitle >{detailTitle.value}</DialogTitle></DialogHeader>
{detailLoading.value ? (<div className={"flex justify-center items-center py-12"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>) : (<div className={"detail-content"}><div className={"grid grid-cols-3 gap-5"}><div className={"col-span-1"}><div className={"product-image-section"}><img className={"w-full rounded-lg cursor-pointer hover:opacity-90 transition-opacity"} src={currentDetail.value?.mainImage} onClick={(e) => { previewImage(currentDetail.value?.mainImage) }} />
<div className={"thumbnail-list flex flex-wrap mt-3"}>{(currentDetail.value?.images)?.map((img, index) => (<img className={"w-[60px] h-[60px] mr-2 mb-2 rounded-md cursor-pointer hover:opacity-80 transition-opacity object-cover"} key={index} src={img} onClick={(e) => { previewImage(img) }} />))}</div></div></div>
<div className={"col-span-2"}><div className={"border rounded-md"}><div className={"grid grid-cols-2 gap-3 p-3"}><div className={"font-medium"}>商品名称</div>
<div className={"col-span-1"}>{currentDetail.value?.productName}</div>
<div className={"font-medium"}>店铺名称</div>
<div className={"flex items-center gap-2"}>{currentDetail.value?.shopName}
 
<Button className={"h-auto p-0"} variant={"link"} size={"sm"} onClick={(e) => { handleViewShop(currentDetail.value?.shopId) }}> 查看店铺 </Button></div>
<div className={"font-medium"}>商品分类</div>
<div >{currentDetail.value?.category}</div>
<div className={"font-medium"}>价格</div>
<div ><span className={cn("", { 'text-yellow-500': currentDetail.value?.priceWarning })}> ¥
{currentDetail.value?.price.toFixed(2)}</span></div>
<div className={"font-medium"}>库存</div>
<div ><span className={cn("", { 'text-red-500 font-semibold': currentDetail.value?.stock < 10 })}>{currentDetail.value?.stock}
件 </span></div>
<div className={"font-medium"}>销量</div>
<div >{currentDetail.value?.sales}
件</div>
<div className={"font-medium"}>上架时间</div>
<div >{formatTime(currentDetail.value?.createdAt)}</div></div></div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-2"}>商品描述</h4>
<div className={"description-box bg-gray-50 p-4 rounded-lg"}><h5 className={"font-medium mb-2"}>商品详情</h5>
<p className={"text-sm text-gray-700 whitespace-pre-wrap mb-4"}>{currentDetail.value?.description}</p>
<h5 className={"font-medium mb-2"}>规格参数</h5>
<div className={"border rounded-md mt-2"}><Table ><TableHeader ><TableRow ><TableHead className={"w-[150px]"}>参数名</TableHead>
<TableHead >参数值</TableHead></TableRow></TableHeader>
<TableBody >{(currentDetail.value?.specifications)?.map((spec) => (<TableRow key={spec.name}><TableCell className={"font-medium"}>{spec.name}</TableCell>
<TableCell >{spec.value}</TableCell></TableRow>))}</TableBody></Table></div></div></div></div></div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-3"}>违规检测详情</h4>
{currentDetail.value?.violations?.contraband ? (<Alert className={"mb-3"} variant={"destructive"}><AlertTitle >违禁品检测</AlertTitle>
<AlertDescription className={"mt-2"}><div className={"violation-detail space-y-1 text-sm"}><p >命中关键词：
{currentDetail.value?.violations.contrabandWords?.join('、')}</p>
<p >匹配规则：
{currentDetail.value?.violations.contrabandRules?.join('、')}</p>
<p >建议：该商品可能属于违禁品，建议下架处理</p></div></AlertDescription></Alert>) : null}
{currentDetail.value?.violations?.priceFraud ? (<Alert className={"mb-3"} variant={"warning"}><AlertTitle >价格欺诈检测</AlertTitle>
<AlertDescription className={"mt-2"}><div className={"violation-detail space-y-1 text-sm"}><p >检测类型：
{currentDetail.value?.violations.priceFraudType}</p>
<p >原因：
{currentDetail.value?.violations.priceFraudReason}</p>
<p >市场参考价：¥
{currentDetail.value?.violations.marketPrice?.toFixed(2)}</p>
<p >同类商品均价：¥
{currentDetail.value?.violations.averagePrice?.toFixed(2)}</p></div></AlertDescription></Alert>) : null}
{currentDetail.value?.violations?.falseDescription ? (<Alert className={"mb-3"} variant={"info"}><AlertTitle >虚假描述检测</AlertTitle>
<AlertDescription className={"mt-2"}><div className={"violation-detail space-y-1 text-sm"}><p >疑似虚假词汇：
{currentDetail.value?.violations.falseWords?.join('、')}</p>
<p >说明：
{currentDetail.value?.violations.falseDescriptionReason}</p></div></AlertDescription></Alert>) : null}
{!currentDetail.value.violations || (!currentDetail.value.violations.contraband && !currentDetail.value.violations.priceFraud && !currentDetail.value.violations.falseDescription) ? (<div className={"flex flex-col items-center justify-center py-8 text-gray-400"}><Icon className={"w-12 h-12 mb-2"} name={"check-circle"} />
<p className={"text-sm"}>未检测到违规行为</p></div>) : null}</div>
<div className={"my-4 border-t pt-4"}><h4 className={"font-semibold mb-3"}>审核操作</h4>
<div className={"space-y-4"}><div className={"flex items-center gap-4"}><label className={"font-medium"}>审核结果</label>
<div className={"flex gap-4"}><label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={auditForm.result ?? ''} onChange={(e) => { auditForm.result = e.target.value }} value={"approved"} />
<span >通过上架</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={auditForm.result ?? ''} onChange={(e) => { auditForm.result = e.target.value }} value={"needs_revision"} />
<span >要求修改</span></label>
<label className={"flex items-center gap-2 cursor-pointer"}><input className={"w-4 h-4"} type={"radio"} value={auditForm.result ?? ''} onChange={(e) => { auditForm.result = e.target.value }} value={"off_sale"} />
<span >下架</span></label></div></div>
{auditForm.result !== 'approved' ? (<div className={"flex items-start gap-4"}><label className={"font-medium mt-2"}>原因说明</label>
<textarea className={"flex-1 min-h-[100px] p-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"} value={auditForm.reason ?? ''} onChange={(e) => { auditForm.reason = e.target.value }} placeholder={"请详细说明原因"} /></div>) : null}</div></div></div>)}
null
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>取消</Button>
<Button onClick={submitAudit}>提交审核</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
