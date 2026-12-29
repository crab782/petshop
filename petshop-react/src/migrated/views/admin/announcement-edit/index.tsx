// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/announcement-edit/index.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  getAnnouncementDetail,
  addAnnouncement,
  updateAnnouncement,
  publishAnnouncement,
  type Announcement
} from '@/api/announcement'
import { defineOptions } from '@/migration/compat'


export const Index = IndexPage
export default function IndexPage() {
  const __vm = useCompatSetup(() => {
defineOptions({
  name: 'AnnouncementEdit'
})

const router = getRouter()
const route = getRoute()

const loading = ref(false)
const isEdit = ref(false)
const currentId = ref<number | null>(null)

const formData = ref({
  title: '',
  content: '',
  type: 'notice'
})

const formErrors = ref<Record<string, string>>({})

const announcementTypes = [
  { value: 'notice', label: '通知' },
  { value: 'news', label: '新闻' },
  { value: 'promotion', label: '促销' },
  { value: 'system', label: '系统维护' }
]

const validateForm = (): boolean => {
  formErrors.value = {}
  if (!formData.value.title.trim()) {
    formErrors.value.title = '请输入公告标题'
  }
  if (!formData.value.content.trim()) {
    formErrors.value.content = '请输入公告内容'
  }
  return Object.keys(formErrors.value).length === 0
}

const loadAnnouncement = async () => {
  const id = route.query.id as string
  if (!id) return

  isEdit.value = true
  currentId.value = parseInt(id)

  loading.value = true
  try {
    const data = await getAnnouncementDetail(currentId.value)
    formData.value = {
      title: data.title,
      content: data.content,
      type: data.type || 'notice'
    }
  } catch (error) {
    toast.error('加载公告详情失败')
    console.error('Error loading announcement:', error)
  } finally {
    loading.value = false
  }
}

const handleSave = async (status: 'draft' | 'published') => {
  if (!validateForm()) return

  loading.value = true
  try {
    if (isEdit.value && currentId.value) {
      await updateAnnouncement(currentId.value, formData.value)
      if (status === 'published') {
        await publishAnnouncement(currentId.value)
      }
      toast.success('更新成功')
    } else {
      const result = await addAnnouncement(formData.value)
      if (status === 'published' && result?.id) {
        await publishAnnouncement(result.id)
      }
      toast.success('添加成功')
    }
    router.push('/admin/announcements')
  } catch (error) {
    toast.error('保存失败')
    console.error('Error saving announcement:', error)
  } finally {
    loading.value = false
  }
}

const handleBack = () => {
  router.push('/admin/announcements')
}

onMounted(() => {
  loadAnnouncement()
})

    return { __jsx: () => (
<div className={"vs-6eafab announcement-edit p-6 space-y-6"}><nav className={"text-sm text-muted-foreground mb-4"}><button className={"hover:underline inline-flex items-center gap-1"} onClick={handleBack}><ArrowLeft className={"h-3 w-3"} />
 公告管理 </button>
<span className={"mx-2"}>/</span>
<span className={"text-foreground"}>{isEdit.value ? '编辑公告' : '添加公告'}</span></nav>
<Card ><CardHeader className={"pb-3"}><CardTitle className={"text-lg"}>{isEdit.value ? '编辑公告' : '添加公告'}</CardTitle></CardHeader>
<CardContent ><div className={"flex justify-center py-8"}><div className={"animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full"} /></div>
null</CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
