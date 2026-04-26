<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Download, Delete, Key } from '@element-plus/icons-vue'
import type { Material, MaterialQuery, MaterialListResponse } from '@/api/oa'
import { getMaterials, deleteMaterial, updateMaterialPermission } from '@/api/oa'

const router = useRouter()

// 加载状态
const loading = ref(false)

// 资料列表数据
const materialList = ref<Material[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive<MaterialQuery>({
  page: 1,
  pageSize: 10,
  category: undefined,
  keyword: undefined
})

// 分类选项
const categoryOptions = [
  { value: 'document', label: '文档' },
  { value: 'image', label: '图片' },
  { value: 'video', label: '视频' },
  { value: 'audio', label: '音频' },
  { value: 'other', label: '其他' }
]

// 权限选项
const permissionOptions = [
  { value: 'public', label: '公开', type: 'success' },
  { value: 'internal', label: '内部', type: 'primary' },
  { value: 'private', label: '私有', type: 'warning' }
]

// 获取资料列表
const getMaterialList = async () => {
  loading.value = true
  try {
    const res = await getMaterials(queryParams)
    materialList.value = res.list
    total.value = res.total
  } catch (error) {
    console.error('获取资料列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.category = undefined
  queryParams.keyword = undefined
  getMaterialList()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getMaterialList()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getMaterialList()
}

// 查看详情
const viewDetail = (row: Material) => {
  router.push(`/merchant/oa/materials/detail?id=${row.id}`)
}

// 下载资料
const handleDownload = async (row: Material) => {
  try {
    await downloadMaterial(row.id)
    ElMessage.success('下载成功')
    getMaterialList()
  } catch (error) {
    console.error('下载失败:', error)
  }
}

// 删除资料
const handleDelete = async (row: Material) => {
  try {
    await ElMessageBox.confirm('确定要删除该资料吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteMaterial(row.id)
    ElMessage.success('删除成功')
    getMaterialList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除资料失败:', error)
    }
  }
}

// 权限设置
const handlePermissionChange = async (row: Material, permission: string) => {
  try {
    await updateMaterialPermission(row.id, permission)
    ElMessage.success('权限更新成功')
    row.permission = permission as any
  } catch (error) {
    console.error('更新权限失败:', error)
  }
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

// 格式化文件大小
const formatFileSize = (bytes: number) => {
  if (bytes === 0) return '0 B'
  const k = 1024
  const sizes = ['B', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i]
}

onMounted(() => {
  getMaterialList()
})
</script>

<template>
  <div class="oa-materials">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>资料管理</h2>
          <el-button type="primary" :icon="Plus" @click="$router.push('/merchant/oa/materials/upload')">
            上传资料
          </el-button>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="资料分类">
          <el-select v-model="queryParams.category" placeholder="请选择" clearable style="width: 150px">
            <el-option
              v-for="option in categoryOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索资料标题"
            style="width: 200px"
            clearable
            @keyup.enter="getMaterialList"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getMaterialList">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 资料列表表格 -->
      <el-table :data="materialList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="title" label="标题" min-width="200" show-overflow-tooltip />
        <el-table-column prop="category" label="分类" width="100">
          <template #default="{ row }">
            <span>{{ categoryOptions.find(opt => opt.value === row.category)?.label || row.category }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="fileSize" label="文件大小" width="100">
          <template #default="{ row }">
            {{ formatFileSize(row.fileSize) }}
          </template>
        </el-table-column>
        <el-table-column prop="permission" label="权限" width="100">
          <template #default="{ row }">
            <el-select
              v-model="row.permission"
              size="small"
              :teleported="true"
              @change="handlePermissionChange(row, $event)"
            >
              <el-option
                v-for="option in permissionOptions"
                :key="option.value"
                :label="option.label"
                :value="option.value"
              />
            </el-select>
          </template>
        </el-table-column>
        <el-table-column prop="uploaderName" label="上传人" width="120" />
        <el-table-column prop="downloadCount" label="下载次数" width="100" />
        <el-table-column prop="createdAt" label="上传时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Download" @click="handleDownload(row)">
              下载
            </el-button>
            <el-button link type="primary" :icon="Key" @click="handlePermissionChange(row, row.permission)">
              权限
            </el-button>
            <el-button link type="danger" :icon="Delete" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.page"
        v-model:page-size="queryParams.pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handlePageSizeChange"
        @current-change="handlePageChange"
        style="margin-top: 20px; justify-content: flex-end"
      />
    </el-card>
  </div>
</template>

<style scoped>
.oa-materials {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.card-header h2 {
  margin: 0;
  font-size: 20px;
  color: #303133;
}
</style>
