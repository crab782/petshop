<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import {
  ElCard,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElSelect,
  ElOption,
  ElButton,
  ElMessage,
  ElTabs,
  ElTabPane,
  ElTable,
  ElTableColumn,
  ElDialog,
  ElSwitch,
  ElDivider,
  ElTag,
  ElMessageBox
} from 'element-plus'
import { Delete, Plus } from '@element-plus/icons-vue'
import {
  getPricingSettings,
  updatePricingSettings,
  batchUpdatePrices,
  type PricingSettings
} from '@/api/merchant'
import { useAsync, useForm } from '@/composables'

const activeTab = ref('service')
const dialogVisible = ref(false)
const batchLoading = ref(false)
const saving = ref(false)

const defaultSettings: PricingSettings = {
  servicePricing: {
    defaultPriceStrategy: 'market_based',
    memberDiscountRate: 0.85,
    peakHourMultiplier: 1.2,
    weekendMultiplier: 1.15,
    holidayMultiplier: 1.3,
    bulkDiscounts: [
      { minQuantity: 3, discountRate: 0.9 },
      { minQuantity: 5, discountRate: 0.85 },
      { minQuantity: 10, discountRate: 0.8 }
    ]
  },
  productPricing: {
    defaultPriceStrategy: 'competition_based',
    memberDiscountRate: 0.9,
    bulkDiscounts: [
      { minQuantity: 5, discountRate: 0.95 },
      { minQuantity: 10, discountRate: 0.9 },
      { minQuantity: 20, discountRate: 0.85 }
    ],
    clearanceThreshold: 30,
    clearanceDiscountRate: 0.7
  },
  memberPricing: {
    levels: [
      { level: 1, name: '普通会员', serviceDiscountRate: 0.95, productDiscountRate: 0.95 },
      { level: 2, name: '黄金会员', serviceDiscountRate: 0.9, productDiscountRate: 0.9 },
      { level: 3, name: '钻石会员', serviceDiscountRate: 0.85, productDiscountRate: 0.85 }
    ]
  }
}

const settingsAsync = useAsync(async () => {
  try {
    const result = await getPricingSettings()
    return result
  } catch (error) {
    ElMessage.error('获取定价设置失败')
    return defaultSettings
  }
}, defaultSettings)

const settingsForm = computed(() => settingsAsync.data.value || defaultSettings)

const batchForm = useForm({
  type: 'service',
  ids: [] as number[],
  priceAdjustmentType: 'increase',
  adjustmentValue: 10
})

const priceStrategyOptions = [
  { value: 'cost_plus', label: '成本加成' },
  { value: 'market_based', label: '市场导向' },
  { value: 'value_based', label: '价值导向' },
  { value: 'competition_based', label: '竞争导向' }
]

const fetchSettings = async () => {
  await settingsAsync.execute()
}

const handleSave = async () => {
  saving.value = true
  try {
    await updatePricingSettings(settingsForm.value)
    ElMessage.success('保存成功')
  } catch (error) {
    ElMessage.error('保存失败，请稍后重试')
  } finally {
    saving.value = false
  }
}

const handleAddBulkDiscount = (type: 'service' | 'product') => {
  const pricing = type === 'service' ? settingsForm.value.servicePricing : settingsForm.value.productPricing
  pricing.bulkDiscounts.push({ minQuantity: 0, discountRate: 1 })
}

const handleRemoveBulkDiscount = (type: 'service' | 'product', index: number) => {
  const pricing = type === 'service' ? settingsForm.value.servicePricing : settingsForm.value.productPricing
  pricing.bulkDiscounts.splice(index, 1)
}

const openBatchDialog = () => {
  batchForm.reset()
  dialogVisible.value = true
}

const handleBatchUpdate = async () => {
  batchLoading.value = true
  try {
    await batchUpdatePrices({
      type: batchForm.formData.type,
      ids: batchForm.formData.ids,
      priceAdjustmentType: batchForm.formData.priceAdjustmentType,
      adjustmentValue: batchForm.formData.adjustmentValue
    })
    ElMessage.success('批量更新成功')
    dialogVisible.value = false
    fetchSettings()
  } catch (error) {
    ElMessage.error('批量更新失败')
  } finally {
    batchLoading.value = false
  }
}

