<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage, ElTable, ElTableColumn, ElButton, ElSelect, ElOption, ElInput, ElInputNumber, ElDialog, ElTag } from 'element-plus'
import { Plus, Delete, Refresh } from '@element-plus/icons-vue'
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

// 获取所有规格
const loadSpecs = async () => {
  try {
    const res = await getProductSpecs()
    specs.value = res.map(spec => ({
      ...spec,
      selectedValues: []
    }))
  } catch (error) {
    ElMessage.error('加载规格失败')
  }
}

// 获取规格值
const loadSpecValues = async (specId: number) => {
  try {
    const values = await getSpecValues(specId)
    const spec = specs.value.find(s => s.id === specId)
    if (spec) {
      spec.values = values
    }
  } catch (error) {
    ElMessage.error('加载规格值失败')
  }
}

// 生成 SKU 组合
const handleGenerateSkus = async () => {
  if (selectedSpecs.value.length === 0) {
    ElMessage.warning('请至少选择一个规格')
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
    ElMessage.warning('请为每个选择的规格指定至少一个规格值')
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
    ElMessage.error('生成 SKU 组合失败')
  } finally {
    loading.value = false
  }
}

// 保存 SKU
const handleSaveSkus = async () => {
  if (generatedSkus.value.length === 0) {
    ElMessage.warning('没有可保存的 SKU')
    return
  }

  loading.value = true
  try {
    await saveProductSkus(props.productId, generatedSkus.value)
    ElMessage.success('保存成功')
    emit('skus-saved', generatedSkus.value)
    skuDialogVisible.value = false
  } catch (error) {
    ElMessage.error('保存失败')
  } finally {
    loading.value = false
  }
}

// 删除 SKU
const handleDeleteSku = (index: number) => {
  generatedSkus.value.splice(index, 1)
}

// 批量设置价格
const batchSetPrice = ref<number>(0)
const handleBatchSetPrice = () => {
  generatedSkus.value.forEach(sku => {
    sku.price = batchSetPrice.value
  })
  ElMessage.success('批量设置价格成功')
}

// 批量设置库存
const batchSetStock = ref<number>(0)
const handleBatchSetStock = () => {
  generatedSkus.value.forEach(sku => {
    sku.stock = batchSetStock.value
  })
  ElMessage.success('批量设置库存成功')
}

// 加载已有 SKU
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
  <div class="sku-generator">
    <div class="spec-selector">
      <h4>选择规格</h4>
      <el-select v-model="selectedSpecs" multiple placeholder="请选择规格" style="width: 100%">
        <el-option
          v-for="spec in specs"
          :key="spec.id"
          :label="spec.name"
          :value="spec.id"
          @click="loadSpecValues(spec.id)"
        />
      </el-select>
    </div>

    <div class="spec-values" v-if="selectedSpecs.length > 0">
      <h4>选择规格值</h4>
      <div v-for="specId in selectedSpecs" :key="specId" class="spec-value-item">
        <label>{{ specs.find(s => s.id === specId)?.name }}：</label>
        <el-checkbox-group v-model="specs.find(s => s.id === specId)!.selectedValues">
          <el-checkbox
            v-for="value in specs.find(s => s.id === specId)?.values"
            :key="value.id"
            :label="value"
          >
            {{ value.value }}
          </el-checkbox>
        </el-checkbox-group>
      </div>
    </div>

    <div class="actions" style="margin-top: 20px">
      <el-button type="primary" :loading="loading" @click="handleGenerateSkus">
        生成 SKU 组合
      </el-button>
    </div>

    <!-- SKU 编辑对话框 -->
    <el-dialog v-model="skuDialogVisible" title="SKU 列表" width="90%" destroy-on-close>
      <div class="batch-actions" style="margin-bottom: 16px">
        <el-input-number v-model="batchSetPrice" :min="0" :precision="2" placeholder="批量价格" style="width: 150px" />
        <el-button @click="handleBatchSetPrice">批量设置价格</el-button>
        
        <el-input-number v-model="batchSetStock" :min="0" placeholder="批量库存" style="width: 150px; margin-left: 16px" />
        <el-button @click="handleBatchSetStock">批量设置库存</el-button>
      </div>

      <el-table :data="generatedSkus" style="width: 100%">
        <el-table-column label="规格" min-width="200">
          <template #default="{ row }">
            <div class="sku-specs">
              <el-tag
                v-for="(value, key) in row.specs"
                :key="key"
                size="small"
                style="margin-right: 8px"
              >
                {{ value.value }}
              </el-tag>
            </div>
          </template>
        </el-table-column>
        
        <el-table-column label="价格" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.price"
              :min="0"
              :precision="2"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="库存" width="150">
          <template #default="{ row }">
            <el-input-number
              v-model="row.stock"
              :min="0"
              style="width: 100%"
            />
          </template>
        </el-table-column>
        
        <el-table-column label="SKU 编码" width="150">
          <template #default="{ row }">
            <el-input v-model="row.skuCode" placeholder="可选" />
          </template>
        </el-table-column>
        
        <el-table-column label="操作" width="100">
          <template #default="{ row, $index }">
            <el-button type="danger" :icon="Delete" circle @click="handleDeleteSku($index)" />
          </template>
        </el-table-column>
      </el-table>

      <template #footer>
        <el-button @click="skuDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="handleSaveSkus">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.sku-generator {
  padding: 20px;
  background: #f5f7fa;
  border-radius: 8px;
  margin-top: 20px;
}

.spec-selector,
.spec-values {
  margin-bottom: 20px;
}

.spec-selector h4,
.spec-values h4 {
  margin-bottom: 12px;
  color: #303133;
}

.spec-value-item {
  margin-bottom: 16px;
}

.spec-value-item label {
  display: inline-block;
  width: 100px;
  font-weight: 500;
}

.sku-specs {
  display: flex;
  flex-wrap: wrap;
}

.batch-actions {
  display: flex;
  align-items: center;
  gap: 16px;
}
</style>
