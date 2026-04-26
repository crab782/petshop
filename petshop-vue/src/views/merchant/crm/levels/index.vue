<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElCard,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElDialog,
  ElForm,
  ElFormItem,
  ElInput,
  ElInputNumber,
  ElMessage,
  ElSwitch,
  ElEmpty,
  ElIcon,
  ElPopconfirm,
  ElRow,
  ElCol,
  ElSlider
} from 'element-plus'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  Sort,
  Star
} from '@element-plus/icons-vue'
import {
  getMemberLevels,
  createMemberLevel,
  updateMemberLevel,
  type MemberLevel
} from '@/api/crm'

const levels = ref<MemberLevel[]>([])
const loading = ref(false)
const dialogVisible = ref(false)
const isEdit = ref(false)
const currentLevel = ref<MemberLevel | null>(null)
const submitting = ref(false)

const formRef = ref()
const formData = ref<Partial<MemberLevel>>({
  name: '',
  minPoints: 0,
  minConsumption: 0,
  discount: 100,
  benefits: '',
  icon: '',
  sort: 0,
  status: 'enabled'
})

const rules = {
  name: [
    { required: true, message: '请输入等级名称', trigger: 'blur' },
    { min: 2, max: 20, message: '长度在 2 到 20 个字符', trigger: 'blur' }
  ],
  minPoints: [
    { required: true, message: '请输入最低积分', trigger: 'blur' }
  ],
  minConsumption: [
    { required: true, message: '请输入最低消费金额', trigger: 'blur' }
  ],
  discount: [
    { required: true, message: '请输入折扣率', trigger: 'blur' }
  ]
}

const fetchLevels = async () => {
  loading.value = true
  try {
    const res = await getMemberLevels()
    levels.value = (res || []).sort((a, b) => a.sort - b.sort)
  } catch (error) {
    console.error('获取会员等级失败:', error)
    ElMessage.error('获取会员等级失败，请稍后重试')
    levels.value = []
  } finally {
    loading.value = false
  }
}

const handleAdd = () => {
  isEdit.value = false
  currentLevel.value = null
  formData.value = {
    name: '',
    minPoints: 0,
    minConsumption: 0,
    discount: 100,
    benefits: '',
    icon: '',
    sort: levels.value.length > 0 ? Math.max(...levels.value.map(l => l.sort)) + 1 : 0,
    status: 'enabled'
  }
  dialogVisible.value = true
}

