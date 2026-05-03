<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Camera } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { getServiceRecordDetail, getQualityChecks, type ServiceRecordDTO, type PmsServiceQualityCheck } from '@/api/pms/serviceRecord'
import dayjs from 'dayjs'

const route = useRoute()
const router = useRouter()

const record = ref<ServiceRecordDTO | null>(null)
const loading = ref(false)
const qualityChecks = ref<PmsServiceQualityCheck[]>([])

const recordId = computed(() => {
  return parseInt(route.query.id as string) || 0
})

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<string, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    in_progress: 'default',
    completed: 'default',
    cancelled: 'secondary'
  }
  return map[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const map: Record<string, string> = {
    in_progress: '进行中',
    completed: '已完成',
    cancelled: '已取消'
  }
  return map[status] || status
}

const fetchRecordDetail = async () => {
  if (!recordId.value) {
    toast.error('记录 ID 无效')
    return
  }

  loading.value = true
  try {
    const data = await getServiceRecordDetail(recordId.value)
    record.value = data
    
    if (data.id) {
      const checks = await getQualityChecks(data.id)
      qualityChecks.value = checks || []
    }
  } catch (error) {
    toast.error('获取服务记录详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const getQualityCheckVariant = (passStatus: number): 'default' | 'secondary' | 'destructive' | 'outline' => {
  const map: Record<number, 'default' | 'secondary' | 'destructive' | 'outline'> = {
    1: 'default',
    2: 'destructive',
    3: 'outline'
  }
  return map[passStatus] || 'secondary'
}

const getQualityCheckText = (passStatus: number) => {
  const map: Record<number, string> = {
    1: '通过',
    2: '不通过',
    3: '待复查'
  }
  return map[passStatus] || '未知'
}

onMounted(() => {
  fetchRecordDetail()
})
</script>

<template>
  <div class="p-6 space-y-6">
    <Card>
      <CardHeader>
        <div class="flex items-center justify-between">
          <Button variant="ghost" @click="handleBack">
            <ArrowLeft class="w-4 h-4 mr-2" />
            返回列表
          </Button>
          <CardTitle>服务记录详情</CardTitle>
          <Badge v-if="record" :variant="getStatusVariant(record.status)" class="text-base">
            {{ getStatusText(record.status) }}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="py-12 text-center">加载中...</div>
        <div v-else-if="record" class="space-y-6">
          <div class="grid grid-cols-2 gap-4">
            <div>
              <div class="text-sm text-gray-500">记录编号</div>
              <div class="font-medium">{{ record.recordNo || '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">预约编号</div>
              <div class="font-medium">{{ record.appointmentNo || '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">用户名称</div>
              <div class="font-medium">{{ record.userName || '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">宠物名称</div>
              <div class="font-medium">{{ record.petName || '-' }}</div>
            </div>
            <div class="col-span-2">
              <div class="text-sm text-gray-500">服务名称</div>
              <div class="font-medium">{{ record.serviceItemName || '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">服务技师</div>
              <div class="font-medium">{{ record.technicianName || '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">实际时长</div>
              <div class="font-medium">{{ record.actualDuration ? `${record.actualDuration}分钟` : '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">开始时间</div>
              <div class="font-medium">{{ record.startTime ? dayjs(record.startTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">结束时间</div>
              <div class="font-medium">{{ record.endTime ? dayjs(record.endTime).format('YYYY-MM-DD HH:mm:ss') : '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">质量评分</div>
              <div class="font-medium">{{ record.qualityScore ? `${record.qualityScore.toFixed(1)} / 5` : '-' }}</div>
            </div>
            <div>
              <div class="text-sm text-gray-500">客户满意度</div>
              <div class="font-medium">{{ record.customerSatisfaction ? `${record.customerSatisfaction} / 5` : '-' }}</div>
            </div>
            <div v-if="record.serviceResult" class="col-span-2">
              <div class="text-sm text-gray-500">服务结果</div>
              <div class="font-medium">{{ record.serviceResult }}</div>
            </div>
          </div>

          <Tabs defaultValue="before-photos">
            <TabsList>
              <TabsTrigger value="before-photos">服务前照片</TabsTrigger>
              <TabsTrigger value="after-photos">服务后照片</TabsTrigger>
              <TabsTrigger value="quality-checks">质量检查</TabsTrigger>
              <TabsTrigger value="feedback">客户反馈</TabsTrigger>
            </TabsList>
            <TabsContent value="before-photos" class="space-y-4 mt-4">
              <div v-if="record.beforePhotos && record.beforePhotos.length > 0" class="grid grid-cols-3 gap-4">
                <img v-for="(photo, index) in record.beforePhotos" :key="index" :src="photo" class="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity" />
              </div>
              <div v-else class="py-8 text-center text-gray-500">暂无服务前照片</div>
            </TabsContent>
            <TabsContent value="after-photos" class="space-y-4 mt-4">
              <div v-if="record.afterPhotos && record.afterPhotos.length > 0" class="grid grid-cols-3 gap-4">
                <img v-for="(photo, index) in record.afterPhotos" :key="index" :src="photo" class="w-full h-48 object-cover rounded-lg cursor-pointer hover:opacity-80 transition-opacity" />
              </div>
              <div v-else class="py-8 text-center text-gray-500">暂无服务后照片</div>
            </TabsContent>
            <TabsContent value="quality-checks" class="space-y-4 mt-4">
              <div v-if="qualityChecks.length > 0" class="border rounded-lg overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>检查日期</TableHead>
                      <TableHead>检查类型</TableHead>
                      <TableHead>总分</TableHead>
                      <TableHead>检查结果</TableHead>
                      <TableHead>检查人 ID</TableHead>
                      <TableHead>发现问题</TableHead>
                      <TableHead>改进建议</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="row in qualityChecks" :key="row.id">
                      <TableCell>{{ row.checkDate }}</TableCell>
                      <TableCell>{{ row.checkType }}</TableCell>
                      <TableCell>{{ row.totalScore?.toFixed(1) || '-' }}</TableCell>
                      <TableCell>
                        <Badge :variant="getQualityCheckVariant(row.passStatus)">
                          {{ getQualityCheckText(row.passStatus) }}
                        </Badge>
                      </TableCell>
                      <TableCell>{{ row.inspectorId }}</TableCell>
                      <TableCell class="max-w-48 truncate">{{ row.issuesFound }}</TableCell>
                      <TableCell>{{ row.improvementSuggestions || '-' }}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
              <div v-else class="py-8 text-center text-gray-500">暂无质量检查记录</div>
            </TabsContent>
            <TabsContent value="feedback" class="space-y-4 mt-4">
              <div class="space-y-4">
                <div>
                  <div class="text-sm text-gray-500">满意度评分</div>
                  <div class="font-medium text-lg">{{ record.customerSatisfaction ? `${record.customerSatisfaction} / 5` : '-' }}</div>
                </div>
                <div v-if="record.serviceResult">
                  <div class="text-sm text-gray-500">服务结果说明</div>
                  <div class="font-medium">{{ record.serviceResult }}</div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
        <div v-else class="py-12 text-center text-gray-500">暂无服务记录数据</div>
      </CardContent>
    </Card>
  </div>
</template>
