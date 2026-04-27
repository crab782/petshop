<script setup lang="ts">
import { ref } from 'vue'
import { ElMessage, type UploadProps, type UploadUserFile } from 'element-plus'
import { Upload, Download, ArrowLeft } from '@element-plus/icons-vue'
import { importServiceCategories, exportServiceCategories } from '@/api/serviceCategory'
import { useRouter } from 'vue-router'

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
const fileList = ref<UploadUserFile[]>([])
const importData = ref<ImportRecord[]>([])
const showPreview = ref(false)
const previewLoading = ref(false)

const handleBack = () => {
  router.back()
}

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  const isExcel = file.type === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
                  file.type === 'application/vnd.ms-excel'
  const isLt2M = file.size / 1024 / 1024 < 2

  if (!isExcel) {
    ElMessage.error('只能上传 Excel 文件!')
    return false
  }
  if (!isLt2M) {
    ElMessage.error('文件大小不能超过 2MB!')
    return false
  }

  return true
}

const handleFileChange = async (file: UploadUserFile) => {
  if (!file.raw) return

  try {
    previewLoading.value = true
    const data = await readExcelFile(file.raw)
    importData.value = data
    showPreview.value = true
  } catch (error: any) {
    ElMessage.error('读取文件失败：' + error.message)
    console.error('Error reading file:', error)
  } finally {
    previewLoading.value = false
  }
}

