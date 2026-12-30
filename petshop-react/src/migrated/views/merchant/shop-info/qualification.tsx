// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/shop-info/qualification.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { toast } from 'sonner'
import { FileText, Upload, ZoomIn, Trash2, RefreshCw } from '@/migration/compat/icons'
import { useAsync } from '@/migration/compat/composables'
import {
  getMerchantQualifications,
  updateMerchantQualifications,
  uploadQualificationImage,
  type MerchantQualification,
  type QualificationImage
} from '@/api/merchant'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { CardHeader } from '@/components/ui/card'
import { CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

export const Qualification = QualificationPage
export default function QualificationPage() {
  const __vm = useCompatSetup(() => {
interface UploadImage {
  name: string
  url: string
  file?: File
}

const dialogVisible = ref(false)
const previewVisible = ref(false)
const currentImage = ref('')
const cropDialogVisible = ref(false)
const cropData = ref({
  x: 0,
  y: 0,
  width: 0,
  height: 0
})

const qualificationImages = ref<UploadImage[]>([])
const businessLicenseImages = ref<UploadImage[]>([])
const otherQualifications = ref<MerchantQualification[]>([])

const qualificationsAsync = useAsync<MerchantQualification[]>(async () => {
  try {
    const result = await getMerchantQualifications()
    return result
  } catch (error) {
    toast.error('获取资质信息失败')
    return []
  }
})

const loading = computed(() => qualificationsAsync.loading.value)

const fetchQualifications = async () => {
  const result = await qualificationsAsync.execute()
  if (result) {
    processQualifications(result)
  }
}

const processQualifications = (quals: MerchantQualification[]) => {
  businessLicenseImages.value = []
  otherQualifications.value = []
  
  quals.forEach(q => {
    if (q.type === 'business_license') {
      businessLicenseImages.value.push({
        name: q.fileName || '营业执照',
        url: q.imageUrl
      })
    } else {
      otherQualifications.value.push(q)
    }
  })
}

const handleBusinessLicenseUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    toast.error('只能上传图片文件!')
    return
  }
  if (!isLt2M) {
    toast.error('图片大小不能超过 2MB!')
    return
  }

  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'business_license')
    
    const result = await uploadQualificationImage(formData)
    
    businessLicenseImages.value.push({
      name: file.name || '营业执照',
      url: result.imageUrl
    })
    
    toast.success('上传成功')
    await fetchQualifications()
  } catch (error) {
    toast.error('上传失败，请稍后重试')
  }
  
  input.value = ''
}

const handleOtherQualificationUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    toast.error('只能上传图片文件!')
    return
  }
  if (!isLt2M) {
    toast.error('图片大小不能超过 2MB!')
    return
  }

  cropData.value = {
    x: 0,
    y: 0,
    width: 0,
    height: 0
  }
  currentImage.value = URL.createObjectURL(file)
  cropDialogVisible.value = true
  
  input.value = ''
}

const handleCropConfirm = async () => {
  try {
    const formData = new FormData()
    formData.append('type', 'other')
    formData.append('name', '资质认证')
    
    const result = await uploadQualificationImage(formData)
    
    otherQualifications.value.push({
      id: result.id,
      type: 'other',
      name: '资质认证',
      imageUrl: result.imageUrl,
      status: 'pending',
      uploadedAt: new Date().toISOString()
    })
    
    toast.success('上传成功')
    cropDialogVisible.value = false
    await fetchQualifications()
  } catch (error) {
    toast.error('上传失败，请稍后重试')
  }
}

const handlePreview = (url: string) => {
  currentImage.value = url
  previewVisible.value = true
}

const handleDelete = async (qualification: MerchantQualification) => {
  if (!confirm('确定要删除该资质吗？')) return
  
  try {
    await updateMerchantQualifications(qualification.id, {
      status: 'deleted'
    })
    
    toast.success('删除成功')
    await fetchQualifications()
  } catch (error: any) {
    toast.error('删除失败，请稍后重试')
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '审核中',
    approved: '已通过',
    rejected: '已拒绝',
    deleted: '已删除'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchQualifications()
})

    return { __jsx: () => (
<div className={"vs-olwgm6 shop-qualification p-6 space-y-6"}><div className={"page-header"}><h2 className={"text-2xl font-semibold"}>资质管理</h2></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-6"}><Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><FileText className={"h-5 w-5"} />
 营业执照 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div ><div className={"text-center py-4"}><label className={"cursor-pointer"}><input className={"hidden"} type={"file"} accept={"image/*"} disabled={loading.value} onChange={handleBusinessLicenseUpload} />
<Button disabled={loading.value}><Upload className={"mr-1 h-4 w-4"} />
 上传营业执照 </Button></label>
<div className={"mt-2 text-sm text-muted-foreground"}> 支持 JPG、PNG 格式，大小不超过 2MB </div></div>
<div className={"border-t my-4"} />
<div className={"grid grid-cols-1 sm:grid-cols-2 gap-4"}>{(businessLicenseImages.value)?.map((img, index) => (<div className={"border rounded-lg overflow-hidden hover:shadow-md transition-shadow"} key={index}><img className={"w-full h-[200px] object-cover cursor-pointer"} src={img.url} alt={img.name} onClick={(e) => { handlePreview(img.url) }} />
<div className={"p-3 flex justify-between items-center bg-white"}><span className={"text-sm truncate flex-1"}>{img.name}</span>
<Button variant={"ghost"} size={"icon"} onClick={(e) => { handlePreview(img.url) }}><ZoomIn className={"h-4 w-4"} /></Button></div></div>))}</div>
{businessLicenseImages.value?.length === 0 ? (<div className={"text-center py-8 text-muted-foreground"}> 暂无营业执照 </div>) : null}</div>)}
null</CardContent></Card>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><FileText className={"h-5 w-5"} />
 其他资质认证 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div ><div className={"text-center py-4"}><label className={"cursor-pointer"}><input className={"hidden"} type={"file"} accept={"image/*"} disabled={loading.value} onChange={handleOtherQualificationUpload} />
