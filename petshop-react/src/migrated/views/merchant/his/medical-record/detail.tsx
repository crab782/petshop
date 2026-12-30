// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medical-record/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { useRoute, useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Printer, Download, ArrowLeft, Edit } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getMerchantMedicalRecordById } from '@/api/merchant-medical'
import { useAsync } from '@/migration/compat/composables'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
const route = useRoute()
const router = useRouter()
const recordId = computed(() => Number(route.params.id))

const {
  data: record,
  loading: detailLoading,
  execute: fetchDetail
} = useAsync<any>(() => getMerchantMedicalRecordById(recordId.value))

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  initial: { text: '初诊', variant: 'outline' },
  treatment: { text: '治疗中', variant: 'secondary' },
  completed: { text: '已完成', variant: 'default' },
  archived: { text: '已归档', variant: 'outline' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, variant: 'outline' as const }
}

const handlePrint = () => {
  if (!record.value) return

  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    toast.error('无法打开打印窗口，请检查浏览器设置')
    return
  }

  const printContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>病历详情 - ${record.value.petName}</title>
      <style>
        body { font-family: Arial, sans-serif; padding: 20px; }
        h1 { text-align: center; color: #333; }
        h2 { color: #666; border-bottom: 2px solid #333; padding-bottom: 10px; margin-top: 30px; }
        .section { margin: 20px 0; }
        .item { margin: 10px 0; }
        .label { font-weight: bold; color: #666; display: inline-block; width: 150px; }
        .value { color: #333; }
        table { width: 100%; border-collapse: collapse; margin-top: 20px; }
        th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
        th { background-color: #f5f5f5; }
        @media print { .no-print { display: none; } }
      </style>
    </head>
    <body>
      <h1>宠物病历详情</h1>
      
      <div class="section">
        <h2>基本信息</h2>
        <div class="item"><span class="label">病历编号:</span><span class="value">${record.value.id}</span></div>
        <div class="item"><span class="label">宠物名称:</span><span class="value">${record.value.petName}</span></div>
        <div class="item"><span class="label">宠物类型:</span><span class="value">${record.value.petType}</span></div>
        <div class="item"><span class="label">宠物品种:</span><span class="value">${record.value.petBreed || '未知'}</span></div>
        <div class="item"><span class="label">宠物年龄:</span><span class="value">${record.value.petAge || '未知'}岁</span></div>
        <div class="item"><span class="label">宠物性别:</span><span class="value">${record.value.petGender || '未知'}</span></div>
        <div class="item"><span class="label">宠物体重:</span><span class="value">${record.value.weight || '未知'}kg</span></div>
        <div class="item"><span class="label">主人姓名:</span><span class="value">${record.value.ownerName}</span></div>
        <div class="item"><span class="label">联系电话:</span><span class="value">${record.value.ownerPhone || '未知'}</span></div>
        <div class="item"><span class="label">创建时间:</span><span class="value">${record.value.createTime}</span></div>
        <div class="item"><span class="label">更新时间:</span><span class="value">${record.value.updateTime || '-'}</span></div>
        <div class="item"><span class="label">状态:</span><span class="value">${statusMap[record.value.status]?.text || record.value.status}</span></div>
      </div>
      
      <div class="section">
        <h2>病情信息</h2>
        <div class="item"><span class="label">主诉:</span><span class="value">${record.value.chiefComplaint || '暂无'}</span></div>
        <div class="item"><span class="label">现病史:</span><span class="value">${record.value.presentIllnessHistory || '暂无'}</span></div>
        <div class="item"><span class="label">既往病史:</span><span class="value">${record.value.pastMedicalHistory || '暂无'}</span></div>
      </div>
      
      <div class="section">
        <h2>体格检查</h2>
        <div class="item"><span class="label">体温:</span><span class="value">${record.value.temperature || '-'}℃</span></div>
        <div class="item"><span class="label">心率:</span><span class="value">${record.value.heartRate || '-'}次/分</span></div>
        <div class="item"><span class="label">呼吸:</span><span class="value">${record.value.respiratoryRate || '-'}次/分</span></div>
        <div class="item"><span class="label">检查描述:</span><span class="value">${record.value.physicalExamination || '暂无'}</span></div>
      </div>
      
      <div class="section">
        <h2>诊断信息</h2>
        <div class="item"><span class="label">初步诊断:</span><span class="value">${record.value.initialDiagnosis || '暂无'}</span></div>
        <div class="item"><span class="label">确诊诊断:</span><span class="value">${record.value.finalDiagnosis || '暂无'}</span></div>
      </div>
      
      <div class="section">
        <h2>治疗方案</h2>
        <div class="value">${record.value.treatmentPlan || '暂无'}</div>
      </div>
      
      <div class="section">
        <h2>医嘱建议</h2>
        <div class="value">${record.value.advice || '暂无'}</div>
      </div>
      
      ${record.value.images && record.value.images.length > 0 ? `
      <div class="section">
        <h2>影像资料</h2>
        <div>${record.value.images.map((img: string) => `<img src="${img}" style="max-width: 200px; margin: 5px;">`).join('')}</div>
      </div>
      ` : ''}
      
      <div class="no-print" style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; background: #409EFF; color: white; border: none; border-radius: 4px;">打印</button>
        <button onclick="window.close()" style="padding: 10px 30px; font-size: 16px; cursor: pointer; margin-left: 10px; background: #909399; color: white; border: none; border-radius: 4px;">关闭</button>
      </div>
    </body>
    </html>
  `

  printWindow.document.write(printContent)
  printWindow.document.close()
}

const handleExport = () => {
  toast.info('PDF 导出功能开发中...')
}

const handleEdit = () => {
  router.push(`/merchant/his/medical-record/edit/${recordId.value}`)
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  if (recordId.value) {
    fetchDetail()
  }
})

    return { __jsx: () => (
<div className={"vs-byzfsf p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>病历详情</h2>
<div className={"flex gap-2"}><Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button>
<Button variant={"outline"} onClick={handlePrint}><Printer className={"h-4 w-4 mr-2"} />
 打印 </Button>
<Button variant={"outline"} onClick={handleExport}><Download className={"h-4 w-4 mr-2"} />
 导出 </Button>
<Button onClick={handleEdit}><Edit className={"h-4 w-4 mr-2"} />
 编辑 </Button></div></div>
{detailLoading.value ? (<Card ><CardContent className={"p-12 text-center text-gray-500"}> 加载中... </CardContent></Card>) : ((!record.value ? (<Card ><CardContent className={"p-12 text-center text-gray-500"}> 暂无病历数据 </CardContent></Card>) : (<Card ><CardContent className={"p-6"}><div className={"space-y-6"}><div className={"border-b pb-3"}><h3 className={"text-lg font-semibold text-gray-800"}>基本信息</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>病历编号</span>
<span className={"text-sm text-gray-900"}>{record.value?.id}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>创建时间</span>
<span className={"text-sm text-gray-900"}>{record.value?.createTime}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物名称</span>
<span className={"text-sm text-gray-900"}>{record.value?.petName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物类型</span>
<span className={"text-sm text-gray-900"}>{record.value?.petType}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物品种</span>
<span className={"text-sm text-gray-900"}>{record.value?.petBreed || '-'}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物年龄</span>
<span className={"text-sm text-gray-900"}>{record.value?.petAge || '-'}
岁</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物性别</span>
<span className={"text-sm text-gray-900"}>{record.value?.petGender || '-'}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物体重</span>
<span className={"text-sm text-gray-900"}>{record.value?.weight || '-'}
kg</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>主人姓名</span>
<span className={"text-sm text-gray-900"}>{record.value?.ownerName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>联系电话</span>
<span className={"text-sm text-gray-900"}>{record.value?.ownerPhone || '-'}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>状态</span>
<Badge variant={getStatus(record.value?.status).variant}>{getStatus(record.value?.status).text}</Badge></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>更新时间</span>
<span className={"text-sm text-gray-900"}>{record.value?.updateTime || '-'}</span></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>病情信息</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>主诉:</span>
<span className={"text-sm text-gray-900 ml-2"}>{record.value?.chiefComplaint || '-'}</span></div>
<div ><span className={"text-sm font-medium text-gray-600"}>现病史:</span>
<span className={"text-sm text-gray-900 ml-2"}>{record.value?.presentIllnessHistory || '-'}</span></div>
<div ><span className={"text-sm font-medium text-gray-600"}>既往病史:</span>
<span className={"text-sm text-gray-900 ml-2"}>{record.value?.pastMedicalHistory || '-'}</span></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>体格检查</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>体温</span>
<span className={"text-sm text-gray-900"}>{record.value?.temperature || '-'}
℃</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>心率</span>
<span className={"text-sm text-gray-900"}>{record.value?.heartRate || '-'}
次/分</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>呼吸</span>
<span className={"text-sm text-gray-900"}>{record.value?.respiratoryRate || '-'}
次/分</span></div></div>
<div className={"py-2"}><span className={"text-sm font-medium text-gray-600"}>检查描述:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.physicalExamination || '-'}</p></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>诊断信息</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>初步诊断:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.initialDiagnosis || '-'}</p></div>
<div ><span className={"text-sm font-medium text-gray-600"}>确诊诊断:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.finalDiagnosis || '-'}</p></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>治疗方案</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>治疗方案:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.treatmentPlan || '-'}</p></div>
<div ><span className={"text-sm font-medium text-gray-600"}>医嘱建议:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.advice || '-'}</p></div></div>
{record.value?.images && record.value?.images.length > 0 ? (<div ><div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>影像资料</h3></div>
<div className={"flex flex-wrap gap-3 mt-3"}>{(record.value?.images)?.map((img, index) => (<img className={"w-36 h-36 object-cover rounded-lg border"} key={index} src={img} />))}</div></div>) : null}</div></CardContent></Card>)))}
{!record.value ? (<Card ><CardContent className={"p-12 text-center text-gray-500"}> 暂无病历数据 </CardContent></Card>) : (<Card ><CardContent className={"p-6"}><div className={"space-y-6"}><div className={"border-b pb-3"}><h3 className={"text-lg font-semibold text-gray-800"}>基本信息</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>病历编号</span>
<span className={"text-sm text-gray-900"}>{record.value?.id}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>创建时间</span>
<span className={"text-sm text-gray-900"}>{record.value?.createTime}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物名称</span>
<span className={"text-sm text-gray-900"}>{record.value?.petName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物类型</span>
<span className={"text-sm text-gray-900"}>{record.value?.petType}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物品种</span>
<span className={"text-sm text-gray-900"}>{record.value?.petBreed || '-'}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物年龄</span>
<span className={"text-sm text-gray-900"}>{record.value?.petAge || '-'}
岁</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物性别</span>
<span className={"text-sm text-gray-900"}>{record.value?.petGender || '-'}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>宠物体重</span>
<span className={"text-sm text-gray-900"}>{record.value?.weight || '-'}
kg</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>主人姓名</span>
<span className={"text-sm text-gray-900"}>{record.value?.ownerName}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>联系电话</span>
<span className={"text-sm text-gray-900"}>{record.value?.ownerPhone || '-'}</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>状态</span>
<Badge variant={getStatus(record.value?.status).variant}>{getStatus(record.value?.status).text}</Badge></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>更新时间</span>
<span className={"text-sm text-gray-900"}>{record.value?.updateTime || '-'}</span></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>病情信息</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>主诉:</span>
<span className={"text-sm text-gray-900 ml-2"}>{record.value?.chiefComplaint || '-'}</span></div>
<div ><span className={"text-sm font-medium text-gray-600"}>现病史:</span>
<span className={"text-sm text-gray-900 ml-2"}>{record.value?.presentIllnessHistory || '-'}</span></div>
<div ><span className={"text-sm font-medium text-gray-600"}>既往病史:</span>
<span className={"text-sm text-gray-900 ml-2"}>{record.value?.pastMedicalHistory || '-'}</span></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>体格检查</h3></div>
<div className={"grid grid-cols-1 md:grid-cols-2 gap-4"}><div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>体温</span>
<span className={"text-sm text-gray-900"}>{record.value?.temperature || '-'}
℃</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>心率</span>
<span className={"text-sm text-gray-900"}>{record.value?.heartRate || '-'}
次/分</span></div>
<div className={"flex justify-between py-2 border-b border-gray-100"}><span className={"text-sm font-medium text-gray-600"}>呼吸</span>
<span className={"text-sm text-gray-900"}>{record.value?.respiratoryRate || '-'}
次/分</span></div></div>
<div className={"py-2"}><span className={"text-sm font-medium text-gray-600"}>检查描述:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.physicalExamination || '-'}</p></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>诊断信息</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>初步诊断:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.initialDiagnosis || '-'}</p></div>
<div ><span className={"text-sm font-medium text-gray-600"}>确诊诊断:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.finalDiagnosis || '-'}</p></div></div>
<div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>治疗方案</h3></div>
<div className={"space-y-3"}><div ><span className={"text-sm font-medium text-gray-600"}>治疗方案:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.treatmentPlan || '-'}</p></div>
<div ><span className={"text-sm font-medium text-gray-600"}>医嘱建议:</span>
<p className={"text-sm text-gray-900 mt-1"}>{record.value?.advice || '-'}</p></div></div>
{record.value?.images && record.value?.images.length > 0 ? (<div ><div className={"border-b pb-3 mt-6"}><h3 className={"text-lg font-semibold text-gray-800"}>影像资料</h3></div>
<div className={"flex flex-wrap gap-3 mt-3"}>{(record.value?.images)?.map((img, index) => (<img className={"w-36 h-36 object-cover rounded-lg border"} key={index} src={img} />))}</div></div>) : null}</div></CardContent></Card>)}
null</div>
    ) }
  })
  return __vm.__jsx()
}
