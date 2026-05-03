<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { toast } from 'sonner'
import { FileText, Upload, ZoomIn, Trash2, RefreshCw } from 'lucide-vue-next'
import { useAsync } from '@/composables'
import {
  getMerchantQualifications,
  updateMerchantQualifications,
  uploadQualificationImage,
  type MerchantQualification,
  type QualificationImage
} from '@/api/merchant'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import Dialog from '@/components/ui/dialog/Dialog.vue'
import DialogContent from '@/components/ui/dialog/DialogContent.vue'
import DialogHeader from '@/components/ui/dialog/DialogHeader.vue'
import DialogTitle from '@/components/ui/dialog/DialogTitle.vue'
import DialogFooter from '@/components/ui/dialog/DialogFooter.vue'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow
} from '@/components/ui/table'

interface UploadImage {
  name: string
  url: string
  file?: File
}

const dialogVisible = ref(false)
const previewVisible = ref(false)
const currentImage = ref('')
const cropDialogVisible = ref(false)
const cropData = ref({
  x: 0,
  y: 0,
  width: 0,
  height: 0
})

const qualificationImages = ref<UploadImage[]>([])
const businessLicenseImages = ref<UploadImage[]>([])
const otherQualifications = ref<MerchantQualification[]>([])

const qualificationsAsync = useAsync<MerchantQualification[]>(async () => {
  try {
    const result = await getMerchantQualifications()
    return result
  } catch (error) {
    toast.error('获取资质信息失败')
    return []
  }
})

const loading = computed(() => qualificationsAsync.loading.value)

const fetchQualifications = async () => {
  const result = await qualificationsAsync.execute()
  if (result) {
    processQualifications(result)
  }
}

const processQualifications = (quals: MerchantQualification[]) => {
  businessLicenseImages.value = []
  otherQualifications.value = []
  
  quals.forEach(q => {
    if (q.type === 'business_license') {
      businessLicenseImages.value.push({
        name: q.fileName || '营业执照',
        url: q.imageUrl
      })
    } else {
      otherQualifications.value.push(q)
    }
  })
}

const handleBusinessLicenseUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    toast.error('只能上传图片文件!')
    return
  }
  if (!isLt2M) {
    toast.error('图片大小不能超过 2MB!')
    return
  }

  try {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', 'business_license')
    
    const result = await uploadQualificationImage(formData)
    
    businessLicenseImages.value.push({
      name: file.name || '营业执照',
      url: result.imageUrl
    })
    
    toast.success('上传成功')
    await fetchQualifications()
  } catch (error) {
    toast.error('上传失败，请稍后重试')
  }
  
  input.value = ''
}

const handleOtherQualificationUpload = async (event: Event) => {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return

  const isImage = file.type.startsWith('image/')
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isImage) {
    toast.error('只能上传图片文件!')
    return
  }
  if (!isLt2M) {
    toast.error('图片大小不能超过 2MB!')
    return
  }

  cropData.value = {
    x: 0,
    y: 0,
    width: 0,
    height: 0
  }
  currentImage.value = URL.createObjectURL(file)
  cropDialogVisible.value = true
  
  input.value = ''
}

const handleCropConfirm = async () => {
  try {
    const formData = new FormData()
    formData.append('type', 'other')
    formData.append('name', '资质认证')
    
    const result = await uploadQualificationImage(formData)
    
    otherQualifications.value.push({
      id: result.id,
      type: 'other',
      name: '资质认证',
      imageUrl: result.imageUrl,
      status: 'pending',
      uploadedAt: new Date().toISOString()
    })
    
    toast.success('上传成功')
    cropDialogVisible.value = false
    await fetchQualifications()
  } catch (error) {
    toast.error('上传失败，请稍后重试')
  }
}

const handlePreview = (url: string) => {
  currentImage.value = url
  previewVisible.value = true
}

const handleDelete = async (qualification: MerchantQualification) => {
  if (!confirm('确定要删除该资质吗？')) return
  
  try {
    await updateMerchantQualifications(qualification.id, {
      status: 'deleted'
    })
    
    toast.success('删除成功')
    await fetchQualifications()
  } catch (error: any) {
    toast.error('删除失败，请稍后重试')
  }
}

const getStatusType = (status: string) => {
  const statusMap: Record<string, any> = {
    pending: 'warning',
    approved: 'success',
    rejected: 'destructive'
  }
  return statusMap[status] || 'secondary'
}

const getStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    pending: '审核中',
    approved: '已通过',
    rejected: '已拒绝',
    deleted: '已删除'
  }
  return statusMap[status] || status
}

const formatDate = (dateStr: string) => {
  if (!dateStr) return '-'
  const date = new Date(dateStr)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  })
}

onMounted(() => {
  fetchQualifications()
})
</script>

