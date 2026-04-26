<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { useMemberStore } from '@/stores/member'
import type { Member, MemberLevel } from '@/api/admin/crm'
import { getMemberLevels } from '@/api/admin/crm'
import { Search, Refresh, View, Money, Edit } from '@element-plus/icons-vue'

const memberStore = useMemberStore()

const loading = ref(false)
const members = ref<Member[]>([])
const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const searchQuery = ref('')
const selectedLevel = ref<number | null>(null)
const selectedStatus = ref<string | null>(null)

const levels = ref<MemberLevel[]>([])
const levelDialogVisible = ref(false)
const pointsDialogVisible = ref(false)
const currentMember = ref<Member | null>(null)

const levelForm = ref({
  levelId: 0
})

const pointsForm = ref({
  points: 0,
  type: 'adjust' as 'earn' | 'spend' | 'adjust',
  source: 'manual',
  description: ''
})

const statusMap: Record<string, string> = {
  active: '正常',
  inactive: ' inactive',
  frozen: '冻结'
}

const filteredMembers = ref<Member[]>([])

const handleSearch = () => {
  let result = members.value
  
  if (searchQuery.value) {
    const query = searchQuery.value.toLowerCase()
    result = result.filter(member =>
      member.username.toLowerCase().includes(query) ||
      member.phone.includes(query) ||
      (member.email && member.email.toLowerCase().includes(query))
    )
  }
  
  if (selectedLevel.value) {
    result = result.filter(member => member.levelId === selectedLevel.value)
  }
  
  if (selectedStatus.value) {
    result = result.filter(member => member.status === selectedStatus.value)
  }
  
  filteredMembers.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchQuery.value = ''
  selectedLevel.value = null
  selectedStatus.value = null
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
  handleSearch()
}

const handleViewDetail = (member: Member) => {
  console.log('查看会员详情:', member)
  ElMessage.info('查看会员详情功能开发中')
}

const handleAdjustLevel = (member: Member) => {
  currentMember.value = member
  levelForm.value.levelId = member.levelId
  levelDialogVisible.value = true
}

const handleSubmitLevel = async () => {
  if (!currentMember.value) return
  
  try {
    const { adjustMemberLevel } = await import('@/api/admin/crm')
    await adjustMemberLevel(currentMember.value.id, levelForm.value.levelId)
    ElMessage.success('等级调整成功')
    levelDialogVisible.value = false
    loadMembers()
  } catch (error) {
    ElMessage.error('等级调整失败')
    console.error('Error adjusting level:', error)
  }
}

const handleAdjustPoints = (member: Member) => {
  currentMember.value = member
  pointsForm.value = {
    points: 0,
    type: 'adjust',
    source: 'manual',
    description: ''
  }
  pointsDialogVisible.value = true
}

const handleSubmitPoints = async () => {
  if (!currentMember.value) return
  
  try {
    const { adjustMemberPoints } = await import('@/api/admin/crm')
    await adjustMemberPoints(currentMember.value.id, pointsForm.value)
    ElMessage.success('积分调整成功')
    pointsDialogVisible.value = false
    loadMembers()
  } catch (error) {
    ElMessage.error('积分调整失败')
    console.error('Error adjusting points:', error)
  }
}

const loadLevels = async () => {
  try {
    const response = await getMemberLevels()
    levels.value = response.data || []
  } catch (error) {
    console.error('加载等级列表失败:', error)
  }
}

const loadMembers = async () => {
  loading.value = true
  try {
    const response = await memberStore.getMembers({
      page: pagination.value.current,
      pageSize: pagination.value.pageSize
    })
    members.value = response.data?.data || []
    pagination.value.total = response.data?.total || 0
    handleSearch()
  } catch (error) {
    ElMessage.error('加载会员列表失败')
    console.error('Error loading members:', error)
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadLevels()
  loadMembers()
})
</script>

