<script setup lang="ts">
import { ref } from 'vue'
import { toast } from 'sonner'
import { Upload, Download, ArrowLeft } from 'lucide-vue-next'
import { importServiceCategories, exportServiceCategories } from '@/api/serviceCategory'
import { useRouter } from 'vue-router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'

interface ImportRecord {
  name: string
  code: string
  icon?: string
  parentId?: number
  level: number
  sort: number
  status?: string
  message?: string
}

const router = useRouter()

const uploading = ref(false)
const fileList = ref<File[]>([])
const importData = ref<ImportRecord[]>([])
const showPreview = ref(false)
const previewLoading = ref(false)

const handleBack = () => {
  router.back()
}

const beforeUpload = (file: File) => {
  const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                  file.type === 'application/vnd.ms-excel'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isExcel) {
    toast.error('只能上传 Excel 文件!')
    return false
  }
  if (!isLt2M) {
    toast.error('文件大小不能超过 2MB!')
    return false
  }

  return true
}

const handleFileChange = async (event: Event) => {
  const input = event.target as HTMLInputElement
  if (!input.files || input.files.length === 0) return

  const file = input.files[0]
  if (!file || !beforeUpload(file)) return

  fileList.value = [file]

  try {
    previewLoading.value = true
    const data = await readExcelFile(file)
    importData.value = data
    showPreview.value = true
  } catch (error: any) {
    toast.error('读取文件失败：' + error.message)
    console.error('Error reading file:', error)
  } finally {
    previewLoading.value = false
  }
}

const readExcelFile = async (file: File): Promise<ImportRecord[]> => {
  let xlsx: typeof import('xlsx')
  try {
    xlsx = await import('xlsx')
  } catch (error: any) {
    throw new Error('加载 Excel 解析库失败：' + (error?.message || '未知错误'))
  }
  const { utils, read } = xlsx

  return new Promise((resolve, reject) => {
    const reader = new FileReader()

    reader.onload = (e) => {
      try {
        const data = e.target?.result
        const workbook = read(data, { type: 'array' })
        const firstSheetName = workbook.SheetNames[0]
        if (!firstSheetName) {
          throw new Error('Excel 文件没有工作表')
        }
        const worksheet = workbook.Sheets[firstSheetName]
        if (!worksheet) {
          throw new Error('Excel 工作表为空')
        }
        const jsonData = utils.sheet_to_json<any>(worksheet)

        const records: ImportRecord[] = jsonData.map((row: any, index: number) => ({
          name: row['类目名称'] || row['name'] || `第${index + 1}行`,
          code: row['类目编码'] || row['code'] || `CODE_${index + 1}`,
          icon: row['类目图标'] || row['icon'] || '',
          parentId: row['父级类目 ID'] || row['parentId'] || undefined,
          level: row['层级'] || row['level'] || 1,
          sort: row['排序'] || row['sort'] || 0,
          status: 'pending'
        }))

        resolve(records)
      } catch (error: any) {
        reject(error)
      }
    }

    reader.onerror = () => {
      reject(new Error('文件读取失败'))
    }

    reader.readAsArrayBuffer(file)
  })
}

const handleUpload = async () => {
  if (importData.value.length === 0) {
    toast.warning('没有可导入的数据')
    return
  }

  uploading.value = true
  try {
    const formData = new FormData()
    if (fileList.value[0]) {
      formData.append('file', fileList.value[0])
    }

    await importServiceCategories(formData)
    toast.success(`导入成功，共导入 ${importData.value.length} 条记录`)
    router.push({ path: '/admin/service-categories' })
  } catch (error: any) {
    toast.error(error.message || '导入失败，请重试')
    console.error('Error importing categories:', error)

    importData.value.forEach((record) => {
      record.status = 'error'
      record.message = error.message
    })
  } finally {
    uploading.value = false
  }
}

const handleDownloadTemplate = async () => {
  try {
    const { utils, write } = await import('xlsx')
    
    const templateData = [
      {
        '类目名称': '宠物美容',
        '类目编码': 'PET_GROOMING',
        '类目图标': 'Scissors',
        '父级类目 ID': '',
        '层级': 1,
        '排序': 1
      },
      {
        '类目名称': '洗澡',
        '类目编码': 'PET_BATH',
        '类目图标': 'Shower',
        '父级类目 ID': '',
        '层级': 1,
        '排序': 2
      },
      {
        '类目名称': '修剪毛发',
        '类目编码': 'PET_HAIR_TRIM',
        '类目图标': 'Cut',
        '父级类目 ID': '',
        '层级': 1,
        '排序': 3
      }
    ]

    const ws = utils.json_to_sheet(templateData)
    const wb = utils.book_new()
    utils.book_append_sheet(wb, ws, '服务类目模板')

    const wbout = write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '服务类目导入模板.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    
    toast.success('模板下载成功')
  } catch (error: any) {
    toast.error('模板下载失败')
    console.error('Error downloading template:', error)
  }
}

const handleExport = async () => {
  try {
    const blob = await exportServiceCategories({})
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `服务类目_${new Date().getTime()}.xlsx`
    link.click()
    window.URL.revokeObjectURL(url)
    toast.success('导出成功')
  } catch (error: any) {
    toast.error(error.message || '导出失败')
    console.error('Error exporting categories:', error)
  }
}