const readExcelFile = (file: File): Promise<ImportRecord[]> => {
  return new Promise(async (resolve, reject) => {
    try {
      const { utils, read } = await import('xlsx')
      const reader = new FileReader()

      reader.onload = (e) => {
        try {
          const data = e.target?.result
          const workbook = read(data, { type: 'array' })
          const firstSheetName = workbook.SheetNames[0]
          const worksheet = workbook.Sheets[firstSheetName]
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
    } catch (error: any) {
      reject(new Error('加载 Excel 解析库失败：' + error.message))
    }
  })
}

const handleUpload: UploadProps['onSuccess'] = async () => {
  if (importData.value.length === 0) {
    ElMessage.warning('没有可导入的数据')
    return
  }

  uploading.value = true
  try {
    const formData = new FormData()
    if (fileList.value[0]?.raw) {
      formData.append('file', fileList.value[0].raw)
    }

    await importServiceCategories(formData)
    ElMessage.success(`导入成功，共导入 ${importData.value.length} 条记录`)
    router.push({ path: '/admin/service-categories' })
  } catch (error: any) {
    ElMessage.error(error.message || '导入失败，请重试')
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
    const { utils, write, book_new, book_append_sheet } = await import('xlsx')
    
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
    const wb = book_new()
    book_append_sheet(wb, ws, '服务类目模板')

    const wbout = write(wb, { bookType: 'xlsx', type: 'array' })
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' })
    
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = '服务类目导入模板.xlsx'
    link.click()
    window.URL.revokeObjectURL(url)
    
    ElMessage.success('模板下载成功')
  } catch (error: any) {
    ElMessage.error('模板下载失败')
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
    ElMessage.success('导出成功')
  } catch (error: any) {
    ElMessage.error(error.message || '导出失败')
    console.error('Error exporting categories:', error)
  }
}

const getStatusTagType = (status: string) => {
  switch (status) {
    case 'pending':
      return 'info'
    case 'success':
      return 'success'
    case 'error':
      return 'danger'
    default:
      return 'info'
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
  <div class="import-container">
    <div class="page-header">
      <el-button link type="primary" @click="handleBack">
        <el-icon><ArrowLeft /></el-icon>
        返回
      </el-button>
      <h2 class="page-title">批量导入服务类目</h2>
    </div>

    <el-card shadow="hover" class="upload-card">
      <template #header>
        <div class="card-header">
          <span>上传文件</span>
          <div class="header-actions">
            <el-button type="success" @click="handleDownloadTemplate">
              <el-icon><Download /></el-icon>
              下载模板
            </el-button>
            <el-button type="primary" @click="handleExport">
              <el-icon><Download /></el-icon>
              导出当前类目
            </el-button>
          </div>
        </div>
      </template>

      <el-upload
        ref="uploadRef"
        drag
        :auto-upload="false"
        :on-change="handleFileChange"
        :before-upload="beforeUpload"
        :on-success="handleUpload"
        :limit="1"
        accept=".xlsx,.xls"
        v-model:file-list="fileList"
      >
        <el-icon class="el-icon--upload">
          <Upload />
        </el-icon>
        <div class="el-upload__text">
          将文件拖到此处，或<em>点击上传</em>
        </div>
        <template #tip>
          <div class="el-upload__tip">
            只能上传 xlsx/xls 文件，且不超过 2MB
          </div>
        </template>
      </el-upload>

      <div class="upload-actions" v-if="fileList.length > 0">
        <el-button
          type="primary"
          :loading="uploading"
          @click="handleUpload"
        >
          开始导入
        </el-button>
      </div>
    </el-card>

    <el-card v-if="showPreview" shadow="hover" class="preview-card" v-loading="previewLoading">
      <template #header>
        <div class="card-header">
          <span>数据预览（共 {{ importData.length }} 条）</span>
        </div>
      </template>

      <el-table :data="importData" stripe style="width: 100%">
        <el-table-column prop="name" label="类目名称" min-width="150" />
        <el-table-column prop="code" label="类目编码" width="150" />
        <el-table-column prop="icon" label="图标" width="100">
          <template #default="{ row }">
            <el-icon v-if="row.icon">
              <component :is="row.icon" />
            </el-icon>
            <span v-else class="no-icon">-</span>
          </template>
        </el-table-column>
        <el-table-column prop="parentId" label="父级类目 ID" width="120" />
        <el-table-column prop="level" label="层级" width="80" />
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status || 'pending')">
              {{ getStatusText(row.status || 'pending') }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="message" label="错误信息" min-width="200" show-overflow-tooltip />
      </el-table>
    </el-card>

    <el-card shadow="hover" class="help-card">
      <template #header>
        <span>导入说明</span>
      </template>
      <div class="help-content">
        <h4>文件格式要求：</h4>
        <ul>
          <li>支持 Excel 文件格式（.xlsx 或 .xls）</li>
          <li>文件大小不超过 2MB</li>
          <li>第一行为表头，必须包含：类目名称、类目编码</li>
        </ul>

        <h4>字段说明：</h4>
        <ul>
          <li><strong>类目名称</strong>：必填，2-100 个字符</li>
          <li><strong>类目编码</strong>：必填，只能包含大写字母、数字、下划线和短横线</li>
          <li><strong>类目图标</strong>：选填，Element Plus 图标名称</li>
          <li><strong>父级类目 ID</strong>：选填，不填则为根类目</li>
          <li><strong>层级</strong>：选填，默认 1，根据父级自动计算</li>
          <li><strong>排序</strong>：选填，默认 0，数值越小越靠前</li>
        </ul>

        <h4>注意事项：</h4>
        <ul>
          <li>导入会覆盖同名编码的类目</li>
          <li>父级类目 ID 必须已存在</li>
          <li>导入前建议先导出当前类目作为参考</li>
        </ul>
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.import-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  align-items: center;
  gap: 16px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.upload-card {
  margin-bottom: 20px;
  background: #fff;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.upload-actions {
  margin-top: 16px;
  text-align: center;
}

.preview-card {
  margin-bottom: 20px;
  background: #fff;
}

.help-card {
  background: #fff;
}

.help-content {
  color: #606266;
  line-height: 1.8;
}

.help-content h4 {
  margin: 16px 0 8px;
  color: #303133;
  font-weight: 600;
}

.help-content ul {
  margin: 8px 0;
  padding-left: 20px;
}

.help-content li {
  margin: 4px 0;
}

.no-icon {
  color: #909399;
}

:deep(.el-upload-dragger) {
  padding: 40px 20px;
}

:deep(.el-upload__text) {
  font-size: 14px;
  color: #606266;
}

:deep(.el-upload__text em) {
  color: #409eff;
  font-style: normal;
}

:deep(.el-upload__tip) {
  font-size: 12px;
  color: #909399;
}
</style>
