// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/compliance/pet-identity/archive.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import {
  ArrowLeft,
  Download,
  Printer,
  CircleUser,
  QrCode,
  Info
} from '@/migration/compat/icons'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  getPetIdentityDetail,
  getChipInfo,
  generateArchive,
  getVaccinationRecords,
  downloadArchive
} from '@/api/compliance/pet-identity'
import './archive.migrated.css'

export const Archive = ArchivePage
export default function ArchivePage() {
  const __vm = useCompatSetup(() => {
// 路由实例
const router = getRouter()
const route = getRoute()

// 加载状态
const loading = ref(false)
const downloading = ref(false)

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
  avatar: ''
})

// 芯片信息
const chipInfo = ref<any>({
  chipCode: '',
  brand: '',
  implantTime: ''
})

// 档案数据
const archiveData = ref<any>({
  archiveNumber: '',
  qrCode: '',
  generatedAt: ''
})

// 免疫记录
const vaccinationRecords = ref<any[]>([])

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
    if (res.code === 0 && res.data) {
      chipInfo.value = res.data
    }
  } catch (error) {
    console.error('获取芯片信息失败:', error)
  }
}

/**
 * 加载档案数据
 */
const loadArchive = async () => {
  const petId = route.query.id
  if (!petId) return

  try {
    const res = await generateArchive(petId)
    if (res.code === 0) {
      archiveData.value = res.data
    }
  } catch (error) {
    console.error('获取档案数据失败:', error)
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
 * 下载档案（PDF）
 */
const handleDownload = async () => {
  const petId = route.query.id
  if (!petId) {
    toast.error('宠物 ID 不能为空')
    return
  }

  downloading.value = true
  try {
    const blob = await downloadArchive(petId)
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `宠物档案_${petDetail.value.name}_${petId}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    window.URL.revokeObjectURL(url)
    toast.success('档案下载成功')
  } catch (error) {
    console.error('下载档案失败:', error)
    toast.error('下载档案失败')
  } finally {
    downloading.value = false
  }
}

/**
 * 打印档案
 */
const handlePrint = () => {
  window.print()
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
  loadArchive()
  loadVaccinationRecords()
})

    return { __jsx: () => (
<div className={"vs-p2pvoj p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-semibold text-foreground"}>宠物电子档案</h2>
<div className={"flex gap-2"}><Button className={"bg-green-500 hover:bg-green-600"} variant={"default"} loading={downloading.value} onClick={handleDownload}><Download className={"w-4 h-4 mr-2"} />
 下载档案（PDF） </Button>
<Button variant={"default"} onClick={handlePrint}><Printer className={"w-4 h-4 mr-2"} />
 打印档案 </Button>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回详情 </Button></div></div>
<div className={"flex justify-center items-center py-24"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>
null</div>
    ) }
  })
  return __vm.__jsx()
}
