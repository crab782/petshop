// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/SkuGenerator.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, computed, onMounted } from '@/migration/compat'
import { Plus, Delete, RefreshCw } from '@/migration/compat/icons'
import {
  getProductSpecs,
  getSpecValues,
  generateSkuCombinations,
  getProductSkus,
  saveProductSkus,
  type ProductSpec,
  type ProductSpecValue,
  type ProductSku
} from '@/api/merchant'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { defineProps, defineEmits } from '@/migration/compat'


export const SkuGenerator = SkuGeneratorPage
export default function SkuGeneratorPage() {
  const __vm = useCompatSetup(() => {
interface SpecWithValues extends ProductSpec {
  selectedValues: ProductSpecValue[]
}

const props = defineProps<{
  productId: number
  merchantId: number
}>()

const emit = defineEmits<{
  (e: 'skus-saved', skus: ProductSku[]): void
}>()

const specs = ref<SpecWithValues[]>([])
const selectedSpecs = ref<number[]>([])
const generatedSkus = ref<ProductSku[]>([])
const skuDialogVisible = ref(false)
const loading = ref(false)

const loadSpecs = async () => {
  try {
    const res = await getProductSpecs()
    specs.value = res.map(spec => ({
      ...spec,
      selectedValues: []
    }))
  } catch (error) {
    toast.error('加载规格失败')
  }
}

const loadSpecValues = async (specId: number) => {
  try {
    const values = await getSpecValues(specId)
    const spec = specs.value.find(s => s.id === specId)
    if (spec) {
      spec.values = values
    }
  } catch (error) {
    toast.error('加载规格值失败')
  }
}

const handleGenerateSkus = async () => {
  if (selectedSpecs.value.length === 0) {
    toast.warning('请至少选择一个规格')
    return
  }

  const selectedSpecsWithValues = specs.value
    .filter(spec => selectedSpecs.value.includes(spec.id) && spec.selectedValues.length > 0)
    .map(spec => ({
      code: spec.code,
      name: spec.name,
      values: spec.selectedValues.map(v => ({
        code: v.code,
        value: v.value,
        image: v.image
      }))
    }))

  if (selectedSpecsWithValues.length === 0) {
    toast.warning('请为每个选择的规格指定至少一个规格值')
    return
  }

  loading.value = true
  try {
    const combinations = await generateSkuCombinations(selectedSpecsWithValues as any)
    
    generatedSkus.value = combinations.map((combo: any, index: number) => {
      const specText = Object.values(combo)
        .map((v: any) => v.value)
        .join(' ')
      
      return {
        id: 0,
        productId: props.productId,
        merchantId: props.merchantId,
        specs: combo,
        specText,
        price: 0,
        stock: 0,
        status: 'enabled',
        sortOrder: index
      } as ProductSku
    })

    skuDialogVisible.value = true
  } catch (error) {
    toast.error('生成 SKU 组合失败')
  } finally {
    loading.value = false
  }
}

const handleSaveSkus = async () => {
  if (generatedSkus.value.length === 0) {
    toast.warning('没有可保存的 SKU')
    return
  }

  loading.value = true
  try {
    await saveProductSkus(props.productId, generatedSkus.value)
    toast.success('保存成功')
    emit('skus-saved', generatedSkus.value)
    skuDialogVisible.value = false
  } catch (error) {
    toast.error('保存失败')
  } finally {
    loading.value = false
  }
}

const handleDeleteSku = (index: number) => {
  generatedSkus.value.splice(index, 1)
}

const batchSetPrice = ref<number>(0)
const handleBatchSetPrice = () => {
  generatedSkus.value.forEach(sku => {
    sku.price = batchSetPrice.value
  })
  toast.success('批量设置价格成功')
}

const batchSetStock = ref<number>(0)
const handleBatchSetStock = () => {
  generatedSkus.value.forEach(sku => {
    sku.stock = batchSetStock.value
  })
  toast.success('批量设置库存成功')
}

const loadExistingSkus = async () => {
  try {
    const skus = await getProductSkus(props.productId)
    generatedSkus.value = skus
  } catch (error) {
    // 忽略错误，可能是新品没有 SKU
  }
}

onMounted(() => {
  loadSpecs()
  loadExistingSkus()
})

    return { __jsx: () => (
<div className={"vs-vp8go0 p-5 bg-gray-50 dark:bg-gray-800 rounded-lg mt-5"}><div className={"mb-5"}><h4 className={"mb-3 font-medium"}>选择规格</h4>
<Select value={selectedSpecs.value} onValueChange={(v) => { selectedSpecs.value = v }} multiple={true}><SelectTrigger className={"w-full"}><SelectValue placeholder={"请选择规格"} /></SelectTrigger>
<SelectContent >{(specs.value)?.map((spec) => (<SelectItem key={spec.id} value={spec.id} onClick={(e) => { loadSpecValues(spec.id) }}>{spec.name}</SelectItem>))}</SelectContent></Select></div>
{selectedSpecs.value?.length > 0 ? (<div className={"mb-5"}><h4 className={"mb-3 font-medium"}>选择规格值</h4>
{(selectedSpecs.value)?.map((specId) => (<div className={"mb-4"} key={specId}><label className={"inline-block w-[100px] font-medium"}>{specs.value?.find(s => s.id === specId)?.name}
： </label>
<div className={"flex flex-wrap gap-2"}>{(specs.value?.find(s => s.id === specId)?.values)?.map((value) => (<label className={"flex items-center gap-1"} key={value.id}><Checkbox checked={specs.value?.find(s => s.id === specId)?.selectedValues.some(v => v.id === value.id) || false} onCheckedChange={(e) => { (checked) => {
                const spec = specs.value?.find(s => s.id === specId)
                if (spec) {
                  if (checked) {
                    spec.selectedValues.push(value)
                  } else {
                    spec.selectedValues = spec.selectedValues.filter(v => v.id !== value.id)
                  }
                }
              } }} />
<span className={"text-sm"}>{value.value}</span></label>))}</div></div>))}</div>) : null}
<div className={"mt-5"}><Button variant={"primary"} disabled={loading.value} onClick={handleGenerateSkus}>{loading.value ? (<RefreshCw className={"w-4 h-4 mr-2 animate-spin"} />) : null}
 生成 SKU 组合 </Button></div>
<Dialog open={skuDialogVisible.value} onOpenChange={(v) => { skuDialogVisible.value = v }}><DialogContent className={"max-w-[90vw]"}><DialogHeader ><DialogTitle >SKU 列表</DialogTitle></DialogHeader>
<div className={"flex flex-wrap items-center gap-4 mb-4"}><Input className={"w-[150px]"} value={batchSetPrice.value ?? ''} onChange={(e) => { batchSetPrice.value = e.target?.value ?? e }} type={"number"} min={"0"} step={"0.01"} placeholder={"批量价格"} />
<Button variant={"outline"} onClick={handleBatchSetPrice}>批量设置价格</Button>
<Input className={"w-[150px]"} value={batchSetStock.value ?? ''} onChange={(e) => { batchSetStock.value = e.target?.value ?? e }} type={"number"} min={"0"} step={"1"} placeholder={"批量库存"} />
<Button variant={"outline"} onClick={handleBatchSetStock}>批量设置库存</Button></div>
<div className={"overflow-x-auto max-h-[60vh] overflow-y-auto"}><table className={"w-full"}><thead ><tr className={"border-b bg-gray-50 dark:bg-gray-800"}><th className={"text-left p-3 text-sm font-medium"}>规格</th>
<th className={"text-left p-3 text-sm font-medium"}>价格</th>
<th className={"text-left p-3 text-sm font-medium"}>库存</th>
<th className={"text-left p-3 text-sm font-medium"}>SKU 编码</th>
<th className={"text-left p-3 text-sm font-medium"}>操作</th></tr></thead>
<tbody >{(generatedSkus.value)?.map((row, index) => (<tr className={"border-b hover:bg-gray-50 dark:hover:bg-gray-800"} key={index}><td className={"p-3"}><div className={"flex flex-wrap gap-1"}>{(row.specs)?.map((value, key) => (<Badge key={key} variant={"secondary"}>{value.value}</Badge>))}</div></td>
<td className={"p-3"}><Input className={"w-full"} value={row.price ?? ''} onChange={(e) => { row.price = e.target?.value ?? e }} type={"number"} min={"0"} step={"0.01"} /></td>
<td className={"p-3"}><Input className={"w-full"} value={row.stock ?? ''} onChange={(e) => { row.stock = e.target?.value ?? e }} type={"number"} min={"0"} step={"1"} /></td>
<td className={"p-3"}><Input value={row.skuCode ?? ''} onChange={(e) => { row.skuCode = e.target?.value ?? e }} placeholder={"可选"} /></td>
<td className={"p-3"}><Button variant={"ghost"} size={"sm"} onClick={(e) => { handleDeleteSku(index) }}><Delete className={"w-4 h-4 text-destructive"} /></Button></td></tr>))}
{generatedSkus.value?.length === 0 ? (<tr ><td className={"p-8 text-center text-muted-foreground"} colSpan={"5"}> 暂无 SKU 数据 </td></tr>) : null}</tbody></table></div>
<DialogFooter ><Button variant={"outline"} onClick={(e) => { skuDialogVisible.value = false }}>取消</Button>
<Button disabled={loading.value} onClick={handleSaveSkus}> 保存 </Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
