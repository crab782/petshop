<script setup lang="ts">
import { ref, reactive } from 'vue'
import { toast } from 'sonner'
import { useRouter } from 'vue-router'
import { ArrowLeft, Upload, Download, FileText, Check, X, AlertCircle } from 'lucide-vue-next'
import Button from '@/components/ui/button/Button.vue'
import Card from '@/components/ui/card/Card.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import Badge from '@/components/ui/badge/Badge.vue'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'

const router = useRouter()

const fileList = ref<any[]>([])
const uploading = ref(false)
const uploadProgress = ref(0)
const importResult = ref<any>(null)
const resultDialogVisible = ref(false)

const handleBack = () => {
  router.push({ path: '/admin/product-categories' })
}

const handleDownloadTemplate = () => {
  const link = document.createElement('a')
  link.href = '/templates/product-categories-import-template.xlsx'
  link.download = '商品类目导入模板.xlsx'
  link.click()
  toast.success('模板下载成功')
}

const handleFileChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  const files = target.files
  if (files && files.length > 0) {
    const file = files[0]
    const isExcel = file.name.endsWith('.xlsx') || file.name.endsWith('.xls')
    if (!isExcel) {
      toast.error('请上传 Excel 文件（.xlsx 或 .xls）')
      return
    }
    fileList.value = [file]
  }
}

const handleRemoveFile = () => {
  fileList.value = []
  const fileInput = document.getElementById('file-upload') as HTMLInputElement
  if (fileInput) {
    fileInput.value = ''
  }
}

const handleUpload = async () => {
  if (fileList.value.length === 0) {
    toast.warning('请先选择要上传的文件')
    return
  }

  uploading.value = true
  uploadProgress.value = 0
  importResult.value = null

  const formData = new FormData()
  formData.append('file', fileList.value[0])

  try {
    const progressInterval = setInterval(() => {
      if (uploadProgress.value < 90) {
        uploadProgress.value += 10
      }
    }, 200)

    const response = await fetch('/api/admin/product-categories/import', {
      method: 'POST',
      body: formData
    })

    clearInterval(progressInterval)
    uploadProgress.value = 100

    const result = await response.json()
    
    if (result.code === 200) {
      importResult.value = result.data
      resultDialogVisible.value = true
      toast.success('导入完成')
    } else {
      toast.error(result.message || '导入失败')
    }
  } catch (error: any) {
    toast.error(error.message || '上传失败，请重试')
    console.error('Upload error:', error)
  } finally {
    uploading.value = false
    uploadProgress.value = 0
  }
}

const handleCloseResult = () => {
  resultDialogVisible.value = false
  router.push({ path: '/admin/product-categories' })
}

const formatFileSize = (bytes: number): string => {
  if (bytes < 1024) return bytes + ' B'
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(2) + ' KB'
  return (bytes / (1024 * 1024)).toFixed(2) + ' MB'
}
</script>

