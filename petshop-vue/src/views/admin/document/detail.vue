<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { toast } from 'sonner'
import {
  getDocumentDetail,
  getReadStats,
  getReadRecords,
  readDocument,
  type Document,
  type DocumentReadRecord
} from '@/api/admin/oa'
import { useRoute, useRouter } from 'vue-router'
import { ArrowLeft, Download, Users, BookOpen, FileText } from 'lucide-vue-next'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'

const route = useRoute()
const router = useRouter()

const loading = ref(false)
const document = ref<Document | null>(null)
const readStats = ref<any>(null)
const readRecords = ref<DocumentReadRecord[]>([])
const activeTab = ref('info')

const typeMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  notice: { label: '通知', variant: 'default' },
  announcement: { label: '公告', variant: 'default' },
  policy: { label: '制度', variant: 'outline' },
  report: { label: '报告', variant: 'secondary' },
  circular: { label: '通报', variant: 'secondary' },
  decision: { label: '决定', variant: 'destructive' },
  other: { label: '其他', variant: 'secondary' }
}

const statusMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  draft: { label: '草稿', variant: 'secondary' },
  pending: { label: '待发布', variant: 'outline' },
  published: { label: '已发布', variant: 'default' },
  archived: { label: '已归档', variant: 'secondary' },
  withdrawn: { label: '已撤回', variant: 'destructive' }
}

const secretLevelMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  public: { label: '公开', variant: 'secondary' },
  internal: { label: '内部', variant: 'secondary' },
  confidential: { label: '机密', variant: 'outline' },
  secret: { label: '秘密', variant: 'destructive' },
  top_secret: { label: '绝密', variant: 'destructive' }
}

const priorityMap: Record<string, { label: string; variant: 'default' | 'secondary' | 'destructive' | 'outline' }> = {
  normal: { label: '普通', variant: 'secondary' },
  urgent: { label: '紧急', variant: 'outline' },
  very_urgent: { label: '特急', variant: 'destructive' }
}

const loadDocument = async () => {
  const id = route.query.id as string
  if (!id) {
    toast.error('公文 ID 不能为空')
    router.back()
    return
  }

  loading.value = true
  try {
    const data = await getDocumentDetail(parseInt(id))
    document.value = data
    
    await readDocument(parseInt(id))
    
    loadStats(parseInt(id))
    loadReadRecords(parseInt(id))
  } catch (error) {
    toast.error('加载公文详情失败')
  } finally {
    loading.value = false
  }
}

const loadStats = async (id: number) => {
  try {
    readStats.value = await getReadStats(id)
  } catch (error) {
    console.error('加载统计数据失败', error)
  }
}

const loadReadRecords = async (id: number) => {
  try {
    const response = await getReadRecords(id, { page: 1, pageSize: 100 })
    readRecords.value = response.data
  } catch (error) {
    console.error('加载阅读记录失败', error)
  }
}

const handleBack = () => {
  router.back()
}

const handleEdit = () => {
  if (document.value) {
    router.push({ path: '/admin/document/create', query: { id: document.value.id } })
  }
}

const handleDownload = () => {
  toast.info('下载功能开发中')
}

const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

onMounted(() => {
  loadDocument()
})
</script>

