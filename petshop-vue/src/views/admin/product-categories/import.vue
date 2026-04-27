<template>
  <el-dialog
    v-model="dialogVisible"
    title="批量导入商品类目"
    width="700px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-steps :active="activeStep" finish-status="success" align-center>
      <el-step title="上传文件" />
      <el-step title="数据预览" />
      <el-step title="导入结果" />
    </el-steps>

    <div class="step-content" style="margin-top: 30px">
      <div v-show="activeStep === 0" class="step-1">
        <el-alert
          title="导入说明"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        >
          <p>1. 仅支持 Excel 文件格式（.xlsx, .xls）</p>
          <p>2. 文件大小不超过 10MB</p>
          <p>3. 必填字段：类目名称、类目编码</p>
          <p>4. 可选字段：父级编码、图标、描述、排序、状态</p>
          <p>5. 如果父级编码存在，将作为子类目的父节点</p>
        </el-alert>

        <el-button type="primary" @click="downloadTemplate">
          <el-icon><Download /></el-icon>
          下载模板
        </el-button>

        <el-upload
          ref="uploadRef"
          drag
          :auto-upload="false"
          :on-change="handleFileChange"
          :on-exceed="handleExceed"
          :limit="1"
          accept=".xlsx,.xls"
          style="margin-top: 20px"
        >
          <el-icon class="el-icon--upload"><UploadFilled /></el-icon>
          <div class="el-upload__text">
            将文件拖到此处，或<em>点击上传</em>
          </div>
          <template #tip>
            <div class="el-upload__tip">
              只能上传 xlsx/xls 文件，且不超过 10MB
            </div>
          </template>
        </el-upload>
      </div>

      <div v-show="activeStep === 1" class="step-2">
        <div class="preview-info">
          <el-alert
            :title="`共解析到 ${previewData.length} 条数据`"
            type="success"
            :closable="false"
            style="margin-bottom: 15px"
          />
        </div>

        <el-table
          :data="previewData"
          style="width: 100%"
          max-height="400"
          v-loading="previewLoading"
        >
          <el-table-column prop="name" label="类目名称" min-width="150" />
          <el-table-column prop="code" label="类目编码" width="150" />
          <el-table-column prop="parentCode" label="父级编码" width="150" />
          <el-table-column prop="icon" label="图标" width="100" />
          <el-table-column prop="description" label="描述" min-width="200" show-overflow-tooltip />
          <el-table-column prop="sortOrder" label="排序" width="80" />
          <el-table-column prop="status" label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'enabled' ? 'success' : 'info'">
                {{ row.status === 'enabled' ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <div v-show="activeStep === 2" class="step-3">
        <el-result
          :icon="importSuccess ? 'success' : 'warning'"
          :title="importSuccess ? '导入成功' : '部分失败'"
          :sub-title="resultMessage"
        >
          <template #extra>
            <el-table
              v-if="importResults && importResults.length > 0"
              :data="importResults"
              style="width: 100%"
              max-height="300"
            >
              <el-table-column prop="name" label="类目名称" min-width="150" />
              <el-table-column prop="code" label="类目编码" width="150" />
              <el-table-column prop="message" label="结果" min-width="200" />
            </el-table>
          </template>
        </el-result>
      </div>
    </div>

    <template #footer>
      <div style="display: flex; justify-content: space-between">
        <el-button
          v-if="activeStep > 0"
          @click="activeStep--"
        >
          上一步
        </el-button>
        <div style="flex: 1" />
        <el-button
          v-if="activeStep < 2"
          type="primary"
          :loading="uploading"
          :disabled="!selectedFile && activeStep === 0"
          @click="handleNext"
        >
          {{ activeStep === 0 ? '上传并预览' : '开始导入' }}
        </el-button>
        <el-button
          v-else
          type="primary"
          @click="dialogVisible = false"
        >
          完成
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Download,
  UploadFilled
} from '@element-plus/icons-vue'
import {
  importProductCategories,
  exportProductCategories
} from '@/api/productCategory'

interface Props {
  visible: boolean
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  visible: false
})

const emit = defineEmits<Emits>()

const activeStep = ref(0)
const uploading = ref(false)
const selectedFile = ref<File | null>(null)
const previewData = ref<any[]>([])
const previewLoading = ref(false)
const importSuccess = ref(false)
const resultMessage = ref('')
const importResults = ref<any[]>([])

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const downloadTemplate = async () => {
  try {
    const res = await exportProductCategories()
    const blob = new Blob([res.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '商品类目导入模板.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('模板下载成功')
  } catch (error: any) {
    ElMessage.error('模板下载失败：' + error.message)
  }
}

const handleFileChange = (file: any) => {
  if (file.size > 10 * 1024 * 1024) {
    ElMessage.error('文件大小不能超过 10MB')
    return
  }
  selectedFile.value = file.raw
  parseExcel(file.raw)
}

const parseExcel = (file: File) => {
  previewLoading.value = true
  const reader = new FileReader()

  reader.onload = (e: any) => {
    try {
      const data = e.target.result
      const workbook = XLSX.read(data, { type: 'array' })
      const firstSheet = workbook.Sheets[workbook.SheetNames[0]]
      const jsonData = XLSX.utils.sheet_to_json(firstSheet)

      previewData.value = jsonData.map((item: any, index: number) => ({
        id: index + 1,
        name: item['类目名称'] || item['name'] || '',
        code: item['类目编码'] || item['code'] || '',
        parentCode: item['父级编码'] || item['parentCode'] || '',
        icon: item['图标'] || item['icon'] || '',
        description: item['描述'] || item['description'] || '',
        sortOrder: item['排序'] || item['sortOrder'] || 0,
        status: item['状态'] === '禁用' ? 'disabled' : 'enabled'
      }))

      if (previewData.value.length === 0) {
        ElMessage.warning('文件中没有数据')
      }
    } catch (error: any) {
      ElMessage.error('解析文件失败：' + error.message)
    } finally {
      previewLoading.value = false
    }
  }

  reader.onerror = () => {
    ElMessage.error('读取文件失败')
    previewLoading.value = false
  }

  reader.readAsArrayBuffer(file)
}

const handleExceed = () => {
  ElMessage.warning('只能上传一个文件')
}

const handleNext = () => {
  if (activeStep.value === 0) {
    activeStep.value++
  } else if (activeStep.value === 1) {
    doImport()
  }
}

const doImport = async () => {
  if (!selectedFile.value) {
    ElMessage.warning('请先选择文件')
    return
  }

  uploading.value = true
  try {
    const formData = new FormData()
    formData.append('file', selectedFile.value)

    const res = await importProductCategories(formData)
    const result = res.data

    importSuccess.value = result.success !== false
    resultMessage.value = `成功导入 ${result.successCount || 0} 条，失败 ${result.failCount || 0} 条`
    importResults.value = result.details || []

    activeStep.value++
    if (result.successCount > 0) {
      emit('success')
    }
  } catch (error: any) {
    importSuccess.value = false
    resultMessage.value = '导入失败：' + error.message
    activeStep.value++
  } finally {
    uploading.value = false
  }
}

const handleClosed = () => {
  activeStep.value = 0
  selectedFile.value = null
  previewData.value = []
  importResults.value = []
  importSuccess.value = false
  resultMessage.value = ''
}
</script>

<style scoped lang="scss">
.step-content {
  min-height: 400px;

  .step-1 {
    text-align: center;
    padding: 20px;
  }

  .step-2 {
    padding: 10px;
  }

  .step-3 {
    padding: 20px;
  }
}

:deep(.el-upload-dragger) {
  padding: 40px 20px;
}
</style>
