<script setup lang="ts">
const formData = ref({
  name: '',
  type: '',
  specification: '',
  price: 0,
  stock: 0,
  manufacturer: ''
})

const handleSubmit = () => {
  console.log('提交药品', formData.value)
}
</script>

<template>
  <div class="medicine-edit">
    <h2 class="text-2xl font-bold text-gray-800 mb-6">药品编辑</h2>
    
    <el-card>
      <el-form :model="formData" label-width="120px">
        <el-form-item label="药品名称">
          <el-input v-model="formData.name" />
        </el-form-item>
        <el-form-item label="药品类型">
          <el-select v-model="formData.type" placeholder="请选择药品类型">
            <el-option label="抗生素" value="antibiotic" />
            <el-option label="止痛药" value="painkiller" />
            <el-option label="消炎药" value="antiinflammatory" />
          </el-select>
        </el-form-item>
        <el-form-item label="规格">
          <el-input v-model="formData.specification" />
        </el-form-item>
        <el-form-item label="价格">
          <el-input-number v-model="formData.price" :precision="2" :min="0" />
        </el-form-item>
        <el-form-item label="库存">
          <el-input-number v-model="formData.stock" :min="0" />
        </el-form-item>
        <el-form-item label="生产厂家">
          <el-input v-model="formData.manufacturer" />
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
.medicine-edit {
  padding: 20px;
}
</style>
