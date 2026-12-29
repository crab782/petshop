// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/oa/meetings/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { getRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Search, Plus, Eye, Edit, X, RefreshCw, Calendar, List, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, AlertCircle } from '@/migration/compat/icons'
import type { Meeting, MeetingQuery, MeetingListResponse } from '@/api/oa'
import { getMeetings, cancelMeeting } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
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
import './index.migrated.css'

export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()

const loading = ref(false)
const meetingList = ref<Meeting[]>([])
const total = ref(0)
const viewMode = ref<'list' | 'calendar'>('list')
const confirmDialog = ref(false)
const pendingAction = ref<{ type: 'cancel', row: Meeting } | null>(null)
const currentDate = ref(new Date())

const queryParams = reactive<MeetingQuery>({
  page: 1,
  pageSize: 10,
  status: undefined,
  startDate: undefined,
  endDate: undefined,
  keyword: undefined
})

const statusOptions = [
  { value: 'scheduled', label: '已安排', class: 'bg-blue-100 text-blue-800' },
  { value: 'in_progress', label: '进行中', class: 'bg-green-100 text-green-800' },
  { value: 'completed', label: '已完成', class: 'bg-gray-100 text-gray-800' },
  { value: 'cancelled', label: '已取消', class: 'bg-red-100 text-red-800' }
]

const totalPages = computed(() => Math.ceil(total.value / queryParams.pageSize))

const getMeetingList = async () => {
  loading.value = true
  try {
    const res = await getMeetings(queryParams)
    meetingList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取会议列表失败:', error)
    toast.error('获取会议列表失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.page = 1
  queryParams.pageSize = 10
  queryParams.status = undefined
  queryParams.startDate = undefined
  queryParams.endDate = undefined
  queryParams.keyword = undefined
  getMeetingList()
}

const handlePageChange = (page: number) => {
  queryParams.page = page
  getMeetingList()
}

const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMeetingList()
}

const viewDetail = (row: Meeting) => {
  router.push(`/merchant/oa/meetings/detail?id=${row.id}`)
}

const handleEdit = (row: Meeting) => {
  router.push(`/merchant/oa/meetings/create?id=${row.id}`)
}

const handleCancel = (row: Meeting) => {
  if (row.status !== 'scheduled' && row.status !== 'in_progress') {
    toast.warning('当前状态无法取消')
    return
  }
  pendingAction.value = { type: 'cancel', row }
  confirmDialog.value = true
}

const confirmAction = async () => {
  if (!pendingAction.value) return

  try {
    if (pendingAction.value.type === 'cancel') {
      await cancelMeeting(pendingAction.value.row.id)
      toast.success('取消成功')
    }
    confirmDialog.value = false
    pendingAction.value = null
    getMeetingList()
  } catch (error) {
    toast.error('操作失败')
  }
}

onMounted(() => {
  getMeetingList()
})

    return { __jsx: () => (
<div className={"vs-ot21jl meetings-page"}><h2 >会议管理</h2>
<Card ><CardContent ><p >会议列表功能开发中...</p></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
