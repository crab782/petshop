<template>
  <div class="pet-identity-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">宠物身份备案</h2>
      <el-button type="primary" @click="handleCreate">
        <el-icon><Plus /></el-icon>
        录入宠物身份
      </el-button>
    </div>

    <!-- 搜索筛选区域 -->
    <el-card class="search-card">
      <el-form :model="searchForm" :inline="true" label-width="80px">
        <el-form-item label="宠物名称">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入宠物名称"
            clearable
            style="width: 200px"
          />
        </el-form-item>
        <el-form-item label="宠物类型">
          <el-select v-model="searchForm.type" placeholder="请选择类型" clearable style="width: 150px">
            <el-option label="猫" value="猫" />
            <el-option label="狗" value="狗" />
            <el-option label="其他" value="其他" />
          </el-select>
        </el-form-item>
        <el-form-item label="性别">
          <el-select v-model="searchForm.gender" placeholder="请选择性别" clearable style="width: 120px">
            <el-option label="雄性" value="male" />
            <el-option label="雌性" value="female" />
          </el-select>
        </el-form-item>
        <el-form-item label="健康状态">
          <el-select v-model="searchForm.healthStatus" placeholder="请选择状态" clearable style="width: 120px">
            <el-option label="健康" value="healthy" />
            <el-option label="患病" value="sick" />
            <el-option label="康复中" value="recovering" />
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

    <!-- 宠物列表表格 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="petList"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="avatar" label="头像" width="80" align="center">
          <template #default="{ row }">
            <el-image
              v-if="row.avatar"
              :src="row.avatar"
              :preview-src-list="[row.avatar]"
              style="width: 50px; height: 50px; border-radius: 50%"
              fit="cover"
            />
            <el-icon v-else size="40" color="#dcdfe6">
              <Avatar />
            </el-icon>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="宠物名称" width="120" />
        <el-table-column prop="type" label="类型" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="getTypeTag(row.type)">{{ row.type }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="breed" label="品种" width="120" />
        <el-table-column prop="age" label="年龄" width="80" align="center">
          <template #default="{ row }">
            {{ row.age }}岁
          </template>
        </el-table-column>
        <el-table-column prop="gender" label="性别" width="80" align="center">
          <template #default="{ row }">
            <el-tag :type="row.gender === 'male' ? 'blue' : 'pink'" effect="plain">
              {{ row.gender === 'male' ? '公' : '母' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="color" label="颜色" width="100" />
        <el-table-column prop="weight" label="体重" width="80" align="center">
          <template #default="{ row }">
            {{ row.weight }}kg
          </template>
        </el-table-column>
        <el-table-column prop="healthStatus" label="健康状态" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="getHealthStatusTag(row.healthStatus)">
              {{ getHealthStatusText(row.healthStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="chipCode" label="芯片编码" width="150" />
        <el-table-column label="操作" fixed="right" width="280">
          <template #default="{ row }">
            <el-button
              type="primary"
              link
              @click="handleViewDetail(row)"
            >
              详情
            </el-button>
            <el-button
              type="primary"
              link
              @click="handleEdit(row)"
            >
              编辑
            </el-button>
            <el-button
              type="success"
              link
              @click="handleGenerateArchive(row)"
            >
              生成档案
            </el-button>
            <el-button
              type="danger"
              link
              @click="handleDelete(row)"
            >
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50, 100]"
          :total="pagination.total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, Refresh, Avatar } from '@element-plus/icons-vue'
import {
  getPetIdentityList,
  deletePetIdentity,
  generateArchive
} from '@/api/compliance/pet-identity'

// 路由实例
const router = useRouter()

// 加载状态
const loading = ref(false)

// 搜索表单数据
const searchForm = reactive({
  name: '',
  type: '',
  gender: '',
  healthStatus: ''
})

// 分页数据
const pagination = reactive({
  page: 1,
  pageSize: 10,
  total: 0
})

// 宠物列表数据
const petList = ref<any[]>([])

/**
 * 获取宠物类型标签颜色
 */
const getTypeTag = (type: string) => {
  const typeMap: Record<string, string> = {
    '猫': '',
    '狗': 'warning',
    '其他': 'info'
  }
  return typeMap[type] || ''
}

/**
 * 获取健康状态标签颜色
 */
const getHealthStatusTag = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': 'success',
    'sick': 'danger',
    'recovering': 'warning'
  }
  return statusMap[status] || ''
}

/**
 * 获取健康状态文本
 */
const getHealthStatusText = (status: string) => {
  const statusMap: Record<string, string> = {
    'healthy': '健康',
    'sick': '患病',
    'recovering': '康复中'
  }
  return statusMap[status] || status
}

/**
 * 加载宠物列表数据
 */
const loadPetList = async () => {
  loading.value = true
  try {
    const params = {
      ...searchForm,
      page: pagination.page,
      pageSize: pagination.pageSize
    }
    const res = await getPetIdentityList(params)
    if (res.code === 0) {
      petList.value = res.data?.list || []
      pagination.total = res.data?.total || 0
    } else {
      ElMessage.error(res.message || '获取宠物列表失败')
    }
  } catch (error) {
    console.error('获取宠物列表失败:', error)
    ElMessage.error('获取宠物列表失败')
  } finally {
    loading.value = false
  }
}

/**
 * 搜索操作
 */
const handleSearch = () => {
  pagination.page = 1
  loadPetList()
}

/**
 * 重置操作
 */
const handleReset = () => {
  searchForm.name = ''
  searchForm.type = ''
  searchForm.gender = ''
  searchForm.healthStatus = ''
  handleSearch()
}

/**
 * 分页大小改变
 */
const handleSizeChange = () => {
  pagination.page = 1
  loadPetList()
}

/**
 * 页码改变
 */
const handlePageChange = () => {
  loadPetList()
}

/**
 * 创建宠物身份
 */
const handleCreate = () => {
  router.push('/compliance/pet-identity/create')
}

/**
 * 查看详情
 */
const handleViewDetail = (row: any) => {
  router.push(`/compliance/pet-identity/detail?id=${row.id}`)
}

/**
 * 编辑宠物身份
 */
const handleEdit = (row: any) => {
  router.push(`/compliance/pet-identity/create?id=${row.id}`)
}

/**
 * 生成电子档案
 */
const handleGenerateArchive = async (row: any) => {
  try {
    const res = await generateArchive(row.id)
    if (res.code === 0) {
      ElMessage.success('档案生成成功')
      // 跳转到档案查看页面
      router.push(`/compliance/pet-identity/archive?id=${row.id}`)
    } else {
      ElMessage.error(res.message || '档案生成失败')
    }
  } catch (error) {
    console.error('档案生成失败:', error)
    ElMessage.error('档案生成失败')
  }
}

/**
 * 删除宠物身份
 */
const handleDelete = (row: any) => {
  ElMessageBox.confirm(
    `确定要删除宠物"${row.name}"的身份信息吗？此操作不可恢复。`,
    '删除确认',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    }
  ).then(async () => {
    try {
      const res = await deletePetIdentity(row.id)
      if (res.code === 0) {
        ElMessage.success('删除成功')
        loadPetList()
      } else {
        ElMessage.error(res.message || '删除失败')
      }
    } catch (error) {
      console.error('删除失败:', error)
      ElMessage.error('删除失败')
    }
  }).catch(() => {
    // 用户取消
  })
}

// 组件挂载时加载数据
onMounted(() => {
  loadPetList()
})
</script>

<style scoped lang="scss">
.pet-identity-container {
  padding: 20px;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      margin: 0;
      font-size: 24px;
      font-weight: 600;
      color: #303133;
    }
  }

  .search-card {
    margin-bottom: 20px;
  }

  .table-card {
    .pagination-container {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
}
</style>
