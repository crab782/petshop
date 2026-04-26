<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Refresh, Check, Close, View, Edit, Delete, Plus, Download } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'
import {
  getUsers,
  updateUserStatus,
  addUserTag,
  removeUserTag,
  getUserTags,
  createUserTag
} from '@/api/admin/crm'
import type { CRMUser, UserTag, UserListParams } from '@/api/admin/crm'

const router = useRouter()

const loading = ref(false)
const userList = ref<CRMUser[]>([])
const allTags = ref<UserTag[]>([])
const selectedUsers = ref<CRMUser[]>([])

const searchForm = reactive({
  keyword: '',
  phone: '',
  email: '',
  status: '',
  riskLevel: '',
  tagId: undefined as number | undefined,
  startDate: '',
  endDate: ''
})

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const tagDialogVisible = ref(false)
const currentUserId = ref<number | null>(null)
const selectedTagIds = ref<number[]>([])
const newTagForm = reactive({
  name: '',
  color: '#409EFF'
})
const tagFormVisible = ref(false)

const statusOptions = [
  { label: '正常', value: 'active' },
  { label: '不活跃', value: 'inactive' },
  { label: '已冻结', value: 'frozen' }
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' }
]

const handleSearch = async () => {
  pagination.value.current = 1
  await loadUsers()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.phone = ''
  searchForm.email = ''
  searchForm.status = ''
  searchForm.riskLevel = ''
  searchForm.tagId = undefined
  searchForm.startDate = ''
  searchForm.endDate = ''
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
  loadUsers()
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  loadUsers()
}

const handleSelectionChange = (selection: CRMUser[]) => {
  selectedUsers.value = selection
}

const loadUsers = async () => {
  loading.value = true
  try {
    const params: UserListParams = {
      page: pagination.value.current,
      pageSize: pagination.value.pageSize,
      keyword: searchForm.keyword || undefined,
      phone: searchForm.phone || undefined,
      email: searchForm.email || undefined,
      status: searchForm.status || undefined,
      riskLevel: searchForm.riskLevel || undefined,
      tagId: searchForm.tagId,
      startDate: searchForm.startDate || undefined,
      endDate: searchForm.endDate || undefined
    }
    
    const response = await getUsers(params)
    userList.value = response.data
    pagination.value.total = response.total
  } catch (error) {
    ElMessage.error('加载用户列表失败')
    console.error('Error loading users:', error)
  } finally {
    loading.value = false
  }
}

const loadTags = async () => {
  try {
    allTags.value = await getUserTags()
  } catch (error) {
    console.error('Error loading tags:', error)
  }
}

const handleStatusChange = async (user: CRMUser) => {
  const newStatus = user.status === 'active' ? 'frozen' : 'active'
  const action = newStatus === 'frozen' ? '冻结' : '解封'
  
  try {
    await ElMessageBox.confirm(
      `确定要${action}用户 "${user.username}" 吗？`,
      `${action}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    await updateUserStatus(user.id, newStatus)
    ElMessage.success(`${action}成功`)
    await loadUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${action}失败`)
      console.error(`Error ${action} user:`, error)
    }
  }
}

const handleViewDetail = (user: CRMUser) => {
  router.push({ name: 'admin-crm-user-detail', params: { id: user.id } })
}

const handleManageTags = (user: CRMUser) => {
  currentUserId.value = user.id
  selectedTagIds.value = user.tags?.map(t => t.id) || []
  tagDialogVisible.value = true
}

const handleSaveTags = async () => {
  if (!currentUserId.value) return
  
  try {
    const user = userList.value.find(u => u.id === currentUserId.value)
    if (!user) return
    
    const currentTagIds = user.tags?.map(t => t.id) || []
    
    // 添加新标签
    for (const tagId of selectedTagIds.value) {
      if (!currentTagIds.includes(tagId)) {
        await addUserTag(currentUserId.value, tagId)
      }
    }
    
    // 删除移除的标签
    for (const tagId of currentTagIds) {
      if (!selectedTagIds.value.includes(tagId)) {
        await removeUserTag(currentUserId.value, tagId)
      }
    }
    
    ElMessage.success('标签更新成功')
    tagDialogVisible.value = false
    await loadUsers()
  } catch (error) {
    ElMessage.error('更新标签失败')
    console.error('Error updating tags:', error)
  }
}

