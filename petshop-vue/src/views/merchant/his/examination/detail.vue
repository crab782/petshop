<script setup lang="ts">
const examination = ref({
  id: 1,
  petName: '小白',
  examinationType: '血液检查',
  examinationItem: '血常规',
  result: '白细胞偏高',
  status: 'completed',
  createTime: '2024-01-15 10:30'
})
</script>

<template>
  <div class="examination-detail">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">检查检验详情</h2>
    
    <el-card>
      <el-descriptions title="基本信息" :column="2" border>
        <el-descriptions-item label="宠物名称">{{ examination.petName }}</el-descriptions-item>
        <el-descriptions-item label="检查类型">{{ examination.examinationType }}</el-descriptions-item>
        <el-descriptions-item label="检查项目">{{ examination.examinationItem }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ examination.status }}</el-descriptions-item>
        <el-descriptions-item label="创建时间">{{ examination.createTime }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>检查结果</el-divider>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="检查结果">{{ examination.result }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="mt-6">
        <el-button @click="$router.back()">返回</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.examination-detail {
  padding: 20px;
}

.mt-6 {
  margin-top: 1.5rem;
}
</style>