<template>
  <div class="member-management">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>会员管理</el-breadcrumb-item>
      <el-breadcrumb-item>会员列表</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchQuery"
            placeholder="请输入会员名或手机号"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="会员等级">
          <el-select
            v-model="selectedLevel"
            placeholder="全部等级"
            clearable
            style="width: 150px"
            @change="handleSearch"
          >
            <el-option
              v-for="level in levels"
              :key="level.id"
              :label="level.name"
              :value="level.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="selectedStatus"
            placeholder="全部状态"
            clearable
            style="width: 120px"
            @change="handleSearch"
          >
            <el-option label="正常" value="active" />
            <el-option label="不活跃" value="inactive" />
            <el-option label="冻结" value="frozen" />
          </el-select>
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

    <el-card shadow="hover" class="table-card">
      <el-table
        :data="filteredMembers.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
      >
        <el-table-column prop="id" label="会员 ID" width="80" />
        <el-table-column prop="username" label="会员名" min-width="120" />
        <el-table-column prop="phone" label="手机号" width="130" />
        <el-table-column prop="email" label="邮箱" width="180">
          <template #default="{ row }">
            {{ row.email || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="levelName" label="会员等级" width="120">
          <template #default="{ row }">
            <el-tag type="warning" size="small">
              {{ row.levelName || '普通会员' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="points" label="积分" width="100">
          <template #default="{ row }">
            <el-tag type="success" size="small">
              {{ row.points }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="totalPoints" label="累计积分" width="100" />
        <el-table-column prop="consumedAmount" label="消费金额" width="100">
          <template #default="{ row }">
            ¥{{ row.consumedAmount }}
          </template>
        </el-table-column>
        <el-table-column prop="orderCount" label="订单数" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag
              :type="row.status === 'active' ? 'success' : row.status === 'frozen' ? 'danger' : 'info'"
              size="small"
            >
              {{ statusMap[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="加入时间" width="180" />
        <el-table-column label="操作" width="320" fixed="right">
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
              type="warning"
              size="small"
              :icon="Edit"
              @click="handleAdjustLevel(row)"
            >
              调整等级
            </el-button>
            <el-button
              type="success"
              size="small"
              :icon="Money"
              @click="handleAdjustPoints(row)"
            >
              调整积分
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

    <!-- 调整等级弹窗 -->
    <el-dialog
      v-model="levelDialogVisible"
      title="调整会员等级"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form v-if="currentMember">
        <el-alert
          :title="`当前会员：${currentMember.username}`"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        />
        <el-form-item label="选择等级">
          <el-select v-model="levelForm.levelId" placeholder="请选择会员等级" style="width: 100%">
            <el-option
              v-for="level in levels"
              :key="level.id"
              :label="level.name"
              :value="level.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="levelDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitLevel">确定</el-button>
      </template>
    </el-dialog>

    <!-- 调整积分弹窗 -->
    <el-dialog
      v-model="pointsDialogVisible"
      title="调整会员积分"
      width="500px"
      :close-on-click-modal="false"
    >
      <el-form v-if="currentMember">
        <el-alert
          :title="`当前会员：${currentMember.username} (当前积分：${currentMember.points})`"
          type="info"
          :closable="false"
          style="margin-bottom: 20px"
        />
        <el-form-item label="操作类型">
          <el-radio-group v-model="pointsForm.type">
            <el-radio value="earn">增加积分</el-radio>
            <el-radio value="spend">扣除积分</el-radio>
            <el-radio value="adjust">手动调整</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="积分数量">
          <el-input-number
            v-model="pointsForm.points"
            :min="0"
            :step="10"
            style="width: 100%"
            placeholder="请输入积分数量"
          />
        </el-form-item>
        <el-form-item label="调整原因">
          <el-input
            v-model="pointsForm.source"
            placeholder="请输入调整原因，如：活动奖励、人工补偿等"
          />
        </el-form-item>
        <el-form-item label="备注说明">
          <el-input
            v-model="pointsForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入备注说明"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="pointsDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitPoints">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.member-management {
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
</style>
