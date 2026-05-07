<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Edit, AlertCircle } from 'lucide-vue-next'
import {
  adjustCredit,
  getCreditByMerchantId,
  getCreditLevelName,
  getCreditLevelTagType,
  type MerchantCredit,
  type CreditAdjustRequest
} from '@/api/merchant/merchant-credit'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from '@/components/ui/dialog'

const route = useRoute()
const router = useRouter()
const loading = ref(false)
const credit = ref<MerchantCredit | null>(null)
const adjustDialogVisible = ref(false)

const merchantId = computed(() => Number(route.params.id))

const adjustForm = ref<CreditAdjustRequest>({
  merchantId: merchantId.value,
  adjustScore: 0,
  adjustReason: '',
  approverId: 1,
  approvalRemark: ''
})

const formErrors = ref<Record<string, string>>({})

const validateForm = (): boolean => {
  const errors: Record<string, string> = {}
  
  if (!adjustForm.value.adjustReason || !adjustForm.value.adjustReason.trim()) {
    errors.adjustReason = '请输入调整原因'
  }
  
  if (adjustForm.value.adjustScore === 0) {
    errors.adjustScore = '调整分数不能为 0'
  }
  
  if (Math.abs(adjustForm.value.adjustScore) > 20) {
    errors.adjustScore = '调整分数不能超过 ±20 分'
  }
  
  formErrors.value = errors
  return Object.keys(errors).length === 0
}

const fetchCredit = async () => {
  loading.value = true
  try {
    credit.value = await getCreditByMerchantId(merchantId.value)
  } catch (error) {
    toast.error('获取信用信息失败')
  } finally {
    loading.value = false
  }
}

