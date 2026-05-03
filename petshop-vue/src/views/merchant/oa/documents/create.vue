<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { toast } from 'sonner'
import { ArrowLeft } from 'lucide-vue-next'
import type { Document, CreateDocumentData, Staff } from '@/api/oa'
import { createDocument, updateDocument, getDocumentById, getStaffList } from '@/api/oa'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'

const route = useRoute()
const router = useRouter()
const formRef = ref<HTMLFormElement>()

const loading = ref(false)
const submitting = ref(false)

const formData = reactive<CreateDocumentData>({
  title: '',
  type: '',
  content: '',
  readScope: []
})

const rules = {
  title: [
    { required: true, message: '请输入公文标题', trigger: 'blur' },
    { min: 2, max: 255, message: '长度在 2 到 255 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择公文类型', trigger: 'change' }
  ],
  content: [
    { required: true, message: '请输入公文内容', trigger: 'blur' }
  ]
}

const typeOptions = [
  { value: 'notice', label: '通知' },
  { value: 'announcement', label: '公告' },
  { value: 'policy', label: '政策' },
  { value: 'report', label: '报告' },
  { value: 'other', label: '其他' }
]

const staffList = ref<Staff[]>([])
const isEdit = ref(false)
const documentId = ref<number | undefined>()

const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

const getDocumentDetail = async (id: number) => {
  loading.value = true
  try {
    const doc = await getDocumentById(id)
    formData.title = doc.title
    formData.type = doc.type
    formData.content = doc.content
    formData.readScope = doc.readScope || []
  } catch (error) {
    console.error('获取公文详情失败:', error)
  } finally {
    loading.value = false
  }
}

const submitForm = async () => {
  if (!formRef.value) return

  if (!formData.title || formData.title.length < 2 || formData.title.length > 255) {
    toast.error('请输入2到255个字符的公文标题')
    return
  }
  if (!formData.type) {
    toast.error('请选择公文类型')
    return
  }
  if (!formData.content) {
    toast.error('请输入公文内容')
    return
  }

  submitting.value = true
  try {
    if (isEdit.value && documentId.value) {
      await updateDocument(documentId.value, formData as Partial<Document>)
      toast.success('更新成功')
    } else {
      await createDocument(formData)
      toast.success('发布成功')
    }
    router.push('/merchant/oa/documents')
  } catch (error) {
    console.error('提交公文失败:', error)
  } finally {
    submitting.value = false
  }
}

const goBack = () => {
  router.back()
}

onMounted(async () => {
  await getStaffListData()

  const id = route.query.id as string
  if (id) {
    isEdit.value = true
    documentId.value = Number(id)
    await getDocumentDetail(documentId.value)
  }
})
</script>

<template>
  <div class="p-6 max-w-5xl mx-auto">
    <Card v-if="!loading" class="shadow-sm">
      <CardHeader class="flex flex-row items-center gap-4 pb-4">
        <Button variant="ghost" size="sm" @click="goBack">
          <ArrowLeft class="w-4 h-4 mr-2" />
          返回
        </Button>
        <CardTitle class="text-xl">{{ isEdit ? '编辑公文' : '发布公文' }}</CardTitle>
      </CardHeader>
      <CardContent>
        <form ref="formRef" class="space-y-6">
          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">公文标题</label>
            <Input
              v-model="formData.title"
              placeholder="请输入公文标题"
              maxlength="255"
            />
            <p class="text-xs text-muted-foreground">{{ (formData.title || '').length }}/255</p>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">公文类型</label>
            <Select v-model:model-value="formData.type as any">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择公文类型" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="option in typeOptions"
                  :key="option.value"
                  :value="option.value"
                >
                  {{ option.label }}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px] align-top pt-2">公文内容</label>
            <textarea
              v-model="formData.content"
              class="flex min-h-[300px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="请输入公文内容"
            />
          </div>

          <div class="space-y-2">
            <label class="text-sm font-medium inline-block w-[120px]">阅读范围</label>
            <Select v-model:model-value="(formData.readScope as any)">
              <SelectTrigger class="w-full">
                <SelectValue placeholder="请选择阅读范围（可选）" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem
                  v-for="staff in staffList"
                  :key="staff.id"
                  :value="(staff.id as any)"
                >
                  {{ staff.name }}
                </SelectItem>
              </SelectContent>
            </Select>
            <p class="text-xs text-muted-foreground">不选择则默认为所有人可见</p>
          </div>

          <div class="flex gap-3">
            <Button type="button" variant="default" :loading="submitting" @click="submitForm">
              {{ isEdit ? '保存' : '发布' }}
            </Button>
            <Button type="button" variant="outline" @click="goBack">取消</Button>
          </div>
        </form>
      </CardContent>
    </Card>
    <div v-else class="flex items-center justify-center h-64">
      <div class="text-muted-foreground">加载中...</div>
    </div>
  </div>
</template>
