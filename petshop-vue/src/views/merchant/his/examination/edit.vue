<script setup lang="ts">
const formData = ref({
  petName: '',
  examinationType: '',
  examinationItem: '',
  result: ''
})

const handleSubmit = () => {
  console.log('提交检查', formData.value)
}
</script>

<template>
  <div class="examination-edit">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">检查检验编辑</h2>
    
    <el-card>
      <el-form :model="formData" label-width="120px">
        <el-form-item label="宠物名称">
          <el-input v-model="formData.petName" />
        </el-form-item>
        <el-form-item label="检查类型">
          <el-select v-model="formData.examinationType" placeholder="请选择检查类型">
            <el-option label="血液检查" value="blood" />
            <el-option label="X 光" value="xray" />
            <el-option label="B 超" value="ultrasound" />
          </el-select>
        </el-form-item>
        <el-form-item label="检查项目">
          <el-input v-model="formData.examinationItem" />
        </el-form-item>
        <el-form-item label="检查结果">
          <el-input v-model="formData.result" type="textarea" rows="3" />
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
.examination-edit {
  padding: 20px;
}
</style>
