<script setup lang="ts">
import { ref, computed, onMounted, reactive } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import {
  ElMessage,
  ElForm,
  ElFormItem,
  ElInput,
  ElSelect,
  ElOption,
  ElInputNumber,
  ElButton,
  ElTable,
  ElTableColumn,
  ElCard,
  ElDialog,
  ElIcon
} from 'element-plus'
import { Plus, Delete, Minus } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import {
  getMerchantPrescriptionDetail,
  createMerchantPrescription,
  updateMerchantPrescription,
  getMerchantMedicalRecords,
  type Prescription,
  type PrescriptionItem,
  type MedicalRecord
} from '@/api/medical'

const route = useRoute()
const router = useRouter()

const prescriptionId = computed(() => {
  const id = route.params.id || route.query.id
  return id ? Number(id) : null
})

const isViewMode = computed(() => route.query.view === 'true')
const isEdit = computed(() => !!prescriptionId.value && !isViewMode.value)
const pageTitle = computed(() => {
  if (isViewMode.value) return '查看处方'
  return isEdit.value ? '编辑处方' : '新建处方'
})

const formRef = ref<FormInstance>()
const loading = ref(false)
const submitting = ref(false)

const medicalRecords = ref<MedicalRecord[]>([])
const fetchingRecords = ref(false)

const prescriptionForm = ref({
  recordId: undefined as number | undefined,
  diagnosis: '',
  notes: '',
  status: 'pending' as 'pending' | 'dispensed' | 'completed' | 'cancelled'
})

const prescriptionItems = ref<Array<Partial<PrescriptionItem>>>([])

const formRules = reactive<FormRules>({
  recordId: [
    { required: true, message: '请选择病历', trigger: 'change' }
  ],
  diagnosis: [
    { required: true, message: '请输入诊断结果', trigger: 'blur' }
  ]
})

const fetchMedicalRecords = async () => {
  fetchingRecords.value = true
  try {
    const res = await getMerchantMedicalRecords({ status: 'completed' })
    // request.ts拦截器已解包，res直接是数据数组
    medicalRecords.value = res || []
  } catch (error) {
    console.error('获取病历列表失败:', error)
  } finally {
    fetchingRecords.value = false
  }
}

const fetchPrescriptionData = async () => {
  if (!prescriptionId.value) return

  loading.value = true
  try {
    const data = await getMerchantPrescriptionDetail(prescriptionId.value)
    if (data) {
      prescriptionForm.value = {
        recordId: data.recordId,
        diagnosis: data.diagnosis || '',
        notes: data.notes || '',
        status: data.status
      }
      prescriptionItems.value = data.items?.map(item => ({
        id: item.id,
        medicineName: item.medicineName,
        specification: item.specification,
        dosage: item.dosage,
        frequency: item.frequency,
        duration: item.duration,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      })) || []
    }
  } catch (error) {
    console.error('获取处方详情失败:', error)
    ElMessage.error('获取处方详情失败')
    router.push('/merchant/prescription')
  } finally {
    loading.value = false
  }
}

const handleAddItem = () => {
  prescriptionItems.value.push({
    medicineName: '',
    specification: '',
    dosage: '',
    frequency: '',
    duration: 7,
    quantity: 1,
    unitPrice: 0
  })
}

const handleRemoveItem = (index: number) => {
  prescriptionItems.value.splice(index, 1)
}

const calculateItemTotal = (item: Partial<PrescriptionItem>) => {
  return (item.quantity || 0) * (item.unitPrice || 0)
}

const calculateTotalAmount = () => {
  return prescriptionItems.value.reduce((sum, item) => sum + calculateItemTotal(item), 0)
}

const handleSave = async () => {
  if (!formRef.value) return

  try {
    const valid = await formRef.value.validate()
    if (!valid) return
  } catch {
    return
  }

  if (prescriptionItems.value.length === 0) {
    ElMessage.warning('请至少添加一个处方项目')
    return
  }

  submitting.value = true
  try {
    const data = {
      recordId: prescriptionForm.value.recordId!,
      diagnosis: prescriptionForm.value.diagnosis,
      notes: prescriptionForm.value.notes,
      items: prescriptionItems.value.map(item => ({
        medicineName: item.medicineName!,
        specification: item.specification || '',
        dosage: item.dosage || '',
        frequency: item.frequency || '',
        duration: item.duration || 7,
        quantity: item.quantity || 1,
        unitPrice: item.unitPrice || 0
      })),
      status: prescriptionForm.value.status
    }

    if (isEdit.value && prescriptionId.value) {
      await updateMerchantPrescription(prescriptionId.value, data)
      ElMessage.success('更新成功')
    } else {
      await createMerchantPrescription(data)
      ElMessage.success('创建成功')
    }

    router.push('/merchant/prescription')
  } catch (error) {
    console.error('保存失败:', error)
    ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitting.value = false
  }
}

const handleCancel = () => {
  router.push('/merchant/prescription')
}

const handleSelectMedicalRecord = (recordId: number) => {
  const record = medicalRecords.value.find(r => r.id === recordId)
  if (record) {
    prescriptionForm.value.diagnosis = record.diagnosis || ''
  }
}

