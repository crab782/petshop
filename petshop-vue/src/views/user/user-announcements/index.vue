<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Clock, Check, Loader2 } from 'lucide-vue-next'
import { getAnnouncements, getAnnouncementById } from '@/api/announcement'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

interface Announcement {
  id: number
  title: string
  content: string
  publishTime: string
  category?: string
  summary?: string
}

const loading = ref(false)
const announcementList = ref<Announcement[]>([])
const searchKeyword = ref('')
const selectedCategory = ref('all')
const dialogVisible = ref(false)
const currentAnnouncement = reactive<Announcement>({
  id: 0,
  title: '',
  content: '',
  publishTime: ''
})

const readAnnouncements = ref<Set<number>>(new Set())

const categories = [
  { label: '全部', value: 'all' },
  { label: '系统公告', value: 'system' },
  { label: '活动通知', value: 'activity' },
  { label: '服务更新', value: 'update' },
  { label: '其他', value: 'other' }
]

const filteredList = computed(() => {
  let list = announcementList.value

  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    list = list.filter(item =>
      item.title.toLowerCase().includes(keyword) ||
      (item.content && item.content.toLowerCase().includes(keyword))
    )
  }

  if (selectedCategory.value !== 'all') {
    list = list.filter(item => item.category === selectedCategory.value)
  }

  return list
})

const fetchAnnouncements = async () => {
  try {
    loading.value = true
    const res = await getAnnouncements()
    announcementList.value = (res || []).map((item: any) => ({
      ...item,
      summary: item.content ? item.content.substring(0, 100) + (item.content.length > 100 ? '...' : '') : '',
      category: item.category || 'other'
    }))
    loadReadStatus()
  } catch (error: unknown) {
    const err = error as Error
    ElMessage.error(err.message || '获取公告列表失败')
  } finally {
    loading.value = false
  }
}

const loadReadStatus = () => {
  const stored = localStorage.getItem('readAnnouncements')
  if (stored) {
    try {
      const parsed = JSON.parse(stored)
      readAnnouncements.value = new Set(parsed)
    } catch {
      readAnnouncements.value = new Set()
    }
  }
}

const saveReadStatus = () => {
  localStorage.setItem('readAnnouncements', JSON.stringify([...readAnnouncements.value]))
}

const handleViewDetail = async (row: Announcement) => {
  try {
    const detailRes = await getAnnouncementById(row.id) as any
    const detail = detailRes.data || detailRes
    currentAnnouncement.id = detail.id
    currentAnnouncement.title = detail.title
    currentAnnouncement.content = detail.content
    currentAnnouncement.publishTime = detail.publishTime
    currentAnnouncement.category = detail.category || 'other'

    readAnnouncements.value.add(row.id)
    saveReadStatus()

    dialogVisible.value = true
  } catch {
    currentAnnouncement.id = row.id
    currentAnnouncement.title = row.title
    currentAnnouncement.content = row.content
    currentAnnouncement.publishTime = row.publishTime
    currentAnnouncement.category = row.category

    readAnnouncements.value.add(row.id)
    saveReadStatus()

    dialogVisible.value = true
  }
}

const handleSearch = () => {
}

const handleCategoryChange = () => {
}

const isRead = (id: number) => {
  return readAnnouncements.value.has(id)
}

const getCategoryLabel = (value: string) => {
  const cat = categories.find(c => c.value === value)
  return cat ? cat.label : '其他'
}

const getCategoryType = (value: string) => {
  const typeMap: Record<string, string> = {
    system: 'bg-red-100 text-red-800',
    activity: 'bg-yellow-100 text-yellow-800',
    update: 'bg-green-100 text-green-800',
    other: 'bg-gray-100 text-gray-800'
  }
  return typeMap[value] || 'bg-gray-100 text-gray-800'
}

onMounted(() => {
  fetchAnnouncements()
})
</script>