<Button disabled={loading.value}><Upload className={"mr-1 h-4 w-4"} />
 上传资质 </Button></label>
<div className={"mt-2 text-sm text-muted-foreground"}> 支持 JPG、PNG 格式，大小不超过 2MB </div></div>
<div className={"border-t my-4"} />
<Table ><TableHeader ><TableRow ><TableHead >资质名称</TableHead>
<TableHead className={"w-[100px]"}>预览</TableHead>
<TableHead className={"w-[100px]"}>状态</TableHead>
<TableHead >上传时间</TableHead>
<TableHead className={"w-[100px]"}>操作</TableHead></TableRow></TableHeader>
<TableBody >{(otherQualifications.value)?.map((row) => (<TableRow key={row.id}><TableCell >{row.name}</TableCell>
<TableCell ><img className={"w-[60px] h-[60px] object-cover cursor-pointer rounded"} src={row.imageUrl} alt={row.name} onClick={(e) => { handlePreview(row.imageUrl) }} /></TableCell>
<TableCell ><Badge variant={getStatusType(row.status)}>{getStatusText(row.status)}</Badge></TableCell>
<TableCell >{formatDate(row.uploadedAt)}</TableCell>
<TableCell ><div className={"flex gap-1"}><Button variant={"ghost"} size={"icon"} onClick={(e) => { handlePreview(row.imageUrl) }}><ZoomIn className={"h-4 w-4"} /></Button>
{row.status !== 'deleted' ? (<Button className={"text-red-600"} variant={"ghost"} size={"icon"} onClick={(e) => { handleDelete(row) }}><Trash2 className={"h-4 w-4"} /></Button>) : null}</div></TableCell></TableRow>))}
{otherQualifications.value?.length === 0 ? (<TableRow ><TableCell className={"text-center py-8 text-muted-foreground"} colSpan={"5"}> 暂无其他资质 </TableCell></TableRow>) : null}</TableBody></Table></div>)}
null</CardContent></Card></div>
<Card ><CardHeader ><CardTitle className={"flex items-center gap-2"}><FileText className={"h-5 w-5"} />
 资质审核状态 </CardTitle></CardHeader>
<CardContent >{loading.value ? (<div className={"flex items-center justify-center py-12"}><svg className={"h-8 w-8 animate-spin text-primary"} xmlns={"http://www.w3.org/2000/svg"} fill={"none"} viewBox={"0 0 24 24"}><circle className={"opacity-25"} cx={"12"} cy={"12"} r={"10"} stroke={"currentColor"} strokeWidth={"4"} />
<path className={"opacity-75"} fill={"currentColor"} d={"M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"} /></svg></div>) : (<div className={"grid grid-cols-2 md:grid-cols-4 gap-4"}><div className={"border rounded-lg p-4"}><div className={"text-sm text-muted-foreground"}>营业执照数量</div>
<div className={"text-2xl font-bold mt-1"}>{businessLicenseImages.value?.length}</div></div>
<div className={"border rounded-lg p-4"}><div className={"text-sm text-muted-foreground"}>其他资质数量</div>
<div className={"text-2xl font-bold mt-1"}>{otherQualifications.value?.length}</div></div>
<div className={"border rounded-lg p-4"}><div className={"text-sm text-muted-foreground"}>已通过数量</div>
<div className={"text-2xl font-bold mt-1 text-green-600"}>{otherQualifications.value?.filter(q => q.status === 'approved').length}</div></div>
<div className={"border rounded-lg p-4"}><div className={"text-sm text-muted-foreground"}>审核中数量</div>
<div className={"text-2xl font-bold mt-1 text-orange-600"}>{otherQualifications.value?.filter(q => q.status === 'pending').length}</div></div></div>)}
null</CardContent></Card>
<Dialog open={previewVisible.value} onOpenChange={(v) => { previewVisible.value = v }}><DialogContent className={"max-w-[800px]"}><DialogHeader ><DialogTitle >图片预览</DialogTitle></DialogHeader>
<div className={"flex justify-center"}><img className={"max-w-full max-h-[600px] object-contain"} src={currentImage.value} alt={"预览"} /></div></DialogContent></Dialog>
<Dialog open={cropDialogVisible.value} onOpenChange={(v) => { cropDialogVisible.value = v }}><DialogContent className={"max-w-[600px]"}><DialogHeader ><DialogTitle >裁剪图片</DialogTitle></DialogHeader>
<div className={"space-y-4"}><img className={"max-w-full max-h-[400px] object-contain mx-auto"} src={currentImage.value} alt={"裁剪预览"} />
<p className={"text-sm text-muted-foreground text-center"}> 图片裁剪功能占位符 </p>
<p className={"text-sm text-muted-foreground text-center"}> 实际项目中可使用 vue-cropper 等库实现 </p></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { cropDialogVisible.value = false }}>取消</Button>
<Button onClick={handleCropConfirm}>确认裁剪</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