const handleAdjust = async () => {
  if (!validateForm()) {
    toast.error('请检查表单填写是否正确')
    return
  }
  
  try {
    adjustForm.value.merchantId = merchantId.value
    await adjustCredit(merchantId.value, adjustForm.value)
    toast.success('信用调整成功')
    adjustDialogVisible.value = false
    await fetchCredit()
    
    adjustForm.value = {
      merchantId: merchantId.value,
      adjustScore: 0,
      adjustReason: '',
      approverId: 1,
      approvalRemark: ''
    }
    formErrors.value = {}
  } catch (error) {
    toast.error('信用调整失败')
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleString('zh-CN')
}

onMounted(() => {
  fetchCredit()
})
</script>

<template>
  <div class="credit-adjust">
    <div class="page-header">
      <Button variant="outline" size="sm" @click="goBack">
        <ArrowLeft class="w-4 h-4 mr-1" />
        返回
      </Button>
      <h2 class="page-title">信用调整（管理端）</h2>
    </div>

    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <template v-else-if="credit">
      <Card class="mb-6">
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <Edit class="w-5 h-5" />
            商户信用信息
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="credit-info-grid">
            <div class="info-row">
              <span class="label">商户 ID</span>
              <span class="value">{{ credit.merchantId }}</span>
            </div>
            <div class="info-row">
              <span class="label">当前信用分</span>
              <span class="value">{{ credit.creditScore }} 分</span>
            </div>
            <div class="info-row">
              <span class="label">信用等级</span>
              <el-tag :type="getCreditLevelTagType(credit.creditLevel)">
                {{ getCreditLevelName(credit.creditLevel) }}
              </el-tag>
            </div>
            <div class="info-row">
              <span class="label">上次计算时间</span>
              <span class="value">{{ formatDateTime(credit.lastCalculationTime || '') }}</span>
            </div>
            <div class="info-row">
              <span class="label">手动调整分数</span>
              <span class="value">{{ credit.manualAdjustScore || 0 }} 分</span>
            </div>
            <div class="info-row">
              <span class="label">调整原因</span>
              <span class="value">{{ credit.adjustReason || '无' }}</span>
            </div>
            <div class="info-row">
              <span class="label">调整时间</span>
              <span class="value">{{ formatDateTime(credit.adjustTime || '') }}</span>
            </div>
          </div>

          <div class="mt-6 flex justify-end">
            <Dialog v-model:open="adjustDialogVisible">
              <DialogTrigger asChild>
                <Button variant="default">
                  <Edit class="w-4 h-4 mr-1" />
                  调整信用
                </Button>
              </DialogTrigger>
              <DialogContent class="sm:max-w-[500px]">
                <DialogHeader>
                  <DialogTitle>调整商户信用</DialogTitle>
                  <DialogDescription>
                    请谨慎调整商户信用分数，调整后将记录日志
                  </DialogDescription>
                </DialogHeader>

                <form @submit.prevent="handleAdjust" class="space-y-4">
                  <div class="space-y-2">
                    <Label for="adjustScore">调整分数 <span class="text-red-500">*</span></Label>
                    <div class="flex items-center gap-2">
                      <span class="text-sm text-gray-500">-</span>
                      <Input
                        id="adjustScore"
                        v-model.number="adjustForm.adjustScore"
                        type="number"
                        placeholder="输入调整分数（-20 到 +20）"
                        :class="{ 'border-red-500': formErrors.adjustScore }"
                        min="-20"
                        max="20"
                      />
                      <span class="text-sm text-gray-500">+</span>
                    </div>
                    <p v-if="formErrors.adjustScore" class="text-sm text-red-500">
                      {{ formErrors.adjustScore }}
                    </p>
                    <p class="text-xs text-gray-500">正数加分，负数扣分，范围：-20 到 +20</p>
                  </div>

                  <div class="space-y-2">
                    <Label for="adjustReason">调整原因 <span class="text-red-500">*</span></Label>
                    <textarea
                      id="adjustReason"
                      v-model="adjustForm.adjustReason"
                      placeholder="请输入调整原因"
                      class="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                      :class="{ 'border-red-500': formErrors.adjustReason }"
                    />
                    <p v-if="formErrors.adjustReason" class="text-sm text-red-500">
                      {{ formErrors.adjustReason }}
                    </p>
                  </div>

                  <div class="space-y-2">
                    <Label for="approvalRemark">审批备注</Label>
                    <textarea
                      id="approvalRemark"
                      v-model="adjustForm.approvalRemark"
                      placeholder="可选，填写审批备注"
                      class="flex min-h-[60px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
                    />
                  </div>

                  <DialogFooter>
                    <Button type="button" variant="outline" @click="adjustDialogVisible = false">
                      取消
                    </Button>
                    <Button type="submit" variant="default">
                      确认调整
                    </Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <AlertCircle class="w-5 h-5" />
            调整说明
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div class="adjust-notice">
            <h4 class="notice-title">注意事项</h4>
            <ul class="notice-list">
              <li>信用调整需要谨慎操作，调整后将记录到信用日志中</li>
              <li>每次调整分数范围为 -20 到 +20 分</li>
              <li>调整原因必须填写，以便后续追溯</li>
              <li>调整后的信用分数范围为 0-100 分</li>
              <li>信用等级会根据新的分数自动更新</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </template>
  </div>
</template>

<style scoped>
.credit-adjust {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 12px;
}

.page-title {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.credit-info-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 16px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  padding: 12px;
  background: #f8f9fa;
  border-radius: 6px;
}

.label {
  font-size: 14px;
  color: #909399;
  font-weight: 500;
}

.value {
  font-size: 14px;
  color: #303133;
  font-weight: 600;
}

.adjust-notice {
  padding: 16px;
  background: #fff3cd;
  border: 1px solid #ffeaa7;
  border-radius: 6px;
}

.notice-title {
  font-size: 16px;
  font-weight: 600;
  color: #856404;
  margin-bottom: 12px;
}

.notice-list {
  list-style: disc;
  padding-left: 20px;
  margin: 0;
}

.notice-list li {
  font-size: 14px;
  color: #856404;
  line-height: 1.8;
}

@media (max-width: 768px) {
  .credit-info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
