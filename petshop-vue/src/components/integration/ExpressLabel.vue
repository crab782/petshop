<script setup lang="ts">
import { ref, reactive } from 'vue'
import { toast } from 'sonner'
import { Printer } from 'lucide-vue-next'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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
    toast.warning('请先选择物流公司并生成运单号')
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
      toast.success('电子面单生成成功')
    } else {
      toast.error(response.message || '生成电子面单失败')
    }
  } catch (error: any) {
    toast.error('生成电子面单失败: ' + error.message)
  } finally {
    loading.value = false
  }
}

const downloadLabel = () => {
  if (!labelUrl.value && !labelData.value) {
    toast.warning('暂无面单可下载')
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
    toast.warning('暂无面单可打印')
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
          <${'/script'}>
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

<template>
  <div class="inline-block">
    <Button
      :loading="loading"
      :disabled="!trackingNumber || !providerCode"
      @click="generateLabel"
    >
      <Printer class="h-4 w-4 mr-2" />
      生成电子面单
    </Button>

    <Dialog :open="dialogVisible" @update:open="dialogVisible = $event">
      <DialogContent class="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>电子面单</DialogTitle>
        </DialogHeader>
        
        <div class="space-y-4 py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="space-y-2">
              <Label>面单格式</Label>
              <div class="flex gap-2">
                <label v-for="fmt in ['PDF', 'PNG', 'JPG']" :key="fmt" class="flex items-center gap-2 cursor-pointer">
                  <input
                    type="radio"
                    :value="fmt"
                    v-model="labelForm.format"
                    class="h-4 w-4"
                  />
                  <span class="text-sm">{{ fmt }}</span>
                </label>
              </div>
            </div>
            <div class="space-y-2">
              <Label>面单尺寸</Label>
              <Select v-model="labelForm.size">
                <SelectTrigger>
                  <SelectValue placeholder="请选择面单尺寸" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="100x150">100x150mm</SelectItem>
                  <SelectItem value="100x180">100x180mm</SelectItem>
                  <SelectItem value="100x100">100x100mm</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div v-if="labelUrl" class="border rounded-lg p-4 bg-muted/30 text-center">
            <img :src="labelUrl" alt="电子面单" class="max-w-full max-h-80 mx-auto object-contain" />
          </div>
        </div>

        <DialogFooter class="gap-2">
          <Button variant="outline" @click="dialogVisible = false">关闭</Button>
          <Button :disabled="!labelUrl" @click="downloadLabel">下载面单</Button>
          <Button variant="secondary" :disabled="!labelUrl" @click="printLabel">打印面单</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
