<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>信用评估详情</CardTitle>
          <Button variant="outline" @click="goBack">
            <ArrowLeft class="w-4 h-4 mr-2" />
            返回
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex justify-center items-center py-10">
          <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <div v-else-if="assessment" class="py-5">
          <div class="flex justify-center items-center gap-16 py-8">
            <div class="flex-shrink-0">
              <div class="relative w-[200px] h-[200px]">
                <svg class="w-[200px] h-[200px] transform -rotate-90">
                  <circle
                    cx="100"
                    cy="100"
                    r="90"
                    stroke="currentColor"
                    stroke-width="10"
                    fill="transparent"
                    class="text-muted"
                  />
                  <circle
                    cx="100"
                    cy="100"
                    r="90"
                    :stroke="getCreditLevelColor(assessment.creditLevel)"
                    stroke-width="10"
                    fill="transparent"
                    :stroke-dasharray="2 * Math.PI * 90"
                    :stroke-dashoffset="2 * Math.PI * 90 * (1 - scorePercentage / 100)"
                    stroke-linecap="round"
                  />
                </svg>
                <div class="absolute inset-0 flex flex-col items-center justify-center">
                  <div class="text-5xl font-bold" :style="{ color: getCreditLevelColor(assessment.creditLevel) }">
                    {{ assessment.creditScore }}
                  </div>
                  <div class="text-sm text-muted-foreground mt-1">信用评分</div>
                </div>
              </div>
            </div>

            <div class="flex flex-col gap-5">
              <div class="flex items-center gap-3">
                <span class="text-base font-medium text-muted-foreground">信用等级：</span>
                <Badge :style="{ backgroundColor: getCreditLevelColor(assessment.creditLevel), color: '#fff' }" class="text-base px-3 py-1">
                  {{ assessment.creditLevel }}
                </Badge>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-base font-medium text-muted-foreground">风险等级：</span>
                <Badge :style="{ backgroundColor: getRiskLevelColor(assessment.riskLevel), color: '#fff' }" class="text-base px-3 py-1">
                  {{ getRiskLevelText(assessment.riskLevel) }}
                </Badge>
              </div>
            </div>
          </div>

          <hr class="my-4 border-border" />

          <div class="mb-6">
            <h3 class="mb-4 text-base font-medium text-foreground">基本信息</h3>
            <div class="grid grid-cols-2 gap-4">
              <div class="flex border rounded-md">
                <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32">评估ID</div>
                <div class="px-4 py-3 text-sm flex-1">{{ assessment.id }}</div>
              </div>
              <div class="flex border rounded-md">
                <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32">用户ID</div>
                <div class="px-4 py-3 text-sm flex-1">{{ assessment.userId || '-' }}</div>
              </div>
              <div class="flex border rounded-md">
                <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32">商家ID</div>
                <div class="px-4 py-3 text-sm flex-1">{{ assessment.merchantId || '-' }}</div>
              </div>
              <div class="flex border rounded-md">
                <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32">评估状态</div>
                <div class="px-4 py-3 text-sm flex-1">
                  <Badge :variant="isValid ? 'default' : 'destructive'">
                    {{ isValid ? '有效' : '已过期' }}
                  </Badge>
                </div>
              </div>
              <div class="flex border rounded-md">
                <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32">评估时间</div>
                <div class="px-4 py-3 text-sm flex-1">{{ formatDateTime(assessment.assessedAt) }}</div>
              </div>
              <div class="flex border rounded-md">
                <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-32">有效期至</div>
                <div class="px-4 py-3 text-sm flex-1">{{ formatDate(assessment.validUntil) }}</div>
              </div>
            </div>
          </div>

          <hr class="my-4 border-border" />

          <div class="mb-6">
            <h3 class="mb-4 text-base font-medium text-foreground">评估数据</h3>
            <div class="bg-muted p-4 rounded-md overflow-x-auto">
              <pre class="text-xs leading-relaxed m-0">{{ formatAssessmentData(assessment.assessmentData) }}</pre>
            </div>
          </div>

          <hr class="my-4 border-border" />

          <div>
            <h3 class="mb-4 text-base font-medium text-foreground">信用等级参考</h3>
            <div class="overflow-x-auto">
              <table class="w-full border-collapse">
                <thead>
                  <tr class="border-b bg-muted/50">
                    <th class="p-3 text-center text-sm font-medium w-20">等级</th>
                    <th class="p-3 text-left text-sm font-medium">描述</th>
                    <th class="p-3 text-center text-sm font-medium w-28">分数范围</th>
                    <th class="p-3 text-center text-sm font-medium w-20">当前</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="level in creditLevels" :key="level.level" class="border-b hover:bg-muted/50">
                    <td class="p-3 text-center">
                      <Badge :style="{ backgroundColor: getCreditLevelColor(level.level), color: '#fff' }">
                        {{ level.level }}
                      </Badge>
                    </td>
                    <td class="p-3 text-sm">{{ level.description }}</td>
                    <td class="p-3 text-sm text-center">{{ level.min }} - {{ level.max }}</td>
                    <td class="p-3 text-center">
                      <Check v-if="isCurrentLevel(level)" class="w-5 h-5 text-green-500 mx-auto" />
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-10 text-muted-foreground">
          评估记录不存在
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ArrowLeft, Check } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  getAssessmentById,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

const router = useRouter()
const route = useRoute()
const loading = ref(false)
const assessment = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const scorePercentage = computed(() => {
  if (!assessment.value) return 0
  return ((assessment.value.creditScore - 300) / 600) * 100
})

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const isCurrentLevel = (level: typeof CREDIT_LEVELS[0]) => {
  if (!assessment.value) return false
  return assessment.value.creditLevel === level.level
}

const loadAssessment = async () => {
  const id = route.params.id as string
  if (!id) {
    router.back()
    return
  }

  loading.value = true
  try {
    assessment.value = await getAssessmentById(parseInt(id))
  } catch (error) {
    console.error('加载评估详情失败:', error)
  } finally {
    loading.value = false
  }
}

const goBack = () => {
  router.back()
}

const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '-'
  return new Date(dateTime).toLocaleString('zh-CN')
}

const formatDate = (date: string) => {
  if (!date) return '-'
  return new Date(date).toLocaleDateString('zh-CN')
}

const formatAssessmentData = (data: string) => {
  if (!data) return '无数据'
  try {
    return JSON.stringify(JSON.parse(data), null, 2)
  } catch {
    return data
  }
}

onMounted(() => {
  loadAssessment()
})
</script>
