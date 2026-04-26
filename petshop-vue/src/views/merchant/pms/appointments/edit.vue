<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { Clock, User, Document, Money } from '@element-plus/icons-vue'

const route = useRoute()
const appointmentId = route.params.id

const form = ref({
  userName: '',
  petName: '',
  serviceName: '',
  appointmentTime: '',
  totalPrice: 0,
  notes: ''
})

const loading = ref(false)

const handleSave = () => {
  console.log('保存预约:', form.value)
}

const handleBack = () => {
  window.history.back()
}

onMounted(() => {
  if (appointmentId) {
    // 加载预约详情
    console.log('加载预约 ID:', appointmentId)
  }
})
</script>

<template>
  <div class="pms-appointments-edit">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <span class="title">{{ appointmentId ? '编辑预约' : '新增预约' }}</span>
          <el-button @click="handleBack">返回</el-button>
        </div>
      </template>

      <el-form
        :model="form"
        label-width="100px"
        style="max-width: 600px"
      >
        <el-form-item label="用户名称">
          <el-input v-model="form.userName" placeholder="请输入用户名称">
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="宠物名称">
          <el-input v-model="form.petName" placeholder="请输入宠物名称">
            <template #prefix>
              <el-icon><User /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="服务项目">
          <el-select v-model="form.serviceName" placeholder="请选择服务项目" style="width: 100%">
            <el-option label="宠物洗澡" value="bath" />
            <el-option label="宠物美容" value="beauty" />
            <el-option label="宠物医疗" value="medical" />
          </el-select>
        </el-form-item>
        <el-form-item label="预约时间">
          <el-date-picker
            v-model="form.appointmentTime"
            type="datetime"
            placeholder="选择预约时间"
            style="width: 100%"
          >
            <template #prefix>
              <el-icon><Clock /></el-icon>
            </template>
          </el-date-picker>
        </el-form-item>
        <el-form-item label="预约金额">
          <el-input-number v-model="form.totalPrice" :min="0" :precision="2" style="width: 100%">
            <template #prefix>
              <el-icon><Money /></el-icon>
            </template>
          </el-input-number>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="form.notes"
            type="textarea"
            :rows="4"
            placeholder="请输入备注信息"
          >
            <template #prefix>
              <el-icon><Document /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSave">保存</el-button>
          <el-button @click="handleBack">取消</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.pms-appointments-edit {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.title {
  font-size: 16px;
  font-weight: 600;
}
</style>
