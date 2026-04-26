<script setup lang="ts">
const formData = ref({
  petName: '',
  doctorName: '',
  diagnosis: '',
  treatmentPlan: '',
  prescription: ''
})

const handleSubmit = () => {
  console.log('提交诊疗', formData.value)
}
</script>

<template>
  <div class="treatment-edit">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">诊疗编辑</h2>
    
    <el-card>
      <el-form :model="formData" label-width="120px">
        <el-form-item label="宠物名称">
          <el-input v-model="formData.petName" />
        </el-form-item>
        <el-form-item label="诊疗医生">
          <el-input v-model="formData.doctorName" />
        </el-form-item>
        <el-form-item label="诊断">
          <el-input v-model="formData.diagnosis" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="治疗方案">
          <el-input v-model="formData.treatmentPlan" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item label="处方">
          <el-input v-model="formData.prescription" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">保存</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.treatment-edit {
  padding: 20px;
}
</style>
