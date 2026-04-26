<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { ElCard, ElForm, ElFormItem, ElInput, ElInputNumber, ElButton, ElMessage, ElTable, ElTableColumn, ElDialog, ElSwitch, ElSelect, ElOption, ElTimePicker } from 'element-plus'
import { Save, Back } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import { getServiceById, updateServicePricing, updateServiceBookingRules, type MerchantService, type TimePeriodPrice, type BookingRules } from '@/api/merchant'

const route = useRoute()
const router = useRouter()

const serviceId = ref<number>(Number(route.query.id))
const loading = ref(false)
const saving = ref(false)

// 服务基本信息
const service = ref<MerchantService | null>(null)

// 定价策略表单
const pricingForm = ref({
  basePrice: 0,
  memberPrice: 0,
  timePeriodPrices: [] as TimePeriodPrice[]
})

// 预约规则表单
const bookingRulesForm = ref({
  advanceBookingHours: 24,
  cancellationPolicy: 'free' as 'free' | 'partial' | 'non_refundable',
  cancellationFeeRate: 0,
  bookingRules: {
    minAdvanceHours: 2,
    maxAdvanceDays: 30,
    allowSameDayBooking: false,
    restDays: [] as number[]
  } as BookingRules
})

// 时段价格表格
const timePeriodDialogVisible = ref(false)
const currentTimePeriod = ref<TimePeriodPrice>({
  period: 'weekday',
  startTime: '00:00',
  endTime: '23:59',
  priceMultiplier: 1
})

// 取消政策选项
const cancellationPolicyOptions = [
  { value: 'free', label: '免费取消' },
  { value: 'partial', label: '部分扣款' },
  { value: 'non_refundable', label: '不可取消' }
]

// 星期选项
const weekDayOptions = [
  { value: 0, label: '周日' },
  { value: 1, label: '周一' },
  { value: 2, label: '周二' },
  { value: 3, label: '周三' },
  { value: 4, label: '周四' },
  { value: 5, label: '周五' },
  { value: 6, label: '周六' }
]