<template>
  <div class="p-6">
    <div class="flex items-center gap-4 mb-6">
      <Button variant="ghost" @click="handleBack">
        <ArrowLeft class="h-4 w-4 mr-2" />
        返回
      </Button>
      <h2 class="text-xl font-semibold">商品类目导入</h2>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div class="lg:col-span-2 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>上传文件</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-4">
              <div 
                class="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center hover:border-primary transition-colors"
                :class="{ 'border-primary bg-primary/5': fileList.length > 0 }"
              >
                <div v-if="fileList.length === 0">
                  <Upload class="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p class="text-muted-foreground mb-2">将文件拖到此处，或点击上传</p>
                  <p class="text-sm text-muted-foreground">只能上传 xlsx/xls 文件，且不超过 5MB</p>
                  <input
                    id="file-upload"
                    type="file"
                    accept=".xlsx,.xls"
                    class="hidden"
                    @change="handleFileChange"
                  />
                  <Button 
                    variant="outline" 
                    class="mt-4"
                    @click="document.getElementById('file-upload')?.click()"
                  >
                    选择文件
                  </Button>
                </div>
                <div v-else class="flex items-center justify-center gap-4">
                  <FileText class="h-8 w-8 text-primary" />
                  <div class="text-left">
                    <p class="font-medium">{{ fileList[0].name }}</p>
                    <p class="text-sm text-muted-foreground">{{ formatFileSize(fileList[0].size) }}</p>
                  </div>
                  <Button variant="ghost" size="sm" @click="handleRemoveFile">
                    <X class="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div v-if="uploading" class="space-y-2">
                <div class="flex justify-between text-sm">
                  <span>上传中...</span>
                  <span>{{ uploadProgress }}%</span>
                </div>
                <div class="w-full bg-muted rounded-full h-2">
                  <div 
                    class="bg-primary h-2 rounded-full transition-all duration-200"
                    :style="{ width: uploadProgress + '%' }"
                  />
                </div>
              </div>

              <div class="flex gap-3">
                <Button :disabled="uploading || fileList.length === 0" @click="handleUpload">
                  <Upload class="h-4 w-4 mr-2" />
                  {{ uploading ? '导入中...' : '开始导入' }}
                </Button>
                <Button variant="outline" @click="handleDownloadTemplate">
                  <Download class="h-4 w-4 mr-2" />
                  下载导入模板
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div class="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>导入说明</CardTitle>
          </CardHeader>
          <CardContent>
            <ul class="space-y-3 text-sm text-muted-foreground">
              <li class="flex items-start gap-2">
                <span class="text-primary font-bold">1.</span>
                <span>下载导入模板，按照模板格式填写类目数据</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary font-bold">2.</span>
                <span>类目名称为必填项，父类目 ID 用于建立层级关系</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary font-bold">3.</span>
                <span>排序值越大，显示顺序越靠前</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary font-bold">4.</span>
                <span>状态列填写"启用"或"禁用"</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary font-bold">5.</span>
                <span>上传文件大小不超过 5MB</span>
              </li>
              <li class="flex items-start gap-2">
                <span class="text-primary font-bold">6.</span>
                <span>导入时会自动跳过重复的类目名称</span>
              </li>
            </ul>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>注意事项</CardTitle>
          </CardHeader>
          <CardContent>
            <div class="space-y-3">
              <div class="flex items-start gap-2 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                <AlertCircle class="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                <p class="text-sm text-yellow-700 dark:text-yellow-300">导入操作不可撤销，请谨慎操作</p>
              </div>
              <div class="flex items-start gap-2 p-3 bg-blue-50 dark:bg-blue-950 rounded-lg">
                <AlertCircle class="h-4 w-4 text-blue-500 flex-shrink-0 mt-0.5" />
                <p class="text-sm text-blue-700 dark:text-blue-300">建议先导出现有数据进行备份</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>

    <Dialog v-model:open="resultDialogVisible">
      <DialogContent class="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>导入结果</DialogTitle>
        </DialogHeader>
        <div v-if="importResult" class="space-y-4">
          <div class="grid grid-cols-3 gap-4">
            <div class="text-center p-4 bg-muted rounded-lg">
              <div class="text-2xl font-bold">{{ importResult.total }}</div>
              <div class="text-sm text-muted-foreground">总记录数</div>
            </div>
            <div class="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
              <div class="text-2xl font-bold text-green-600">{{ importResult.success }}</div>
              <div class="text-sm text-green-600">成功导入</div>
            </div>
            <div class="text-center p-4 bg-red-50 dark:bg-red-950 rounded-lg">
              <div class="text-2xl font-bold text-red-600">{{ importResult.failed }}</div>
              <div class="text-sm text-red-600">导入失败</div>
            </div>
          </div>

          <div v-if="importResult.errors && importResult.errors.length > 0">
            <h4 class="font-medium mb-2">错误详情</h4>
            <div class="max-h-[200px] overflow-y-auto space-y-2">
              <div 
                v-for="(error, index) in importResult.errors" 
                :key="index"
                class="text-sm p-2 bg-red-50 dark:bg-red-950 rounded"
              >
                <span class="font-medium">第 {{ error.row }} 行：</span>
                <span class="text-red-600">{{ error.message }}</span>
              </div>
            </div>
          </div>
        </div>
        <DialogFooter>
          <Button @click="handleCloseResult">确定</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
