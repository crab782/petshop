<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Search, RefreshCw } from 'lucide-vue-next'
import {
  adminGetAdoptionPets,
  adminCreateAdoptionPet,
  adminUpdateAdoptionPet,
  adminDeleteAdoptionPet,
  adminUpdateAdoptionPetStatus,
} from '@/api/adoption'
import type { AdoptionPet } from '@/api/adoption'

defineOptions({ name: 'AdminAdoptionPets' })

const loading = ref(false)
const submitting = ref(false)
const petList = ref<AdoptionPet[]>([])
const total = ref(0)
const currentPage = ref(1)
const pageSize = ref(10)
const dialogVisible = ref(false)
const editingId = ref<number | null>(null)

const filters = reactive({
  keyword: '',
  type: '',
  status: '',
})

const form = reactive({
  name: '',
  type: 'cat' as AdoptionPet['type'],
  breed: '',
  age: 0,
  gender: 'male' as AdoptionPet['gender'],
  image: '',
  imagesText: '',
  description: '',
  adoptionRequirements: '',
  healthStatus: '',
  vaccinationStatus: '',
  sterilized: false,
  location: '',
  contactPhone: '',
  status: 'available' as AdoptionPet['status'],
  personality: '',
  specialNeeds: '',
  story: '',
})

const typeLabels: Record<string, string> = {
  cat: '猫',
  dog: '狗',
  other: '其他',
}

const genderLabels: Record<string, string> = {
  male: '公',
  female: '母',
}

const statusLabels: Record<string, string> = {
  available: '可领养',
  pending: '审核中',
  adopted: '已领养',
  offline: '已下架',
}

const statusTypes: Record<string, 'success' | 'warning' | 'info' | 'danger'> = {
  available: 'success',
  pending: 'warning',
  adopted: 'info',
  offline: 'danger',
}

const fetchPets = async () => {
  loading.value = true
  try {
    const res = await adminGetAdoptionPets({
      keyword: filters.keyword.trim() || undefined,
      type: filters.type || undefined,
      status: filters.status || undefined,
      page: currentPage.value,
      pageSize: pageSize.value,
    })
    petList.value = res?.data || []
    total.value = res?.total || 0
  } catch {
    ElMessage.error('获取领养宠物列表失败')
    petList.value = []
    total.value = 0
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  currentPage.value = 1
  fetchPets()
}

const handlePageChange = (page: number) => {
  currentPage.value = page
  fetchPets()
}

const handleSizeChange = () => {
  currentPage.value = 1
  fetchPets()
}

const resetFilters = () => {
  filters.keyword = ''
  filters.type = ''
  filters.status = ''
  currentPage.value = 1
  fetchPets()
}

const resetForm = () => {
  editingId.value = null
  form.name = ''
  form.type = 'cat'
  form.breed = ''
  form.age = 0
  form.gender = 'male'
  form.image = ''
  form.imagesText = ''
  form.description = ''
  form.adoptionRequirements = ''
  form.healthStatus = ''
  form.vaccinationStatus = ''
  form.sterilized = false
  form.location = ''
  form.contactPhone = ''
  form.status = 'available'
  form.personality = ''
  form.specialNeeds = ''
  form.story = ''
}

const openCreateDialog = () => {
  resetForm()
  dialogVisible.value = true
}

const openEditDialog = (pet: AdoptionPet) => {
  resetForm()
  editingId.value = pet.id
  form.name = pet.name
  form.type = pet.type
  form.breed = pet.breed || ''
  form.age = pet.age || 0
  form.gender = pet.gender || 'male'
  form.image = pet.image || ''
  form.imagesText = (pet.images || []).join('\n')
  form.description = pet.description || ''
  form.adoptionRequirements = pet.adoptionRequirements || ''
  form.healthStatus = pet.healthStatus || ''
  form.vaccinationStatus = pet.vaccinationStatus || ''
  form.sterilized = Boolean(pet.sterilized)
  form.location = pet.location || ''
  form.contactPhone = pet.contactPhone || ''
  form.status = pet.status
  form.personality = pet.personality || ''
  form.specialNeeds = pet.specialNeeds || ''
  form.story = pet.story || ''
  dialogVisible.value = true
}

const handleSubmit = async () => {
  if (!form.name.trim()) {
    ElMessage.warning('请输入宠物名称')
    return
  }
  const images = form.imagesText
    .split(/[\n,]/)
    .map(item => item.trim())
    .filter(Boolean)

  const payload = {
    name: form.name.trim(),
    type: form.type,
    breed: form.breed.trim(),
    age: form.age,
    gender: form.gender,
    image: form.image.trim(),
    images,
    description: form.description.trim(),
    adoptionRequirements: form.adoptionRequirements.trim(),
    healthStatus: form.healthStatus.trim(),
    vaccinationStatus: form.vaccinationStatus.trim(),
    sterilized: form.sterilized,
    location: form.location.trim(),
    contactPhone: form.contactPhone.trim(),
    status: form.status,
    personality: form.personality.trim(),
    specialNeeds: form.specialNeeds.trim(),
    story: form.story.trim(),
  }

  submitting.value = true
  try {
    if (editingId.value) {
      await adminUpdateAdoptionPet(editingId.value, payload)
      ElMessage.success('领养宠物更新成功')
    } else {
      await adminCreateAdoptionPet(payload)
      ElMessage.success('领养宠物创建成功')
    }
    dialogVisible.value = false
    fetchPets()
  } catch {
    ElMessage.error(editingId.value ? '更新领养宠物失败' : '创建领养宠物失败')
  } finally {
    submitting.value = false
  }
}

const handleToggleStatus = async (pet: AdoptionPet) => {
  const nextStatus = pet.status === 'available' ? 'offline' : 'available'
  const actionLabel = nextStatus === 'offline' ? '下架' : '上架'
  try {
    await ElMessageBox.confirm(`确认${actionLabel}“${pet.name}”吗？`, '提示', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: nextStatus === 'offline' ? 'warning' : 'info',
    })
    await adminUpdateAdoptionPetStatus(pet.id, nextStatus)
    ElMessage.success(`${actionLabel}成功`)
    fetchPets()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error(`${actionLabel}失败`)
    }
  }
}

