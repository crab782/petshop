// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/qualification/fake-detection/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { qualificationControlApi } from '@/api/risk/qualification-control'
import { AlertTriangle, AlertCircle, Plus } from '@/migration/compat/icons'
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
  DialogFooter,
  DialogTitle,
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
import { Avatar } from '@/components/ui/avatar'
import { AvatarImage } from '@/components/ui/avatar'
import { AvatarFallback } from '@/components/ui/avatar'
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
interface SuspectItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  qualificationType: string
  creditCode?: string
  riskLevel: string
  suspectReasons: {
    type: string
    detail: string
  }[]
  suspectDetail?: string
  evidenceImages?: string[]
  processStatus: string
  reportCount: number
  processRecords?: {
    action: string
    actionName: string
    time: string
    operator: string
    remark: string
  }[]
}

interface Overview {
  pending: number
  processing: number
  confirmed: number
  excluded: number
  highRisk: number
  mediumRisk: number
  lowRisk: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('虚假资质详情')
const punishing = ref(false)
const previewVisible = ref(false)
const currentPreviewImage = ref('')

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  suspectType: '',
  processStatus: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const overview = ref<Overview>({
  pending: 0,
  processing: 0,
  confirmed: 0,
  excluded: 0,
  highRisk: 0,
  mediumRisk: 0,
  lowRisk: 0
})

const tableData = ref<SuspectItem[]>([])

const currentDetail = ref<SuspectItem>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  qualificationType: '',
  riskLevel: 'medium',
  suspectReasons: [],
  processStatus: 'pending',
  reportCount: 0
})

