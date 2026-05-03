<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { getUserMedicalRecordDetail, type MedicalRecord } from '@/api/medical'
import { ArrowLeft, Download, Printer, FileText, Clock, User, House, File, Calendar } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table'
import { Avatar } from '@/components/ui/avatar'

const router = useRouter()
const route = useRoute()

const loading = ref(false)
const medicalRecord = ref<MedicalRecord | null>(null)

const fetchMedicalRecordDetail = async () => {
  const id = Number(route.params.id)
  if (!id) {
    toast.error('无效的医疗记录 ID')
    router.back()
    return
  }

  loading.value = true
  try {
    const res = await getUserMedicalRecordDetail(id)
    medicalRecord.value = res
  } catch {
    toast.error('获取医疗记录详情失败')
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.back()
}

const handlePrint = () => {
  window.print()
}

const handleDownload = (fileUrl: string, fileName: string) => {
  const link = document.createElement('a')
  link.href = fileUrl
  link.download = fileName
  link.click()
}

const getStatusBadgeVariant = (status: string): 'success' | 'warning' | 'secondary' | 'destructive' => {
  switch (status) {
    case 'completed':
      return 'success'
    case 'pending':
      return 'warning'
    case 'cancelled':
      return 'destructive'
    default:
      return 'secondary'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'completed':
      return '已完成'
    case 'pending':
      return '进行中'
    case 'cancelled':
      return '已取消'
    default:
      return status
  }
}

const attachments = ref<Array<{ id: number; fileName: string; fileType: string; fileSize: number; fileUrl: string; createdAt: string }>>([])

onMounted(() => {
  fetchMedicalRecordDetail()
})
</script>

<template>
  <div class="min-h-screen bg-gray-50 px-4 py-8">
    <div v-if="loading" class="max-w-7xl mx-auto flex justify-center py-20">
      <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
    </div>

    <template v-else-if="medicalRecord">
      <div class="max-w-7xl mx-auto space-y-6">
        <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white rounded-lg p-6 shadow-sm">
          <div class="flex items-center gap-4">
            <Button variant="outline" size="icon" @click="handleBack">
              <ArrowLeft class="w-5 h-5" />
            </Button>
            <div>
              <h1 class="text-2xl font-bold text-gray-900">医疗记录详情</h1>
              <p class="text-sm text-gray-500 mt-1">就诊编号：{{ medicalRecord.id }}</p>
            </div>
          </div>
          <div class="flex gap-2">
            <Button @click="handlePrint">
              <Printer class="w-4 h-4 mr-2" />
              打印
            </Button>
          </div>
        </div>

        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div class="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader class="flex flex-row items-center justify-between pb-3">
                <CardTitle class="text-lg">基本信息</CardTitle>
                <Badge :variant="getStatusBadgeVariant(medicalRecord.status)" class="text-base px-3 py-1">
                  {{ getStatusText(medicalRecord.status) }}
                </Badge>
              </CardHeader>
              <CardContent>
                <div class="grid grid-cols-2 gap-4">
                  <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Avatar class="w-8 h-8" />
                    <div>
                      <span class="text-sm text-gray-500">宠物名称</span>
                      <p class="font-medium text-gray-900">{{ medicalRecord.petName }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <Clock class="w-4 h-4 text-gray-400" />
                    <div>
                      <span class="text-sm text-gray-500">就诊日期</span>
                      <p class="font-medium text-gray-900">{{ medicalRecord.visitDate }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <House class="w-4 h-4 text-gray-400" />
                    <div>
                      <span class="text-sm text-gray-500">科室</span>
                      <p class="font-medium text-gray-900">{{ medicalRecord.departmentName }}</p>
                    </div>
                  </div>
                  <div class="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <User class="w-4 h-4 text-gray-400" />
                    <div>
                      <span class="text-sm text-gray-500">医生</span>
                      <p class="font-medium text-gray-900">{{ medicalRecord.doctorName }}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle class="text-lg">SOAP 病历记录</CardTitle>
              </CardHeader>
              <CardContent class="space-y-4">
                <div class="p-4 bg-gray-50 rounded-lg border-l-4 border-green-500">
                  <div class="flex items-center gap-3 mb-2">
                    <span class="w-7 h-7 rounded-full bg-green-500 text-white flex items-center justify-center text-sm font-bold">S</span>
                    <span class="font-medium text-gray-900">主观资料 (Subjective)</span>
                  </div>
                  <p class="text-sm text-gray-600 leading-relaxed">{{ medicalRecord.symptoms || '无' }}</p>
                </div>

                <div class="p-4 bg-gray-50 rounded-lg border-l-4 border-blue-500">
                  <div class="flex items-center gap-3 mb-2">
                    <span class="w-7 h-7 rounded-full bg-blue-500 text-white flex items-center justify-center text-sm font-bold">O</span>
                    <span class="font-medium text-gray-900">客观资料 (Objective)</span>
                  </div>
                  <p class="text-sm text-gray-600 leading-relaxed">{{ medicalRecord.diagnosis || '无' }}</p>
                </div>

                <div class="p-4 bg-gray-50 rounded-lg border-l-4 border-amber-500">
                  <div class="flex items-center gap-3 mb-2">
                    <span class="w-7 h-7 rounded-full bg-amber-500 text-white flex items-center justify-center text-sm font-bold">A</span>
                    <span class="font-medium text-gray-900">评估 (Assessment)</span>
                  </div>
                  <p class="text-sm text-gray-600 leading-relaxed">{{ medicalRecord.diagnosis || '无' }}</p>
                </div>

                <div class="p-4 bg-gray-50 rounded-lg border-l-4 border-purple-500">
                  <div class="flex items-center gap-3 mb-2">
                    <span class="w-7 h-7 rounded-full bg-purple-500 text-white flex items-center justify-center text-sm font-bold">P</span>
                    <span class="font-medium text-gray-900">计划 (Plan)</span>
                  </div>
                  <p class="text-sm text-gray-600 leading-relaxed">{{ medicalRecord.treatment || '无' }}</p>
                </div>
              </CardContent>
            </Card>

            <Card v-if="attachments.length > 0">
              <CardHeader>
                <CardTitle class="text-lg flex items-center gap-2">
                  <File class="w-5 h-5" />
                  附件列表
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>文件名</TableHead>
                      <TableHead class="w-28">类型</TableHead>
                      <TableHead class="w-24">大小</TableHead>
                      <TableHead class="w-40">上传时间</TableHead>
                      <TableHead class="w-28 text-center">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="row in attachments" :key="row.id">
                      <TableCell class="font-medium">{{ row.fileName }}</TableCell>
                      <TableCell>{{ row.fileType }}</TableCell>
                      <TableCell>{{ (row.fileSize / 1024).toFixed(2) }} KB</TableCell>
                      <TableCell class="text-sm text-gray-500">{{ row.createdAt }}</TableCell>
                      <TableCell class="text-center">
                        <Button variant="outline" size="sm" @click="handleDownload(row.fileUrl, row.fileName)">
                          <Download class="w-4 h-4 mr-1" />
                          下载
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle class="text-lg">相关处方</CardTitle>
              </CardHeader>
              <CardContent>
                <div v-if="!attachments.length" class="flex flex-col items-center justify-center py-10 text-gray-500">
                  <FileText class="w-12 h-12 text-gray-300 mb-3" />
                  <p>暂无处方记录</p>
                </div>
                <Table v-else>
                  <TableHeader>
                    <TableRow>
                      <TableHead>处方名称</TableHead>
                      <TableHead class="w-28 text-center">操作</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow v-for="row in attachments" :key="row.id">
                      <TableCell class="font-medium">{{ row.fileName }}</TableCell>
                      <TableCell class="text-center">
                        <Button variant="outline" size="sm" @click="handleDownload(row.fileUrl, row.fileName)">
                          <Download class="w-4 h-4 mr-1" />
                          下载
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle class="text-lg">相关检查</CardTitle>
              </CardHeader>
              <CardContent>
                <div class="flex flex-col items-center justify-center py-10 text-gray-500">
                  <FileText class="w-12 h-12 text-gray-300 mb-3" />
                  <p>暂无检查记录</p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div class="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle class="text-lg">就诊摘要</CardTitle>
              </CardHeader>
              <CardContent class="space-y-4">
                <div class="p-3 bg-gray-50 rounded-lg">
                  <span class="text-sm text-gray-500">就诊日期</span>
                  <p class="font-medium text-gray-900">{{ medicalRecord.visitDate }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-lg">
                  <span class="text-sm text-gray-500">科室</span>
                  <p class="font-medium text-gray-900">{{ medicalRecord.departmentName }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-lg">
                  <span class="text-sm text-gray-500">医生</span>
                  <p class="font-medium text-gray-900">{{ medicalRecord.doctorName }}</p>
                </div>
                <div class="p-3 bg-gray-50 rounded-lg">
                  <span class="text-sm text-gray-500">状态</span>
                  <p class="mt-1">
                    <Badge :variant="getStatusBadgeVariant(medicalRecord.status)">
                      {{ getStatusText(medicalRecord.status) }}
                    </Badge>
                  </p>
                </div>
                <div v-if="medicalRecord.followUpDate" class="p-3 bg-gray-50 rounded-lg">
                  <span class="text-sm text-gray-500">复诊日期</span>
                  <p class="font-medium text-gray-900">{{ medicalRecord.followUpDate }}</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle class="text-lg">快捷操作</CardTitle>
              </CardHeader>
              <CardContent class="space-y-3">
                <Button block @click="handlePrint">
                  <Printer class="w-4 h-4 mr-2" />
                  打印病历
                </Button>
                <Button variant="outline" block @click="handleBack">
                  <ArrowLeft class="w-4 h-4 mr-2" />
                  返回列表
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </template>

    <div v-else class="max-w-7xl mx-auto flex flex-col items-center justify-center py-20">
      <FileText class="w-16 h-16 text-gray-300 mb-4" />
      <p class="text-gray-500">医疗记录不存在</p>
    </div>
  </div>
</template>

<style scoped>
@media print {
  .min-h-screen {
    background: white;
  }
}
</style>
