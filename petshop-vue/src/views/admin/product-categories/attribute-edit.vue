<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑属性' : '添加属性'"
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
      <el-form-item label="属性名" prop="name">
        <el-input
          v-model="formData.name"
          placeholder="请输入属性名"
          maxlength="50"
          show-word-limit
        />
      </el-form-item>

      <el-form-item label="属性编码" prop="code">
        <el-input
          v-model="formData.code"
          placeholder="请输入属性编码（英文或数字）"
          maxlength="50"
          :disabled="isEdit"
        />
        <div class="form-tip">属性编码唯一，新增后不可修改</div>
      </el-form-item>

      <el-form-item label="属性类型" prop="type">
        <el-select v-model="formData.type" placeholder="请选择属性类型" style="width: 100%">
          <el-option label="文本" value="text" />
          <el-option label="单选下拉" value="select" />
          <el-option label="多选下拉" value="multiselect" />
          <el-option label="数字" value="number" />
          <el-option label="日期" value="date" />
          <el-option label="布尔值" value="boolean" />
        </el-select>
      </el-form-item>

      <el-form-item label="是否必填" prop="required">
        <el-radio-group v-model="formData.required">
          <el-radio :label="true">必填</el-radio>
          <el-radio :label="false">选填</el-radio>
        </el-radio-group>
      </el-form-item>

      <el-form-item label="可搜索" prop="searchable">
        <el-switch v-model="formData.searchable" />
        <div class="form-tip">开启后该属性可用于商品搜索</div>
      </el-form-item>

      <el-form-item label="可筛选" prop="filterable">
        <el-switch v-model="formData.filterable" />
        <div class="form-tip">开启后该属性可用于商品筛选</div>
      </el-form-item>

      <el-form-item
        v-if="formData.type === 'select' || formData.type === 'multiselect'"
        label="可选值"
        prop="values"
      >
        <div class="values-input">
          <el-tag
            v-for="(tag, index) in formData.values"
            :key="index"
            closable
            @close="handleCloseTag(index)"
            style="margin-right: 10px; margin-bottom: 10px"
          >
            {{ tag }}
          </el-tag>
          <el-input
            v-if="inputVisible"
            ref="inputRef"
            v-model="inputValue"
            size="small"
            style="width: 150px"
            @blur="handleInputConfirm"
            @keyup.enter="handleInputConfirm"
          />
          <el-button v-else size="small" @click="showInput">
            <el-icon><Plus /></el-icon>
            添加
          </el-button>
        </div>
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
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { ElMessage, type FormInstance, type FormRules } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import {
  saveProductCategoryAttributes,
  updateCategoryAttribute
} from '@/api/productCategory'
import type { CategoryAttribute } from '@/api/productCategory'

interface Props {
  visible: boolean
  attribute?: CategoryAttribute | null
}

interface Emits {
  (e: 'update:visible', value: boolean): void
  (e: 'success'): void
}

const props = withDefaults(defineProps<Props>(), {
  attribute: null
})

const emit = defineEmits<Emits>()

const formRef = ref<FormInstance>()
const loading = ref(false)
const inputVisible = ref(false)
const inputValue = ref('')
const inputRef = ref()

const formData = reactive<Partial<CategoryAttribute>>({
  name: '',
  code: '',
  type: 'text',
  required: false,
  searchable: false,
  filterable: false,
  values: [],
  sortOrder: 0,
  status: 'enabled'
})

const formRules: FormRules = {
  name: [
    { required: true, message: '请输入属性名', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  code: [
    { required: true, message: '请输入属性编码', trigger: 'blur' },
    {
      pattern: /^[a-zA-Z0-9_-]+$/,
      message: '只能包含字母、数字、下划线和横杠',
      trigger: 'blur'
    }
  ],
  type: [
    { required: true, message: '请选择属性类型', trigger: 'change' }
  ],
  required: [
    { required: true, message: '请选择是否必填', trigger: 'change' }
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

const isEdit = computed(() => !!props.attribute?.id)

const resetForm = () => {
  formData.name = ''
  formData.code = ''
  formData.type = 'text'
  formData.required = false
  formData.searchable = false
  formData.filterable = false
  formData.values = []
  formData.sortOrder = 0
  formData.status = 'enabled'
}

const initForm = () => {
  if (props.attribute) {
    Object.assign(formData, {
      id: props.attribute.id,
      name: props.attribute.name,
      code: props.attribute.code,
      type: props.attribute.type || 'text',
      required: props.attribute.required || false,
      searchable: props.attribute.searchable || false,
      filterable: props.attribute.filterable || false,
      values: props.attribute.values || [],
      sortOrder: props.attribute.sortOrder || 0,
      status: props.attribute.status || 'enabled'
    })
  }
}

const showInput = () => {
  inputVisible.value = true
  nextTick(() => {
    inputRef.value?.focus()
  })
}

const handleInputConfirm = () => {
  if (inputValue.value && !formData.values?.includes(inputValue.value)) {
    if (!formData.values) {
      formData.values = []
    }
    formData.values.push(inputValue.value)
  }
  inputVisible.value = false
  inputValue.value = ''
}

const handleCloseTag = (index: number) => {
  if (formData.values) {
    formData.values.splice(index, 1)
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return

  await formRef.value.validate(async (valid) => {
    if (!valid) return

    loading.value = true
    try {
      if (isEdit.value && props.attribute?.id) {
        await updateCategoryAttribute(props.attribute.id, formData)
        ElMessage.success('更新成功')
      } else {
        await saveProductCategoryAttributes(props.attribute?.categoryId || 0, [formData])
        ElMessage.success('添加成功')
      }
      dialogVisible.value = false
      emit('success')
    } catch (error: any) {
      ElMessage.error(isEdit.value ? '更新失败：' + error.message : '添加失败：' + error.message)
    } finally {
      loading.value = false
    }
  })
}

const handleClosed = () => {
  formRef.value?.resetFields()
  resetForm()
  inputVisible.value = false
  inputValue.value = ''
}

watch(() => props.visible, (val) => {
  if (val) {
    initForm()
  }
})
</script>

<style scoped lang="scss">
.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 5px;
}

.values-input {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
}
</style>
