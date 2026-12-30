// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/ExpressLabel.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive } from '@/migration/compat'
import { toast } from 'sonner'
import { Printer } from '@/migration/compat/icons'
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
import { defineProps, defineExpose } from '@/migration/compat'
const ExpressLabelPage: any = undefined
const trackingNumber: any = undefined
const providerCode: any = undefined



export const ExpressLabel = ExpressLabelPage
export default React.forwardRef(function ExpressLabelPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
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

defineExpose({ get generateLabel() { return generateLabel }, get downloadLabel() { return downloadLabel }, get printLabel() { return printLabel } })

    return { __jsx: () => (
<div className={"vs-d3xxuf inline-block"}><Button loading={loading.value} disabled={!trackingNumber || !providerCode} onClick={generateLabel}><Printer className={"h-4 w-4 mr-2"} />
 生成电子面单 </Button>
<Dialog open={dialogVisible.value} onOpenChange={(e) => { dialogVisible.value = e }}><DialogContent className={"sm:max-w-xl"}><DialogHeader ><DialogTitle >电子面单</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >面单格式</Label>
<div className={"flex gap-2"}>{(['PDF', 'PNG', 'JPG'])?.map((fmt) => (<label className={"flex items-center gap-2 cursor-pointer"} key={fmt}><input className={"h-4 w-4"} type={"radio"} value={fmt} value={labelForm.format ?? ''} onChange={(e) => { labelForm.format = e.target.value }} />
<span className={"text-sm"}>{fmt}</span></label>))}</div></div>
<div className={"space-y-2"}><Label >面单尺寸</Label>
<Select value={labelForm.size} onValueChange={(v) => { labelForm.size = v }}><SelectTrigger ><SelectValue placeholder={"请选择面单尺寸"} /></SelectTrigger>
<SelectContent ><SelectItem value={"100x150"}>100x150mm</SelectItem>
<SelectItem value={"100x180"}>100x180mm</SelectItem>
<SelectItem value={"100x100"}>100x100mm</SelectItem></SelectContent></Select></div></div>
{labelUrl.value ? (<div className={"border rounded-lg p-4 bg-muted/30 text-center"}><img className={"max-w-full max-h-80 mx-auto object-contain"} src={labelUrl.value} alt={"电子面单"} /></div>) : null}</div>
<DialogFooter className={"gap-2"}><Button variant={"outline"} onClick={(e) => { dialogVisible.value = false }}>关闭</Button>
<Button disabled={!labelUrl.value} onClick={downloadLabel}>下载面单</Button>
<Button variant={"secondary"} disabled={!labelUrl.value} onClick={printLabel}>打印面单</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
