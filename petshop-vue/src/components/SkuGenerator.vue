<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { Plus, Delete, RefreshCw } from 'lucide-vue-next'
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
</script>

<template>
  <div class="p-5 bg-gray-50 dark:bg-gray-800 rounded-lg mt-5">
    <div class="mb-5">
      <h4 class="mb-3 font-medium">选择规格</h4>
      <Select v-model="selectedSpecs" multiple>
        <SelectTrigger class="w-full">
          <SelectValue placeholder="请选择规格" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem
            v-for="spec in specs"
            :key="spec.id"
            :value="spec.id"
            @click="loadSpecValues(spec.id)"
          >
            {{ spec.name }}
          </SelectItem>
        </SelectContent>
      </Select>
    </div>

    <div v-if="selectedSpecs.length > 0" class="mb-5">
      <h4 class="mb-3 font-medium">选择规格值</h4>
      <div v-for="specId in selectedSpecs" :key="specId" class="mb-4">
        <label class="inline-block w-[100px] font-medium">
          {{ specs.find(s => s.id === specId)?.name }}：
        </label>
        <div class="flex flex-wrap gap-2">
          <label
            v-for="value in specs.find(s => s.id === specId)?.values"
            :key="value.id"
            class="flex items-center gap-1"
          >
            <Checkbox
              :checked="specs.find(s => s.id === specId)?.selectedValues.some(v => v.id === value.id) || false"
              @update:checked="(checked) => {
                const spec = specs.find(s => s.id === specId)
                if (spec) {
                  if (checked) {
                    spec.selectedValues.push(value)
                  } else {
                    spec.selectedValues = spec.selectedValues.filter(v => v.id !== value.id)
                  }
                }
              }"
            />
            <span class="text-sm">{{ value.value }}</span>
          </label>
        </div>
      </div>
    </div>

    <div class="mt-5">
      <Button variant="primary" :disabled="loading" @click="handleGenerateSkus">
        <RefreshCw v-if="loading" class="w-4 h-4 mr-2 animate-spin" />
        生成 SKU 组合
      </Button>
    </div>

    <!-- SKU 编辑对话框 -->
    <Dialog v-model:open="skuDialogVisible">
      <DialogContent class="max-w-[90vw]">
        <DialogHeader>
          <DialogTitle>SKU 列表</DialogTitle>
        </DialogHeader>
        <div class="flex flex-wrap items-center gap-4 mb-4">
          <Input
            v-model="batchSetPrice"
            type="number"
            min="0"
            step="0.01"
            placeholder="批量价格"
            class="w-[150px]"
          />
          <Button variant="outline" @click="handleBatchSetPrice">批量设置价格</Button>
          
          <Input
            v-model="batchSetStock"
            type="number"
            min="0"
            step="1"
            placeholder="批量库存"
            class="w-[150px]"
          />
          <Button variant="outline" @click="handleBatchSetStock">批量设置库存</Button>
        </div>

        <div class="overflow-x-auto max-h-[60vh] overflow-y-auto">
          <table class="w-full">
            <thead>
              <tr class="border-b bg-gray-50 dark:bg-gray-800">
                <th class="text-left p-3 text-sm font-medium">规格</th>
                <th class="text-left p-3 text-sm font-medium">价格</th>
                <th class="text-left p-3 text-sm font-medium">库存</th>
                <th class="text-left p-3 text-sm font-medium">SKU 编码</th>
                <th class="text-left p-3 text-sm font-medium">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="(row, index) in generatedSkus" :key="index" class="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                <td class="p-3">
                  <div class="flex flex-wrap gap-1">
                    <Badge
                      v-for="(value, key) in row.specs"
                      :key="key"
                      variant="secondary"
                    >
                      {{ value.value }}
                    </Badge>
                  </div>
                </td>
                
                <td class="p-3">
                  <Input
                    v-model="row.price"
                    type="number"
                    min="0"
                    step="0.01"
                    class="w-full"
                  />
                </td>
                
                <td class="p-3">
                  <Input
                    v-model="row.stock"
                    type="number"
                    min="0"
                    step="1"
                    class="w-full"
                  />
                </td>
                
                <td class="p-3">
                  <Input v-model="row.skuCode" placeholder="可选" />
                </td>
                
                <td class="p-3">
                  <Button
                    variant="ghost"
                    size="sm"
                    @click="handleDeleteSku(index)"
                  >
                    <Delete class="w-4 h-4 text-destructive" />
                  </Button>
                </td>
              </tr>
              <tr v-if="generatedSkus.length === 0">
                <td colspan="5" class="p-8 text-center text-muted-foreground">
                  暂无 SKU 数据
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <DialogFooter>
          <Button variant="outline" @click="skuDialogVisible = false">取消</Button>
          <Button :disabled="loading" @click="handleSaveSkus">
            保存
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </div>
</template>
