<script setup lang="ts">
const treatment = ref({
  id: 1,
  petName: '小白',
  doctorName: '李医生',
  diagnosis: '上呼吸道感染',
  treatmentPlan: '抗生素治疗',
  prescription: '阿莫西林',
  status: 'in_progress',
  createTime: '2024-01-15 10:30'
})
</script>

<template>
  <div class="treatment-detail">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">诊疗详情</h2>
    
    <el-card>
      <el-descriptions title="基本信息" :column="2" border>
        <el-descriptions-item label="宠物名称">{{ treatment.petName }}</el-descriptions-item>
        <el-descriptions-item label="诊疗医生">{{ treatment.doctorName }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ treatment.status }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ treatment.createTime }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>诊疗信息</el-divider>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="诊断">{{ treatment.diagnosis }}</el-descriptions-item>
        <el-descriptions-item label="治疗方案">{{ treatment.treatmentPlan }}</el-descriptions-item>
        <el-descriptions-item label="处方">{{ treatment.prescription }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="mt-6">
        <el-button @click="$router.back()">返回</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.treatment-detail {
  padding: 20px;
}

.mt-6 {
  margin-top: 1.5rem;
}
</style>
