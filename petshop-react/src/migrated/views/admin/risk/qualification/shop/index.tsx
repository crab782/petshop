// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/risk/qualification/shop/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { qualificationControlApi } from '@/api/risk/qualification-control'
import { FileText, CircleCheck, CircleX, Info } from '@/migration/compat/icons'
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
interface QualificationItem {
  id: number
  shopId: number
  shopName: string
  shopLogo: string
  shopAddress: string
  qualificationType: string
  qualificationImages: string[]
  creditCode?: string
  validDate: string
  daysToExpiry?: number
  status: string
  uploadTime: string
  verification?: {
    verified: boolean
    failed: boolean
    failReason?: string
    verifiedTime?: string
    companyName?: string
    creditCode?: string
    registrationStatus?: string
  }
}

interface Statistics {
  pending: number
  approved: number
  rejected: number
  todayAudit: number
}

const loading = ref(false)
const detailVisible = ref(false)
const detailLoading = ref(false)
const detailTitle = ref('资质详情')
const verifyVisible = ref(false)
const verifying = ref(false)
const verifyResult = ref<any>(null)
const previewVisible = ref(false)
const currentPreviewImage = ref('')
const currentPreviewImages = ref<string[]>([])

const filterForm = reactive({
  shopName: '',
  qualificationType: '',
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const statistics = ref<Statistics>({
  pending: 0,
  approved: 0,
  rejected: 0,
  todayAudit: 0
})

const tableData = ref<QualificationItem[]>([])

const currentDetail = ref<QualificationItem & {
  legalPerson?: string
  registeredCapital?: string
  establishDate?: string
  businessTerm?: string
  registerAddress?: string
  businessScope?: string
}>({
  id: 0,
  shopId: 0,
  shopName: '',
  shopLogo: '',
  shopAddress: '',
  qualificationType: '',
  qualificationImages: [],
  validDate: '',
  status: '',
  uploadTime: ''
})

const auditForm = reactive({
  result: 'approved' as 'approved' | 'rejected',
  reason: '',
  remark: ''
})

const fetchData = async () => {
  loading.value = true
  try {
    const params = {
      page: pagination.page,
      size: pagination.size,
      ...filterForm
    }
    const res = await qualificationControlApi.getShopQualificationList(params)
    tableData.value = res.data || []
    pagination.total = res.total || 0
    
    const stats = await qualificationControlApi.getQualificationStatistics()
    statistics.value = stats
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
  filterForm.status = ''
  pagination.page = 1
  fetchData()
}

const handleViewDetail = async (row: QualificationItem) => {
  detailLoading.value = true
  detailVisible.value = true
  detailTitle.value = '资质详情'
  
  try {
    const detail = await qualificationControlApi.getQualificationDetail(row.id)
    currentDetail.value = detail
    auditForm.result = 'approved'
    auditForm.reason = ''
    auditForm.remark = ''
  } catch {
    toast.error('获取详情失败')
  } finally {
    detailLoading.value = false
  }
}

const handleVerify = async (row: QualificationItem) => {
  verifyVisible.value = true
  verifying.value = true
  verifyResult.value = null
  
  try {
    const result = await qualificationControlApi.verifyQualification(row.id)
    verifyResult.value = result
  } catch {
    toast.error('核验失败')
  } finally {
    verifying.value = false
  }
}

const handleApprove = async (row: QualificationItem) => {
  try {
    if (!confirm('确认通过该资质审核？')) {
      return
    }
    await qualificationControlApi.auditQualification(row.id, { result: 'approved' })
    toast.success('审核通过')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const handleReject = async (row: QualificationItem) => {
  try {
    const reason = prompt('请填写拒绝原因')
    if (!reason) {
      toast.warning('请填写原因')
      return
    }
    await qualificationControlApi.auditQualification(row.id, { 
      result: 'rejected', 
      reason 
    })
    toast.success('已拒绝')
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const submitAudit = async () => {
  try {
    await qualificationControlApi.auditQualification(currentDetail.value.id, {
      result: auditForm.result,
      reason: auditForm.result === 'rejected' ? auditForm.reason : '',
      remark: auditForm.remark
    })
    toast.success('审核成功')
    detailVisible.value = false
    fetchData()
  } catch (error: any) {
    toast.error(error.message || '操作失败')
  }
}

const previewImage = (img: string, images?: string[]) => {
  currentPreviewImage.value = img
  currentPreviewImages.value = images || []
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

const getStatusLabel = (status: string) => {
  const map: Record<string, string> = {
    pending: '待审核',
    approved: '已通过',
    rejected: '已拒绝',
    expired: '已过期'
  }
  return map[status] || status
}

const getStatusBadgeVariant = (status: string) => {
  const map: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive',
    expired: 'outline'
  }
  return map[status] || 'outline'
}

const getExpiryBadgeVariant = (days: number) => {
  if (days <= 0) return 'destructive'
  if (days <= 7) return 'destructive'
  if (days <= 15) return 'warning'
  if (days <= 30) return 'default'
  return 'success'
}

const formatTime = (time: string) => {
  return new Date(time).toLocaleString('zh-CN')
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-vr9wk7 shop-qualification-audit p-6"}><Card className={"filter-card mb-4"}><CardHeader ><CardTitle >筛选条件</CardTitle></CardHeader>
<CardContent ><div className={"flex flex-wrap gap-4"}><div className={"flex items-center gap-2"}><Label >店铺名称</Label>
<Input className={"w-[200px]"} value={filterForm.shopName ?? ''} onChange={(e) => { filterForm.shopName = e.target?.value ?? e }} placeholder={"搜索店铺名称"} /></div>
<div className={"flex items-center gap-2"}><Label >资质类型</Label>
<Select value={filterForm.qualificationType} onValueChange={(v) => { filterForm.qualificationType = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"business_license"}>营业执照</SelectItem>
<SelectItem value={"food_license"}>食品经营许可证</SelectItem>
<SelectItem value={"animal_epidemic"}>动物防疫合格证</SelectItem>
<SelectItem value={"pet_clinic"}>宠物诊疗许可证</SelectItem>
<SelectItem value={"other"}>其他资质</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2"}><Label >状态</Label>
<Select value={filterForm.status} onValueChange={(v) => { filterForm.status = v }}><SelectTrigger className={"w-[150px]"}><SelectValue placeholder={"全部"} /></SelectTrigger>
<SelectContent ><SelectItem value={"pending"}>待审核</SelectItem>
<SelectItem value={"approved"}>已通过</SelectItem>
<SelectItem value={"rejected"}>已拒绝</SelectItem>
<SelectItem value={"expired"}>已过期</SelectItem></SelectContent></Select></div>
<div className={"flex items-center gap-2 ml-auto"}><Button onClick={handleSearch}>查询</Button>
<Button variant={"outline"} onClick={handleReset}>重置</Button></div></div></CardContent></Card>
<Card className={"table-card"}><CardHeader ><div className={"grid grid-cols-4 gap-4"}><div className={"text-center p-4 border rounded-lg"}><div className={"text-sm text-gray-500 mb-1"}>待审核</div>
<div className={"text-2xl font-bold text-primary"}>{statistics.value?.pending}</div>
<div className={"text-xs text-gray-400"}>个</div></div>
<div className={"text-center p-4 border rounded-lg"}><div className={"text-sm text-gray-500 mb-1"}>已通过</div>
<div className={"text-2xl font-bold text-green-600"}>{statistics.value?.approved}</div>
<div className={"text-xs text-gray-400"}>个</div></div>
<div className={"text-center p-4 border rounded-lg"}><div className={"text-sm text-gray-500 mb-1"}>已拒绝</div>
<div className={"text-2xl font-bold text-red-600"}>{statistics.value?.rejected}</div>
<div className={"text-xs text-gray-400"}>个</div></div>
<div className={"text-center p-4 border rounded-lg"}><div className={"text-sm text-gray-500 mb-1"}>今日审核</div>
<div className={"text-2xl font-bold text-blue-600"}>{statistics.value?.todayAudit}</div>
<div className={"text-xs text-gray-400"}>个</div></div></div></CardHeader>
<CardContent ><div className={"table-wrapper"} loading={loading.value}><Table ><TableHeader ><TableRow ><TableHead >店铺信息</TableHead>
<TableHead >资质类型</TableHead>
<TableHead >资质图片</TableHead>
<TableHead >资质信息</TableHead>
<TableHead >核验结果</TableHead>
<TableHead >状态</TableHead>
<TableHead >上传时间</TableHead>
<TableHead className={"text-right"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(tableData.value)?.map((row) => (<TableRow key={row.id}><TableCell ><div className={"flex items-center gap-3"}><Avatar ><AvatarImage src={row.shopLogo} />
<AvatarFallback >{row.shopName.charAt(0)}</AvatarFallback></Avatar>
<div ><div className={"font-medium"}>{row.shopName}</div>
<div className={"text-xs text-gray-500"}>{row.shopAddress}</div></div></div></TableCell>
<TableCell ><div className={"flex items-center gap-2"}><FileText className={"w-[18px] h-[18px]"} />
<span >{getQualificationTypeLabel(row.qualificationType)}</span></div></TableCell>
<TableCell ><div className={"flex items-center gap-1 flex-wrap"}>{(row.qualificationImages?.slice(0, 2))?.map((img, index) => (<div className={"w-[60px] h-[60px] rounded cursor-pointer overflow-hidden border"} key={index} onClick={(e) => { previewImage(img, row.qualificationImages) }}><img className={"w-full h-full object-cover"} src={img} /></div>))}
{row.qualificationImages && row.qualificationImages.length > 2 ? (<Badge variant={"outline"} size={"sm"}> +
{row.qualificationImages.length - 2}</Badge>) : null}</div></TableCell>
<TableCell ><div className={"space-y-2"}><div className={"flex items-center gap-2 text-sm"}><span className={"text-gray-500"}>统一社会信用代码：</span>
<span >{row.creditCode || '-'}</span></div>
<div className={"flex items-center gap-2 text-sm"}><span className={"text-gray-500"}>有效期：</span>
<span className={cn("", { 'text-red-600 font-semibold': row.daysToExpiry && row.daysToExpiry <= 30 })}>{row.validDate}</span></div>
{row.daysToExpiry ? (<div className={"flex items-center gap-2"}><span className={"text-gray-500 text-sm"}>剩余天数：</span>
<Badge variant={getExpiryBadgeVariant(row.daysToExpiry)} size={"sm"}>{row.daysToExpiry}
天 </Badge></div>) : null}</div></TableCell>
<TableCell >{row.verification?.verified ? (<div ><Badge className={"flex items-center gap-1"} variant={"success"}><CircleCheck className={"w-3 h-3"} />
 工商核验通过 </Badge></div>) : ((row.verification?.failed ? (<div ><Badge className={"flex items-center gap-1"} variant={"destructive"}><CircleX className={"w-3 h-3"} />
 核验失败 </Badge>
<div className={"text-xs text-gray-500 mt-1"}>{row.verification.failReason}</div></div>) : (<div ><Badge variant={"outline"}>未核验</Badge></div>)))}
{row.verification?.failed ? (<div ><Badge className={"flex items-center gap-1"} variant={"destructive"}><CircleX className={"w-3 h-3"} />
 核验失败 </Badge>
<div className={"text-xs text-gray-500 mt-1"}>{row.verification.failReason}</div></div>) : (<div ><Badge variant={"outline"}>未核验</Badge></div>)}
null</TableCell>
<TableCell ><Badge variant={getStatusBadgeVariant(row.status)}>{getStatusLabel(row.status)}</Badge></TableCell>
<TableCell >{formatTime(row.uploadTime)}</TableCell>
<TableCell className={"text-right"}><Button variant={"link"} size={"sm"} onClick={(e) => { handleViewDetail(row) }}>详情</Button>
{row.status === 'pending' ? (<Button variant={"link"} size={"sm"} onClick={(e) => { handleApprove(row) }}> 通过 </Button>) : null}
{row.status === 'pending' ? (<Button variant={"link"} size={"sm"} onClick={(e) => { handleReject(row) }}> 拒绝 </Button>) : null}
<Button variant={"link"} size={"sm"} onClick={(e) => { handleVerify(row) }}>核验</Button></TableCell></TableRow>))}</TableBody></Table></div>
<div className={"flex justify-end items-center gap-4 mt-4"}><div className={"text-sm text-gray-600"}> 共 
{pagination.total}
 条 </div>
<div className={"flex items-center gap-2"}><Button variant={"outline"} size={"sm"} disabled={pagination.page === 1} onClick={(e) => { pagination.page--; fetchData() }}> 上一页 </Button>
<span className={"text-sm"}>{pagination.page}</span>
<Button variant={"outline"} size={"sm"} disabled={pagination.page * pagination.size >= pagination.total} onClick={(e) => { pagination.page++; fetchData() }}> 下一页 </Button></div></div></CardContent></Card>
<Dialog open={detailVisible.value} onOpenChange={(v) => { detailVisible.value = v }}><DialogContent className={"max-w-[1000px] max-h-[90vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{detailTitle.value}</DialogTitle>
<DialogDescription >查看资质详细信息</DialogDescription></DialogHeader>
<div className={"detail-content"} loading={detailLoading.value}><div className={"grid grid-cols-2 gap-6"}><div ><div className={"space-y-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-1"}><Label className={"text-gray-500"}>店铺名称</Label>
<div className={"font-medium"}>{currentDetail.value?.shopName}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>资质类型</Label>
<div className={"font-medium"}>{getQualificationTypeLabel(currentDetail.value?.qualificationType)}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>统一社会信用代码</Label>
<div className={"font-medium"}>{currentDetail.value?.creditCode || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>法定代表人</Label>
<div className={"font-medium"}>{currentDetail.value?.legalPerson || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>注册资本</Label>
<div className={"font-medium"}>{currentDetail.value?.registeredCapital || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>成立日期</Label>
<div className={"font-medium"}>{currentDetail.value?.establishDate || '-'}</div></div>
<div className={"space-y-1"}><Label className={"text-gray-500"}>营业期限</Label>
<div className={"font-medium"}>{currentDetail.value?.businessTerm || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-gray-500"}>注册地址</Label>
<div className={"font-medium"}>{currentDetail.value?.registerAddress || '-'}</div></div>
<div className={"space-y-1 col-span-2"}><Label className={"text-gray-500"}>经营范围</Label>
<div className={"text-sm whitespace-pre-wrap"}>{currentDetail.value?.businessScope || '-'}</div></div></div></div></div>
<div ><h4 className={"font-semibold mb-3"}>资质图片</h4>
<div className={"space-y-3"}>{(currentDetail.value?.qualificationImages)?.map((img, index) => (<div className={"w-full rounded-lg overflow-hidden cursor-pointer border"} key={index} onClick={(e) => { previewImage(img, currentDetail.value?.qualificationImages) }}><img className={"w-full h-auto"} src={img} /></div>))}</div></div></div>
<div className={"border-t pt-4 mt-6"}><h4 className={"font-semibold mb-3"}>工商核验信息</h4>
{currentDetail.value?.verification?.verified ? (<div className={"p-4 bg-green-50 border border-green-200 rounded-lg"}><div className={"flex items-center gap-2 mb-2"}><CircleCheck className={"w-5 h-5 text-green-600"} />
<span className={"font-semibold text-green-700"}>工商核验通过</span></div>
<div className={"text-sm space-y-1 text-green-600"}><p >核验时间：
{formatTime(currentDetail.value?.verification.verifiedTime)}</p>
<p >企业名称：
{currentDetail.value?.verification.companyName}</p>
<p >统一社会信用代码：
{currentDetail.value?.verification.creditCode}</p>
<p >登记状态：
{currentDetail.value?.verification.registrationStatus}</p></div></div>) : ((currentDetail.value?.verification?.failed ? (<div className={"p-4 bg-red-50 border border-red-200 rounded-lg"}><div className={"flex items-center gap-2 mb-2"}><CircleX className={"w-5 h-5 text-red-600"} />
<span className={"font-semibold text-red-700"}>工商核验失败</span></div>
<div className={"text-sm space-y-1 text-red-600"}><p >失败原因：
{currentDetail.value?.verification.failReason}</p>
<p >建议：请核实资质信息是否准确，或联系店铺经营者重新提交</p></div></div>) : (<div className={"p-4 bg-blue-50 border border-blue-200 rounded-lg"}><div className={"flex items-center gap-2 mb-2"}><Info className={"w-5 h-5 text-blue-600"} />
<span className={"font-semibold text-blue-700"}>尚未进行工商核验</span></div>
<p className={"text-sm text-blue-600"}>点击"工商核验"按钮，系统将自动对接工商系统核验资质真伪</p></div>)))}
{currentDetail.value?.verification?.failed ? (<div className={"p-4 bg-red-50 border border-red-200 rounded-lg"}><div className={"flex items-center gap-2 mb-2"}><CircleX className={"w-5 h-5 text-red-600"} />
<span className={"font-semibold text-red-700"}>工商核验失败</span></div>
<div className={"text-sm space-y-1 text-red-600"}><p >失败原因：
{currentDetail.value?.verification.failReason}</p>
<p >建议：请核实资质信息是否准确，或联系店铺经营者重新提交</p></div></div>) : (<div className={"p-4 bg-blue-50 border border-blue-200 rounded-lg"}><div className={"flex items-center gap-2 mb-2"}><Info className={"w-5 h-5 text-blue-600"} />
<span className={"font-semibold text-blue-700"}>尚未进行工商核验</span></div>
<p className={"text-sm text-blue-600"}>点击"工商核验"按钮，系统将自动对接工商系统核验资质真伪</p></div>)}
null</div>
<div className={"border-t pt-4 mt-6"}><h4 className={"font-semibold mb-3"}>审核操作</h4>
<div className={"space-y-4"}><div ><Label className={"mb-2 block"}>审核结果</Label>
<div className={"flex gap-4"}><div className={"flex items-center gap-2"}><ElCompat __tag="Radio"></ElCompat>
<Label htmlFor={"audit-approve"}>通过</Label></div>
<div className={"flex items-center gap-2"}><ElCompat __tag="Radio"></ElCompat>
<Label htmlFor={"audit-reject"}>拒绝</Label></div></div></div>
{auditForm.result === 'rejected' ? (<div ><Label className={"mb-2 block"}>拒绝原因</Label>
<Select value={auditForm.reason} onValueChange={(v) => { auditForm.reason = v }}><SelectTrigger ><SelectValue placeholder={"请选择原因"} /></SelectTrigger>
<SelectContent ><SelectItem value={"unclear_image"}>资质图片不清晰</SelectItem>
<SelectItem value={"expired"}>资质已过期</SelectItem>
<SelectItem value={"info_mismatch"}>信息与工商不符</SelectItem>
<SelectItem value={"fake"}>资质造假</SelectItem>
<SelectItem value={"other"}>其他</SelectItem></SelectContent></Select></div>) : null}
<div ><Label className={"mb-2 block"}>备注说明</Label>
<textarea className={"w-full min-h-[100px] p-2 border rounded-md resize-none"} value={auditForm.remark ?? ''} onChange={(e) => { auditForm.remark = e.target.value }} placeholder={"填写审核备注（选填）"} /></div></div></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { detailVisible.value = false }}>取消</Button>
<Button onClick={submitAudit}>提交审核</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={verifyVisible.value} onOpenChange={(v) => { verifyVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >工商核验</DialogTitle>
<DialogDescription >正在对接工商系统核验资质真伪</DialogDescription></DialogHeader>
<div className={"py-8"} loading={verifying.value}>{verifyResult.value ? (<div className={"text-center"}>{verifyResult.value?.verified ? (<div className={"mb-4"}><CircleCheck className={"w-16 h-16 text-green-600 mx-auto mb-4"} />
<h3 className={"text-xl font-semibold text-green-700 mb-2"}>核验通过</h3></div>) : (<div className={"mb-4"}><CircleX className={"w-16 h-16 text-red-600 mx-auto mb-4"} />
<h3 className={"text-xl font-semibold text-red-700 mb-2"}>核验失败</h3></div>)}
null
<div className={"text-sm space-y-2 text-gray-600"}><p >企业名称：
{verifyResult.value?.companyName}</p>
<p >统一社会信用代码：
{verifyResult.value?.creditCode}</p>
<p >登记状态：
{verifyResult.value?.registrationStatus}</p>
{verifyResult.value?.failReason ? (<p className={"text-red-600"}>失败原因：
{verifyResult.value?.failReason}</p>) : null}</div></div>) : null}</div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { verifyVisible.value = false }}>关闭</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={previewVisible.value} onOpenChange={(v) => { previewVisible.value = v }}><DialogContent className={"max-w-[800px]"}><div className={"space-y-2"}><img className={"w-full h-auto"} src={currentPreviewImage.value} />
<div className={"flex justify-center gap-2"}>{(currentPreviewImages.value)?.map((img, index) => (<Button variant={"outline"} size={"sm"} key={index} onClick={(e) => { currentPreviewImage.value = img }} className={cn("", { 'bg-primary text-primary-foreground': img === currentPreviewImage.value })}><img className={"w-12 h-12 object-cover rounded"} src={img} /></Button>))}</div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