const punishForm = reactive({
  type: 'warning' as string,
  fineAmount: 0,
  deadline: 7,
  reason: '',
  evidence: [] as string[]
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getFakeQualifications(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getFakeDetectionStatistics()
    overview.value = stats
  } catch {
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
  filterForm.qualificationType = ''
  filterForm.suspectType = ''
  filterForm.processStatus = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: SuspectItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '虚假资质详情'
  
  try {
    const detail = await qualificationControlApi.getFakeQualificationDetail(row.id)
    currentDetail.value = detail
    punishForm.type = 'warning'
    punishForm.fineAmount = 0
    punishForm.deadline = 7
    punishForm.reason = ''
    punishForm.evidence = []
  } catch {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleExclude = async (row: SuspectItem) => {
  try {
    const reason = prompt('请填写排除嫌疑的原因')
    if (!reason) {
      toast.warning('请填写原因')
      return
    }
    await qualificationControlApi.excludeSuspect(row.id, { reason })
    toast.success('已排除嫌疑')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleWarn = async (row: SuspectItem) => {
  try {
    const reason = prompt('请填写警告原因')
    if (!reason) {
      toast.warning('请填写原因')
      return
    }
    await qualificationControlApi.warnShop(row.id, { reason })
    toast.success('已发出警告')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handlePunish = async (row: SuspectItem) => {
  await handleViewDetail(row)
}

const handleBatchPunish = () => {
  toast.warning('批量处罚功能开发中')
}

const handleSubmitPunish = async () => {
  if (!punishForm.reason) {
    toast.warning('请填写处罚说明')
    return
  }
  
  punishing.value = true
  try {
    await qualificationControlApi.punishShop(currentDetail.value.id, {
      type: punishForm.type,
      fineAmount: punishForm.type === 'fine' ? punishForm.fineAmount : undefined,
      deadline: ['rectification', 'closure'].includes(punishForm.type) ? punishForm.deadline : undefined,
      reason: punishForm.reason,
      evidence: punishForm.evidence
    })
    toast.success('处罚决定已提交')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  } finally {
    punishing.value = false
  }
}

const previewImage = (img: string, images?: string[]) => {
  currentPreviewImage.value = img
  previewVisible.value = true
}

const getQualificationTypeLabel = (type: string) => {
  const map: Record<string, string> = {
    business_license: '营业执照',
    food_license: '食品经营许可证',
    animal_epidemic: '动物防疫合格证',
    pet_clinic: '宠物诊疗许可证',
    other: '其他资质'
  }
  return map[type] || type
}

const getRiskLabel = (level: string) => {
  const map: Record<string, string> = {
    high: '高风险',
    medium: '中风险',
    low: '低风险'
  }
  return map[level] || level
}

const getRiskBadgeVariant = (level: string) => {
  const map: Record<string, any> = {
    high: 'destructive',
    medium: 'warning',
    low: 'outline'
  }
  return map[level] || 'outline'
}

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待处理',
    processing: '处理中',
    processed: '已处理',
    excluded: '已排除'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    processing: 'default',
    processed: 'success',
    excluded: 'outline'
  }
  return map[status] || 'outline'
}

const getReasonLabel = (type: string) => {
  const map: Record<string, string> = {
    ocr_failed: 'OCR 识别失败',
    info_mismatch: '信息不一致',
    no_record: '工商系统无记录',
    photoshopped: '图片疑似 PS',
    reported: '已被举报'
  }
  return map[type] || type
}

const getReasonBadgeVariant = (type: string) => {
  const map: Record<string, any> = {
    ocr_failed: 'outline',
    info_mismatch: 'warning',
    no_record: 'destructive',
    photoshopped: 'destructive',
    reported: 'warning'
  }
  return map[type] || 'outline'
}

const getReasonAlertClass = (type: string) => {
  const map: Record<string, string> = {
    ocr_failed: 'border-blue-200 bg-blue-50',
    info_mismatch: 'border-amber-200 bg-amber-50',
    no_record: 'border-red-200 bg-red-50',
    photoshopped: 'border-red-200 bg-red-50',
    reported: 'border-amber-200 bg-amber-50'
  }
  return map[type] || 'border-gray-200 bg-gray-50'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-cjzsu8 fake-detection p-6"}><Card className={"filter-card mb-4"}><CardHeader ><CardTitle >筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4"}><div className={"flex items-center gap-2"}><Label >店铺名称</Label>
<Input className={"w-[200px]"} value={filterForm.shopName ?? ''} onChange={(e) => { filterForm.shopName = e.target?.value ?? e }} placeholder={"搜索店铺名称"} /></div>
<div className={"flex items-center gap-2"}><Label >资质类型</Label>
<Select value={filterForm.qualificationType} onValueChange={(v) => { filterForm.qualificationType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"business_license"}>营业执照</SelectItem>
<SelectItem value={"food_license"}>食品经营许可证</SelectItem>
<SelectItem value={"animal_epidemic"}>动物防疫合格证</SelectItem>
<SelectItem value={"pet_clinic"}>宠物诊疗许可证</SelectItem>
<SelectItem value={"other"}>其他资质</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label >嫌疑类型</Label>
<Select value={filterForm.suspectType} onValueChange={(v) => { filterForm.suspectType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"ocr_failed"}>OCR 识别失败</SelectItem>
<SelectItem value={"info_mismatch"}>信息不一致</SelectItem>
<SelectItem value={"no_record"}>工商系统无记录</SelectItem>
<SelectItem value={"photoshopped"}>图片疑似 PS</SelectItem>
<SelectItem value={"reported"}>已被举报</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label >处理状态</Label>
<Select value={filterForm.processStatus} onValueChange={(v) => { filterForm.processStatus = v }}><SelectTrigger className={"w-[120px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待处理</SelectItem>
<SelectItem value={"processing"}>处理中</SelectItem>
<SelectItem value={"processed"}>已处理</SelectItem>
<SelectItem value={"excluded"}>已排除</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2 ml-auto"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div></CardContent></Card>
<Card className={"overview-card mb-4"}><CardContent className={"pt-6"}><div className={"grid grid-cols-4 gap-4"}><div className={"p-4 rounded-lg bg-red-50 border border-red-200"}><div className={"text-sm text-red-600 font-medium mb-2"}>待处理嫌疑</div>
<div className={"text-3xl font-bold text-red-700"}>{overview.value?.pending}</div>
<div className={"text-xs text-red-500 mt-1"}>个资质</div></div>
<div className={"p-4 rounded-lg bg-amber-50 border border-amber-200"}><div className={"text-sm text-amber-600 font-medium mb-2"}>处理中</div>
<div className={"text-3xl font-bold text-amber-700"}>{overview.value?.processing}</div>
<div className={"text-xs text-amber-500 mt-1"}>个资质</div></div>
<div className={"p-4 rounded-lg bg-red-50 border border-red-200"}><div className={"text-sm text-red-600 font-medium mb-2"}>确认虚假</div>
<div className={"text-3xl font-bold text-red-700"}>{overview.value?.confirmed}</div>
<div className={"text-xs text-red-500 mt-1"}>个资质</div></div>
<div className={"p-4 rounded-lg bg-green-50 border border-green-200"}><div className={"text-sm text-green-600 font-medium mb-2"}>已排除嫌疑</div>
<div className={"text-3xl font-bold text-green-700"}>{overview.value?.excluded}</div>
<div className={"text-xs text-green-500 mt-1"}>个资质</div></div></div></CardContent></Card>
<Card className={"table-card"}><CardHeader ><div className={"flex justify-between items-center"}><div className={"flex items-center gap-2"}><Badge variant={"destructive"}>高风险：
{overview.value?.highRisk}</Badge>
<Badge variant={"warning"}>中风险：
{overview.value?.mediumRisk}</Badge>
<Badge variant={"outline"}>低风险：
{overview.value?.lowRisk}</Badge></div>
<div className={"flex items-center gap-2"}><Button variant={"destructive"} onClick={handleBatchPunish}><AlertTriangle className={"w-4 h-4 mr-2"} />
 批量处罚 </Button></div></div></CardHeader>
<CardContent ><div className={"table-wrapper"} loading={loading.value}><Table ><TableHeader ><TableRow ><TableHead >店铺信息</TableHead>
<TableHead >资质信息</TableHead>
<TableHead >嫌疑原因</TableHead>
<TableHead >证据材料</TableHead>
<TableHead >处理状态</TableHead>
<TableHead >举报次数</TableHead>
<TableHead className={"text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><div className={"flex items-center gap-3"}><Avatar ><AvatarImage src={row.shopLogo} />
<AvatarFallback >{row.shopName.charAt(0)}</AvatarFallback></Avatar>
<div ><div className={"font-medium"}>{row.shopName}</div>
<Badge variant={getRiskBadgeVariant(row.riskLevel)} size={"sm"}>{getRiskLabel(row.riskLevel)}</Badge></div></div></TableCell>
<TableCell ><div ><div className={"font-medium"}>{getQualificationTypeLabel(row.qualificationType)}</div>
<div className={"text-xs text-gray-500"}>信用代码：
{row.creditCode || '-'}</div></div></TableCell>
<TableCell ><div className={"flex flex-wrap gap-1"}>{(row.suspectReasons)?.map((reason, index) => (<Badge className={"mr-1 mb-1"} key={index} variant={getReasonBadgeVariant(reason.type)} size={"sm"}>{getReasonLabel(reason.type)}</Badge>))}</div>
{row.suspectDetail ? (<div className={"text-xs text-gray-500 mt-1"}>{row.suspectDetail}</div>) : null}</TableCell>
<TableCell ><div className={"flex items-center gap-1 flex-wrap"}>{(row.evidenceImages?.slice(0, 2))?.map((img, index) => (<div className={"w-[60px] h-[60px] rounded cursor-pointer overflow-hidden border"} key={index} onClick={(e) => { previewImage(img, row.evidenceImages) }}><img className={"w-full h-full object-cover"} src={img} /></div>))}
{row.evidenceImages && row.evidenceImages.length > 2 ? (<Badge variant={"outline"} size={"sm"}> +
{row.evidenceImages.length - 2}</Badge>) : null}</div></TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(row.processStatus)}>{getStatusLabel(row.processStatus)}</Badge></TableCell>
<TableCell >{row.reportCount > 0 ? (<div className={"flex items-center gap-1"}><Badge variant={"destructive"}>{row.reportCount}</Badge></div>) : (<span className={"text-gray-400"}>{row.reportCount}</span>)}
null</TableCell>
<TableCell className={"text-right"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.processStatus === 'pending' ? (<Button variant={"link"} size={"sm"} onClick={(e) => { handleExclude(row) }}> 排除 </Button>) : null}
{row.processStatus === 'pending' ? (<Button variant={"link"} size={"sm"} onClick={(e) => { handleWarn(row) }}> 警告 </Button>) : null}
{row.processStatus === 'pending' ? (<Button variant={"link"} size={"sm"} onClick={(e) => { handlePunish(row) }}> 处罚 </Button>) : null}</TableCell></TableRow>))}</TableBody></Table></div>
<div className={"flex justify-end items-center gap-4 mt-4"}><div className={"text-sm text-gray-600"}> 共 
{pagination.total}
 条 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-[1100px] max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{detailTitle.value}</DialogTitle>
<DialogDescription >查看虚假资质详细信息</DialogDescription></DialogHeader>
<div className={"detail-content"} loading={detailLoading.value}><div className={"grid grid-cols-3 gap-6"}><div className={"col-span-2"}><div className={"grid grid-cols-2 gap-4 mb-6"}><div className={"space-y-1"}><Label className={"text-gray-500"}>店铺名称</Label>
<div className={"font-medium"}>{currentDetail.value?.shopName}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>风险等级</Label>
<div ><Badge variant={getRiskBadgeVariant(currentDetail.value?.riskLevel)}>{getRiskLabel(currentDetail.value?.riskLevel)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>资质类型</Label>
<div className={"font-medium"}>{getQualificationTypeLabel(currentDetail.value?.qualificationType)}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>处理状态</Label>
<div ><Badge variant={getStatusBadgeVariant(currentDetail.value?.processStatus)}>{getStatusLabel(currentDetail.value?.processStatus)}</Badge></div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>信用代码</Label>
<div className={"font-medium"}>{currentDetail.value?.creditCode || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>举报次数</Label>
<div ><Badge variant={"destructive"}>{currentDetail.value?.reportCount}
 次</Badge></div></div></div>
<div className={"border-t pt-4 mb-4"}><h4 className={"font-semibold mb-3"}>嫌疑原因</h4>
<div className={"space-y-2"}>{(currentDetail.value?.suspectReasons)?.map((reason, index) => (<div key={index} className={cn("", ['p-3 rounded-lg border', getReasonAlertClass(reason.type)])}><div className={"flex items-center gap-2 mb-1"}><AlertCircle className={"w-4 h-4"} />
<span className={"font-medium"}>{getReasonLabel(reason.type)}</span></div>
<div className={"text-sm text-gray-600"}>{reason.detail}</div></div>))}
{currentDetail.value?.suspectDetail ? (<div className={"p-3 bg-red-50 border border-red-200 rounded-lg text-red-700"}>{currentDetail.value?.suspectDetail}</div>) : null}</div></div>
<div className={"border-t pt-4 mb-4"}><h4 className={"font-semibold mb-3"}>证据材料</h4>
<div className={"grid grid-cols-3 gap-3"}>{(currentDetail.value?.evidenceImages)?.map((img, index) => (<div className={"w-full h-[200px] rounded-lg overflow-hidden cursor-pointer border"} key={index} onClick={(e) => { previewImage(img, currentDetail.value?.evidenceImages) }}><img className={"w-full h-full object-contain bg-gray-100"} src={img} /></div>))}</div></div>
<div className={"border-t pt-4"}><h4 className={"font-semibold mb-3"}>处理流程记录</h4>
{currentDetail.value?.processRecords && currentDetail.value?.processRecords.length > 0 ? (<div className={"space-y-3"}>{(currentDetail.value?.processRecords)?.map((record, index) => (<div className={"p-3 bg-gray-50 rounded-lg"} key={index}><div className={"flex justify-between items-center mb-2"}><div className={"font-medium"}>{record.actionName}</div>
<Badge size={"sm"}>{record.operator}</Badge></div>
<div className={"text-sm text-gray-600 mb-1"}>{record.remark}</div>
<div className={"text-xs text-gray-400"}>{formatTime(record.time)}</div></div>))}</div>) : (<div className={"text-sm text-gray-400 py-4 text-center"}>暂无处理记录</div>)}
null</div></div>
<div className={"col-span-1"}><Card ><CardHeader ><CardTitle >处罚管理</CardTitle></CardHeader>
<CardContent ><div className={"space-y-4"}><div ><Label className={"mb-2 block"}>处罚类型</Label>
<Select value={punishForm.type} onValueChange={(v) => { punishForm.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择"} /></SelectTrigger>
<SelectContent ><SelectItem value={"warning"}>警告</SelectItem>
<SelectItem value={"rectification"}>限期整改</SelectItem>
<SelectItem value={"fine"}>罚款</SelectItem>
<SelectItem value={"remove_products"}>下架商品</SelectItem>
<SelectItem value={"closure"}>关店整顿</SelectItem>
<SelectItem value={"permanent_ban"}>永久封店</SelectItem></SelectContent></Select></div>
{punishForm.type === 'fine' ? (<div ><Label className={"mb-2 block"}>罚款金额</Label>
<Input type={"number"} value={punishForm.fineAmount ?? ''} onChange={(e) => { punishForm.fineAmount = e.target?.value ?? e }} min={0} step={"100"} /></div>) : null}
{['rectification', 'closure'].includes(punishForm.type) ? (<div ><Label className={"mb-2 block"}>期限 (天)</Label>
<Input type={"number"} value={punishForm.deadline ?? ''} onChange={(e) => { punishForm.deadline = e.target?.value ?? e }} min={1} max={365} /></div>) : null}
<div ><Label className={"mb-2 block"}>处罚说明</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md resize-none"} value={punishForm.reason ?? ''} onChange={(e) => { punishForm.reason = e.target.value }} placeholder={"详细说明处罚原因和依据"} /></div>
<div ><Label className={"mb-2 block"}>上传证据</Label>
<div className={"border-2 border-dashed rounded-lg p-4 text-center text-gray-400"}><Plus className={"w-8 h-8 mx-auto mb-2"} />
<div className={"text-sm"}>点击或拖拽上传证据图片</div>
<div className={"text-xs"}>最多上传 5 张图片</div></div></div>
<Button className={"w-full"} variant={"destructive"} loading={punishing.value} onClick={handleSubmitPunish}> 提交处罚决定 </Button></div></CardContent></Card></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>关闭</Button>
<Button variant={"success"} onClick={(e) => { handleExclude(currentDetail.value) }}>排除嫌疑</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={previewVisible.value} onOpenChange={(v) => { previewVisible.value = v }}><DialogContent className={"max-w-[800px]"}><img className={"w-full h-auto"} src={currentPreviewImage.value} /></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