const handleCreateTag = () => {
  tagFormVisible.value = true
  newTagForm.name = ''
  newTagForm.color = '#409EFF'
}

const handleSaveNewTag = async () => {
  if (!newTagForm.name.trim()) {
    ElMessage.warning('请输入标签名称')
    return
  }
  
  try {
    await createUserTag(newTagForm)
    ElMessage.success('标签创建成功')
    tagFormVisible.value = false
    await loadTags()
  } catch (error) {
    ElMessage.error('创建标签失败')
    console.error('Error creating tag:', error)
  }
}

const handleBatchFreeze = async () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择要冻结的用户')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要冻结选中的 ${selectedUsers.value.length} 个用户吗？`,
      '批量冻结',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const promises = selectedUsers.value
      .filter(u => u.status === 'active')
      .map(u => updateUserStatus(u.id, 'frozen'))
    
    await Promise.all(promises)
    ElMessage.success('批量冻结成功')
    await loadUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量冻结失败')
      console.error('Error batch freeze users:', error)
    }
  }
}

const handleBatchUnfreeze = async () => {
  if (selectedUsers.value.length === 0) {
    ElMessage.warning('请先选择要解封的用户')
    return
  }
  
  try {
    await ElMessageBox.confirm(
      `确定要解封选中的 ${selectedUsers.value.length} 个用户吗？`,
      '批量解封',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    )
    
    const promises = selectedUsers.value
      .filter(u => u.status === 'frozen')
      .map(u => updateUserStatus(u.id, 'active'))
    
    await Promise.all(promises)
    ElMessage.success('批量解封成功')
    await loadUsers()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('批量解封失败')
      console.error('Error batch unfreeze users:', error)
    }
  }
}

const handleExport = () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  loadUsers()
  loadTags()
})
</script>

