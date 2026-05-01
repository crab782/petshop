<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowLeft } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const router = useRouter()

const examination = ref({
  id: 1,
  petName: '小白',
  examinationType: '血液检查',
  examinationItem: '血常规',
  result: '白细胞偏高',
  status: 'completed',
  createTime: '2024-01-15 10:30'
})

const statusMap: Record<string, { text: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  pending: { text: '待检查', variant: 'outline' },
  in_progress: { text: '检查中', variant: 'secondary' },
  completed: { text: '已完成', variant: 'default' },
  cancelled: { text: '已取消', variant: 'destructive' }
}

const getStatus = (status: string) => {
  return statusMap[status] || { text: status, variant: 'outline' as const }
}
</script>

<template>
  <div class="p-6">
    <div class="flex justify-between items-center mb-6">
      <h2 class="text-2xl font-bold text-gray-800">检查检验详情</h2>
      <Button variant="outline" @click="router.back()">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
    </div>

    <Card>
      <CardContent class="p-6">
        <div class="space-y-6">
          <div class="border-b pb-3">
            <h3 class="text-lg font-semibold text-gray-800">基本信息</h3>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">宠物名称</span>
              <span class="text-sm text-gray-900">{{ examination.petName }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">检查类型</span>
              <span class="text-sm text-gray-900">{{ examination.examinationType }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">检查项目</span>
              <span class="text-sm text-gray-900">{{ examination.examinationItem }}</span>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">状态</span>
              <Badge :variant="getStatus(examination.status).variant">
                {{ getStatus(examination.status).text }}
              </Badge>
            </div>
            <div class="flex justify-between py-2 border-b border-gray-100">
              <span class="text-sm font-medium text-gray-600">创建时间</span>
              <span class="text-sm text-gray-900">{{ examination.createTime }}</span>
            </div>
          </div>

          <div class="border-b pb-3 mt-6">
            <h3 class="text-lg font-semibold text-gray-800">检查结果</h3>
          </div>

          <div>
            <p class="text-sm text-gray-900">{{ examination.result }}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
