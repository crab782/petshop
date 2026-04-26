<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Printer, Download, Back } from '@element-plus/icons-vue'
import { getMerchantMedicalRecordById } from '@/api/merchant-medical'
import { useAsync } from '@/composables'

const route = useRoute()
const router = useRouter()
const recordId = computed(() => Number(route.params.id))

// 获取病历详情
const {
  data: record,
  loading: detailLoading,
  execute: fetchDetail
} = useAsync<any>(() => getMerchantMedicalRecordById(recordId.value))

// 状态映射
const statusMap: Record<string, { text: string; type: string }> = {
  initial: { text: '初诊', type: 'info' },
  treatment: { text: '治疗中', type: 'warning' },
  completed: { text: '已完成', type: 'success' },
  archived: { text: '已归档', type: 'info' }
}

// 打印病历
const handlePrint = () => {
  if (!record.value) return
  
  const printWindow = window.open('', '_blank')
  if (!printWindow) {
    ElMessage.error('无法打开打印窗口，请检查浏览器设置')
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

// 导出为 PDF
const handleExport = () => {
  ElMessage.info('PDF 导出功能开发中...')
}

// 编辑病历
const handleEdit = () => {
  router.push(`/merchant/his/medical-record/edit/${recordId.value}`)
}

// 返回列表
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
  <div class="medical-record-detail">
    <div class="page-header">
      <h2 class="page-title">病历详情</h2>
      <div class="header-actions">
        <el-button @click="handleBack">
          <el-icon><Back /></el-icon>
          返回
        </el-button>
        <el-button type="success" @click="handlePrint">
          <el-icon><Printer /></el-icon>
          打印
        </el-button>
        <el-button type="primary" @click="handleEdit">编辑</el-button>
      </div>
    </div>
    
    <el-card v-loading="detailLoading">
      <template v-if="record">
        <!-- 基本信息 -->
        <el-descriptions title="基本信息" :column="2" border>
          <el-descriptions-item label="病历编号">{{ record.id }}</el-descriptions-item>
          <el-descriptions-item label="创建时间">{{ record.createTime }}</el-descriptions-item>
          <el-descriptions-item label="宠物名称">{{ record.petName }}</el-descriptions-item>
          <el-descriptions-item label="宠物类型">{{ record.petType }}</el-descriptions-item>
          <el-descriptions-item label="宠物品种">{{ record.petBreed || '-' }}</el-descriptions-item>
          <el-descriptions-item label="宠物年龄">{{ record.petAge || '-' }}岁</el-descriptions-item>
          <el-descriptions-item label="宠物性别">{{ record.petGender || '-' }}</el-descriptions-item>
          <el-descriptions-item label="宠物体重">{{ record.weight || '-' }}kg</el-descriptions-item>
          <el-descriptions-item label="主人姓名">{{ record.ownerName }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ record.ownerPhone || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="statusMap[record.status]?.type">
              {{ statusMap[record.status]?.text }}
            </el-tag>
          </el-descriptions-item>
        </el-descriptions>
        
        <!-- 病情信息 -->
        <el-divider content-position="left">病情信息</el-divider>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="主诉">{{ record.chiefComplaint || '-' }}</el-descriptions-item>
          <el-descriptions-item label="现病史">{{ record.presentIllnessHistory || '-' }}</el-descriptions-item>
          <el-descriptions-item label="既往病史">{{ record.pastMedicalHistory || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <!-- 体格检查 -->
        <el-divider content-position="left">体格检查</el-divider>
        <el-descriptions :column="2" border>
          <el-descriptions-item label="体温">{{ record.temperature || '-' }}℃</el-descriptions-item>
          <el-descriptions-item label="心率">{{ record.heartRate || '-' }}次/分</el-descriptions-item>
          <el-descriptions-item label="呼吸">{{ record.respiratoryRate || '-' }}次/分</el-descriptions-item>
          <el-descriptions-item label="检查描述" :span="2">{{ record.physicalExamination || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <!-- 诊断信息 -->
        <el-divider content-position="left">诊断信息</el-divider>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="初步诊断">{{ record.initialDiagnosis || '-' }}</el-descriptions-item>
          <el-descriptions-item label="确诊诊断">{{ record.finalDiagnosis || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <!-- 治疗方案 -->
        <el-divider content-position="left">治疗方案</el-divider>
        <el-descriptions :column="1" border>
          <el-descriptions-item label="治疗方案">{{ record.treatmentPlan || '-' }}</el-descriptions-item>
          <el-descriptions-item label="医嘱建议">{{ record.advice || '-' }}</el-descriptions-item>
        </el-descriptions>
        
        <!-- 影像资料 -->
        <el-divider v-if="record.images && record.images.length > 0" content-position="left">影像资料</el-divider>
        <div v-if="record.images && record.images.length > 0" class="image-gallery">
          <el-image
            v-for="(img, index) in record.images"
            :key="index"
            :src="img"
            :preview-src-list="record.images"
            :initial-index="index"
            fit="cover"
            style="width: 150px; height: 150px; margin: 5px;"
          />
        </div>
      </template>
      
      <el-empty v-else description="暂无病历数据" />
    </el-card>
  </div>
</template>

<style scoped>
.medical-record-detail {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.image-gallery {
  display: flex;
  flex-wrap: wrap;
  padding: 10px 0;
}

:deep(.el-descriptions__label) {
  font-weight: 600;
  width: 120px;
}

:deep(.el-divider) {
  margin: 20px 0;
  background: #e5e7eb;
}

:deep(.el-divider__text) {
  font-weight: 600;
  color: #303133;
}
</style>