<template>
  <div class="user-management">
    <el-breadcrumb separator="/">">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>CRM 管理</el-breadcrumb-item>
      <el-breadcrumb-item>用户管理</el-breadcrumb-item>
    </el-breadcrumb>

    <!-- 搜索区域 -->
    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="searchForm.keyword"
            placeholder="用户名/手机号/邮箱"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        
        <el-form-item label="手机号">
          <el-input
            v-model="searchForm.phone"
            placeholder="请输入手机号"
            clearable
            style="width: 150px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        
        <el-form-item label="邮箱">
          <el-input
            v-model="searchForm.email"
            placeholder="请输入邮箱"
            clearable
            style="width: 180px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        
        <el-form-item label="状态">
          <el-select
            v-model="searchForm.status"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="opt in statusOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="风险等级">
          <el-select
            v-model="searchForm.riskLevel"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="opt in riskLevelOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="标签">
          <el-select
            v-model="searchForm.tagId"
            placeholder="全部"
            clearable
            style="width: 120px"
          >
            <el-option
              v-for="tag in allTags"
              :key="tag.id"
              :label="tag.name"
              :value="tag.id"
            />
          </el-select>
        </el-form-item>
        
        <el-form-item label="日期范围">
          <el-date-picker
            v-model="searchForm.startDate"
            type="date"
            placeholder="开始日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
          <span class="date-separator">-</span>
          <el-date-picker
            v-model="searchForm.endDate"
            type="date"
            placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 140px"
          />
        </el-form-item>
        
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon> 搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon> 重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 表格区域 -->
    <el-card shadow="hover" class="table-card">
      <div class="batch-actions">
        <span class="selected-info">已选择 {{ selectedUsers.length }} 项</span>
        <el-button
          type="warning"
          size="small"
          :disabled="!selectedUsers.some(u => u.status === 'active')"
          @click="handleBatchFreeze"
        >
          批量冻结
        </el-button>
        <el-button
          type="success"
          size="small"
          :disabled="!selectedUsers.some(u => u.status === 'frozen')"
          @click="handleBatchUnfreeze"
        >
          批量解封
        </el-button>
        <el-button
          type="info"
          size="small"
          :icon="Download"
          @click="handleExport"
        >
          导出
        </el-button>
      </div>

      <el-table
        :data="userList"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="用户 ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="120" />
        
        <el-table-column label="头像" width="80">
          <template #default="{ row }">
            <el-avatar :src="row.avatar" :size="40" v-if="row.avatar">
              <img :src="row.avatar" alt="avatar" />
            </el-avatar>
            <el-avatar :size="40" v-else>
              <el-icon><View /></el-icon>
            </el-avatar>
          </template>
        </el-table-column>
        
        <el-table-column prop="phone" label="手机号" width="130">
          <template #default="{ row }">
            {{ row.phone || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column prop="email" label="邮箱" min-width="180">
          <template #default="{ row }">
            {{ row.email || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column label="标签" min-width="150">
          <template #default="{ row }">
            <el-tag
              v-for="tag in row.tags"
              :key="tag.id"
              size="small"
              :style="{ backgroundColor: tag.color, borderColor: tag.color, color: '#fff' }"
              style="margin-right: 4px; margin-bottom: 4px;"
            >
              {{ tag.name }}
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="row.status === 'active'" type="success" size="small">
              <el-icon><Check /></el-icon> 正常
            </el-tag>
            <el-tag v-else-if="row.status === 'frozen'" type="danger" size="small">
              <el-icon><Close /></el-icon> 冻结
            </el-tag>
            <el-tag v-else type="info" size="small">不活跃</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column label="风险等级" width="100">
          <template #default="{ row }">
            <el-tag
              v-if="row.riskLevel === 'high'"
              type="danger"
              size="small"
            >
              高
            </el-tag>
            <el-tag
              v-else-if="row.riskLevel === 'medium'"
              type="warning"
              size="small"
            >
              中
            </el-tag>
            <el-tag
              v-else-if="row.riskLevel === 'low'"
              type="success"
              size="small"
            >
              低
            </el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
        
        <el-table-column label="消费统计" width="120">
          <template #default="{ row }">
            <div>订单：{{ row.orderCount || 0 }}</div>
            <div>金额：¥{{ (row.totalConsumption || 0).toFixed(2) }}</div>
          </template>
        </el-table-column>
        
        <el-table-column prop="createTime" label="注册时间" width="180" />
        
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              size="small"
              :icon="View"
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              size="small"
              @click="handleManageTags(row)"
            >
              标签
            </el-button>
            <el-button
              v-if="row.status === 'active'"
              type="danger"
              size="small"
              @click="handleStatusChange(row)"
            >
              冻结
            </el-button>
            <el-button
              v-else
              type="success"
              size="small"
              @click="handleStatusChange(row)"
            >
              解封
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.current"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handlePageSizeChange"
        />
      </div>
    </el-card>

    <!-- 标签管理弹窗 -->
    <el-dialog
      v-model="tagDialogVisible"
      title="用户标签管理"
      width="500px"
    >
      <el-form>
        <el-form-item label="用户标签">
          <el-checkbox-group v-model="selectedTagIds">
            <el-checkbox
              v-for="tag in allTags"
              :key="tag.id"
              :label="tag.id"
              :style="{ color: tag.color }"
            >
              {{ tag.name }}
            </el-checkbox>
          </el-checkbox-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="tagFormVisible = true">
          <el-icon><Plus /></el-icon> 新建标签
        </el-button>
        <el-button @click="tagDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveTags">确定</el-button>
      </template>
    </el-dialog>

    <!-- 新建标签弹窗 -->
    <el-dialog
      v-model="tagFormVisible"
      title="新建标签"
      width="400px"
    >
      <el-form>
        <el-form-item label="标签名称" required>
          <el-input v-model="newTagForm.name" placeholder="请输入标签名称" />
        </el-form-item>
        <el-form-item label="标签颜色" required>
          <el-color-picker v-model="newTagForm.color" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="tagFormVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSaveNewTag">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.user-management {
  padding: 0;
}

.search-card {
  margin-top: 20px;
}

.search-form {
  margin-bottom: 0;
}

.date-separator {
  margin: 0 8px;
  color: #909399;
}

.table-card {
  margin-top: 20px;
}

.batch-actions {
  margin-bottom: 16px;
  padding-bottom: 16px;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  align-items: center;
  gap: 12px;
}

.selected-info {
  color: #909399;
  font-size: 14px;
  margin-right: 8px;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
