<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft, Download, Check } from 'lucide-vue-next'
import type { Document, DocumentReadRecord } from '@/api/oa'
import { getDocumentById, markDocumentAsRead, getDocumentReadRecords } from '@/api/oa'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const route = useRoute()
const router = useRouter()

// 加载状态
const loading = ref(false)

// 公文详情
const document = ref<Document | null>(null)

// 阅读记录
const readRecords = ref<DocumentReadRecord[]>([])

// 是否已读
const isRead = ref(false)

// 获取公文详情
const getDocumentDetail = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    document.value = await getDocumentById(Number(id))
    // 标记为已读
    await markDocumentAsRead(Number(id))
    isRead.value = true
  } catch (error) {
    console.error('获取公文详情失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取阅读记录
const getReadRecords = async () => {
  const id = route.query.id as string
  if (!id) return

  try {
    readRecords.value = await getDocumentReadRecords(Number(id))
  } catch (error) {
    console.error('获取阅读记录失败:', error)
  }
}

// 返回列表
const goBack = () => {
  router.back()
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 获取类型名称
const getTypeName = (type: string) => {
  const types: Record<string, string> = {
    notice: '通知',
    announcement: '公告',
    policy: '政策',
    report: '报告',
    other: '其他'
  }
  return types[type] || type
}

// 获取状态名称
const getStatusName = (status: string) => {
  const statusMap: Record<string, string> = {
    draft: '草稿',
    published: '已发布',
    archived: '已归档'
  }
  return statusMap[status] || status
}

// 获取状态样式类
const getStatusClass = (status: string) => {
  const classMap: Record<string, string> = {
    draft: 'bg-gray-100 text-gray-800',
    published: 'bg-green-100 text-green-800',
    archived: 'bg-yellow-100 text-yellow-800'
  }
  return classMap[status] || ''
}

onMounted(() => {
  getDocumentDetail()
  getReadRecords()
})
</script>

<template>
  <div class="document-detail p-6">
    <div v-if="loading" class="flex justify-center py-8">
      <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
    </div>

    <Card v-else>
      <CardContent class="pt-6">
        <div class="flex items-center justify-between mb-5">
          <div class="flex items-center gap-4">
            <Button variant="ghost" size="sm" @click="goBack">
              <ArrowLeft class="h-4 w-4 mr-1" />
              返回
            </Button>
            <h2 class="text-xl font-semibold text-gray-900">公文详情</h2>
          </div>
          <Button v-if="!isRead" variant="default" class="bg-green-600" @click="markDocumentAsRead(Number(document?.id))">
            <Check class="h-4 w-4 mr-1" />
            确认已读
          </Button>
        </div>

        <div v-if="document" class="detail-content">
          <!-- 公文基本信息 -->
          <div class="document-header p-5 bg-gray-50 rounded-lg mb-5">
            <h1 class="document-title text-2xl font-bold text-gray-900 text-center mb-4">{{ document.title }}</h1>
            <div class="document-meta flex justify-center gap-5 flex-wrap text-sm text-gray-600">
              <span>
                <Badge>{{ getTypeName(document.type) }}</Badge>
              </span>
              <span>
                <Badge :class="getStatusClass(document.status)">
                  {{ getStatusName(document.status) }}
                </Badge>
              </span>
              <span>发布人：{{ document.publisherName }}</span>
              <span>发布时间：{{ document.publishedAt ? formatDate(document.publishedAt) : '-' }}</span>
              <span>阅读数：{{ document.readCount }}</span>
            </div>
          </div>

          <!-- 公文内容 -->
          <div class="document-body mb-7">
            <div class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">公文内容</div>
            <div class="p-5 bg-gray-50 border border-gray-200 rounded min-h-[300px] leading-relaxed text-gray-600" v-html="document.content"></div>
          </div>

          <!-- 阅读记录 -->
          <div class="section mt-7">
            <h3 class="text-base font-semibold text-gray-900 mb-4 pl-2.5 border-l-4 border-blue-500">阅读记录</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-gray-200">
                    <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[150px]">阅读人</th>
                    <th class="py-3 px-4 text-left text-sm font-medium text-gray-600 w-[180px]">阅读时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="row in readRecords" :key="row.id" class="border-b border-gray-100 hover:bg-gray-50 transition">
                    <td class="py-3 px-4 text-sm text-gray-700">{{ row.readerName }}</td>
                    <td class="py-3 px-4 text-sm text-gray-700">{{ formatDate(row.readAt) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>