const handleEdit = (level: MemberLevel) => {
  isEdit.value = true
  currentLevel.value = level
  formData.value = {
    name: level.name,
    minPoints: level.minPoints,
    minConsumption: level.minConsumption,
    discount: level.discount,
    benefits: level.benefits,
    icon: level.icon,
    sort: level.sort,
    status: level.status
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    
    if (isEdit.value && currentLevel.value) {
      await updateMemberLevel(currentLevel.value.id, formData.value)
      ElMessage.success('更新成功')
    } else {
      await createMemberLevel(formData.value)
      ElMessage.success('创建成功')
    }
    
    dialogVisible.value = false
    fetchLevels()
  } catch (error: any) {
    if (error !== false) {
      console.error('操作失败:', error)
      ElMessage.error('操作失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

const handleDelete = async (id: number) => {
  try {
    // 注意：crm.ts 中没有 deleteMemberLevel 方法，这里仅做演示
    // 实际使用时需要在 crm.ts 中添加该方法
    ElMessage.warning('删除功能待实现')
    // await deleteMemberLevel(id)
    // ElMessage.success('删除成功')
    // fetchLevels()
  } catch (error) {
    console.error('删除失败:', error)
    ElMessage.error('删除失败，请稍后重试')
  }
}

const handleSortUp = async (index: number) => {
  if (index === 0) return
  const current = levels.value[index]
  const prev = levels.value[index - 1]
  
  try {
    const temp = current.sort
    current.sort = prev.sort
    prev.sort = temp
    
    await updateMemberLevel(current.id, { sort: current.sort })
    await updateMemberLevel(prev.id, { sort: prev.sort })
    
    levels.value.sort((a, b) => a.sort - b.sort)
    ElMessage.success('排序已更新')
  } catch (error) {
    console.error('排序失败:', error)
    ElMessage.error('排序失败，请稍后重试')
    fetchLevels()
  }
}

const handleSortDown = async (index: number) => {
  if (index === levels.value.length - 1) return
  const current = levels.value[index]
  const next = levels.value[index + 1]
  
  try {
    const temp = current.sort
    current.sort = next.sort
    next.sort = temp
    
    await updateMemberLevel(current.id, { sort: current.sort })
    await updateMemberLevel(next.id, { sort: next.sort })
    
    levels.value.sort((a, b) => a.sort - b.sort)
    ElMessage.success('排序已更新')
  } catch (error) {
    console.error('排序失败:', error)
    ElMessage.error('排序失败，请稍后重试')
    fetchLevels()
  }
}

const formatDiscount = (discount: number) => {
  return `${(discount / 10).toFixed(1)}折`
}

const statusMap: Record<string, { text: string; type: 'success' | 'danger' }> = {
  enabled: { text: '启用', type: 'success' },
  disabled: { text: '禁用', type: 'danger' }
}

onMounted(() => {
  fetchLevels()
})
</script>

<template>
  <div class="crm-levels">
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">会员等级管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Plus" @click="handleAdd">添加等级</el-button>
            <el-button :icon="Refresh" @click="fetchLevels">刷新</el-button>
          </div>
        </div>
      </template>

      <el-table :data="levels" v-loading="loading" style="width: 100%">
        <el-table-column label="排序" width="120" align="center">
          <template #default="{ row, $index }">
            <el-button 
              size="small" 
              :icon="Sort" 
              circle 
              @click="handleSortUp($index)" 
              :disabled="$index === 0"
            />
            <span class="sort-number">{{ row.sort }}</span>
            <el-button 
              size="small" 
              :icon="Sort" 
              circle 
              @click="handleSortDown($index)"
              :disabled="$index === levels.length - 1"
              style="transform: rotate(180deg);"
            />
          </template>
        </el-table-column>
        <el-table-column prop="name" label="等级名称" min-width="150">
          <template #default="{ row }">
            <div class="level-name">
              <el-icon :size="18" color="#e6a23c"><Star /></el-icon>
              <span>{{ row.name }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="minPoints" label="最低积分" width="120" align="right" />
        <el-table-column prop="minConsumption" label="最低消费" width="120" align="right">
          <template #default="{ row }">
            ¥{{ row.minConsumption?.toFixed(2) }}
          </template>
        </el-table-column>
        <el-table-column prop="discount" label="折扣率" width="100" align="center">
          <template #default="{ row }">
            <el-tag type="warning" size="small">
              {{ formatDiscount(row.discount) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="benefits" label="权益说明" min-width="200" show-overflow-tooltip />
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row, $index }">
            <el-button type="primary" size="small" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-popconfirm title="确定要删除这个等级吗？" @confirm="handleDelete(row.id)">
              <template #reference>
                <el-button type="danger" size="small" link :icon="Delete">删除</el-button>
              </template>
            </el-popconfirm>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无会员等级" />
        </template>
      </el-table>
    </el-card>

    <el-dialog 
      v-model="dialogVisible" 
      :title="isEdit ? '编辑会员等级' : '添加会员等级'" 
      width="700px" 
      destroy-on-close
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="等级名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="例如：黄金会员"
            maxlength="20"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="最低积分" prop="minPoints">
          <el-input-number
            v-model="formData.minPoints"
            :min="0"
            :step="100"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="最低消费" prop="minConsumption">
          <el-input-number
            v-model="formData.minConsumption"
            :min="0"
            :step="100"
            :precision="2"
            controls-position="right"
            style="width: 100%"
          />
        </el-form-item>
        <el-form-item label="折扣率" prop="discount">
          <div class="discount-slider">
            <el-slider v-model="formData.discount" :min="10" :max="100" :step="5" />
            <span class="discount-value">{{ formatDiscount(formData.discount || 100) }}</span>
          </div>
        </el-form-item>
        <el-form-item label="权益说明" prop="benefits">
          <el-input
            v-model="formData.benefits"
            type="textarea"
            :rows="4"
            placeholder="例如：生日礼包、专属客服、免费停车等"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
        <el-form-item label="等级图标" prop="icon">
          <el-input
            v-model="formData.icon"
            placeholder="图标 URL 地址"
            clearable
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="formData.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          {{ isEdit ? '保存' : '创建' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-levels {
  padding: 0;
}

.table-card {
  border-radius: 12px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 8px;
}

.sort-number {
  display: inline-block;
  width: 40px;
  text-align: center;
  font-weight: 600;
  color: #606266;
}

.level-name {
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}

.discount-slider {
  display: flex;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.discount-value {
  min-width: 60px;
  text-align: right;
  font-weight: 600;
  color: #e6a23c;
  font-size: 16px;
}
</style>
