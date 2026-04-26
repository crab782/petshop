<script setup lang="ts">
const hospitalization = ref({
  id: 1,
  petName: '小白',
  ownerName: '张先生',
  ownerPhone: '13800138000',
  roomNumber: 'A101',
  bedNumber: '01',
  admissionDate: '2024-01-15',
  expectedDischargeDate: '2024-01-20',
  status: 'hospitalized',
  notes: '需要特别护理'
})
</script>

<template>
  <div class="hospitalization-detail">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">住院详情</h2>
    
    <el-card>
      <el-descriptions title="基本信息" :column="2" border>
        <el-descriptions-item label="宠物名称">{{ hospitalization.petName }}</el-descriptions-item>
        <el-descriptions-item label="主人姓名">{{ hospitalization.ownerName }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ hospitalization.ownerPhone }}</el-descriptions-item>
        <el-descriptions-item label="房间号">{{ hospitalization.roomNumber }}</el-descriptions-item>
        <el-descriptions-item label="床位号">{{ hospitalization.bedNumber }}</el-descriptions-item>
        <el-descriptions-item label="入院日期">{{ hospitalization.admissionDate }}</el-descriptions-item>
        <el-descriptions-item label="预计出院日期">{{ hospitalization.expectedDischargeDate }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ hospitalization.status }}</el-descriptions-item>
      </el-descriptions>
      
      <el-divider>备注信息</el-divider>
      
      <el-descriptions :column="1" border>
        <el-descriptions-item label="备注">{{ hospitalization.notes }}</el-descriptions-item>
      </el-descriptions>
      
      <div class="mt-6">
        <el-button @click="$router.back()">返回</el-button>
        <el-button type="danger">办理出院</el-button>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.hospitalization-detail {
  padding: 20px;
}

.mt-6 {
  margin-top: 1.5rem;
}
</style>
