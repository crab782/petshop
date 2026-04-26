<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElButton, ElTable, ElTableColumn, ElInput, ElForm, ElFormItem,
  ElMessage, ElMessageBox, ElDialog, ElTag, ElColorPicker, ElPagination,
  Edit, Delete, Plus, Refresh
} from 'element-plus'
import {
  getCustomerTags, createCustomerTag, updateCustomerTag, deleteCustomerTag,
  type CustomerTag
} from '@/api/crm'
import { useAsync } from '@/composables/useAsync'

const tags = ref<CustomerTag[]>([])
const dialogVisible = ref(false)
const editMode = ref(false)
const currentTag = ref<Partial<CustomerTag>>({
  name: '',
  color: '#409EFF'
})

const { loading, execute } = useAsync(getCustomerTags)

const loadTags = async () => {
  const data = await execute()
  if (data) {
    tags.value = data || []
  }
}

const handleAdd = () => {
  editMode.value = false
  currentTag.value = {
    name: '',
    color: '#409EFF'
  }
  dialogVisible.value = true
}

const handleEdit = (row: CustomerTag) => {
  editMode.value = true
  currentTag.value = {
    id: row.id,
    name: row.name,
    color: row.color || '#409EFF'
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!currentTag.value.name) {
    ElMessage.warning('请输入标签名称')
    return
  }

  try {
    if (editMode.value && currentTag.value.id) {
      await updateCustomerTag(currentTag.value.id, {
        name: currentTag.value.name,
        color: currentTag.value.color
      })
      ElMessage.success('更新成功')
    } else {
      await createCustomerTag({
        name: currentTag.value.name,
        color: currentTag.value.color!
      })
      ElMessage.success('创建成功')
    }
    dialogVisible.value = false
    loadTags()
  } catch (err: any) {
    ElMessage.error(err.message || (editMode.value ? '更新失败' : '创建失败'))
  }
}

const handleDelete = async (row: CustomerTag) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除标签「${row.name}」吗？删除后已标记的客户将失去该标签。`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )

    await deleteCustomerTag(row.id)
    ElMessage.success('删除成功')
    loadTags()
  } catch (err: any) {
    if (err !== 'cancel') {
      ElMessage.error(err.message || '删除失败')
    }
  }
}

const handleClose = () => {
  dialogVisible.value = false
  currentTag.value = {
    name: '',
    color: '#409EFF'
  }
}

const getTagUsageCount = (tagId: number) => {
  // TODO: 实际应该从后端获取标签使用次数
  return Math.floor(Math.random() * 100)
}

onMounted(() => {
  loadTags()
})
</script>

<template>
  <div class="crm-tags">
    <div class="page-header">
      <h2 class="page-title">标签管理</h2>
      <div class="header-actions">
        <el-button type="primary" :icon="Plus" @click="handleAdd">添加标签</el-button>
      </div>
    </div>

    <el-table
      :data="tags"
      v-loading="loading"
      style="width: 100%"
      :empty-text="loading ? '加载中...' : '暂无数据'"
    >
      <el-table-column label="标签 ID" prop="id" width="80" />

      <el-table-column label="标签名称" min-width="150">
        <template #default="{ row }">
          <el-tag
            size="default"
            :style="{ backgroundColor: row.color, borderColor: row.color, color: '#fff' }"
          >
            {{ row.name }}
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="标签颜色" width="150">
        <template #default="{ row }">
          <div class="color-display">
            <span
              class="color-block"
              :style="{ backgroundColor: row.color || '#409EFF' }"
            />
            <span class="color-value">{{ row.color || '#409EFF' }}</span>
          </div>
        </template>
      </el-table-column>

      <el-table-column label="使用次数" width="100">
        <template #default="{ row }">
          <el-tag size="small" type="info">
            {{ getTagUsageCount(row.id) }}次
          </el-tag>
        </template>
      </el-table-column>

      <el-table-column label="创建时间" width="160">
        <template #default="{ row }">
          {{ row.createTime ? new Date(row.createTime).toLocaleString('zh-CN') : '-' }}
        </template>
      </el-table-column>

      <el-table-column label="操作" width="180" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">
            编辑
          </el-button>
          <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <el-dialog
      v-model="dialogVisible"
      :title="editMode ? '编辑标签' : '添加标签'"
      width="500px"
      @close="handleClose"
    >
      <el-form label-width="100px">
        <el-form-item label="标签名称" required>
          <el-input
            v-model="currentTag.name"
            placeholder="请输入标签名称"
            maxlength="20"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="标签颜色" required>
          <div class="color-picker-wrapper">
            <el-color-picker
              v-model="currentTag.color"
              :predefine-colors="[
                '#409EFF',
                '#67C23A',
                '#E6A23C',
                '#F56C6C',
                '#909399',
                '#13C2C2',
                '#722ED1',
                '#FA8C16'
              ]"
            />
            <span class="color-tip">点击选择标签颜色</span>
          </div>
        </el-form-item>

        <el-form-item>
          <el-tag
            v-if="currentTag.name"
            :style="{
              backgroundColor: currentTag.color,
              borderColor: currentTag.color,
              color: '#fff',
              padding: '8px 16px',
              fontSize: '14px'
            }"
          >
            {{ currentTag.name }}
          </el-tag>
          <span v-else class="preview-tip">预览效果</span>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-tags {
  padding: 0;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 10px;
}

.color-display {
  display: flex;
  align-items: center;
  gap: 8px;
}

.color-block {
  width: 30px;
  height: 30px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
}

.color-value {
  font-size: 12px;
  color: #606266;
  font-family: monospace;
}

.color-picker-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.color-tip {
  font-size: 12px;
  color: #909399;
}

.preview-tip {
  font-size: 14px;
  color: #c0c4cc;
}
</style>