<template>
  <div class="user-announcements max-w-[1000px] mx-auto">
    <h1 class="page-title text-2xl font-bold text-gray-800 m-0 mb-6">平台公告</h1>

    <Card class="filter-card mb-4">
      <CardContent class="p-4">
        <div class="filter-row flex items-center flex-wrap gap-3">
          <div class="relative">
            <Input
              v-model="searchKeyword"
              placeholder="搜索公告标题或内容"
              class="w-[300px] pl-9"
              @keyup.enter="handleSearch"
            />
            <Search class="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>

          <Select v-model="selectedCategory" @update:model-value="handleCategoryChange">
            <SelectTrigger class="w-[150px]">
              <SelectValue placeholder="公告分类" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem 
                v-for="cat in categories" 
                :key="cat.value" 
                :value="cat.value"
              >
                {{ cat.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>

    <Card class="list-card mb-6">
      <CardHeader class="pb-0">
        <div class="card-header flex justify-between items-center">
          <span class="font-medium">公告列表</span>
          <span class="total-count text-sm text-gray-500">共 {{ filteredList.length }} 条公告</span>
        </div>
      </CardHeader>
      <CardContent class="p-4">
        <div v-if="loading" class="flex justify-center py-8">
          <Loader2 class="w-8 h-8 animate-spin text-green-500" />
        </div>
        
        <div v-else-if="filteredList.length === 0" class="text-center py-8 text-gray-500">
          暂无公告
        </div>

        <div v-else class="announcement-list min-h-[200px]">
          <div
            v-for="item in filteredList"
            :key="item.id"
            class="announcement-item p-4 border-b border-gray-100 cursor-pointer transition-colors last:border-b-0 hover:bg-gray-50"
            :class="{ 'opacity-70': isRead(item.id) }"
            @click="handleViewDetail(item)"
          >
            <div class="announcement-main flex flex-col gap-2">
              <div class="announcement-header flex justify-between items-center gap-3">
                <span class="announcement-title text-base font-medium text-gray-800 flex items-center gap-2 flex-1">
                  <span v-if="!isRead(item.id)" class="w-2 h-2 rounded-full bg-blue-500"></span>
                  {{ item.title }}
                </span>
                <Badge :class="getCategoryType(item.category || 'other')" class="text-xs">
                  {{ getCategoryLabel(item.category || 'other') }}
                </Badge>
              </div>
              <div class="announcement-summary text-sm text-gray-600 leading-relaxed overflow-hidden text-ellipsis line-clamp-2">
                {{ item.summary }}
              </div>
              <div class="announcement-footer flex justify-between items-center text-xs text-gray-500">
                <span class="publish-time flex items-center gap-1">
                  <Clock class="w-3 h-3" />
                  {{ item.publishTime }}
                </span>
                <span v-if="isRead(item.id)" class="read-status flex items-center gap-1 text-green-500">
                  <Check class="w-3 h-3" />
                  已读
                </span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="dialogVisible">
      <DialogContent class="max-w-[700px]">
        <DialogHeader>
          <DialogTitle>公告详情</DialogTitle>
        </DialogHeader>
        <div class="announcement-detail py-2">
          <div class="detail-header text-center mb-4">
            <Badge :class="getCategoryType(currentAnnouncement.category || 'other')" class="text-xs mb-3">
              {{ getCategoryLabel(currentAnnouncement.category || 'other') }}
            </Badge>
            <h2 class="detail-title text-xl font-bold text-gray-800 my-3">{{ currentAnnouncement.title }}</h2>
            <div class="detail-time text-sm text-gray-500 flex items-center justify-center gap-1">
              <Clock class="w-4 h-4" />
              发布时间：{{ currentAnnouncement.publishTime }}
            </div>
          </div>
          <hr class="border-gray-200 my-4" />
          <div class="detail-content text-sm text-gray-600 leading-relaxed whitespace-pre-wrap px-4">
            {{ currentAnnouncement.content }}
          </div>
        </div>
        <DialogFooter>
          <Button @click="dialogVisible = false">关闭</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>

<style scoped>
.line-clamp-2 {
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

@media (max-width: 768px) {
  .filter-row {
    flex-direction: column;
    align-items: stretch;
  }

  .filter-row :deep(.w-\[300px\]),
  .filter-row :deep(.w-\[150px\]) {
    width: 100% !important;
  }

  .announcement-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
