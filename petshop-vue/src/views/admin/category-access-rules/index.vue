<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getCategoryAccessRules,
  deleteCategoryAccessRule,
  toggleCategoryAccessRule
} from '@/api/categoryAccessRule'
import {
  Search,
  Refresh,
  Plus,
  Edit,
  Delete,
  Setting,
  View
} from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

interface CategoryAccessRule {
  id: number
  ruleName: string
  categoryIds: number[]
  categoryNames: string[]
  ruleType: string
  conditionCount: number
  conditionCombination: 'AND' | 'OR'
  enabled: boolean
  createdAt: string
  updatedAt: string
}

const router = useRouter()
const loading = ref(false)
const rulesList = ref<CategoryAccessRule[]>([])
const searchKeyword = ref('')
const selectedCategory = ref('')
const selectedRuleType = ref('')
const selectedStatus = ref('')
const total = ref(0)
const page = ref(1)
const pageSize = ref(10)

const ruleTypeMap: Record<string, string> = {
  QUALIFICATION: '资质类型',
  CERTIFICATION: '认证状态',
  BUSINESS_YEARS: '经营年限',
  CREDIT_SCORE: '信用评分',
  SERVICE_COUNT: '服务数量',
  SALES_AMOUNT: '销售金额'
}

const statusMap: Record<string, any> = {
  true: { type: 'success', text: '启用' },
  false: { type: 'info', text: '禁用' }
}

const loadRulesList = async () => {
  loading.value = true
  try {
    const params: any = {
      page: page.value,
      pageSize: pageSize.value,
      keyword: searchKeyword.value || undefined,
      categoryId: selectedCategory.value || undefined,
      ruleType: selectedRuleType.value || undefined,
      enabled: selectedStatus.value !== '' ? selectedStatus.value === 'true' : undefined
    }
    
    const data = await getCategoryAccessRules(params)
    rulesList.value = data.records || []
    total.value = data.total || 0
  } catch (error: any) {
    ElMessage.error(error.message || '加载规则列表失败')
    console.error('Error loading rules list:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  page.value = 1
  loadRulesList()
}

const handleReset = () => {
  searchKeyword.value = ''
  selectedCategory.value = ''
  selectedRuleType.value = ''
  selectedStatus.value = ''
  page.value = 1
  loadRulesList()
}

const handleAdd = () => {
  router.push({ path: '/admin/category-access-rules/edit' })
}

const handleEdit = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: row.id } })
}

const handleView = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/detail', query: { id: row.id } })
}

const handleConfigConditions = (row: CategoryAccessRule) => {
  router.push({ path: '/admin/category-access-rules/edit', query: { id: row.id, tab: 'conditions' } })
}

const handleValidate = () => {
  router.push({ path: '/admin/category-access-rules/validate' })
}

const handleDelete = (row: CategoryAccessRule) => {
  ElMessageBox.confirm(
    `确定要删除规则"${row.ruleName}"吗？此操作不可恢复！`,
    '删除确认',
    {
      confirmButtonText: '确定删除',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      await deleteCategoryAccessRule(row.id)
      ElMessage.success('删除成功')
      loadRulesList()
    } catch (error: any) {
      ElMessage.error(error.message || '删除失败，请重试')
      console.error('Error deleting rule:', error)
    }
  }).catch(() => {})
}

const handleToggleEnabled = async (row: CategoryAccessRule) => {
  try {
    await toggleCategoryAccessRule(row.id)
    row.enabled = !row.enabled
    ElMessage.success(row.enabled ? '启用成功' : '禁用成功')
  } catch (error: any) {
    ElMessage.error(error.message || '操作失败，请重试')
    console.error('Error toggling rule:', error)
  }
}

const handleSizeChange = (size: number) => {
  pageSize.value = size
  loadRulesList()
}

const handleCurrentChange = (currentPage: number) => {
  page.value = currentPage
  loadRulesList()
}

onMounted(() => {
  loadRulesList()
})
</script>

<template>
  <div class="category-access-rules-container">
    <div class="page-header">
      <h2 class="page-title">类目准入规则管理</h2>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>
          新建规则
        </el-button>
        <el-button type="success" @click="handleValidate">
          <el-icon><View /></el-icon>
          资质校验
        </el-button>
      </div>
    </div>

    <el-card shadow="hover" class="filter-card">
      <el-form inline>
        <el-form-item label="关键字搜索">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入规则名称"
            clearable
            style="width: 200px"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="规则类型">
          <el-select
            v-model="selectedRuleType"
            placeholder="请选择规则类型"
            clearable
            style="width: 150px"
          >
            <el-option
              v-for="(label, value) in ruleTypeMap"
              :key="value"
              :label="label"
              :value="value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select
            v-model="selectedStatus"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="启用" value="true" />
            <el-option label="禁用" value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">
            <el-icon><Search /></el-icon>
            搜索
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>
            重置
          </el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card shadow="hover" class="table-card">
      <el-table
        v-loading="loading"
        :data="rulesList"
        border
        style="width: 100%"
      >
        <el-table-column prop="id" label="规则 ID" width="80" />
        <el-table-column prop="ruleName" label="规则名称" min-width="180" />
        <el-table-column prop="categoryNames" label="适用类目" min-width="200">
          <template #default="{ row }">
            <el-tag
              v-for="(name, index) in row.categoryNames"
              :key="index"
              size="small"
              style="margin-right: 5px; margin-bottom: 5px"
            >
              {{ name }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ruleType" label="规则类型" width="120">
          <template #default="{ row }">
            {{ ruleTypeMap[row.ruleType] || row.ruleType }}
          </template>
        </el-table-column>
        <el-table-column prop="conditionCount" label="条件数量" width="100" align="center" />
        <el-table-column prop="conditionCombination" label="组合方式" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="row.conditionCombination === 'AND' ? 'primary' : 'warning'" size="small">
              {{ row.conditionCombination }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="enabled" label="状态" width="100" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.enabled"
              :active-value="true"
              :inactive-value="false"
              @change="handleToggleEnabled(row)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              @click="handleEdit(row)"
            >
              <el-icon><Edit /></el-icon>
              编辑
            </el-button>
            <el-button
              type="primary"
              link
              @click="handleConfigConditions(row)"
            >
              <el-icon><Setting /></el-icon>
              配置条件
            </el-button>
            <el-button
              type="danger"
              link
              @click="handleDelete(row)"
            >
              <el-icon><Delete /></el-icon>
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="page"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
  </div>
</template>

<style scoped>
.category-access-rules-container {
  padding: 0;
}

.page-header {
  margin-bottom: 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.page-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.header-actions {
  display: flex;
  gap: 12px;
}

.filter-card {
  margin-bottom: 16px;
}

.table-card {
  background: #fff;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