const getStatusVariant = (status: string): 'default' | 'secondary' | 'destructive' | 'outline' => {
  switch (status) {
    case 'pending':
      return 'outline'
    case 'success':
      return 'default'
    case 'error':
      return 'destructive'
    default:
      return 'outline'
  }
}

const getStatusText = (status: string) => {
  switch (status) {
    case 'pending':
      return '待导入'
    case 'success':
      return '导入成功'
    case 'error':
      return '导入失败'
    default:
      return '未知'
  }
}
</script>

<template>
  <div class="p-6 space-y-6">
    <div class="flex items-center gap-4">
      <Button variant="link" @click="handleBack">
        <ArrowLeft class="w-4 h-4 mr-1" />
        返回
      </Button>
      <h2 class="text-2xl font-bold">批量导入服务类目</h2>
    </div>

    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0">
        <CardTitle>上传文件</CardTitle>
        <div class="flex gap-2">
          <Button variant="outline" @click="handleDownloadTemplate">
            <Download class="w-4 h-4 mr-1" />
            下载模板
          </Button>
          <Button @click="handleExport">
            <Download class="w-4 h-4 mr-1" />
            导出当前类目
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors">
          <input
            type="file"
            accept=".xlsx,.xls"
            @change="handleFileChange"
            class="hidden"
            id="file-upload"
          />
          <label for="file-upload" class="cursor-pointer">
            <Upload class="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p class="text-sm text-muted-foreground">
              将文件拖到此处，或<em class="text-primary font-medium">点击上传</em>
            </p>
            <p class="text-xs text-muted-foreground mt-2">
              只能上传 xlsx/xls 文件，且不超过 2MB
            </p>
          </label>
        </div>

        <div class="mt-4 text-center" v-if="fileList.length > 0">
          <p class="text-sm mb-2">已选择: {{ fileList[0]?.name }}</p>
          <Button :loading="uploading" @click="handleUpload">
            开始导入
          </Button>
        </div>
      </CardContent>
    </Card>

    <Card v-if="showPreview">
      <CardHeader>
        <CardTitle>数据预览（共 {{ importData.length }} 条）</CardTitle>
      </CardHeader>
      <CardContent>
        <div v-if="previewLoading" class="flex justify-center py-8">
          <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full">
            <thead class="bg-muted/50">
              <tr>
                <th class="px-4 py-3 text-left text-sm font-medium">类目名称</th>
                <th class="px-4 py-3 text-left text-sm font-medium">类目编码</th>
                <th class="px-4 py-3 text-left text-sm font-medium">图标</th>
                <th class="px-4 py-3 text-left text-sm font-medium">父级类目 ID</th>
                <th class="px-4 py-3 text-left text-sm font-medium">层级</th>
                <th class="px-4 py-3 text-left text-sm font-medium">排序</th>
                <th class="px-4 py-3 text-left text-sm font-medium">状态</th>
                <th class="px-4 py-3 text-left text-sm font-medium">错误信息</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in importData" :key="row.code" class="border-b hover:bg-muted/50">
                <td class="px-4 py-3 text-sm">{{ row.name }}</td>
                <td class="px-4 py-3 text-sm">{{ row.code }}</td>
                <td class="px-4 py-3 text-sm">{{ row.icon || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ row.parentId || '-' }}</td>
                <td class="px-4 py-3 text-sm">{{ row.level }}</td>
                <td class="px-4 py-3 text-sm">{{ row.sort }}</td>
                <td class="px-4 py-3 text-sm">
                  <Badge :variant="getStatusVariant(row.status || 'pending')">
                    {{ getStatusText(row.status || 'pending') }}
                  </Badge>
                </td>
                <td class="px-4 py-3 text-sm max-w-[200px] truncate">{{ row.message || '-' }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>导入说明</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="space-y-4 text-sm">
          <div>
            <h4 class="font-semibold mb-2">文件格式要求：</h4>
            <ul class="list-disc list-inside space-y-1 text-muted-foreground">
              <li>支持 Excel 文件格式（.xlsx 或 .xls）</li>
              <li>文件大小不超过 2MB</li>
              <li>第一行为表头，必须包含：类目名称、类目编码</li>
            </ul>
          </div>

          <div>
            <h4 class="font-semibold mb-2">字段说明：</h4>
            <ul class="list-disc list-inside space-y-1 text-muted-foreground">
              <li><strong>类目名称</strong>：必填，2-100 个字符</li>
              <li><strong>类目编码</strong>：必填，只能包含大写字母、数字、下划线和短横线</li>
              <li><strong>类目图标</strong>：选填，Lucide 图标名称</li>
              <li><strong>父级类目 ID</strong>：选填，不填则为根类目</li>
              <li><strong>层级</strong>：选填，默认 1，根据父级自动计算</li>
              <li><strong>排序</strong>：选填，默认 0，数值越小越靠前</li>
            </ul>
          </div>

          <div>
            <h4 class="font-semibold mb-2">注意事项：</h4>
            <ul class="list-disc list-inside space-y-1 text-muted-foreground">
              <li>导入会覆盖同名编码的类目</li>
              <li>父级类目 ID 必须已存在</li>
              <li>导入前建议先导出当前类目作为参考</li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<style scoped>
em {
  font-style: normal;
}
</style>
