<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useMemberStore } from '@/stores/member'
import type { MemberLevel } from '@/api/admin/crm'
import { Search, Refresh, Plus, Edit, Delete, View } from '@element-plus/icons-vue'

const memberStore = useMemberStore()

const loading = ref(false)
const levels = ref<MemberLevel[]>([])
const searchQuery = ref('')
const selectedLevels = ref<MemberLevel[]>([])

const dialogVisible = ref(false)
const dialogTitle = ref('新增等级')
const editingLevel = ref<MemberLevel | null>(null)

const formRef = ref()
const form = ref<Partial<MemberLevel>>({
  name: '',
  minPoints: 0,
  minConsumption: 0,
  discount: 100,
  benefits: '',
  sort: 0,
  status: 'enabled'
})

const rules = {
  name: [{ required: true, message: '请输入等级名称', trigger: 'blur' }],
  minPoints: [{ required: true, message: '请输入最低积分', trigger: 'blur' }],
  minConsumption: [{ required: true, message: '请输入最低消费金额', trigger: 'blur' }],
  discount: [{ required: true, message: '请输入折扣率', trigger: 'blur' }]
}

const filteredLevels = ref<MemberLevel[]>([])

const handleSearch = () => {
  if (searchQuery.value) {
    filteredLevels.value = levels.value.filter(level =>
      level.name.toLowerCase().includes(searchQuery.value.toLowerCase())
    )
  } else {
    filteredLevels.value = levels.value
  }
}

const handleReset = () => {
  searchQuery.value = ''
  handleSearch()
}

const handleSelectionChange = (selection: MemberLevel[]) => {
  selectedLevels.value = selection
}

const handleAdd = () => {
  dialogTitle.value = '新增等级'
  editingLevel.value = null
  form.value = {
    name: '',
    minPoints: 0,
    minConsumption: 0,
    discount: 100,
    benefits: '',
    sort: 0,
    status: 'enabled'
  }
  dialogVisible.value = true
}

const handleEdit = (level: MemberLevel) => {
  dialogTitle.value = '编辑等级'
  editingLevel.value = level
  form.value = { ...level }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid: boolean) => {
    if (!valid) return
    
    try {
      if (editingLevel.value) {
        await memberStore.updateMemberLevel(editingLevel.value.id, form.value)
        ElMessage.success('更新成功')
      } else {
        await memberStore.createMemberLevel(form.value)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      loadLevels()
    } catch (error) {
      ElMessage.error('操作失败')
      console.error('Error saving level:', error)
    }
  })
}

const handleDelete = async (level: MemberLevel) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除等级 "${level.name}" 吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await memberStore.deleteMemberLevel(level.id)
    ElMessage.success('删除成功')
    loadLevels()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
      console.error('Error deleting level:', error)
    }
  }
}

const handleStatusChange = async (level: MemberLevel) => {
  const newStatus = level.status === 'enabled' ? 'disabled' : 'enabled'
  const action = newStatus === 'enabled' ? '启用' : '禁用'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}等级 "${level.name}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    await memberStore.updateMemberLevelStatus(level.id, newStatus)
    ElMessage.success(`${action}成功`)
    loadLevels()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error(`Error ${action} level:`, error)
    }
  }
}

const loadLevels = async () => {
  loading.value = true
  try {
    await memberStore.getMemberLevels()
    levels.value = memberStore.memberLevels
    handleSearch()
  } catch (error) {
    ElMessage.error('加载等级列表失败')
    console.error('Error loading levels:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadLevels()
})
</script>

<template>
  <div class="member-level-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会员管理</el-breadcrumb-item>
      <el-breadcrumb-item>等级管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入等级名称"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
          <el-button type="success" @click="handleAdd">
            <el-icon><Plus /></el-icon> 新增等级
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="filteredLevels"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="等级 ID" width="80" />
        <el-table-column prop="name" label="等级名称" min-width="120" />
        <el-table-column prop="icon" label="图标" width="80">
          <template #default="{ row }">
            <el-icon v-if="row.icon" :size="24">
              <component :is="row.icon" />
            </el-icon>
            <span v-else>-</span>
          </template>
        </el-table-column>
        <el-table-column prop="minPoints" label="最低积分" width="100" />
        <el-table-column prop="minConsumption" label="最低消费" width="100">
          <template #default="{ row }">
            ¥{{ row.minConsumption }}
          </template>
        </el-table-column>
        <el-table-column prop="discount" label="折扣率" width="100">
          <template #default="{ row }">
            {{ row.discount }}%
          </template>
        </el-table-column>
        <el-table-column prop="sort" label="排序" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'enabled'" type="success" size="small">
              启用
            </el-tag>
            <el-tag v-else type="danger" size="small">
              禁用
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'enabled'"
              type="warning"
              size="small"
              @click="handleStatusChange(row)"
            >
              禁用
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleStatusChange(row)"
            >
              启用
            </el-button>
            <el-button
              type="danger"
              size="small"
              :icon="Delete"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="1"
          v-model:page-size="10"
          :page-sizes="[10, 20, 50]"
          :total="filteredLevels.length"
          layout="total, sizes, prev, pager, next, jumper"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
        <el-form-item label="等级名称" prop="name">
          <el-input v-model="form.name" placeholder="请输入等级名称" maxlength="50" />
        </el-form-item>
        <el-form-item label="最低积分" prop="minPoints">
          <el-input-number
            v-model="form.minPoints"
            :min="0"
            :step="100"
            style="width: 100%"
            placeholder="请输入最低积分"
          />
        </el-form-item>
        <el-form-item label="最低消费" prop="minConsumption">
          <el-input-number
            v-model="form.minConsumption"
            :min="0"
            :step="100"
            :precision="2"
            style="width: 100%"
            placeholder="请输入最低消费金额"
          />
        </el-form-item>
        <el-form-item label="折扣率" prop="discount">
          <el-input-number
            v-model="form.discount"
            :min="0"
            :max="100"
            :step="1"
            style="width: 100%"
            placeholder="请输入折扣率 (0-100)"
          />
          <div class="form-tip">折扣率范围：0-100，100 表示无折扣</div>
        </el-form-item>
        <el-form-item label="等级图标" prop="icon">
          <el-input v-model="form.icon" placeholder="请输入图标 class，如 fa fa-star" />
        </el-form-item>
        <el-form-item label="等级权益" prop="benefits">
          <el-input
            v-model="form.benefits"
            type="textarea"
            :rows="4"
            placeholder="请输入等级权益说明，多个权益用换行分隔"
          />
        </el-form-item>
        <el-form-item label="排序" prop="sort">
          <el-input-number
            v-model="form.sort"
            :min="0"
            :step="1"
            style="width: 100%"
            placeholder="数字越小越靠前"
          />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="form.status"
            active-value="enabled"
            inactive-value="disabled"
            active-text="启用"
            inactive-text="禁用"
          />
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
.member-level-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.table-card {
  margin-top: 20px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
