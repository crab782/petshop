<script setup lang="ts">
import { ref, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import {
  ElCard,
  ElRow,
  ElCol,
  ElTable,
  ElTableColumn,
  ElButton,
  ElTag,
  ElInput,
  ElMessage,
  ElPagination,
  ElSelect,
  ElOption,
  ElDialog,
  ElForm,
  ElFormItem,
  ElAvatar,
  ElIcon,
  ElEmpty,
  ElDrawer
} from 'element-plus'
import {
  Search,
  Refresh,
  User,
  Edit,
  View,
  TrendCharts,
  Calendar,
  ShoppingBag,
  Star
} from '@element-plus/icons-vue'
import {
  getMembers,
  updateMember,
  getMemberLevels,
  type Member,
  type MemberLevel,
  type MemberListParams
} from '@/api/crm'
import { usePagination } from '@/composables/usePagination'
import dayjs from 'dayjs'

const router = useRouter()

const members = ref<Member[]>([])
const loading = ref(false)
const levels = ref<MemberLevel[]>([])
const dialogVisible = ref(false)
const drawerVisible = ref(false)
const currentMember = ref<Member | null>(null)
const submitting = ref(false)

const { page, pageSize, total, setTotal, setPage, setPageSize } = usePagination(1, 10)

const queryParams = ref<MemberListParams>({
  page: 1,
  pageSize: 10,
  keyword: '',
  levelId: undefined,
  status: ''
})

const formRef = ref()
const formData = ref<Partial<Member>>({
  levelId: undefined,
  remark: '',
  status: 'active'
})

const levelMap = computed(() => {
  const map: Record<number, MemberLevel> = {}
  levels.value.forEach(level => {
    map[level.id] = level
  })
  return map
})

const statusMap: Record<string, { text: string; type: 'success' | 'warning' | 'danger' }> = {
  active: { text: '活跃', type: 'success' },
  inactive: { text: '不活跃', type: 'warning' },
  frozen: { text: '冻结', type: 'danger' }
}

const fetchLevels = async () => {
  try {
    const res = await getMemberLevels()
    levels.value = res || []
  } catch (error) {
    console.error('获取会员等级失败:', error)
  }
}

const fetchMembers = async () => {
  loading.value = true
  try {
    const res = await getMembers(queryParams.value)
    members.value = res.data || []
    setTotal(res.total || 0)
  } catch (error) {
    console.error('获取会员列表失败:', error)
    ElMessage.error('获取会员列表失败，请稍后重试')
    members.value = []
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  queryParams.value.page = 1
  setPage(1)
  fetchMembers()
}

const handleReset = () => {
  queryParams.value = {
    page: 1,
    pageSize: 10,
    keyword: '',
    levelId: undefined,
    status: ''
  }
  setPage(1)
  fetchMembers()
}

const handlePageChange = (newPage: number) => {
  queryParams.value.page = newPage
  setPage(newPage)
  fetchMembers()
}

const handleSizeChange = (newSize: number) => {
  queryParams.value.pageSize = newSize
  setPageSize(newSize)
  queryParams.value.page = 1
  setPage(1)
  fetchMembers()
}

const handleEdit = (member: Member) => {
  currentMember.value = member
  formData.value = {
    levelId: member.levelId,
    remark: member.remark,
    status: member.status
  }
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!formRef.value || !currentMember.value) return
  
  try {
    await formRef.value.validate()
    submitting.value = true
    await updateMember(currentMember.value.id, formData.value)
    ElMessage.success('更新成功')
    dialogVisible.value = false
    fetchMembers()
  } catch (error: any) {
    if (error !== false) {
      console.error('更新失败:', error)
      ElMessage.error('更新失败，请稍后重试')
    }
  } finally {
    submitting.value = false
  }
}

const handleViewDetail = (member: Member) => {
  router.push(`/merchant/crm/members/detail/${member.id}`)
}

const handleViewPoints = (member: Member) => {
  router.push(`/merchant/crm/points?memberId=${member.id}`)
}

const formatDate = (date: string) => {
  return dayjs(date).format('YYYY-MM-DD')
}

const getLevelColor = (levelName?: string): string => {
  if (!levelName) return '#909399'
  const colors: Record<string, string> = {
    '普通会员': '#909399',
    '白银会员': '#C0C4CC',
    '黄金会员': '#E6A23C',
    '铂金会员': '#409EFF',
    '钻石会员': '#67C23A'
  }
  return colors[levelName] || '#909399'
}

onMounted(() => {
  fetchLevels()
  fetchMembers()
})
</script>

<template>
  <div class="crm-members">
    <el-card shadow="hover" class="table-card">
      <template #header>
        <div class="card-header">
          <span class="card-title">会员管理</span>
          <div class="header-actions">
            <el-button type="primary" :icon="Refresh" @click="fetchMembers">刷新</el-button>
          </div>
        </div>
      </template>

      <div class="search-form">
        <el-row :gutter="16" align="middle">
          <el-col :span="6">
            <el-input
              v-model="queryParams.keyword"
              placeholder="搜索会员名称/手机号"
              clearable
              @keyup.enter="handleSearch"
            >
              <template #prefix>
                <el-icon><Search /></el-icon>
              </template>
            </el-input>
          </el-col>
          <el-col :span="5">
            <el-select v-model="queryParams.levelId" placeholder="选择会员等级" clearable>
              <el-option
                v-for="level in levels"
                :key="level.id"
                :label="level.name"
                :value="level.id"
              />
            </el-select>
          </el-col>
          <el-col :span="5">
            <el-select v-model="queryParams.status" placeholder="选择状态" clearable>
              <el-option label="活跃" value="active" />
              <el-option label="不活跃" value="inactive" />
              <el-option label="冻结" value="frozen" />
            </el-select>
          </el-col>
          <el-col :span="8">
            <el-button type="primary" :icon="Search" @click="handleSearch">搜索</el-button>
            <el-button :icon="Refresh" @click="handleReset">重置</el-button>
          </el-col>
        </el-row>
      </div>

      <el-table :data="members" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="会员 ID" width="90" />
        <el-table-column label="会员信息" width="200">
          <template #default="{ row }">
            <div class="user-cell">
              <el-avatar :src="row.avatar" :size="40">
                <el-icon><User /></el-icon>
              </el-avatar>
              <div class="user-info">
                <div class="username">{{ row.username }}</div>
                <div class="phone">{{ row.phone }}</div>
              </div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="levelName" label="会员等级" width="120">
          <template #default="{ row }">
            <el-tag :color="getLevelColor(row.levelName)" size="small">
              {{ row.levelName || '普通会员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="100" align="right">
          <template #default="{ row }">
            <span class="points-text">{{ row.points }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="totalPoints" label="总积分" width="100" align="right">
          <template #default="{ row }">
            <span class="points-text">{{ row.totalPoints }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="consumedAmount" label="消费金额" width="100" align="right">
          <template #default="{ row }">
            <span class="amount-text">¥{{ row.consumedAmount?.toFixed(2) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="80" align="center" />
        <el-table-column prop="lastOrderTime" label="最后消费" width="120">
          <template #default="{ row }">
            {{ row.lastOrderTime ? formatDate(row.lastOrderTime) : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type" size="small">
              {{ statusMap[row.status]?.text }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" size="small" link @click="handleViewDetail(row)">
              <el-icon><View /></el-icon>
              详情
            </el-button>
            <el-button type="primary" size="small" link @click="handleEdit(row)">
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button type="success" size="small" link @click="handleViewPoints(row)">
              <el-icon><TrendCharts /></el-icon>
              积分
            </el-button>
          </template>
        </el-table-column>
        <template #empty>
          <el-empty description="暂无会员数据" />
        </template>
      </el-table>

      <div class="pagination-container" v-if="total > 0">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog v-model="dialogVisible" title="编辑会员" width="600px" destroy-on-close>
      <el-form ref="formRef" :model="formData" label-width="100px">
        <el-form-item label="会员等级">
          <el-select v-model="formData.levelId" placeholder="请选择会员等级" style="width: 100%">
            <el-option
              v-for="level in levels"
              :key="level.id"
              :label="level.name"
              :value="level.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="会员状态">
          <el-select v-model="formData.status" placeholder="请选择状态" style="width: 100%">
            <el-option label="活跃" value="active" />
            <el-option label="不活跃" value="inactive" />
            <el-option label="冻结" value="frozen" />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="formData.remark"
            type="textarea"
            :rows="3"
            placeholder="请输入备注"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          保存
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.crm-members {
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

.search-form {
  margin-bottom: 16px;
  padding: 16px;
  background: #f5f7fa;
  border-radius: 8px;
}

.user-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.username {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.phone {
  font-size: 12px;
  color: #909399;
}

.points-text {
  font-weight: 600;
  color: #e6a23c;
}

.amount-text {
  color: #f56c6c;
  font-weight: 500;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
