<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { Printer, Download, ArrowLeft, Edit } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import { getMerchantMedicalRecordById } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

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
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">病历详情</h2>
      <div class="flex gap-2">
        <Button variant="outline" @click="handleBack">
          <ArrowLeft class="h-4 w-4 mr-2" />
          返回
        </Button>
        <Button variant="outline" @click="handlePrint">
          <Printer class="h-4 w-4 mr-2" />
          打印
        </Button>
        <Button variant="outline" @click="handleExport">
          <Download class="h-4 w-4 mr-2" />
          导出
        </Button>
        <Button @click="handleEdit">
          <Edit class="h-4 w-4 mr-2" />
          编辑
        </Button>
      </div>
    </div>

    <Card v-if="detailLoading">
      <CardContent class="p-12 text-center text-gray-500">
        加载中...
      </CardContent>
    </Card>

    <Card v-else-if="!record">
      <CardContent class="p-12 text-center text-gray-500">
        暂无病历数据
      </CardContent>
    </Card>

    <Card v-else>
      <CardContent class="p-6">
        <div class="space-y-6">
          <div class="border-b pb-3">
            <h3 class="text-lg font-semibold text-gray-800">基本信息</h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">病历编号</span>
              <span class="text-sm text-gray-900">{{ record.id }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">创建时间</span>
              <span class="text-sm text-gray-900">{{ record.createTime }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物名称</span>
              <span class="text-sm text-gray-900">{{ record.petName }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物类型</span>
              <span class="text-sm text-gray-900">{{ record.petType }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物品种</span>
              <span class="text-sm text-gray-900">{{ record.petBreed || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物年龄</span>
              <span class="text-sm text-gray-900">{{ record.petAge || '-' }}岁</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物性别</span>
              <span class="text-sm text-gray-900">{{ record.petGender || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物体重</span>
              <span class="text-sm text-gray-900">{{ record.weight || '-' }}kg</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">主人姓名</span>
              <span class="text-sm text-gray-900">{{ record.ownerName }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">联系电话</span>
              <span class="text-sm text-gray-900">{{ record.ownerPhone || '-' }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">状态</span>
              <Badge :variant="getStatus(record.status).variant">
                {{ getStatus(record.status).text }}
              </Badge>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">更新时间</span>
              <span class="text-sm text-gray-900">{{ record.updateTime || '-' }}</span>
            </div>
          </div>

          <div class="border-b pb-3 mt-6">
            <h3 class="text-lg font-semibold text-gray-800">病情信息</h3>
          </div>

          <div class="space-y-3">
            <div>
              <span class="text-sm font-medium text-gray-600">主诉:</span>
              <span class="text-sm text-gray-900 ml-2">{{ record.chiefComplaint || '-' }}</span>
            </div>
            <div>
              <span class="text-sm font-medium text-gray-600">现病史:</span>
              <span class="text-sm text-gray-900 ml-2">{{ record.presentIllnessHistory || '-' }}</span>
            </div>
            <div>
              <span class="text-sm font-medium text-gray-600">既往病史:</span>
              <span class="text-sm text-gray-900 ml-2">{{ record.pastMedicalHistory || '-' }}</span>
            </div>
          </div>

          <div class="border-b pb-3 mt-6">
            <h3 class="text-lg font-semibold text-gray-800">体格检查</h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">体温</span>
              <span class="text-sm text-gray-900">{{ record.temperature || '-' }}℃</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">心率</span>
              <span class="text-sm text-gray-900">{{ record.heartRate || '-' }}次/分</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">呼吸</span>
              <span class="text-sm text-gray-900">{{ record.respiratoryRate || '-' }}次/分</span>
            </div>
          </div>
          <div class="py-2">
            <span class="text-sm font-medium text-gray-600">检查描述:</span>
            <p class="text-sm text-gray-900 mt-1">{{ record.physicalExamination || '-' }}</p>
          </div>

          <div class="border-b pb-3 mt-6">
            <h3 class="text-lg font-semibold text-gray-800">诊断信息</h3>
          </div>

          <div class="space-y-3">
            <div>
              <span class="text-sm font-medium text-gray-600">初步诊断:</span>
              <p class="text-sm text-gray-900 mt-1">{{ record.initialDiagnosis || '-' }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-gray-600">确诊诊断:</span>
              <p class="text-sm text-gray-900 mt-1">{{ record.finalDiagnosis || '-' }}</p>
            </div>
          </div>

          <div class="border-b pb-3 mt-6">
            <h3 class="text-lg font-semibold text-gray-800">治疗方案</h3>
          </div>

          <div class="space-y-3">
            <div>
              <span class="text-sm font-medium text-gray-600">治疗方案:</span>
              <p class="text-sm text-gray-900 mt-1">{{ record.treatmentPlan || '-' }}</p>
            </div>
            <div>
              <span class="text-sm font-medium text-gray-600">医嘱建议:</span>
              <p class="text-sm text-gray-900 mt-1">{{ record.advice || '-' }}</p>
            </div>
          </div>

          <div v-if="record.images && record.images.length > 0">
            <div class="border-b pb-3 mt-6">
              <h3 class="text-lg font-semibold text-gray-800">影像资料</h3>
            </div>
            <div class="flex flex-wrap gap-3 mt-3">
              <img
                v-for="(img, index) in record.images"
                :key="index"
                :src="img"
                class="w-36 h-36 object-cover rounded-lg border"
              />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
