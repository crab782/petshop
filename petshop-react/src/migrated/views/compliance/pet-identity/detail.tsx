// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/compliance/pet-identity/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Edit,
  FileText,
  AlertTriangle,
  CircleUser,
  Plus,
  Trash2,
  QrCode,
  Info
} from '@/migration/compat/icons'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  registerLost,
  getVaccinationRecords,
  addVaccinationRecord
} from '@/api/compliance/pet-identity'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
// 路由实例
const router = getRouter()
const route = getRoute()

// 加载状态
const loading = ref(false)

// 宠物详情数据
const petDetail = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  age: 0,
  gender: '',
  color: '',
  weight: 0,
  healthStatus: '',
  neutered: false,
  description: '',
  avatar: '',
  chipCode: '',
  createdAt: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: ''
})

// 免疫记录
const vaccinationRecords = ref<any[]>([])

// 免疫记录对话框
const vaccinationDialogVisible = ref(false)
const vaccinationForm = reactive({
  vaccineName: '',
  vaccinationTime: '',
  hospital: '',
  nextVaccinationTime: '',
  remark: ''
})

// 免疫记录验证错误
const vaccinationErrors = reactive<Record<string, string>>({})

// 丢失登记对话框
const lostDialogVisible = ref(false)
const lostForm = reactive({
  lostTime: '',
  lostLocation: '',
  contactPhone: '',
  description: ''
})

// 丢失登记验证错误
const lostErrors = reactive<Record<string, string>>({})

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
 * 加载宠物详情
 */
const loadPetDetail = async () => {
  const petId = route.query.id
  if (!petId) {
    toast.error('宠物 ID 不能为空')
    return
  }

  loading.value = true
  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petDetail.value = res.data
    } else {
      toast.error(res.message || '获取宠物详情失败')
    }
  } catch (error) {
    console.error('获取宠物详情失败:', error)
    toast.error('获取宠物详情失败')
  } finally {
    loading.value = false
  }
}

/**
 * 加载芯片信息
 */
const loadChipInfo = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getChipInfo(petId)
    if (res.code === 0) {
      chipInfo.value = res.data || {}
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 加载免疫记录
 */
const loadVaccinationRecords = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await getVaccinationRecords(petId)
    if (res.code === 0) {
      vaccinationRecords.value = res.data || []
    }
  } catch (error) {
    console.error('获取免疫记录失败:', error)
  }
}

/**
 * 编辑宠物信息
 */
const handleEdit = () => {
  router.push(`/compliance/pet-identity/create?id=${route.query.id}`)
}

/**
 * 编辑芯片信息
 */
const handleEditChip = () => {
  router.push(`/compliance/pet-identity/chip?id=${route.query.id}`)
}

/**
 * 生成电子档案
 */
const handleGenerateArchive = async () => {
  try {
    const res = await generateArchive(route.query.id)
    if (res.code === 0) {
      toast.success('档案生成成功')
      router.push(`/compliance/pet-identity/archive?id=${route.query.id}`)
    } else {
      toast.error(res.message || '档案生成失败')
    }
  } catch (error) {
    console.error('档案生成失败:', error)
    toast.error('档案生成失败')
  }
}

/**
 * 标记丢失
 */
const handleMarkLost = () => {
  lostErrors.lostTime = ''
  lostErrors.lostLocation = ''
  lostErrors.contactPhone = ''
  lostDialogVisible.value = true
}

/**
 * 验证丢失登记表
 */
const validateLostForm = (): boolean => {
  lostErrors.lostTime = ''
  lostErrors.lostLocation = ''
  lostErrors.contactPhone = ''

  let isValid = true

  if (!lostForm.lostTime) {
    lostErrors.lostTime = '请选择丢失时间'
    isValid = false
  }
  if (!lostForm.lostLocation) {
    lostErrors.lostLocation = '请输入丢失地点'
    isValid = false
  }
  if (!lostForm.contactPhone) {
    lostErrors.contactPhone = '请输入联系电话'
    isValid = false
  } else if (!/^1[3-9]\d{9}$/.test(lostForm.contactPhone)) {
    lostErrors.contactPhone = '请输入正确的手机号码'
    isValid = false
  }

  return isValid
}

/**
 * 提交丢失登记
 */
const handleSubmitLost = async () => {
  if (!validateLostForm()) return

  try {
    const res = await registerLost(route.query.id, lostForm)
    if (res.code === 0) {
      toast.success('丢失登记成功')
      lostDialogVisible.value = false
      loadPetDetail()
    } else {
      toast.error(res.message || '丢失登记失败')
    }
  } catch (error) {
    console.error('丢失登记失败:', error)
    toast.error('丢失登记失败')
  }
}

/**
 * 添加免疫记录
 */
