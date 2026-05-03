<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter
} from '@/components/ui/dialog'
import { ArrowLeft } from 'lucide-vue-next'
import {
  getCampaigns,
  type Campaign
} from '@/api/crm'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'

const route = useRoute()
const router = useRouter()

const campaignId = ref(Number(route.query.id) || 0)
const loading = ref(false)
const submitting = ref(false)

const form = ref({
  name: '',
  description: '',
  type: 'discount' as 'discount' | 'seckill' | 'groupbuy' | 'points',
  startTime: '',
  endTime: '',
  targetAudience: 1000,
  discount: 8,
  rules: '',
  status: 'draft'
})

const typeOptions = [
  { value: 'discount', label: '折扣活动' },
  { value: 'seckill', label: '秒杀活动' },
  { value: 'groupbuy', label: '团购活动' },
  { value: 'points', label: '积分活动' }
]

const fetchCampaignDetail = async () => {
  if (!campaignId.value) return

  loading.value = true
  try {
    const res = await getCampaigns({ page: 1, pageSize: 100 })
    const found = res.data?.find(c => c.id === campaignId.value)
    if (found) {
      form.value = {
        name: found.name,
        description: found.description || '',
        type: found.type,
        startTime: found.startTime?.split('T')[0] || '',
        endTime: found.endTime?.split('T')[0] || '',
        targetAudience: found.targetAudience || 1000,
        discount: 8,
        rules: found.rules || '',
        status: found.status
      }
    }
  } catch (error) {
    console.error('获取活动详情失败:', error)
    toast.error('获取活动详情失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!form.value.name) {
    toast.warning('请填写活动名称')
    return
  }
  if (!form.value.description) {
    toast.warning('请填写活动描述')
    return
  }
  if (!form.value.startTime || !form.value.endTime) {
    toast.warning('请选择活动时间')
    return
  }

  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success(campaignId.value ? '活动更新成功' : '活动创建成功')
    router.push('/merchant/crm/marketing/campaigns')
  } catch (error) {
    toast.error('保存失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.push('/merchant/crm/marketing/campaigns')
}

onMounted(() => {
  fetchCampaignDetail()
})
</script>

<template>
  <div class="campaign-edit-page p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="outline" size="sm" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-1" />
        返回
      </Button>
      <h1 class="text-xl font-semibold">{{ campaignId ? '编辑活动' : '创建活动' }}</h1>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
      <Card class="rounded-xl">
        <CardHeader>
          <CardTitle>活动信息</CardTitle>
        </CardHeader>
        <CardContent>
          <div class="space-y-4">
            <div>
              <label class="text-sm font-medium mb-1 block">
                活动名称 <span class="text-red-500">*</span>
              </label>
              <Input v-model="form.name" placeholder="请输入活动名称" />
            </div>
            <div>
              <label class="text-sm font-medium mb-1 block">
                活动类型 <span class="text-red-500">*</span>
              </label>
              <select v-model="form.type" class="w-full px-3 py-2 border rounded-md">
                <option v-for="option in typeOptions" :key="option.value" :value="option.value">
                  {{ option.label }}
                </option>
              </select>
            </div>
            <div>
              <label class="text-sm font-medium mb-1 block">
                活动描述 <span class="text-red-500">*</span>
              </label>
              <textarea
                v-model="form.description"
                rows="4"
                class="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入活动描述"
              />
            </div>
            <div>
              <label class="text-sm font-medium mb-1 block">活动时间</label>
              <div class="grid grid-cols-2 gap-2">
                <input v-model="form.startTime" type="date" class="px-3 py-2 border rounded-md" />
                <input v-model="form.endTime" type="date" class="px-3 py-2 border rounded-md" />
              </div>
            </div>
            <div>
              <label class="text-sm font-medium mb-1 block">目标人数</label>
              <input
                v-model.number="form.targetAudience"
                type="number"
                min="1"
                max="1000000"
                class="w-full px-3 py-2 border rounded-md"
              />
            </div>
            <div v-if="form.type === 'discount'">
              <label class="text-sm font-medium mb-1 block">折扣比例</label>
              <div class="flex items-center gap-2">
                <input
                  v-model.number="form.discount"
                  type="number"
                  min="1"
                  max="10"
                  class="flex-1 px-3 py-2 border rounded-md"
                />
                <span class="text-sm text-gray-500">折</span>
              </div>
            </div>
            <div>
              <label class="text-sm font-medium mb-1 block">活动规则</label>
              <textarea
                v-model="form.rules"
                rows="4"
                class="w-full px-3 py-2 border rounded-md resize-none"
                placeholder="请输入活动规则"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div class="space-y-6">
        <Card class="rounded-xl">
          <CardHeader>
            <CardTitle>活动预览</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="p-4 rounded-lg bg-gradient-to-r from-blue-500 to-indigo-500">
              <div class="text-white">
                <h3 class="text-xl font-bold">{{ form.name || '活动名称' }}</h3>
                <p class="text-sm opacity-80 mt-2">{{ form.description || '活动描述' }}</p>
                <div class="flex gap-4 mt-4 text-sm">
                  <div>
                    <span class="opacity-60">类型：</span>
                    {{ typeOptions.find(o => o.value === form.type)?.label }}
                  </div>
                  <div>
                    <span class="opacity-60">时间：</span>
                    {{ form.startTime || '开始' }} ~ {{ form.endTime || '结束' }}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div class="flex gap-3">
          <Button @click="handleSubmit" :disabled="submitting">
            {{ submitting ? '保存中...' : '保存活动' }}
          </Button>
          <Button variant="outline" @click="handleBack">取消</Button>
        </div>
      </div>
    </div>
  </div>
</template>