// 获取服务详情
const fetchServiceDetail = async () => {
  if (!serviceId.value) {
    ElMessage.error('服务 ID 不能为空')
    return
  }
  
  loading.value = true
  try {
    const data = await getServiceById(serviceId.value)
    service.value = data
    
    // 填充定价表单
    pricingForm.value.basePrice = data.basePrice || data.price || 0
    pricingForm.value.memberPrice = data.memberPrice || data.price || 0
    
    // 解析时段价格
    if (data.timePeriodPrices) {
      try {
        pricingForm.value.timePeriodPrices = JSON.parse(data.timePeriodPrices)
      } catch (e) {
        console.error('解析时段价格失败:', e)
      }
    }
    
    // 填充预约规则表单
    if (data.advanceBookingHours !== undefined) {
      bookingRulesForm.value.advanceBookingHours = data.advanceBookingHours
    }
    if (data.cancellationPolicy) {
      bookingRulesForm.value.cancellationPolicy = data.cancellationPolicy as any
    }
    if (data.cancellationFeeRate !== undefined) {
      bookingRulesForm.value.cancellationFeeRate = data.cancellationFeeRate
    }
    if (data.bookingRules) {
      try {
        const rules = JSON.parse(data.bookingRules)
        bookingRulesForm.value.bookingRules = { ...bookingRulesForm.value.bookingRules, ...rules }
      } catch (e) {
        console.error('解析预约规则失败:', e)
      }
    }
  } catch (error) {
    ElMessage.error('获取服务详情失败')
    console.error('获取服务详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 添加时段价格
const handleAddTimePeriod = () => {
  currentTimePeriod.value = {
    period: 'weekday',
    startTime: '00:00',
    endTime: '23:59',
    priceMultiplier: 1
  }
  timePeriodDialogVisible.value = true
}

// 编辑时段价格
const handleEditTimePeriod = (row: TimePeriodPrice) => {
  currentTimePeriod.value = { ...row }
  timePeriodDialogVisible.value = true
}

// 删除时段价格
const handleDeleteTimePeriod = (index: number) => {
  pricingForm.value.timePeriodPrices.splice(index, 1)
}

// 保存时段价格
const handleSaveTimePeriod = () => {
  const index = pricingForm.value.timePeriodPrices.findIndex(
    p => p.period === currentTimePeriod.value.period && 
         p.startTime === currentTimePeriod.value.startTime
  )
  
  if (index >= 0) {
    pricingForm.value.timePeriodPrices[index] = currentTimePeriod.value
  } else {
    pricingForm.value.timePeriodPrices.push(currentTimePeriod.value)
  }
  
  timePeriodDialogVisible.value = false
}

// 保存定价策略
const handleSavePricing = async () => {
  if (!serviceId.value) return
  
  saving.value = true
  try {
    await updateServicePricing(serviceId.value, {
      basePrice: pricingForm.value.basePrice,
      memberPrice: pricingForm.value.memberPrice,
      timePeriodPrices: pricingForm.value.timePeriodPrices
    })
    ElMessage.success('定价策略保存成功')
  } catch (error) {
    ElMessage.error('保存定价策略失败')
    console.error('保存定价策略失败:', error)
  } finally {
    saving.value = false
  }
}

// 保存预约规则
const handleSaveBookingRules = async () => {
  if (!serviceId.value) return
  
  saving.value = true
  try {
    await updateServiceBookingRules(serviceId.value, {
      advanceBookingHours: bookingRulesForm.value.advanceBookingHours,
      cancellationPolicy: bookingRulesForm.value.cancellationPolicy,
      cancellationFeeRate: bookingRulesForm.value.cancellationFeeRate,
      bookingRules: bookingRulesForm.value.bookingRules
    })
    ElMessage.success('预约规则保存成功')
  } catch (error) {
    ElMessage.error('保存预约规则失败')
    console.error('保存预约规则失败:', error)
  } finally {
    saving.value = false
  }
}

// 返回列表
const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchServiceDetail()
})
</script>

<template>
  <div class="service-pricing">
    <el-card>
      <template #header>
        <div class="card-header">
          <h2>服务定价与预约规则</h2>
          <el-button :icon="Back" @click="handleBack">返回</el-button>
        </div>
      </template>

      <div v-loading="loading" class="content">
        <!-- 服务基本信息 -->
        <div class="section" v-if="service">
          <h3>服务信息</h3>
          <el-descriptions :column="3" border>
            <el-descriptions-item label="服务名称">{{ service.name }}</el-descriptions-item>
            <el-descriptions-item label="服务类型">{{ service.serviceType || '-' }}</el-descriptions-item>
            <el-descriptions-item label="基础价格">¥{{ (service.price || 0).toFixed(2) }}</el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 定价策略 -->
        <div class="section">
          <h3>定价策略</h3>
          <el-form :model="pricingForm" label-width="120px">
            <el-form-item label="基础价格">
              <el-input-number 
                v-model="pricingForm.basePrice" 
                :min="0" 
                :precision="2" 
                :step="1"
                style="width: 200px"
              />
              <span class="hint">服务的标准价格</span>
            </el-form-item>
            
            <el-form-item label="会员价格">
              <el-input-number 
                v-model="pricingForm.memberPrice" 
                :min="0" 
                :precision="2" 
                :step="1"
                style="width: 200px"
              />
              <span class="hint">会员专享价格，建议低于基础价格</span>
            </el-form-item>

            <el-form-item label="时段价格">
              <div class="time-period-section">
                <el-button type="primary" size="small" @click="handleAddTimePeriod">添加时段</el-button>
                <el-table :data="pricingForm.timePeriodPrices" style="margin-top: 10px" border>
                  <el-table-column prop="period" label="时段类型" width="120">
                    <template #default="{ row }">
                      <el-tag v-if="row.period === 'weekday'" type="info">工作日</el-tag>
                      <el-tag v-else-if="row.period === 'weekend'" type="warning">周末</el-tag>
                      <el-tag v-else-if="row.period === 'holiday'" type="danger">节假日</el-tag>
                    </template>
                  </el-table-column>
                  <el-table-column prop="startTime" label="开始时间" width="100" />
                  <el-table-column prop="endTime" label="结束时间" width="100" />
                  <el-table-column prop="priceMultiplier" label="价格倍数" width="100">
                    <template #default="{ row }">
                      {{ row.priceMultiplier }}x
                    </template>
                  </el-table-column>
                  <el-table-column prop="description" label="说明" />
                  <el-table-column label="操作" width="150">
                    <template #default="{ row, $index }">
                      <el-button type="primary" link size="small" @click="handleEditTimePeriod(row)">编辑</el-button>
                      <el-button type="danger" link size="small" @click="handleDeleteTimePeriod($index)">删除</el-button>
                    </template>
                  </el-table-column>
                </el-table>
              </div>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :icon="Save" :loading="saving" @click="handleSavePricing">
                保存定价策略
              </el-button>
            </el-form-item>
          </el-form>
        </div>

        <!-- 预约规则 -->
        <div class="section">
          <h3>预约规则</h3>
          <el-form :model="bookingRulesForm" label-width="150px">
            <el-form-item label="提前预约时间">
              <el-input-number 
                v-model="bookingRulesForm.advanceBookingHours" 
                :min="0" 
                :max="720"
                style="width: 200px"
              />
              <span class="hint">小时，用户需提前多久预约</span>
            </el-form-item>

            <el-form-item label="取消政策">
              <el-select v-model="bookingRulesForm.cancellationPolicy" style="width: 200px">
                <el-option
                  v-for="option in cancellationPolicyOptions"
                  :key="option.value"
                  :label="option.label"
                  :value="option.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item v-if="bookingRulesForm.cancellationPolicy === 'partial'" label="取消费率">
              <el-input-number 
                v-model="bookingRulesForm.cancellationFeeRate" 
                :min="0" 
                :max="1"
                :precision="2"
                :step="0.1"
                style="width: 200px"
              />
              <span class="hint">取消时收取的费用比例（0-1）</span>
            </el-form-item>

            <el-form-item label="最小提前预约">
              <el-input-number 
                v-model="bookingRulesForm.bookingRules.minAdvanceHours" 
                :min="0" 
                :max="168"
                style="width: 200px"
              />
              <span class="hint">小时</span>
            </el-form-item>

            <el-form-item label="最大提前预约">
              <el-input-number 
                v-model="bookingRulesForm.bookingRules.maxAdvanceDays" 
                :min="1" 
                :max="365"
                style="width: 200px"
              />
              <span class="hint">天</span>
            </el-form-item>

            <el-form-item label="允许当天预约">
              <el-switch v-model="bookingRulesForm.bookingRules.allowSameDayBooking" />
            </el-form-item>

            <el-form-item label="休息日">
              <el-select v-model="bookingRulesForm.bookingRules.restDays" multiple style="width: 400px">
                <el-option
                  v-for="day in weekDayOptions"
                  :key="day.value"
                  :label="day.label"
                  :value="day.value"
                />
              </el-select>
            </el-form-item>

            <el-form-item>
              <el-button type="primary" :icon="Save" :loading="saving" @click="handleSaveBookingRules">
                保存预约规则
              </el-button>
            </el-form-item>
          </el-form>
        </div>
      </div>
    </el-card>

    <!-- 时段价格编辑弹窗 -->
    <el-dialog v-model="timePeriodDialogVisible" title="时段价格" width="500px">
      <el-form :model="currentTimePeriod" label-width="100px">
        <el-form-item label="时段类型">
          <el-select v-model="currentTimePeriod.period" style="width: 200px">
            <el-option label="工作日" value="weekday" />
            <el-option label="周末" value="weekend" />
            <el-option label="节假日" value="holiday" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-time-picker
            v-model="currentTimePeriod.startTime"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="结束时间">
          <el-time-picker
            v-model="currentTimePeriod.endTime"
            format="HH:mm"
            value-format="HH:mm"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="价格倍数">
          <el-input-number 
            v-model="currentTimePeriod.priceMultiplier" 
            :min="0" 
            :max="10"
            :precision="2"
            :step="0.1"
            style="width: 150px"
          />
        </el-form-item>
        <el-form-item label="说明">
          <el-input v-model="currentTimePeriod.description" placeholder="例如：周末高峰时段" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="timePeriodDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTimePeriod">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.service-pricing {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 600;
}

.content {
  min-height: 400px;
}

.section {
  margin-bottom: 30px;
  padding-bottom: 30px;
  border-bottom: 1px solid #ebeef5;
}

.section:last-child {
  border-bottom: none;
}

.section h3 {
  margin: 0 0 20px 0;
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.hint {
  margin-left: 10px;
  color: #909399;
  font-size: 12px;
}

.time-period-section {
  width: 100%;
}
</style>
