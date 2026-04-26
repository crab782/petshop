<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElCard, ElTable, ElTableColumn, ElButton, ElTag, ElDialog, ElForm, ElFormItem, ElSelect, ElOption, ElInputNumber, ElMessage, ElRadio, ElRadioGroup } from 'element-plus'
import { Warning, Setting, Search, Refresh } from '@element-plus/icons-vue'

interface WarningItem {
  id: number
  name: string
  warningType: 'low_stock' | 'near_expiry'
  currentStock: number
  warningThreshold: number
  warehouse: string
  expiryDate?: string
}

const warnings = ref<WarningItem[]>([])
const ruleDialogVisible = ref(false)
const warningType = ref<'all' | 'low_stock' | 'near_expiry'>('all')

const ruleForm = ref({
  lowStockThreshold: 10,
  nearExpiryDays: 30,
  enableEmailNotify: true,
  enableSmsNotify: false
})

const { loading } = ref({ loading: false })

const fetchWarnings = async () => {
  warnings.value = Array.from({ length: 20 }, (_, i) => ({
    id: i + 1,
    name: `商品名称${i + 1}`,
    warningType: i % 2 === 0 ? 'low_stock' : 'near_expiry',
    currentStock: Math.floor(Math.random() * 10),
    warningThreshold: Math.floor(Math.random() * 10) + 5,
    warehouse: ['主仓库', '分仓库 A', '分仓库 B'][Math.floor(Math.random() * 3)],
    expiryDate: i % 2 === 1 ? new Date(Date.now() + Math.floor(Math.random() * 30) * 86400000).toISOString().split('T')[0] : undefined
  }))
}

const handleProcess = (row: WarningItem, action: string) => {
  ElMessage.success(`${action}处理成功`)
  fetchWarnings()
}

const handleSaveRules = () => {
  ElMessage.success('预警规则保存成功')
  ruleDialogVisible.value = false
}

const getWarningTypeLabel = (type: string) => {
  return type === 'low_stock' ? '低库存预警' : '近效期预警'
}

const getWarningTypeTagType = (type: string) => {
  return type === 'low_stock' ? 'warning' : 'danger'
}

onMounted(() => {
  fetchWarnings()
})
</script>

<template>
  <div class="inventory-warning">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="page-title">库存预警</span>
          <div class="header-actions">
            <el-radio-group v-model="warningType" size="small">
              <el-radio-button label="all">全部</el-radio-button>
              <el-radio-button label="low_stock">低库存</el-radio-button>
              <el-radio-button label="near_expiry">近效期</el-radio-button>
            </el-radio-group>
            <el-button :icon="Setting" @click="ruleDialogVisible = true">预警规则设置</el-button>
          </div>
        </div>
      </template>

      <el-table :data="warnings" v-loading="loading" style="width: 100%">
        <el-table-column prop="name" label="商品名称" min-width="200" show-overflow-tooltip />
        <el-table-column label="预警类型" width="120">
          <template #default="{ row }">
            <el-tag :type="getWarningTypeTagType(row.warningType)">
              {{ getWarningTypeLabel(row.warningType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="当前库存" width="120">
          <template #default="{ row }">
            <span class="current-stock">{{ row.currentStock }}</span>
          </template>
        </el-table-column>
        <el-table-column label="预警阈值" width="120">
          <template #default="{ row }">
            {{ row.warningThreshold }}
          </template>
        </el-table-column>
        <el-table-column prop="warehouse" label="仓库" width="120" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              v-if="row.warningType === 'low_stock'"
              type="success"
              size="small"
              @click="handleProcess(row, '补货')"
            >
              补货
            </el-button>
            <el-button
              v-if="row.warningType === 'low_stock'"
              type="warning"
              size="small"
              @click="handleProcess(row, '调整阈值')"
            >
              调整阈值
            </el-button>
            <el-button
              type="info"
              size="small"
              @click="handleProcess(row, '忽略')"
            >
              忽略
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="ruleDialogVisible" title="预警规则设置" width="600px">
      <el-form :model="ruleForm" label-width="140px">
        <el-form-item label="低库存预警阈值">
          <el-input-number
            v-model="ruleForm.lowStockThreshold"
            :min="1"
            :max="1000"
            style="width: 200px"
          />
          <span class="form-tip">当库存低于此值时触发预警</span>
        </el-form-item>
        <el-form-item label="近效期预警天数">
          <el-input-number
            v-model="ruleForm.nearExpiryDays"
            :min="1"
            :max="365"
            style="width: 200px"
          />
          <span class="form-tip">距离过期天数少于此值时触发预警</span>
        </el-form-item>
        <el-form-item label="邮件通知">
          <el-switch v-model="ruleForm.enableEmailNotify" />
        </el-form-item>
        <el-form-item label="短信通知">
          <el-switch v-model="ruleForm.enableSmsNotify" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="ruleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveRules">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.inventory-warning {
  padding: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
}

.current-stock {
  color: #f56c6c;
  font-weight: 600;
  font-size: 15px;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-left: 12px;
}
</style>