const handleDelete = async (pet: AdoptionPet) => {
  try {
    await ElMessageBox.confirm(`确认删除“${pet.name}”吗？该操作不可恢复。`, '删除确认', {
      confirmButtonText: '删除',
      cancelButtonText: '取消',
      type: 'warning',
    })
    await adminDeleteAdoptionPet(pet.id)
    ElMessage.success('删除成功')
    if (petList.value.length === 1 && currentPage.value > 1) {
      currentPage.value -= 1
    }
    fetchPets()
  } catch (error) {
    if (error !== 'cancel') {
      ElMessage.error('删除失败')
    }
  }
}

onMounted(() => {
  fetchPets()
})
</script>

<template>
  <div class="adoption-pets-page">
    <div class="page-header">
      <div>
        <h1 class="page-title">领养宠物管理</h1>
        <p class="page-subtitle">维护领养宠物资料、上下架状态和领养展示信息</p>
      </div>
      <el-button type="primary" :icon="Plus" @click="openCreateDialog">新增领养宠物</el-button>
    </div>

    <el-card class="filter-card">
      <el-form inline>
        <el-form-item label="关键词">
          <el-input
            v-model="filters.keyword"
            placeholder="名称/品种/描述"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="类型">
          <el-select v-model="filters.type" placeholder="全部类型" clearable style="width: 140px" @change="handleSearch">
            <el-option label="猫" value="cat" />
            <el-option label="狗" value="dog" />
            <el-option label="其他" value="other" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="filters.status" placeholder="全部状态" clearable style="width: 140px" @change="handleSearch">
            <el-option label="可领养" value="available" />
            <el-option label="审核中" value="pending" />
            <el-option label="已领养" value="adopted" />
            <el-option label="已下架" value="offline" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="RefreshCw" @click="resetFilters">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card>
      <el-table v-loading="loading" :data="petList" border>
        <el-table-column label="图片" width="90">
          <template #default="{ row }">
            <el-image
              v-if="row.image"
              :src="row.image"
              fit="cover"
              class="pet-thumb"
              :preview-src-list="[row.image]"
            />
            <span v-else class="empty-text">无</span>
          </template>
        </el-table-column>
        <el-table-column prop="name" label="名称" min-width="120" />
        <el-table-column label="类型" width="80">
          <template #default="{ row }">{{ typeLabels[row.type] || row.type }}</template>
        </el-table-column>
        <el-table-column prop="breed" label="品种" min-width="100" />
        <el-table-column prop="age" label="年龄" width="70">
          <template #default="{ row }">{{ row.age }}岁</template>
        </el-table-column>
        <el-table-column label="性别" width="70">
          <template #default="{ row }">{{ genderLabels[row.gender] || '-' }}</template>
        </el-table-column>
        <el-table-column prop="location" label="位置" min-width="100" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusTypes[row.status] || 'info'">
              {{ statusLabels[row.status] || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="图片数量" width="90">
          <template #default="{ row }">{{ row.images?.length || 0 }}</template>
        </el-table-column>
        <el-table-column label="操作" width="220" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="warning" @click="handleToggleStatus(row)">
              {{ row.status === 'available' ? '下架' : '上架' }}
            </el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pagination-container">
        <el-pagination
          v-model:current-page="currentPage"
          v-model:page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @current-change="handlePageChange"
          @size-change="handleSizeChange"
        />
      </div>
    </el-card>

    <el-dialog
      v-model="dialogVisible"
      :title="editingId ? '编辑领养宠物' : '新增领养宠物'"
      width="760px"
      destroy-on-close
    >
      <el-form :model="form" label-width="100px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="名称" required>
              <el-input v-model="form.name" maxlength="100" placeholder="请输入宠物名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="类型" required>
              <el-select v-model="form.type" style="width: 100%">
                <el-option label="猫" value="cat" />
                <el-option label="狗" value="dog" />
                <el-option label="其他" value="other" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="品种">
              <el-input v-model="form.breed" maxlength="100" placeholder="请输入品种" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性别">
              <el-select v-model="form.gender" style="width: 100%">
                <el-option label="公" value="male" />
                <el-option label="母" value="female" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="年龄">
              <el-input-number v-model="form.age" :min="0" :max="50" style="width: 100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="状态">
              <el-select v-model="form.status" style="width: 100%">
                <el-option label="可领养" value="available" />
                <el-option label="审核中" value="pending" />
                <el-option label="已领养" value="adopted" />
                <el-option label="已下架" value="offline" />
              </el-select>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="位置">
              <el-input v-model="form.location" maxlength="255" placeholder="所在城市或区域" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="联系电话">
              <el-input v-model="form.contactPhone" maxlength="50" placeholder="送养人联系电话" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="主图 URL">
              <el-input v-model="form.image" placeholder="例如 /uploads/adoption/a.png" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="是否绝育">
              <el-switch v-model="form.sterilized" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="图片列表">
              <el-input
                v-model="form.imagesText"
                type="textarea"
                :rows="2"
                placeholder="每行或逗号分隔一个图片 URL"
              />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="描述">
              <el-input v-model="form.description" type="textarea" :rows="2" placeholder="宠物简介" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="领养要求">
              <el-input v-model="form.adoptionRequirements" type="textarea" :rows="2" placeholder="领养条件" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="健康状态">
              <el-input v-model="form.healthStatus" maxlength="255" placeholder="例如 良好" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="疫苗情况">
              <el-input v-model="form.vaccinationStatus" maxlength="255" placeholder="例如 已接种" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="性格特点">
              <el-input v-model="form.personality" maxlength="255" placeholder="例如 亲人、活泼" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="特殊需求">
              <el-input v-model="form.specialNeeds" maxlength="500" placeholder="无则留空" />
            </el-form-item>
          </el-col>
          <el-col :span="24">
            <el-form-item label="宠物故事">
              <el-input v-model="form.story" type="textarea" :rows="2" placeholder="宠物故事或救助背景" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleSubmit">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.adoption-pets-page {
  max-width: 1400px;
  margin: 0 auto;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.page-title {
  margin: 0;
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.page-subtitle {
  margin: 8px 0 0;
  color: #909399;
  font-size: 14px;
}

.filter-card {
  margin-bottom: 20px;
}

.pet-thumb {
  width: 56px;
  height: 56px;
  border-radius: 6px;
}

.empty-text {
  color: #909399;
}

.pagination-container {
  display: flex;
  justify-content: flex-end;
  margin-top: 20px;
}
</style>
