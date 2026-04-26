<template>
  <div class="express-label">
    <el-button
      type="primary"
      :loading="loading"
      :disabled="!trackingNumber || !providerCode"
      @click="generateLabel"
    >
      <el-icon><Printer /></el-icon>
      生成电子面单
    </el-button>

    <el-dialog
      v-model="dialogVisible"
      title="电子面单"
      width="600px"
      :close-on-click-modal="false"
    >
      <div class="label-preview">
        <el-form :model="labelForm" label-width="100px">
          <el-form-item label="面单格式">
            <el-radio-group v-model="labelForm.format">
              <el-radio label="PDF">PDF</el-radio>
              <el-radio label="PNG">PNG</el-radio>
              <el-radio label="JPG">JPG</el-radio>
            </el-radio-group>
          </el-form-item>

          <el-form-item label="面单尺寸">
            <el-select v-model="labelForm.size" placeholder="请选择面单尺寸">
              <el-option label="100x150mm" value="100x150" />
              <el-option label="100x180mm" value="100x180" />
              <el-option label="100x100mm" value="100x100" />
            </el-select>
          </el-form-item>
        </el-form>

        <div v-if="labelUrl" class="label-image">
          <img :src="labelUrl" alt="电子面单" />
        </div>
      </div>

      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">关闭</el-button>
          <el-button
            type="primary"
            :disabled="!labelUrl"
            @click="downloadLabel"
          >
            下载面单
          </el-button>
          <el-button
            type="success"
            :disabled="!labelUrl"
            @click="printLabel"
          >
            打印面单
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Printer } from '@element-plus/icons-vue'
import { logisticsApi } from '@/api/logistics'

interface Props {
  trackingNumber?: string
  providerCode?: string
  orderId?: string
}

const props = defineProps<Props>()

const loading = ref(false)
const dialogVisible = ref(false)
const labelUrl = ref('')
const labelData = ref<Blob | null>(null)

const labelForm = reactive({
  format: 'PDF',
  size: '100x150'
})

const generateLabel = async () => {
  if (!props.trackingNumber || !props.providerCode) {
    ElMessage.warning('请先选择物流公司并生成运单号')
    return
  }

  loading.value = true
  try {
    const response = await logisticsApi.generateLabel(props.providerCode, {
      trackingNumber: props.trackingNumber,
      orderId: props.orderId || '',
      format: labelForm.format,
      size: labelForm.size
    })

    if (response.success && response.data) {
      labelUrl.value = response.data.labelUrl || ''
      if (response.data.labelData) {
        labelData.value = new Blob([response.data.labelData], {
          type: `image/${labelForm.format.toLowerCase()}`
        })
      }
      dialogVisible.value = true
      ElMessage.success('电子面单生成成功')
    } else {
      ElMessage.error(response.message || '生成电子面单失败')
    }
  } catch (error: any) {
    ElMessage.error('生成电子面单失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const downloadLabel = () => {
  if (!labelUrl.value && !labelData.value) {
    ElMessage.warning('暂无面单可下载')
    return
  }

  if (labelData.value) {
    const url = URL.createObjectURL(labelData.value)
    const link = document.createElement('a')
    link.href = url
    link.download = `面单_${props.trackingNumber}.${labelForm.format.toLowerCase()}`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
  } else if (labelUrl.value) {
    window.open(labelUrl.value, '_blank')
  }
}

const printLabel = () => {
  if (!labelUrl.value && !labelData.value) {
    ElMessage.warning('暂无面单可打印')
    return
  }

  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(`
      <html>
        <head>
          <title>打印电子面单</title>
          <style>
            body { margin: 0; padding: 20px; }
            img { max-width: 100%; height: auto; }
            @media print {
              body { margin: 0; padding: 0; }
            }
          </style>
        </head>
        <body>
          <img src="${labelUrl.value || URL.createObjectURL(labelData.value!)}" />
          <script>
            window.onload = function() {
              window.print();
              window.close();
            };
          <\/script>
        </body>
      </html>
    `)
    printWindow.document.close()
  }
}

defineExpose({
  generateLabel,
  downloadLabel,
  printLabel
})
</script>

<style scoped>
.express-label {
  display: inline-block;
}

.label-preview {
  padding: 20px 0;
}

.label-image {
  margin-top: 20px;
  text-align: center;
  border: 1px solid #eee;
  padding: 20px;
  background: #f9f9f9;
}

.label-image img {
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
