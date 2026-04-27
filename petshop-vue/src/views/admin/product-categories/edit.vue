<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑商品类目' : '添加商品类目'"
    width="600px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      label-position="right"
    >
      <el-form-item label="类目名称" prop="name">
        <el-input
          v-model="formData.name"
          placeholder="请输入类目名称"
          maxlength="100"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="类目编码" prop="code">
        <el-input
          v-model="formData.code"
          placeholder="请输入类目编码（英文或数字）"
          maxlength="50"
          :disabled="isEdit"
        />
        <div class="form-tip">类目编码唯一，新增后不可修改</div>
      </el-form-item>

      <el-form-item label="父级类目" prop="parentId">
        <el-tree-select
          v-model="formData.parentId"
          :data="categoryTreeOptions"
          placeholder="选择父级类目（不选则为根类目）"
          check-strictly
          :render-after-expand="false"
          clearable
        />
      </el-form-item>

      <el-form-item label="类目层级" prop="level">
        <el-input-number v-model="formData.level" :min="1" :max="5" disabled />
      </el-form-item>

      <el-form-item label="类目图标" prop="icon">
        <el-select
          v-model="formData.icon"
          placeholder="选择图标"
          clearable
          style="width: 100%"
        >
          <el-option label="文件夹" value="Folder" />
          <el-option label="商品" value="ShoppingCart" />
          <el-option label="服务" value="Service" />
          <el-option label="宠物" value="Delete" />
          <el-option label="设置" value="Setting" />
          <el-option label="星形" value="Star" />
          <el-option label="心形" value="Heart" />
          <el-option label="警告" value="Warning" />
          <el-option label="成功" value="CircleCheck" />
          <el-option label="信息" value="InfoFilled" />
        </el-select>
      </el-form-item>

      <el-form-item label="排序" prop="sortOrder">
        <el-input-number v-model="formData.sortOrder" :min="0" :max="999" />
        <div class="form-tip">数字越小越靠前</div>
      </el-form-item>

      <el-form-item label="状态" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio label="enabled">启用</el-radio>
          <el-radio label="disabled">禁用</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="描述" prop="description">
        <el-input
          v-model="formData.description"
          type="textarea"
          :rows="3"
          placeholder="请输入类目描述"
          maxlength="500"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="handleSubmit">
        确定
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch, onMounted } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import {
  createProductCategory,
  updateProductCategory,
  getProductCategoryTree
} from '@/api/productCategory'
import type { ProductCategory } from '@/api/productCategory'

interface Props {
  visible: boolean
  category?: ProductCategory | null
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  category: null
})

const emit = defineEmits<Emits>()

const formRef = ref<FormInstance>()
const loading = ref(false)
const categoryTreeOptions = ref<ProductCategory[]>([])

const formData = reactive<Partial<ProductCategory>>({
  name: '',
  code: '',
  parentId: undefined,
  level: 1,
  icon: '',
  sortOrder: 0,
  status: 'enabled',
  description: ''
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入类目名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入类目编码', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_-]+$/,
      message: '只能包含字母、数字、下划线和横杠',
      trigger: 'blur'
    }
  ],
  level: [
    { required: true, message: '请选择类目层级', trigger: 'change' }
  ],
  sortOrder: [
    { required: true, message: '请输入排序', trigger: 'change' }
  ],
  status: [
    { required: true, message: '请选择状态', trigger: 'change' }
  ]
}

const dialogVisible = computed({
  get: () => props.visible,
  set: (value) => emit('update:visible', value)
})

const isEdit = computed(() => !!props.category?.id)

const loadCategoryTree = async () => {
  try {
    const res = await getProductCategoryTree()
    categoryTreeOptions.value = res.data || []
  } catch (error: any) {
    console.error('加载类目树失败:', error)
  }
}

const resetForm = () => {
  formData.name = ''
  formData.code = ''
  formData.parentId = undefined
  formData.level = 1
  formData.icon = ''
  formData.sortOrder = 0
  formData.status = 'enabled'
  formData.description = ''
}

const initForm = () => {
  if (props.category) {
    Object.assign(formData, {
      id: props.category.id,
      name: props.category.name,
      code: props.category.code,
      parentId: props.category.parentId,
      level: props.category.level || 1,
      icon: props.category.icon || '',
      sortOrder: props.category.sortOrder || 0,
      status: props.category.status || 'enabled',
      description: props.category.description || ''
    })

    if (props.category.parentId) {
      formData.level = (props.category.level || 0) + 1
    }
  } else if (props.category?.id) {
    formData.parentId = props.category.id
    formData.level = (props.category.level || 0) + 1
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      if (isEdit.value && props.category?.id) {
        await updateProductCategory(props.category.id, formData)
        ElMessage.success('更新成功')
      } else {
        await createProductCategory(formData)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      emit('success')
    } catch (error: any) {
      ElMessage.error(isEdit.value ? '更新失败：' + error.message : '创建失败：' + error.message)
    } finally {
      loading.value = false
    }
  })
}

const handleClosed = () => {
  formRef.value?.resetFields()
  resetForm()
}

watch(() => props.visible, (val) => {
  if (val) {
    initForm()
  }
})

onMounted(() => {
  loadCategoryTree()
})
</script>

<style scoped lang="scss">
.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}
</style>
