// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/compliance/pet-identity/chip.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive, computed, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft, CircleUser, Info, QrCode } from '@/migration/compat/icons'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'
import { Label } from '@/components/ui/label'
import { Dialog } from '@/components/ui/dialog'
import { DialogContent } from '@/components/ui/dialog'
import { DialogHeader } from '@/components/ui/dialog'
import { DialogTitle } from '@/components/ui/dialog'
import { DialogFooter } from '@/components/ui/dialog'
import {
  getPetIdentityDetail,
  getChipInfo,
  saveChipInfo
} from '@/api/compliance/pet-identity'

export const Chip = ChipPage
export default function ChipPage() {
  const __vm = useCompatSetup(() => {
// 路由实例
const router = useRouter()
const route = useRoute()

// 提交加载状态
const submitLoading = ref(false)

// 是否为编辑模式
const isEdit = computed(() => !!chipInfo.value.chipCode)

// 宠物信息
const petInfo = ref<any>({
  id: '',
  name: '',
  type: '',
  breed: '',
  gender: '',
  avatar: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: '',
  remark: ''
})

// 表单数据
const formData = reactive({
  chipCode: '',
  brand: '',
  implantTime: '',
  implantLocation: '',
  remark: ''
})

// 表单错误
const formErrors = reactive<Record<string, string>>({})

// 扫码对话框
const scanDialogVisible = ref(false)
const scanInput = ref('')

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
 * 表单验证
 */
const validate = (): boolean => {
  formErrors.chipCode = ''
  formErrors.brand = ''
  formErrors.implantTime = ''
  formErrors.implantLocation = ''

  let isValid = true

  if (!formData.chipCode) {
    formErrors.chipCode = '请输入芯片编码'
    isValid = false
  } else if (!/^\d{15}$/.test(formData.chipCode)) {
    formErrors.chipCode = '芯片编码必须为15位数字'
    isValid = false
  }
  if (!formData.brand) {
    formErrors.brand = '请选择芯片品牌'
    isValid = false
  }
  if (!formData.implantTime) {
    formErrors.implantTime = '请选择植入时间'
    isValid = false
  }
  if (!formData.implantLocation) {
    formErrors.implantLocation = '请选择植入位置'
    isValid = false
  }

  return isValid
}

/**
 * 加载宠物信息
 */
const loadPetInfo = async () => {
  const petId = route.query.id
  if (!petId) {
    toast.error('宠物 ID 不能为空')
    return
  }

  try {
    const res = await getPetIdentityDetail(petId)
    if (res.code === 0) {
      petInfo.value = res.data
    }
  } catch (error) {
    console.error('获取宠物信息失败:', error)
    toast.error('获取宠物信息失败')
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
    if (res.code === 0 && res.data) {
      chipInfo.value = res.data
      formData.chipCode = res.data.chipCode || ''
      formData.brand = res.data.brand || ''
      formData.implantTime = res.data.implantTime || ''
      formData.implantLocation = res.data.implantLocation || ''
      formData.remark = res.data.remark || ''
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 扫码录入
 */
const handleScanChip = () => {
  scanDialogVisible.value = true
  scanInput.value = ''
}

/**
 * 确认扫码
 */
const handleScanConfirm = () => {
  const code = scanInput.value.trim()
  if (!code) {
    toast.warning('请输入芯片编码')
    return
  }

  if (!/^\d{15}$/.test(code)) {
    toast.error('芯片编码必须为15位数字')
    return
  }

  formData.chipCode = code
  scanDialogVisible.value = false
  toast.success('扫码成功')
}

/**
 * 提交表单
 */
const handleSubmit = async () => {
  if (!validate()) return

  submitLoading.value = true
  try {
    const petId = route.query.id
    const data = {
      chipCode: formData.chipCode,
      brand: formData.brand,
      implantTime: formData.implantTime,
      implantLocation: formData.implantLocation,
      remark: formData.remark
    }

    const res = await saveChipInfo(petId, data)
    if (res.code === 0) {
      toast.success(isEdit.value ? '修改成功' : '录入成功')
      handleBack()
    } else {
      toast.error(res.message || (isEdit.value ? '修改失败' : '录入失败'))
    }
  } catch (error) {
    console.error('提交失败:', error)
    toast.error(isEdit.value ? '修改失败' : '录入失败')
  } finally {
    submitLoading.value = false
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
  loadPetInfo()
  loadChipInfo()
})

    return { __jsx: () => (
<div className={"vs-806v2d p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-semibold text-foreground"}>{isEdit.value ? '编辑芯片信息' : '录入芯片信息'}</h2>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回详情 </Button></div>
<Card className={"mb-6"}><CardContent className={"pt-6"}><div className={"flex items-center gap-5"}>{petInfo.value?.avatar ? (<img className={"w-[60px] h-[60px] rounded-lg object-cover"} src={petInfo.value?.avatar} />) : (<CircleUser className={"w-[60px] h-[60px] text-muted-foreground"} />)}
null
<div ><h3 className={"text-lg font-semibold text-foreground"}>{petInfo.value?.name}</h3>
<div className={"flex items-center gap-2 mt-1"}><Badge className={"text-xs"} variant={getTypeVariant(petInfo.value?.type)}>{petInfo.value?.type}</Badge>
<span className={"text-sm text-muted-foreground"}>{petInfo.value?.breed}</span>
<Badge className={"text-xs"} variant={petInfo.value?.gender === 'male' ? 'default' : 'secondary'}>{petInfo.value?.gender === 'male' ? '公' : '母'}</Badge></div></div></div></CardContent></Card>
<Card ><CardHeader ><CardTitle >芯片信息</CardTitle></CardHeader>
<CardContent ><div className={"max-w-lg space-y-6"}><div className={"flex flex-col gap-1.5"}><Label >芯片编码 
<span className={"text-red-500"}>*</span></Label>
<div className={"flex gap-2"}><Input value={formData.chipCode ?? ''} onChange={(e) => { formData.chipCode = e.target?.value ?? e }} placeholder={"请输入15位数字芯片编码"} maxLength={"15"} className={cn("flex-1", { 'border-red-500': formErrors.chipCode })} />
<Button variant={"outline"} onClick={handleScanChip}><QrCode className={"w-4 h-4 mr-2"} />
 扫码录入 </Button></div>
{formErrors.chipCode ? (<span className={"text-sm text-red-500"}>{formErrors.chipCode}</span>) : null}
<div className={"flex items-center gap-1 text-xs text-muted-foreground mt-1"}><Info className={"w-3 h-3"} />
<span >芯片编码为15位数字，可通过扫描芯片二维码自动录入</span></div></div>
<div className={"flex flex-col gap-1.5"}><Label >芯片品牌 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.brand} onValueChange={(v) => { formData.brand = v }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.brand })}><SelectValue placeholder={"请选择芯片品牌"} /></SelectTrigger>
<SelectContent ><SelectItem value={"瑞沃德"}>瑞沃德</SelectItem>
<SelectItem value={"英诺特"}>英诺特</SelectItem>
<SelectItem value={"达尔文"}>达尔文</SelectItem>
<SelectItem value={"其他"}>其他</SelectItem></SelectContent></Select>
{formErrors.brand ? (<span className={"text-sm text-red-500"}>{formErrors.brand}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >植入时间 
<span className={"text-red-500"}>*</span></Label>
<Input type={"datetime-local"} value={formData.implantTime ?? ''} onChange={(e) => { formData.implantTime = e.target?.value ?? e }} className={cn("", { 'border-red-500': formErrors.implantTime })} />
{formErrors.implantTime ? (<span className={"text-sm text-red-500"}>{formErrors.implantTime}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >植入位置 
<span className={"text-red-500"}>*</span></Label>
<Select value={formData.implantLocation} onValueChange={(v) => { formData.implantLocation = v }}><SelectTrigger className={cn("", { 'border-red-500': formErrors.implantLocation })}><SelectValue placeholder={"请选择植入位置"} /></SelectTrigger>
<SelectContent ><SelectItem value={"颈部皮下"}>颈部皮下</SelectItem>
<SelectItem value={"背部皮下"}>背部皮下</SelectItem>
<SelectItem value={"左耳后"}>左耳后</SelectItem>
<SelectItem value={"右耳后"}>右耳后</SelectItem>
<SelectItem value={"其他位置"}>其他位置</SelectItem></SelectContent></Select>
{formErrors.implantLocation ? (<span className={"text-sm text-red-500"}>{formErrors.implantLocation}</span>) : null}</div>
<div className={"flex flex-col gap-1.5"}><Label >备注说明</Label>
<textarea className={"flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.remark ?? ''} onChange={(e) => { formData.remark = e.target.value }} placeholder={"请输入备注说明（可选）"} maxLength={"200"} rows={"3"} />
<span className={"text-xs text-muted-foreground"}>{formData.remark.length}
/200</span></div>
<div className={"flex gap-4 pt-4"}><Button loading={submitLoading.value} onClick={handleSubmit}>{isEdit.value ? '保存修改' : '立即录入'}</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div></CardContent></Card>
<Dialog open={scanDialogVisible.value} onOpenChange={(e) => { scanDialogVisible.value = e }}><DialogContent ><DialogHeader ><DialogTitle >扫描芯片二维码</DialogTitle></DialogHeader>
<div className={"py-6"}><div className={"flex flex-col items-center gap-4 text-center"}><QrCode className={"w-16 h-16 text-muted-foreground opacity-50"} />
<div ><p className={"text-sm font-medium mb-1"}>扫码设备连接中</p>
<p className={"text-xs text-muted-foreground"}>请使用扫码枪扫描芯片二维码，或手动输入芯片编码</p></div>
<Input className={"w-full"} value={scanInput.value ?? ''} onChange={(e) => { scanInput.value = e.target?.value ?? e }} placeholder={"或手动输入芯片编码"} maxLength={"15"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleScanConfirm)(e) }} /></div></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { scanDialogVisible.value = false }}>取消</Button>
<Button onClick={handleScanConfirm}>确定</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