<template>
  <div class="p-5">
    <div class="flex items-center gap-2 text-sm text-muted-foreground mb-4">
      <router-link to="/admin/dashboard" class="hover:text-foreground">首页</router-link>
      <span>/</span>
      <router-link to="/admin/document" class="hover:text-foreground">公文管理</router-link>
      <span>/</span>
      <span class="text-foreground">公文详情</span>
    </div>

    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <Button variant="outline" @click="handleBack">
            <ArrowLeft class="w-4 h-4 mr-2" />
            返回
          </Button>
          <div class="flex gap-2">
            <Button
              v-if="document?.status === 'draft'"
              variant="default"
              @click="handleEdit"
            >
              编辑
            </Button>
            <Button variant="default" class="bg-green-600 hover:bg-green-700" @click="handleDownload">
              <Download class="w-4 h-4 mr-2" />
              下载
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="text-center py-10 text-gray-500">加载中...</div>
        
        <Tabs v-else-if="document" v-model="activeTab">
          <TabsList class="mb-4">
            <TabsTrigger value="info">公文信息</TabsTrigger>
            <TabsTrigger value="stats">阅读统计</TabsTrigger>
            <TabsTrigger value="records">阅读记录</TabsTrigger>
          </TabsList>

          <TabsContent value="info">
            <div class="grid grid-cols-2 gap-4">
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">公文标题</div>
                <div class="font-medium" colspan="2">{{ document.title }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">公文 ID</div>
                <div class="font-medium">{{ document.id }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">公文类型</div>
                <Badge :variant="typeMap[document.type]?.variant || 'secondary'">
                  {{ typeMap[document.type]?.label || document.type }}
                </Badge>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">状态</div>
                <Badge :variant="statusMap[document.status]?.variant || 'secondary'">
                  {{ statusMap[document.status]?.label || document.status }}
                </Badge>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">密级</div>
                <Badge :variant="secretLevelMap[document.secretLevel]?.variant || 'secondary'">
                  {{ secretLevelMap[document.secretLevel]?.label || document.secretLevel }}
                </Badge>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">紧急程度</div>
                <Badge :variant="priorityMap[document.priority]?.variant || 'secondary'">
                  {{ priorityMap[document.priority]?.label || document.priority }}
                </Badge>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">发布部门</div>
                <div class="font-medium">{{ document.publisherDepartment || '-' }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">发布人</div>
                <div class="font-medium">{{ document.publisherName }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">发布时间</div>
                <div class="font-medium">{{ document.publishedAt || '-' }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">创建时间</div>
                <div class="font-medium">{{ document.createdAt }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">阅读人数</div>
                <div class="font-medium">{{ document.readCount }}</div>
              </div>
              <div class="border rounded-lg p-3">
                <div class="text-sm text-gray-500 mb-1">归档时间</div>
                <div class="font-medium">{{ document.archivedAt || '-' }}</div>
              </div>
              <div class="border rounded-lg p-3 col-span-2">
                <div class="text-sm text-gray-500 mb-1">阅读范围</div>
                <div class="font-medium">{{ document.readScopeNames?.join('、') || '全员可见' }}</div>
              </div>
              <div class="border rounded-lg p-3 col-span-2">
                <div class="text-sm text-gray-500 mb-1">标签</div>
                <div class="flex flex-wrap gap-2">
                  <Badge v-for="tag in document.tags" :key="tag" variant="secondary">
                    {{ tag }}
                  </Badge>
                  <span v-if="!document.tags || document.tags.length === 0" class="text-gray-400">无</span>
                </div>
              </div>
            </div>

            <div class="border-t my-6"></div>
            <h3 class="font-semibold mb-4">公文内容</h3>
            <div class="p-5 bg-gray-50 rounded-md">
              <pre class="whitespace-pre-wrap word-wrap-break-word font-sans m-0">{{ document.content }}</pre>
            </div>

            <template v-if="document.attachments && document.attachments.length > 0">
              <div class="border-t my-6"></div>
              <h3 class="font-semibold mb-4">附件</h3>
              <div class="space-y-3">
                <Card v-for="(attachment, index) in document.attachments" :key="attachment.id" class="p-4">
                  <div class="flex items-center gap-4">
                    <Download class="w-6 h-6 text-gray-400" />
                    <div class="flex-1">
                      <div class="font-medium">{{ attachment.name }}</div>
                      <div class="text-sm text-gray-500">
                        {{ formatFileSize(attachment.size) }} · {{ attachment.type }}
                      </div>
                    </div>
                    <Button variant="default" size="sm">下载</Button>
                  </div>
                </Card>
              </div>
            </template>
          </TabsContent>

          <TabsContent value="stats">
            <div v-if="readStats" class="grid grid-cols-2 gap-6 mb-6">
              <Card class="p-5">
                <div class="flex items-center gap-4">
                  <Users class="w-8 h-8 text-blue-500" />
                  <div>
                    <div class="text-sm text-gray-500">总阅读人数</div>
                    <div class="text-2xl font-semibold">{{ readStats.totalReads }}</div>
                  </div>
                </div>
              </Card>
              <Card class="p-5">
                <div class="flex items-center gap-4">
                  <BookOpen class="w-8 h-8 text-green-500" />
                  <div>
                    <div class="text-sm text-gray-500">阅读率</div>
                    <div class="text-2xl font-semibold">{{ readStats.readRate?.toFixed(2) }}%</div>
                  </div>
                </div>
              </Card>
            </div>

            <h3 class="font-semibold mb-4">部门阅读统计</h3>
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">部门</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">总人数</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">已读人数</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">阅读率</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-for="(dept, index) in readStats?.departmentReads || []" :key="index" class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ dept.departmentName }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ dept.totalMembers }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ dept.readMembers }}</td>
                    <td class="px-6 py-4 whitespace-nowrap">
                      <div class="flex items-center gap-2">
                        <Progress
                          :model-value="dept.readRate"
                          class="w-24 h-2"
                        />
                        <span class="text-sm text-gray-500">{{ dept.readRate }}%</span>
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="records">
            <div class="overflow-x-auto">
              <table class="min-w-full divide-y divide-gray-200">
                <thead class="bg-gray-50">
                  <tr>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">阅读人</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">部门</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">阅读时间</th>
                    <th class="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">阅读时长</th>
                  </tr>
                </thead>
                <tbody class="bg-white divide-y divide-gray-200">
                  <tr v-if="readRecords.length === 0">
                    <td colspan="4" class="px-6 py-4 text-center text-gray-500">暂无阅读记录</td>
                  </tr>
                  <tr v-for="record in readRecords" :key="record.id" class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{{ record.readerName }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ record.readerDepartment }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{{ record.readAt }}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {{ record.readDuration ? record.readDuration + '秒' : '-' }}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  </div>
</template>
