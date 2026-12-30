// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/compliance/pet-identity/archive.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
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
const router = useRouter()
const route = useRoute()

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
{loading.value ? (<div className={"flex justify-center items-center py-24"}><div className={"animate-spin rounded-full h-12 w-12 border-b-2 border-primary"} /></div>) : (<div className={"grid grid-cols-1 lg:grid-cols-3 gap-6"}><div className={"lg:col-span-1 space-y-6"}><Card ><CardHeader ><CardTitle >档案二维码</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-5"}>{archiveData.value?.qrCode ? (<div className={"w-[200px] h-[200px]"}><img className={"w-full h-full object-contain"} src={archiveData.value?.qrCode} alt={"档案二维码"} /></div>) : (<div className={"flex flex-col items-center gap-2 text-muted-foreground"}><QrCode className={"w-[100px] h-[100px] opacity-50"} />
<p className={"text-sm"}>二维码生成中</p></div>)}
null</div>
<div className={"text-center py-4 border-t mt-4"}><p className={"text-sm font-semibold text-foreground"}>档案编号：
{archiveData.value?.archiveNumber || '暂无'}</p></div></CardContent></Card>
<Card ><CardHeader ><CardTitle >宠物照片</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-2"}>{petDetail.value?.avatar ? (<img className={"w-[180px] h-[180px] rounded-lg object-cover"} src={petDetail.value?.avatar} />) : (<CircleUser className={"w-[100px] h-[100px] text-muted-foreground"} />)}
null</div></CardContent></Card>
<Card ><CardHeader ><CardTitle >芯片信息</CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}><div className={"flex justify-between items-center py-2 border-b"}><span className={"text-sm text-muted-foreground"}>芯片编码</span>
<span className={"text-sm font-mono font-medium text-primary"}>{chipInfo.value?.chipCode || '未录入'}</span></div>
<div className={"flex justify-between items-center py-2 border-b"}><span className={"text-sm text-muted-foreground"}>芯片品牌</span>
<span className={"text-sm"}>{chipInfo.value?.brand || '未知'}</span></div>
<div className={"flex justify-between items-center py-2"}><span className={"text-sm text-muted-foreground"}>植入时间</span>
<span className={"text-sm"}>{chipInfo.value?.implantTime || '未知'}</span></div></div></CardContent></Card></div>
<div className={"lg:col-span-2 space-y-6"}><Card ><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >基本信息</CardTitle>
<Badge variant={"success"}>电子档案</Badge></div></CardHeader>
<CardContent ><div className={"grid grid-cols-2 gap-4"}><div className={"col-span-2 flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物名称</span>
<span className={"text-xl font-semibold"}>{petDetail.value?.name}</span></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物类型</span>
<Badge className={"w-fit"} variant={getTypeVariant(petDetail.value?.type)}>{petDetail.value?.type}</Badge></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物品种</span>
<span className={"text-sm"}>{petDetail.value?.breed}</span></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物年龄</span>
<span className={"text-sm"}>{petDetail.value?.age}
岁</span></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物性别</span>
<Badge className={"w-fit"} variant={petDetail.value?.gender === 'male' ? 'default' : 'secondary'}>{petDetail.value?.gender === 'male' ? '雄性' : '雌性'}</Badge></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物颜色</span>
<span className={"text-sm"}>{petDetail.value?.color}</span></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>宠物体重</span>
<span className={"text-sm"}>{petDetail.value?.weight}
kg</span></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>健康状态</span>
<Badge className={"w-fit"} variant={getHealthStatusVariant(petDetail.value?.healthStatus)}>{getHealthStatusText(petDetail.value?.healthStatus)}</Badge></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>是否绝育</span>
<Badge className={"w-fit"} variant={petDetail.value?.neutered ? 'success' : 'secondary'}>{petDetail.value?.neutered ? '已绝育' : '未绝育'}</Badge></div>
<div className={"flex flex-col py-2"}><span className={"text-sm text-muted-foreground"}>档案生成时间</span>
<span className={"text-sm"}>{archiveData.value?.generatedAt || '暂无'}</span></div></div>
{petDetail.value?.description ? (<div className={"mt-6"}><div className={"font-medium text-sm text-muted-foreground mb-2"}>宠物描述</div>
<div className={"p-4 bg-muted rounded-md text-sm text-foreground"}>{petDetail.value?.description}</div></div>) : null}</CardContent></Card>
<Card ><CardHeader ><CardTitle >免疫记录</CardTitle></CardHeader>
<CardContent >{vaccinationRecords.value?.length > 0 ? (<div className={"overflow-x-auto"}><table className={"w-full"}><thead ><tr className={"border-b bg-muted/50"}><th className={"px-4 py-3 text-left text-sm font-medium w-[150px]"}>疫苗名称</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[160px]"}>接种时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[180px]"}>接种医院</th>
<th className={"px-4 py-3 text-left text-sm font-medium w-[160px]"}>下次接种时间</th>
<th className={"px-4 py-3 text-left text-sm font-medium"}>备注</th></tr></thead>
<tbody >{(vaccinationRecords.value)?.map((record) => (<tr className={"border-b hover:bg-muted/50"} key={record.id}><td className={"px-4 py-3 text-sm"}>{record.vaccineName}</td>
<td className={"px-4 py-3 text-sm"}>{record.vaccinationTime}</td>
<td className={"px-4 py-3 text-sm"}>{record.hospital}</td>
<td className={"px-4 py-3 text-sm"}>{record.nextVaccinationTime}</td>
<td className={"px-4 py-3 text-sm"}>{record.remark}</td></tr>))}</tbody></table></div>) : (<div className={"py-6 text-center text-muted-foreground"}><p className={"text-sm"}>暂无免疫记录</p></div>)}
null</CardContent></Card>
<Card ><CardHeader ><CardTitle >档案说明</CardTitle></CardHeader>
<CardContent ><div className={"space-y-3"}><div className={"flex items-start gap-2 text-sm text-muted-foreground"}><Info className={"w-4 h-4 mt-0.5 shrink-0"} />
<p >本电子档案包含宠物的基本信息、芯片信息和免疫记录，是宠物身份的重要证明。</p></div>
<div className={"flex items-start gap-2 text-sm text-muted-foreground"}><Info className={"w-4 h-4 mt-0.5 shrink-0"} />
<p >请妥善保管档案文件，建议定期更新免疫记录。</p></div>
<div className={"flex items-start gap-2 text-sm text-muted-foreground"}><Info className={"w-4 h-4 mt-0.5 shrink-0"} />
<p >扫描二维码可快速查看宠物电子档案信息。</p></div></div></CardContent></Card></div></div>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
