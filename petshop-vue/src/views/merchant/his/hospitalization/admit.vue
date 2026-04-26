<script setup lang="ts">
const formData = ref({
  petName: '',
  ownerName: '',
  ownerPhone: '',
  roomNumber: '',
  bedNumber: '',
  admissionDate: '',
  notes: ''
})

const handleSubmit = () => {
  console.log('办理住院', formData.value)
}
</script>

<template>
  <div class="hospitalization-admit">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">住院登记</h2>
    
    <el-card>
      <el-form :model="formData" label-width="120px">
        <el-form-item label="宠物名称">
          <el-input v-model="formData.petName" />
        </el-form-item>
        <el-form-item label="主人姓名">
          <el-input v-model="formData.ownerName" />
        </el-form-item>
        <el-form-item label="联系电话">
          <el-input v-model="formData.ownerPhone" />
        </el-form-item>
        <el-form-item label="房间号">
          <el-select v-model="formData.roomNumber" placeholder="请选择房间">
            <el-option label="A101" value="A101" />
            <el-option label="A102" value="A102" />
          </el-select>
        </el-form-item>
        <el-form-item label="床位号">
          <el-select v-model="formData.bedNumber" placeholder="请选择床位">
            <el-option label="01" value="01" />
            <el-option label="02" value="02" />
          </el-select>
        </el-form-item>
        <el-form-item label="入院日期">
          <el-date-picker v-model="formData.admissionDate" type="date" placeholder="选择日期" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.notes" type="textarea" rows="3" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSubmit">办理住院</el-button>
          <el-button @click="$router.back()">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.hospitalization-admit {
  padding: 20px;
}
</style>