onMounted(async () => {
  await fetchMedicalRecords()
  if (prescriptionId.value) {
    await fetchPrescriptionData()
  }
})
</script>

<template>
  <div class="prescription-edit">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2 class="page-title">{{ pageTitle }}</h2>
          <el-button @click="handleCancel">返回</el-button>
        </div>
      </template>

      <div v-if="loading" class="loading-container">
        <el-skeleton :rows="10" animated />
      </div>

      <el-form
        v-else
        ref="formRef"
        :model="prescriptionForm"
        :rules="formRules"
        label-width="120px"
        class="prescription-form"
        :disabled="isViewMode"
      >
        <el-form-item label="选择病历" prop="recordId">
          <el-select
            v-model="prescriptionForm.recordId"
            placeholder="请选择病历"
            style="width: 100%"
            :disabled="isEdit || isViewMode"
            @change="handleSelectMedicalRecord"
          >
            <el-option
              v-for="record in medicalRecords"
              :key="record.id"
              :label="`病历 #${record.id} - ${record.petName} - ${record.doctorName}`"
              :value="record.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="诊断结果" prop="diagnosis">
          <el-input
            v-model="prescriptionForm.diagnosis"
            type="textarea"
            :rows="3"
            placeholder="请输入诊断结果"
            :disabled="true"
          />
        </el-form-item>

        <el-divider content-position="left">处方项目</el-divider>

        <div class="items-table">
          <el-table :data="prescriptionItems" style="width: 100%" :disabled="isViewMode">
            <el-table-column label="药品名称" min-width="150">
              <template #default="{ row, $index }">
                <el-input
                  v-model="row.medicineName"
                  placeholder="请输入药品名称"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="规格" width="120">
              <template #default="{ row, $index }">
                <el-input
                  v-model="row.specification"
                  placeholder="如：10mg/片"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="用量" width="120">
              <template #default="{ row, $index }">
                <el-input
                  v-model="row.dosage"
                  placeholder="如：1 片"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="用法" width="120">
              <template #default="{ row, $index }">
                <el-input
                  v-model="row.frequency"
                  placeholder="如：每日 2 次"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="疗程 (天)" width="100">
              <template #default="{ row, $index }">
                <el-input-number
                  v-model="row.duration"
                  :min="1"
                  :max="365"
                  controls-position="right"
                  style="width: 100%"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="数量" width="100">
              <template #default="{ row, $index }">
                <el-input-number
                  v-model="row.quantity"
                  :min="1"
                  controls-position="right"
                  style="width: 100%"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="单价 (元)" width="100">
              <template #default="{ row, $index }">
                <el-input-number
                  v-model="row.unitPrice"
                  :precision="2"
                  :min="0"
                  :step="0.01"
                  controls-position="right"
                  style="width: 100%"
                  :disabled="isViewMode"
                />
              </template>
            </el-table-column>
            <el-table-column label="小计 (元)" width="100">
              <template #default="{ row }">
                <span class="item-total">¥{{ calculateItemTotal(row).toFixed(2) }}</span>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="80" v-if="!isViewMode">
              <template #default="{ $index }">
                <el-button
                  type="danger"
                  link
                  :icon="Minus"
                  @click="handleRemoveItem($index)"
                />
              </template>
            </el-table-column>
          </el-table>

          <el-button
            v-if="!isViewMode"
            type="primary"
            plain
            @click="handleAddItem"
            style="margin-top: 12px"
          >
            <el-icon><Plus /></el-icon>
            添加项目
          </el-button>
        </div>

        <el-form-item label="备注说明">
          <el-input
            v-model="prescriptionForm.notes"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明（选填）"
            :disabled="isViewMode"
          />
        </el-form-item>

        <el-form-item label="处方状态" v-if="!isViewMode">
          <el-select v-model="prescriptionForm.status" style="width: 200px">
            <el-option label="待处理" value="pending" />
            <el-option label="已发药" value="dispensed" />
            <el-option label="已完成" value="completed" />
            <el-option label="已取消" value="cancelled" />
          </el-select>
        </el-form-item>

        <el-divider />

        <el-form-item label="总金额">
          <span class="total-amount">¥{{ calculateTotalAmount().toFixed(2) }}</span>
        </el-form-item>

        <el-form-item v-if="!isViewMode">
          <el-button @click="handleCancel">取消</el-button>
          <el-button
            type="primary"
            :loading="submitting"
            @click="handleSave"
          >
            {{ isEdit ? '更新' : '保存' }}
          </el-button>
          <el-button
            v-if="prescriptionForm.status === 'pending'"
            type="success"
            :loading="submitting"
            @click="async () => {
              prescriptionForm.status = 'dispensed'
              await handleSave()
            }"
          >
            提交并发性
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<style scoped>
.prescription-edit {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.prescription-form {
  max-width: 1200px;
  margin: 0 auto;
}

.items-table {
  margin: 20px 0;
}

.item-total {
  color: #f56c6c;
  font-weight: 600;
}

.total-amount {
  font-size: 20px;
  color: #f56c6c;
  font-weight: 700;
}

.loading-container {
  padding: 20px 0;
}
</style>
