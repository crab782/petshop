<template>
  <div class="p-5">
    <Card class="mb-5">
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>我的信用评分</CardTitle>
          <Button :loading="refreshing" @click="refreshScore">
            <RefreshCw class="w-4 h-4 mr-2" />
            重新评估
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
        <div v-else-if="assessment" class="text-center">
          <div class="py-5">
            <div class="text-7xl font-bold mb-2" :style="{ color: getCreditLevelColor(assessment.creditLevel) }">
              {{ assessment.creditScore }}
            </div>
            <div class="text-lg text-muted-foreground">信用评分</div>
          </div>

          <hr class="my-4 border-border" />

          <div class="py-5">
            <div class="grid grid-cols-3 gap-5">
              <div class="text-center py-2">
                <div class="text-sm text-muted-foreground mb-2">信用等级</div>
                <div>
                  <Badge :style="{ backgroundColor: getCreditLevelColor(assessment.creditLevel), color: '#fff' }" class="text-base px-3 py-1">
                    {{ assessment.creditLevel }}
                  </Badge>
                </div>
              </div>
              <div class="text-center py-2">
                <div class="text-sm text-muted-foreground mb-2">风险等级</div>
                <div>
                  <Badge :style="{ backgroundColor: getRiskLevelColor(assessment.riskLevel), color: '#fff' }" class="text-base px-3 py-1">
                    {{ getRiskLevelText(assessment.riskLevel) }}
                  </Badge>
                </div>
              </div>
              <div class="text-center py-2">
                <div class="text-sm text-muted-foreground mb-2">评估状态</div>
                <div>
                  <Badge :variant="isValid ? 'default' : 'destructive'" class="text-base px-3 py-1">
                    {{ isValid ? '有效' : '已过期' }}
                  </Badge>
                </div>
              </div>
            </div>

            <hr class="my-4 border-border" />

            <div class="grid grid-cols-2 gap-5">
              <div class="py-2 text-left">
                <span class="text-muted-foreground font-medium">评估时间：</span>
                <span class="text-foreground">{{ formatDateTime(assessment.assessedAt) }}</span>
              </div>
              <div class="py-2 text-left">
                <span class="text-muted-foreground font-medium">有效期至：</span>
                <span class="text-foreground">{{ formatDate(assessment.validUntil) }}</span>
              </div>
            </div>
          </div>
        </div>
        <div v-else class="text-center py-10 text-muted-foreground">
          暂无信用评估记录
        </div>
      </CardContent>
    </Card>

    <Card class="mb-5">
      <CardHeader>
        <CardTitle>信用等级说明</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-center text-sm font-medium w-28">信用等级</th>
                <th class="p-3 text-left text-sm font-medium">等级描述</th>
                <th class="p-3 text-center text-sm font-medium w-36">分数范围</th>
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
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Card class="mb-5">
      <CardHeader>
        <CardTitle>评估历史</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="historyLoading" class="flex justify-center items-center py-10">
          <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left text-sm font-medium w-20">ID</th>
                <th class="p-3 text-center text-sm font-medium w-28">信用评分</th>
                <th class="p-3 text-center text-sm font-medium w-28">信用等级</th>
                <th class="p-3 text-center text-sm font-medium w-28">风险等级</th>
                <th class="p-3 text-left text-sm font-medium w-40">评估时间</th>
                <th class="p-3 text-left text-sm font-medium w-28">有效期至</th>
                <th class="p-3 text-center text-sm font-medium w-28">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in historyList" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3 text-sm">{{ row.id }}</td>
                <td class="p-3 text-center">
                  <span :style="{ color: getCreditLevelColor(row.creditLevel), fontWeight: 'bold' }">
                    {{ row.creditScore }}
                  </span>
                </td>
                <td class="p-3 text-center">
                  <Badge :style="{ backgroundColor: getCreditLevelColor(row.creditLevel), color: '#fff' }">
                    {{ row.creditLevel }}
                  </Badge>
                </td>
                <td class="p-3 text-center">
                  <Badge :style="{ backgroundColor: getRiskLevelColor(row.riskLevel), color: '#fff' }">
                    {{ getRiskLevelText(row.riskLevel) }}
                  </Badge>
                </td>
                <td class="p-3 text-sm">{{ formatDateTime(row.assessedAt) }}</td>
                <td class="p-3 text-sm">{{ formatDate(row.validUntil) }}</td>
                <td class="p-3 text-center">
                  <Button variant="link" class="p-0 h-auto text-primary" @click="viewDetail(row)">
                    查看详情
                  </Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-xl">
        <DialogHeader>
          <DialogTitle>评估详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentDetail" class="py-4">
          <div class="grid grid-cols-2 gap-4 mb-4">
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">评估ID</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentDetail.id }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">信用评分</div>
              <div class="px-4 py-3 text-sm flex-1">
                <span :style="{ color: getCreditLevelColor(currentDetail.creditLevel), fontWeight: 'bold' }">
                  {{ currentDetail.creditScore }}
                </span>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">信用等级</div>
              <div class="px-4 py-3 text-sm flex-1">
                <Badge :style="{ backgroundColor: getCreditLevelColor(currentDetail.creditLevel), color: '#fff' }">
                  {{ currentDetail.creditLevel }}
                </Badge>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">风险等级</div>
              <div class="px-4 py-3 text-sm flex-1">
                <Badge :style="{ backgroundColor: getRiskLevelColor(currentDetail.riskLevel), color: '#fff' }">
                  {{ getRiskLevelText(currentDetail.riskLevel) }}
                </Badge>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">评估时间</div>
              <div class="px-4 py-3 text-sm flex-1">{{ formatDateTime(currentDetail.assessedAt) }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">有效期至</div>
              <div class="px-4 py-3 text-sm flex-1">{{ formatDate(currentDetail.validUntil) }}</div>
            </div>
          </div>
          <hr class="my-4 border-border" />
          <div>
            <h4 class="mb-2 text-sm font-medium text-foreground">评估数据</h4>
            <pre class="bg-muted p-4 rounded-md overflow-x-auto text-xs leading-relaxed">{{ formatAssessmentData(currentDetail.assessmentData) }}</pre>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { RefreshCw } from 'lucide-vue-next'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import {
  getMyCreditScore,
  assessCredit,
  getUserAssessments,
  getCreditLevelColor,
  getRiskLevelColor,
  getRiskLevelText,
  CREDIT_LEVELS,
  type CreditAssessment
} from '@/api/finance/credit'

const loading = ref(false)
const refreshing = ref(false)
const historyLoading = ref(false)
const assessment = ref<CreditAssessment | null>(null)
const historyList = ref<CreditAssessment[]>([])
const detailDialogVisible = ref(false)
const currentDetail = ref<CreditAssessment | null>(null)

const creditLevels = CREDIT_LEVELS

const isValid = computed(() => {
  if (!assessment.value) return false
  const validUntil = new Date(assessment.value.validUntil)
  return validUntil >= new Date()
})

const loadMyScore = async () => {
  loading.value = true
  try {
    assessment.value = await getMyCreditScore()
  } catch (error) {
    console.error('加载信用评分失败:', error)
  } finally {
    loading.value = false
  }
}

const refreshScore = async () => {
  refreshing.value = true
  try {
    assessment.value = await assessCredit()
    alert('信用评估完成')
    await loadHistory()
  } catch (error) {
    console.error('重新评估失败:', error)
    alert('重新评估失败')
  } finally {
    refreshing.value = false
  }
}

const loadHistory = async () => {
  if (!assessment.value?.userId) return
  
  historyLoading.value = true
  try {
    historyList.value = await getUserAssessments(assessment.value.userId)
  } catch (error) {
    console.error('加载历史记录失败:', error)
  } finally {
    historyLoading.value = false
  }
}

const viewDetail = (row: CreditAssessment) => {
  currentDetail.value = row
  detailDialogVisible.value = true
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
  loadMyScore()
  loadHistory()
})
</script>