<template>
  <div class="shop-qualification p-6 space-y-6">
    <div class="page-header">
      <h2 class="text-2xl font-semibold">资质管理</h2>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <FileText class="h-5 w-5" />
            营业执照
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex items-center justify-center py-12">
            <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <div v-else>
            <div class="text-center py-4">
              <label class="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  :disabled="loading"
                  @change="handleBusinessLicenseUpload"
                />
                <Button :disabled="loading">
                  <Upload class="mr-1 h-4 w-4" />
                  上传营业执照
                </Button>
              </label>
              <div class="mt-2 text-sm text-muted-foreground">
                支持 JPG、PNG 格式，大小不超过 2MB
              </div>
            </div>

            <div class="border-t my-4"></div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div
                v-for="(img, index) in businessLicenseImages"
                :key="index"
                class="border rounded-lg overflow-hidden hover:shadow-md transition-shadow"
              >
                <img
                  :src="img.url"
                  :alt="img.name"
                  class="w-full h-[200px] object-cover cursor-pointer"
                  @click="handlePreview(img.url)"
                />
                <div class="p-3 flex justify-between items-center bg-white">
                  <span class="text-sm truncate flex-1">{{ img.name }}</span>
                  <Button
                    variant="ghost"
                    size="icon"
                    @click="handlePreview(img.url)"
                  >
                    <ZoomIn class="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>

            <div v-if="businessLicenseImages.length === 0" class="text-center py-8 text-muted-foreground">
              暂无营业执照
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle class="flex items-center gap-2">
            <FileText class="h-5 w-5" />
            其他资质认证
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div v-if="loading" class="flex items-center justify-center py-12">
            <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
              <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          </div>
          <div v-else>
            <div class="text-center py-4">
              <label class="cursor-pointer">
                <input
                  type="file"
                  accept="image/*"
                  class="hidden"
                  :disabled="loading"
                  @change="handleOtherQualificationUpload"
                />
                <Button :disabled="loading">
                  <Upload class="mr-1 h-4 w-4" />
                  上传资质
                </Button>
              </label>
              <div class="mt-2 text-sm text-muted-foreground">
                支持 JPG、PNG 格式，大小不超过 2MB
              </div>
            </div>

            <div class="border-t my-4"></div>

            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>资质名称</TableHead>
                  <TableHead class="w-[100px]">预览</TableHead>
                  <TableHead class="w-[100px]">状态</TableHead>
                  <TableHead>上传时间</TableHead>
                  <TableHead class="w-[100px]">操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow v-for="row in otherQualifications" :key="row.id">
                  <TableCell>{{ row.name }}</TableCell>
                  <TableCell>
                    <img
                      :src="row.imageUrl"
                      :alt="row.name"
                      class="w-[60px] h-[60px] object-cover cursor-pointer rounded"
                      @click="handlePreview(row.imageUrl)"
                    />
                  </TableCell>
                  <TableCell>
                    <Badge :variant="getStatusType(row.status)">
                      {{ getStatusText(row.status) }}
                    </Badge>
                  </TableCell>
                  <TableCell>{{ formatDate(row.uploadedAt) }}</TableCell>
                  <TableCell>
                    <div class="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        @click="handlePreview(row.imageUrl)"
                      >
                        <ZoomIn class="h-4 w-4" />
                      </Button>
                      <Button
                        v-if="row.status !== 'deleted'"
                        variant="ghost"
                        size="icon"
                        class="text-red-600"
                        @click="handleDelete(row)"
                      >
                        <Trash2 class="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                <TableRow v-if="otherQualifications.length === 0">
                  <TableCell colspan="5" class="text-center py-8 text-muted-foreground">
                    暂无其他资质
                  </TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>

    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <FileText class="h-5 w-5" />
          资质审核状态
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="loading" class="flex items-center justify-center py-12">
          <svg class="h-8 w-8 animate-spin text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4" />
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
        </div>
        <div v-else class="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div class="border rounded-lg p-4">
            <div class="text-sm text-muted-foreground">营业执照数量</div>
            <div class="text-2xl font-bold mt-1">{{ businessLicenseImages.length }}</div>
          </div>
          <div class="border rounded-lg p-4">
            <div class="text-sm text-muted-foreground">其他资质数量</div>
            <div class="text-2xl font-bold mt-1">{{ otherQualifications.length }}</div>
          </div>
          <div class="border rounded-lg p-4">
            <div class="text-sm text-muted-foreground">已通过数量</div>
            <div class="text-2xl font-bold mt-1 text-green-600">{{ otherQualifications.filter(q => q.status === 'approved').length }}</div>
          </div>
          <div class="border rounded-lg p-4">
            <div class="text-sm text-muted-foreground">审核中数量</div>
            <div class="text-2xl font-bold mt-1 text-orange-600">{{ otherQualifications.filter(q => q.status === 'pending').length }}</div>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="previewVisible">
      <DialogContent class="max-w-[800px]">
        <DialogHeader>
          <DialogTitle>图片预览</DialogTitle>
        </DialogHeader>
        <div class="flex justify-center">
          <img
            :src="currentImage"
            alt="预览"
            class="max-w-full max-h-[600px] object-contain"
          />
        </div>
      </DialogContent>
    </Dialog>

    <Dialog v-model:open="cropDialogVisible">
      <DialogContent class="max-w-[600px]">
        <DialogHeader>
          <DialogTitle>裁剪图片</DialogTitle>
        </DialogHeader>
        <div class="space-y-4">
          <img
            :src="currentImage"
            alt="裁剪预览"
            class="max-w-full max-h-[400px] object-contain mx-auto"
          />
          <p class="text-sm text-muted-foreground text-center">
            图片裁剪功能占位符
          </p>
          <p class="text-sm text-muted-foreground text-center">
            实际项目中可使用 vue-cropper 等库实现
          </p>
        </div>
        <DialogFooter>
          <Button variant="outline" @click="cropDialogVisible = false">取消</Button>
          <Button @click="handleCropConfirm">确认裁剪</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