const handleAddVaccination = () => {
  vaccinationErrors.vaccineName = ''
  vaccinationErrors.vaccinationTime = ''
  vaccinationErrors.hospital = ''
  vaccinationForm.vaccineName = ''
  vaccinationForm.vaccinationTime = ''
  vaccinationForm.hospital = ''
  vaccinationForm.nextVaccinationTime = ''
  vaccinationForm.remark = ''
  vaccinationDialogVisible.value = true
}

/**
 * 验证免疫记录表单
 */
const validateVaccinationForm = (): boolean => {
  vaccinationErrors.vaccineName = ''
  vaccinationErrors.vaccinationTime = ''
  vaccinationErrors.hospital = ''

  let isValid = true

  if (!vaccinationForm.vaccineName) {
    vaccinationErrors.vaccineName = '请输入疫苗名称'
    isValid = false
  }
  if (!vaccinationForm.vaccinationTime) {
    vaccinationErrors.vaccinationTime = '请选择接种时间'
    isValid = false
  }
  if (!vaccinationForm.hospital) {
    vaccinationErrors.hospital = '请输入接种医院'
    isValid = false
  }

  return isValid
}

/**
 * 提交免疫记录
 */
const handleSubmitVaccination = async () => {
  if (!validateVaccinationForm()) return

  try {
    const res = await addVaccinationRecord(route.query.id, vaccinationForm)
    if (res.code === 0) {
      toast.success('免疫记录添加成功')
      vaccinationDialogVisible.value = false
      loadVaccinationRecords()
    } else {
      toast.error(res.message || '免疫记录添加失败')
    }
  } catch (error) {
    console.error('免疫记录添加失败:', error)
    toast.error('免疫记录添加失败')
  }
}

/**
 * 删除免疫记录
 */
const handleDeleteVaccination = (row: any) => {
  if (confirm('确定要删除这条免疫记录吗？')) {
    // TODO: 调用删除免疫记录 API
    toast.success('删除成功')
    loadVaccinationRecords()
  }
}

/**
 * 返回上一页
 */
const handleBack = () => {
  router.back()
}

// 组件挂载时加载数据
onMounted(() => {
  loadPetDetail()
  loadChipInfo()
  loadVaccinationRecords()
})

    return { __jsx: () => (
<div className={"vs-ns7lz4 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-semibold text-foreground"}>宠物身份详情</h2>
<div className={"flex gap-2"}><Button onClick={handleEdit}><Edit className={"w-4 h-4 mr-2"} />
 编辑 </Button>
<Button variant={"default"} onClick={handleGenerateArchive}><FileText className={"w-4 h-4 mr-2"} />
 生成电子档案 </Button>
<Button className={"bg-yellow-500 hover:bg-yellow-600"} variant={"default"} onClick={handleMarkLost}><AlertTriangle className={"w-4 h-4 mr-2"} />
 标记丢失 </Button>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回列表 </Button></div></div>
<div className={"flex justify-center items-center py-24"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>
null
<Dialog open={vaccinationDialogVisible.value} onOpenChange={(e) => { vaccinationDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >添加免疫记录</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>疫苗名称 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入疫苗名称"} className={cn("", { 'border-red-500': vaccinationErrors.vaccineName })} />
<span className={"text-xs text-red-500"}>{vaccinationErrors.vaccineName}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>接种时间 
<span className={"text-red-500"}>*</span></label>
<Input type={"datetime-local"} className={cn("", { 'border-red-500': vaccinationErrors.vaccinationTime })} />
<span className={"text-xs text-red-500"}>{vaccinationErrors.vaccinationTime}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>接种医院 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入接种医院"} className={cn("", { 'border-red-500': vaccinationErrors.hospital })} />
<span className={"text-xs text-red-500"}>{vaccinationErrors.hospital}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>下次接种时间</label>
<Input type={"datetime-local"} /></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>备注</label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"} placeholder={"请输入备注（可选）"} rows={"3"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { vaccinationDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmitVaccination}>确定</Button></DialogFooter></DialogContent></Dialog>
<Dialog open={lostDialogVisible.value} onOpenChange={(e) => { lostDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >宠物丢失登记</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>丢失时间 
<span className={"text-red-500"}>*</span></label>
<Input type={"datetime-local"} className={cn("", { 'border-red-500': lostErrors.lostTime })} />
<span className={"text-xs text-red-500"}>{lostErrors.lostTime}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>丢失地点 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入丢失地点"} className={cn("", { 'border-red-500': lostErrors.lostLocation })} />
<span className={"text-xs text-red-500"}>{lostErrors.lostLocation}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>联系电话 
<span className={"text-red-500"}>*</span></label>
<Input placeholder={"请输入联系电话"} className={cn("", { 'border-red-500': lostErrors.contactPhone })} />
<span className={"text-xs text-red-500"}>{lostErrors.contactPhone}</span></div>
<div className={"flex flex-col gap-1.5"}><label className={"text-sm font-medium"}>丢失描述</label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 resize-none"} placeholder={"请详细描述丢失情况"} rows={"4"} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { lostDialogVisible.value = false }}>取消</Button>
<Button onClick={handleSubmitLost}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