onMounted(() => {
  fetchSettings()
})
</script>

<template>
  <div class="pricing-settings">
    <div class="page-header">
      <h2 class="page-title">定价设置</h2>
      <el-button type="primary" @click="openBatchDialog">
        批量调价
      </el-button>
    </div>

    <el-card v-loading="settingsAsync.loading.value">
      <el-tabs v-model="activeTab">
        <el-tab-pane label="服务定价" name="service">
          <el-form label-width="160px" label-position="left">
            <el-form-item label="默认定价策略">
              <el-select v-model="settingsForm.servicePricing.defaultPriceStrategy" style="width: 200px;">
                <el-option
                  v-for="option in priceStrategyOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="会员折扣率">
              <el-input-number
                v-model="settingsForm.servicePricing.memberDiscountRate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">范围：0-1，例如 0.85 表示 85 折</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="高峰时段加价倍率">
              <el-input-number
                v-model="settingsForm.servicePricing.peakHourMultiplier"
                :min="1"
                :max="3"
                :step="0.05"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">例如 1.2 表示加价 20%</span>
            </el-form-item>

            <el-form-item label="周末加价倍率">
              <el-input-number
                v-model="settingsForm.servicePricing.weekendMultiplier"
                :min="1"
                :max="3"
                :step="0.05"
                :precision="2"
                style="width: 200px;"
              />
            </el-form-item>

            <el-form-item label="节假日加价倍率">
              <el-input-number
                v-model="settingsForm.servicePricing.holidayMultiplier"
                :min="1"
                :max="3"
                :step="0.05"
                :precision="2"
                style="width: 200px;"
              />
            </el-form-item>

            <el-divider />

            <el-form-item label="批量折扣">
              <div class="bulk-discounts">
                <el-table :data="settingsForm.servicePricing.bulkDiscounts" style="width: 100%;">
                  <el-table-column label="最低数量" width="150">
                    <template #default="{ row, $index }">
                      <el-input-number
                        v-model="row.minQuantity"
                        :min="0"
                        :step="1"
                        style="width: 120px;"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="折扣率" width="150">
                    <template #default="{ row }">
                      <el-input-number
                        v-model="row.discountRate"
                        :min="0"
                        :max="1"
                        :step="0.01"
                        :precision="2"
                        style="width: 120px;"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="100">
                    <template #default="{ $index }">
                      <el-button
                        type="danger"
                        :icon="Delete"
                        circle
                        @click="handleRemoveBulkDiscount('service', $index)"
                      />
                    </template>
                  </el-table-column>
                </el-table>
                <el-button
                  type="primary"
                  :icon="Plus"
                  @click="handleAddBulkDiscount('service')"
                  style="margin-top: 10px;"
                >
                  添加批量折扣
                </el-button>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="商品定价" name="product">
          <el-form label-width="160px" label-position="left">
            <el-form-item label="默认定价策略">
              <el-select v-model="settingsForm.productPricing.defaultPriceStrategy" style="width: 200px;">
                <el-option
                  v-for="option in priceStrategyOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item label="会员折扣率">
              <el-input-number
                v-model="settingsForm.productPricing.memberDiscountRate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
              <span class="form-tip">范围：0-1，例如 0.9 表示 9 折</span>
            </el-form-item>

            <el-divider />

            <el-form-item label="清仓阈值（天）">
              <el-input-number
                v-model="settingsForm.productPricing.clearanceThreshold"
                :min="0"
                :step="1"
                style="width: 200px;"
              />
              <span class="form-tip">距离过期少于此天数时自动清仓</span>
            </el-form-item>

            <el-form-item label="清仓折扣率">
              <el-input-number
                v-model="settingsForm.productPricing.clearanceDiscountRate"
                :min="0"
                :max="1"
                :step="0.01"
                :precision="2"
                style="width: 200px;"
              />
            </el-form-item>

            <el-divider />

            <el-form-item label="批量折扣">
              <div class="bulk-discounts">
                <el-table :data="settingsForm.productPricing.bulkDiscounts" style="width: 100%;">
                  <el-table-column label="最低数量" width="150">
                    <template #default="{ row }">
                      <el-input-number
                        v-model="row.minQuantity"
                        :min="0"
                        :step="1"
                        style="width: 120px;"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="折扣率" width="150">
                    <template #default="{ row }">
                      <el-input-number
                        v-model="row.discountRate"
                        :min="0"
                        :max="1"
                        :step="0.01"
                        :precision="2"
                        style="width: 120px;"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="操作" width="100">
                    <template #default="{ $index }">
                      <el-button
                        type="danger"
                        :icon="Delete"
                        circle
                        @click="handleRemoveBulkDiscount('product', $index)"
                      />
                    </template>
                  </el-table-column>
                </el-table>
                <el-button
                  type="primary"
                  :icon="Plus"
                  @click="handleAddBulkDiscount('product')"
                  style="margin-top: 10px;"
                >
                  添加批量折扣
                </el-button>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>

        <el-tab-pane label="会员价格" name="member">
          <el-form label-width="160px" label-position="left">
            <el-form-item label="会员等级设置">
              <div class="member-levels">
                <el-table :data="settingsForm.memberPricing.levels" style="width: 100%;">
                  <el-table-column label="等级" width="100">
                    <template #default="{ row }">
                      <el-tag :type="row.level === 1 ? 'primary' : row.level === 2 ? 'warning' : 'success'">
                        {{ row.level }}
                      </el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column label="等级名称" width="200">
                    <template #default="{ row }">
                      <el-input v-model="row.name" placeholder="等级名称" />
                    </template>
                  </el-table-column>
                  <el-table-column label="服务折扣率" width="200">
                    <template #default="{ row }">
                      <el-input-number
                        v-model="row.serviceDiscountRate"
                        :min="0"
                        :max="1"
                        :step="0.01"
                        :precision="2"
                        style="width: 150px;"
                      />
                    </template>
                  </el-table-column>
                  <el-table-column label="商品折扣率" width="200">
                    <template #default="{ row }">
                      <el-input-number
                        v-model="row.productDiscountRate"
                        :min="0"
                        :max="1"
                        :step="0.01"
                        :precision="2"
                        style="width: 150px;"
                      />
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :loading="saving" @click="handleSave">
                保存设置
              </el-button>
            </el-form-item>
          </el-form>
        </el-tab-pane>
      </el-tabs>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      title="批量调价"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form label-width="120px" label-position="left">
        <el-form-item label="调价类型">
          <el-select v-model="batchForm.formData.type" style="width: 200px;">
            <el-option label="服务" value="service" />
            <el-option label="商品" value="product" />
          </el-select>
        </el-form-item>

        <el-form-item label="调整方式">
          <el-select v-model="batchForm.formData.priceAdjustmentType" style="width: 200px;">
            <el-option label="涨价" value="increase" />
            <el-option label="降价" value="decrease" />
            <el-option label="固定价格" value="fixed" />
          </el-select>
        </el-form-item>

        <el-form-item label="调整值">
          <el-input-number
            v-model="batchForm.formData.adjustmentValue"
            :min="0"
            :step="1"
            style="width: 200px;"
          />
          <span class="form-tip">
            {{ batchForm.formData.priceAdjustmentType === 'fixed' ? '固定价格' : '百分比 (%)' }}
          </span>
        </el-form-item>

        <el-form-item label="适用项目">
          <el-input
            v-model="batchForm.formData.ids"
            type="textarea"
            placeholder="请输入 ID 列表，用逗号分隔，留空表示全部"
            :rows="3"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="batchLoading" @click="handleBatchUpdate">
          确认调价
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.pricing-settings {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.form-tip {
  margin-left: 12px;
  color: #909399;
  font-size: 13px;
}

.bulk-discounts {
  width: 100%;
}

.member-levels {
  width: 100%;
}

:deep(.el-tabs__nav-wrap) {
  background: #fff;
  padding: 0 20px;
  border-radius: 8px 8px 0 0;
}

:deep(.el-tabs__content) {
  background: #f5f7fa;
  padding: 20px;
}

:deep(.el-card) {
  border-radius: 8px;
}
</style>
