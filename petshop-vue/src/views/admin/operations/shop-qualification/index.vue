<script setup lang="ts">
defineOptions({
  name: 'ShopQualification'
})

import { ref, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import {
  getShopQualifications,
  getShopQualification,
  createQualification,
  updateQualification,
  deleteQualification,
  batchDeleteQualifications,
  getExpiredQualifications,
  updateQualificationStatus,
  type ShopQualification
} from '@/api/platform-operations'
import { Search, Refresh, Plus, Edit, Delete, View, Download, Warning } from '@element-plus/icons-vue'

const loading = ref(false)
const searchKeyword = ref('')
const statusFilter = ref('')
const qualificationTypeFilter = ref('')
const showExpiredOnly = ref(false)
const qualifications = ref<ShopQualification[]>([])
const filteredQualifications = ref<ShopQualification[]>([])
const dialogVisible = ref(false)
const detailDialogVisible = ref(false)
const editMode = ref(false)
const selectedQualification = ref<ShopQualification | null>(null)
const selectedIds = ref<number[]>([])
const imagePreviewUrl = ref('')
const imagePreviewVisible = ref(false)

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 0
})

const form = ref({
  shopId: 0,
  shopName: '',
  merchantId: 0,
  merchantName: '',
  qualificationType: '',
  qualificationName: '',
  certificateNumber: '',
  images: [] as string[],
  validFrom: '',
  validTo: ''
})

const statusMap: Record<string, { label: string; type: string }> = {
  pending: { label: '待审核', type: 'warning' },
  approved: { label: '已通过', type: 'success' },
  rejected: { label: '已拒绝', type: 'danger' },
  expired: { label: '已过期', type: 'info' }
}

const qualificationTypeOptions = [
  { value: 'business_license', label: '营业执照' },
  { value: 'food_license', label: '食品经营许可证' },
  { value: 'animal_license', label: '动物防疫合格证' },
  { value: 'fire_safety', label: '消防安全合格证' },
  { value: 'environmental', label: '环保许可证' },
  { value: 'other', label: '其他' }
]

const rules = {
  shopId: [{ required: true, message: '请选择店铺', trigger: 'change' }],
  qualificationType: [{ required: true, message: '请选择资质类型', trigger: 'change' }],
  qualificationName: [{ required: true, message: '请输入资质名称', trigger: 'blur' }],
  certificateNumber: [{ required: true, message: '请输入证书编号', trigger: 'blur' }],
  validFrom: [{ required: true, message: '请选择有效期开始日期', trigger: 'change' }],
  validTo: [{ required: true, message: '请选择有效期结束日期', trigger: 'change' }]
}

const fetchQualifications = async () => {
  loading.value = true
  try {
    const params: any = {
      page: pagination.value.current,
      size: pagination.value.pageSize
    }
    if (statusFilter.value) params.status = statusFilter.value
    if (qualificationTypeFilter.value) params.qualificationType = qualificationTypeFilter.value

    let data: ShopQualification[]
    if (showExpiredOnly.value) {
      data = await getExpiredQualifications()
    } else {
      data = await getShopQualifications(params)
    }
    
    qualifications.value = data
    pagination.value.total = data.length
    handleSearch()
  } catch (error) {
    ElMessage.error('获取资质列表失败')
    console.error('Error fetching qualifications:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  let result = qualifications.value
  if (searchKeyword.value) {
    const keyword = searchKeyword.value.toLowerCase()
    result = result.filter(q =>
      q.shopName.toLowerCase().includes(keyword) ||
      q.qualificationName.toLowerCase().includes(keyword) ||
      q.certificateNumber.toLowerCase().includes(keyword) ||
      q.merchantName.toLowerCase().includes(keyword)
    )
  }
  if (statusFilter.value && !showExpiredOnly.value) {
    result = result.filter(q => q.status === statusFilter.value)
  }
  if (qualificationTypeFilter.value) {
    result = result.filter(q => q.qualificationType === qualificationTypeFilter.value)
  }
  filteredQualifications.value = result
  pagination.value.total = result.length
  pagination.value.current = 1
}

const handleReset = () => {
  searchKeyword.value = ''
  statusFilter.value = ''
  qualificationTypeFilter.value = ''
  showExpiredOnly.value = false
  handleSearch()
}

const handlePageChange = (page: number) => {
  pagination.value.current = page
}

const handlePageSizeChange = (size: number) => {
  pagination.value.pageSize = size
  pagination.value.current = 1
}

const handleSelectionChange = (selection: ShopQualification[]) => {
  selectedIds.value = selection.map(item => item.id)
}

const handleViewDetail = async (row: ShopQualification) => {
  try {
    const data = await getShopQualification(row.id)
    selectedQualification.value = data
    detailDialogVisible.value = true
  } catch (error) {
    ElMessage.error('获取资质详情失败')
  }
}

const handleAdd = () => {
  editMode.value = true
  form.value = {
    shopId: 0,
    shopName: '',
    merchantId: 0,
    merchantName: '',
    qualificationType: '',
    qualificationName: '',
    certificateNumber: '',
    images: [],
    validFrom: '',
    validTo: ''
  }
  dialogVisible.value = true
}

const handleEdit = (row: ShopQualification) => {
  editMode.value = true
  form.value = {
    shopId: row.shopId,
    shopName: row.shopName,
    merchantId: row.merchantId,
    merchantName: row.merchantName,
    qualificationType: row.qualificationType,
    qualificationName: row.qualificationName,
    certificateNumber: row.certificateNumber,
    images: [...row.images],
    validFrom: row.validFrom.split('T')[0],
    validTo: row.validTo.split('T')[0]
  }
  selectedQualification.value = row
  dialogVisible.value = true
}

const handleDelete = async (row: ShopQualification) => {
  try {
    await ElMessageBox.confirm(`确定要删除资质 "${row.qualificationName}" 吗？`, '删除确认', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await deleteQualification(row.id)
    ElMessage.success('删除成功')
    fetchQualifications()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleBatchDelete = async () => {
  if (selectedIds.value.length === 0) {
    ElMessage.warning('请先选择要删除的资质')
    return
  }
  try {
    await ElMessageBox.confirm(`确定要删除选中的 ${selectedIds.value.length} 个资质吗？`, '批量删除', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning'
    })
    await batchDeleteQualifications(selectedIds.value)
    ElMessage.success('批量删除成功')
    selectedIds.value = []
    fetchQualifications()
  } catch (err: unknown) {
    if (err !== 'cancel') {
      ElMessage.error('操作失败')
    }
  }
}

const handleSubmit = async () => {
  try {
    const data = {
      ...form.value,
      validFrom: new Date(form.value.validFrom).toISOString(),
      validTo: new Date(form.value.validTo).toISOString()
    }

    if (editMode.value && selectedQualification.value) {
      await updateQualification(selectedQualification.value.id, data)
      ElMessage.success('更新成功')
    } else {
      await createQualification(data)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    fetchQualifications()
  } catch (error) {
    ElMessage.error('操作失败')
    console.error('Error saving qualification:', error)
  }
}

const handleImageUpload = (file: File) => {
  const reader = new FileReader()
  reader.onload = (e) => {
    if (e.target?.result) {
      form.value.images.push(e.target.result as string)
    }
  }
  reader.readAsDataURL(file)
  return false
}

const handleRemoveImage = (index: number) => {
  form.value.images.splice(index, 1)
}

const handlePreviewImage = (url: string) => {
  imagePreviewUrl.value = url
  imagePreviewVisible.value = true
}

const handleUpdateStatus = async (row: ShopQualification, status: string) => {
  try {
    await updateQualificationStatus(row.id, { status })
    ElMessage.success('状态更新成功')
    fetchQualifications()
  } catch (error) {
    ElMessage.error('操作失败')
  }
}

const handleExportExpired = () => {
  ElMessage.info('导出功能开发中')
}

onMounted(() => {
  fetchQualifications()
})
</script>

<template>
  <div class="shop-qualification-page">
    <el-breadcrumb separator="/">
      <el-breadcrumb-item :to="{ path: '/admin/dashboard' }">首页</el-breadcrumb-item>
      <el-breadcrumb-item>店铺运营</el-breadcrumb-item>
      <el-breadcrumb-item>店铺资质管理</el-breadcrumb-item>
    </el-breadcrumb>

    <el-card shadow="hover" class="search-card">
      <el-form :inline="true" class="search-form">
        <el-form-item label="关键词搜索">
          <el-input
            v-model="searchKeyword"
            placeholder="请输入店铺名称/资质名称/证书编号"
            clearable
            style="width: 250px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="资质状态">
          <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option label="待审核" value="pending" />
            <el-option label="已通过" value="approved" />
            <el-option label="已拒绝" value="rejected" />
            <el-option label="已过期" value="expired" />
          </el-select>
        </el-form-item>
        <el-form-item label="资质类型">
          <el-select v-model="qualificationTypeFilter" placeholder="全部类型" clearable style="width: 150px">
            <el-option label="全部" value="" />
            <el-option
              v-for="opt in qualificationTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-checkbox v-model="showExpiredOnly" label="仅看过期" />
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
      <div class="batch-actions">
        <el-button
          type="primary"
          size="small"
          :icon="Plus"
          @click="handleAdd"
        >
          添加资质
        </el-button>
        <el-button
          type="danger"
          size="small"
          :icon="Delete"
          @click="handleBatchDelete"
          :disabled="selectedIds.length === 0"
        >
          批量删除
        </el-button>
        <el-button
          type="warning"
          size="small"
          :icon="Warning"
          @click="showExpiredOnly = true; fetchQualifications()"
        >
          查看过期资质
        </el-button>
        <el-button
          size="small"
          :icon="Download"
          @click="handleExportExpired"
        >
          导出记录
        </el-button>
      </div>

      <el-table
        :data="filteredQualifications.slice((pagination.current - 1) * pagination.pageSize, pagination.current * pagination.pageSize)"
        v-loading="loading"
        stripe
        style="width: 100%"
        @selection-change="handleSelectionChange"
      >
        <el-table-column type="selection" width="55" />
        <el-table-column prop="id" label="资质 ID" width="80" />
        <el-table-column prop="shopName" label="店铺名称" min-width="150" />
        <el-table-column prop="merchantName" label="商家名称" min-width="120" />
        <el-table-column prop="qualificationType" label="资质类型" width="120">
          <template #default="{ row }">
            {{ qualificationTypeOptions.find(opt => opt.value === row.qualificationType)?.label || row.qualificationType }}
          </template>
        </el-table-column>
        <el-table-column prop="qualificationName" label="资质名称" min-width="150" />
        <el-table-column prop="certificateNumber" label="证书编号" width="150" />
        <el-table-column prop="validTo" label="有效期" width="180">
          <template #default="{ row }">
            {{ row.validFrom.split('T')[0] }} 至 {{ row.validTo.split('T')[0] }}
          </template>
        </el-table-column>
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusMap[row.status]?.type || 'info'" size="small">
              {{ statusMap[row.status]?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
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
              type="success"
              size="small"
              :icon="Edit"
              @click="handleEdit(row)"
              :disabled="row.status === 'expired'"
            >
              编辑
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="success"
              size="small"
              @click="handleUpdateStatus(row, 'approved')"
            >
              通过
            </el-button>
            <el-button
              v-if="row.status === 'pending'"
              type="danger"
              size="small"
              @click="handleUpdateStatus(row, 'rejected')"
            >
              拒绝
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

    <!-- 添加/编辑对话框 -->
    <el-dialog v-model="dialogVisible" :title="editMode && selectedQualification ? '编辑资质' : '添加资质'" width="600px">
      <el-form :model="form" :rules="rules" label-width="120px" ref="formRef">
        <el-form-item label="店铺名称" prop="shopName">
          <el-input v-model="form.shopName" placeholder="请输入店铺名称" />
        </el-form-item>
        <el-form-item label="商家名称" prop="merchantName">
          <el-input v-model="form.merchantName" placeholder="请输入商家名称" />
        </el-form-item>
        <el-form-item label="资质类型" prop="qualificationType">
          <el-select v-model="form.qualificationType" placeholder="请选择资质类型" style="width: 100%">
            <el-option
              v-for="opt in qualificationTypeOptions"
              :key="opt.value"
              :label="opt.label"
              :value="opt.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="资质名称" prop="qualificationName">
          <el-input v-model="form.qualificationName" placeholder="请输入资质名称" />
        </el-form-item>
        <el-form-item label="证书编号" prop="certificateNumber">
          <el-input v-model="form.certificateNumber" placeholder="请输入证书编号" />
        </el-form-item>
        <el-form-item label="有效期开始" prop="validFrom">
          <el-date-picker
            v-model="form.validFrom"
            type="date"
            placeholder="选择开始日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="有效期结束" prop="validTo">
          <el-date-picker
            v-model="form.validTo"
            type="date"
            placeholder="选择结束日期"
            style="width: 100%"
            value-format="YYYY-MM-DD"
          />
        </el-form-item>
        <el-form-item label="资质图片" prop="images">
          <el-upload
            list-type="picture-card"
            :auto-upload="false"
            :on-change="(file) => handleImageUpload(file.raw!)"
            :on-remove="(_, fileList) => form.images = fileList.map(f => f.url as string)"
            :file-list="form.images.map((url, index) => ({ name: `图片${index + 1}`, url }))"
          >
            <el-icon><Plus /></el-icon>
          </el-upload>
        </el-form-item>
      </el-form>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="dialogVisible = false">取消</el-button>
          <el-button type="primary" @click="handleSubmit">确认</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailDialogVisible" title="资质详情" width="600px">
      <div v-if="selectedQualification" class="qualification-detail">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="资质 ID">{{ selectedQualification.id }}</el-descriptions-item>
          <el-descriptions-item label="店铺名称">{{ selectedQualification.shopName }}</el-descriptions-item>
          <el-descriptions-item label="商家名称">{{ selectedQualification.merchantName }}</el-descriptions-item>
          <el-descriptions-item label="资质类型">
            {{ qualificationTypeOptions.find(opt => opt.value === selectedQualification.qualificationType)?.label || selectedQualification.qualificationType }}
          </el-descriptions-item>
          <el-descriptions-item label="资质名称" :span="2">{{ selectedQualification.qualificationName }}</el-descriptions-item>
          <el-descriptions-item label="证书编号" :span="2">{{ selectedQualification.certificateNumber }}</el-descriptions-item>
          <el-descriptions-item label="有效期" :span="2">
            {{ selectedQualification.validFrom.split('T')[0] }} 至 {{ selectedQualification.validTo.split('T')[0] }}
          </el-descriptions-item>
          <el-descriptions-item label="状态" :span="2">
            <el-tag :type="statusMap[selectedQualification.status]?.type || 'info'" size="small">
              {{ statusMap[selectedQualification.status]?.label || selectedQualification.status }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="资质图片" :span="2">
            <div class="image-list">
              <div
                v-for="(img, index) in selectedQualification.images"
                :key="index"
                class="image-item"
                @click="handlePreviewImage(img)"
              >
                <el-image :src="img" fit="cover" class="thumbnail" />
              </div>
            </div>
          </el-descriptions-item>
        </el-descriptions>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="detailDialogVisible = false">关闭</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 图片预览对话框 -->
    <el-dialog v-model="imagePreviewVisible" title="图片预览" width="800px">
      <el-image :src="imagePreviewUrl" fit="contain" style="width: 100%" />
    </el-dialog>
  </div>
</template>

<style scoped>
.shop-qualification-page {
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

.batch-actions {
  margin-bottom: 15px;
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.pagination-wrapper {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

.qualification-detail {
  padding: 10px 0;
}

.image-list {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
}

.image-item {
  width: 100px;
  height: 100px;
  cursor: pointer;
  border-radius: 4px;
  overflow: hidden;
  transition: transform 0.3s;
}

.image-item:hover {
  transform: scale(1.1);
}

.thumbnail {
  width: 100%;
  height: 100%;
}

.dialog-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
