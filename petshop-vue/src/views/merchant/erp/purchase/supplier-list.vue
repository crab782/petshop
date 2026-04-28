<script setup lang="ts">
import { ref, onMounted } from 'vue'
import {
  ElCard, ElTable, ElTableColumn, ElTag, ElButton, ElInput, ElSelect, ElOption,
  ElDialog, ElForm, ElFormItem, ElRate, ElMessage, ElMessageBox, ElPagination,
  Descriptions, DescriptionsItem, Empty
} from 'element-plus'
import { Search, Plus, Edit, Delete, View, Star } from '@element-plus/icons-vue'
import { usePagination } from '@/composables/usePagination'
import { useForm } from '@/composables/useForm'

interface Supplier {
  id: number
  name: string
  contactPerson: string
  phone: string
  email?: string
  address?: string
  level: 'A' | 'B' | 'C' | 'D'
  rating: number
  status: 'active' | 'inactive'
  bankAccount?: string
  bankName?: string
  taxNumber?: string
  remark?: string
  createdAt?: string
}

interface SupplierForm {
  name: string
  contactPerson: string
  phone: string
  email: string
  address: string
  level: 'A' | 'B' | 'C' | 'D'
  bankAccount: string
  bankName: string
  taxNumber: string
  remark: string
}

const suppliers = ref<Supplier[]>([])
const dialogVisible = ref(false)
const detailVisible = ref(false)
const currentSupplier = ref<Supplier | null>(null)
const searchKeyword = ref('')
const searchLevel = ref<string>('')
const searchStatus = ref<string>('')

const { page, pageSize, total, setPage, setTotal } = usePagination(1, 10)

const initialFormData: SupplierForm = {
  name: '',
  contactPerson: '',
  phone: '',
  email: '',
  address: '',
  level: 'B',
  bankAccount: '',
  bankName: '',
  taxNumber: '',
  remark: ''
}

const { formData, errors, setFieldValue, validate, handleSubmit, reset } = useForm<SupplierForm>(initialFormData)

const isEdit = ref(false)

const loadSuppliers = async () => {
  suppliers.value = [
    { id: 1, name: '宠物食品有限公司', contactPerson: '张三', phone: '13800138001', email: 'zhangsan@petfood.com', address: '北京市朝阳区', level: 'A', rating: 4.8, status: 'active', bankAccount: '6222001234567890123', bankName: '工商银行', taxNumber: '91110000MA001234XY', remark: '优质供应商', createdAt: '2023-01-15' },
    { id: 2, name: '宠物用品批发商', contactPerson: '李四', phone: '13800138002', email: 'lisi@petsupplies.com', address: '上海市浦东新区', level: 'B', rating: 4.5, status: 'active', bankAccount: '6222001234567890124', bankName: '建设银行', taxNumber: '91310000MA001234XZ', remark: '合作良好', createdAt: '2023-02-20' },
    { id: 3, name: '宠物玩具供应商', contactPerson: '王五', phone: '13800138003', email: 'wangwu@pettoys.com', address: '广州市天河区', level: 'A', rating: 4.9, status: 'active', bankAccount: '6222001234567890125', bankName: '农业银行', taxNumber: '91440000MA001234X1', remark: '产品质量优秀', createdAt: '2023-03-10' },
    { id: 4, name: '宠物医疗器材公司', contactPerson: '赵六', phone: '13800138004', email: 'zhaoliu@petmed.com', address: '深圳市南山区', level: 'A', rating: 4.7, status: 'active', bankAccount: '6222001234567890126', bankName: '中国银行', taxNumber: '91440300MA001234X2', remark: '专业医疗器材', createdAt: '2023-04-05' },
    { id: 5, name: '宠物服装供应商', contactPerson: '钱七', phone: '13800138005', email: 'qianqi@petclothes.com', address: '杭州市西湖区', level: 'B', rating: 4.3, status: 'active', bankAccount: '6222001234567890127', bankName: '交通银行', taxNumber: '91330000MA001234X3', remark: '款式新颖', createdAt: '2023-05-12' },
    { id: 6, name: '宠物清洁用品商', contactPerson: '孙八', phone: '13800138006', email: 'sunba@petclean.com', address: '成都市武侯区', level: 'C', rating: 4.0, status: 'active', bankAccount: '6222001234567890128', bankName: '邮储银行', taxNumber: '91510000MA001234X4', remark: '价格实惠', createdAt: '2023-06-18' },
    { id: 7, name: '宠物零食供应商', contactPerson: '周九', phone: '13800138007', email: 'zhoujiu@petsnacks.com', address: '武汉市江汉区', level: 'B', rating: 4.4, status: 'active', bankAccount: '6222001234567890129', bankName: '招商银行', taxNumber: '91420000MA001234X5', remark: '零食种类丰富', createdAt: '2023-07-22' },
    { id: 8, name: '宠物粮食供应商', contactPerson: '吴十', phone: '13800138008', email: 'wushi@petgrain.com', address: '西安市雁塔区', level: 'C', rating: 3.9, status: 'inactive', bankAccount: '6222001234567890130', bankName: '民生银行', taxNumber: '91610000MA001234X6', remark: '暂时停止合作', createdAt: '2023-08-30' }
  ]
  setTotal(suppliers.value.length)
}

const filteredSuppliers = ref<Supplier[]>([])

const handleSearch = () => {
  filteredSuppliers.value = suppliers.value.filter(supplier => {
    const matchKeyword = !searchKeyword.value || 
      supplier.name.includes(searchKeyword.value) ||
      supplier.contactPerson.includes(searchKeyword.value) ||
      supplier.phone.includes(searchKeyword.value)
    
    const matchLevel = !searchLevel.value || supplier.level === searchLevel.value
    const matchStatus = !searchStatus.value || supplier.status === searchStatus.value
    
    return matchKeyword && matchLevel && matchStatus
  })
  setTotal(filteredSuppliers.value.length)
  setPage(1)
}

const handleReset = () => {
  searchKeyword.value = ''
  searchLevel.value = ''
  searchStatus.value = ''
  handleSearch()
}

const handleAdd = () => {
  isEdit.value = false
  reset(initialFormData)
  dialogVisible.value = true
}

const handleEdit = (row: Supplier) => {
  isEdit.value = true
  currentSupplier.value = row
  reset({
    name: row.name,
    contactPerson: row.contactPerson,
    phone: row.phone,
    email: row.email || '',
    address: row.address || '',
    level: row.level,
    bankAccount: row.bankAccount || '',
    bankName: row.bankName || '',
    taxNumber: row.taxNumber || '',
    remark: row.remark || ''
  })
  dialogVisible.value = true
}

const handleView = (row: Supplier) => {
  currentSupplier.value = row
  detailVisible.value = true
}

const handleDelete = (row: Supplier) => {
  ElMessageBox.confirm(
    `确定要删除供应商"${row.name}"吗？`,
    '警告',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  ).then(() => {
    const index = suppliers.value.findIndex(s => s.id === row.id)
    if (index !== -1) {
      suppliers.value.splice(index, 1)
      handleSearch()
      ElMessage.success('删除成功')
    }
  }).catch(() => {})
}

const handleSubmitSupplier = async () => {
  const rules: Record<keyof SupplierForm, (value: any) => string | null> = {
    name: (v) => !v ? '请输入供应商名称' : v.length > 100 ? '供应商名称不能超过 100 个字符' : null,
    contactPerson: (v) => !v ? '请输入联系人' : v.length > 50 ? '联系人不能超过 50 个字符' : null,
    phone: (v) => !v ? '请输入联系电话' : !/^1[3-9]\d{9}$/.test(v) ? '手机号格式不正确' : null,
    email: (v) => !v ? null : !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) ? '邮箱格式不正确' : null,
    address: (v) => !v ? '请输入地址' : v.length > 255 ? '地址不能超过 255 个字符' : null,
    level: (v) => !v ? '请选择等级' : null,
    bankAccount: (v) => null,
    bankName: (v) => null,
    taxNumber: (v) => null,
    remark: (v) => null
  }

  if (!validate(rules)) {
    return
  }

  await handleSubmit(async (data) => {
    if (isEdit.value && currentSupplier.value) {
      Object.assign(currentSupplier.value, data)
      ElMessage.success('更新成功')
    } else {
      const newSupplier: Supplier = {
        id: Date.now(),
        ...data,
        rating: 0,
        status: 'active',
        createdAt: new Date().toISOString().split('T')[0]
      }
      suppliers.value.unshift(newSupplier)
      ElMessage.success('添加成功')
    }
    dialogVisible.value = false
    handleSearch()
  })
}

const handleRateSupplier = (row: Supplier) => {
  ElMessageBox.prompt('请输入评价内容', '供应商评价', {
    confirmButtonText: '提交',
    cancelButtonText: '取消',
    inputPattern: /.{10,500}/,
    inputErrorMessage: '评价内容长度应在 10-500 字之间'
  }).then(({ value }) => {
    ElMessage.success('评价提交成功')
  }).catch(() => {})
}

const getLevelTagType = (level: string) => {
  const types: Record<string, string> = {
    A: 'success',
    B: 'primary',
    C: 'warning',
    D: 'danger'
  }
  return types[level] || 'info'
}

const getStatusTagType = (status: string) => {
  return status === 'active' ? 'success' : 'info'
}

const getStatusLabel = (status: string) => {
  return status === 'active' ? '合作中' : '已停用'
}

const paginatedData = ref<Supplier[]>([])

onMounted(() => {
  loadSuppliers()
  handleSearch()
})

watch([page, pageSize], () => {
  const start = (page.value - 1) * pageSize.value
  const end = start + pageSize.value
  paginatedData.value = filteredSuppliers.value.slice(start, end)
}, { immediate: true })

import { watch } from 'vue'
</script>

<template>
  <div class="supplier-list">
    <el-card shadow="hover">
      <template #header>
        <div class="card-header">
          <span class="card-title">供应商管理</span>
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            添加供应商
          </el-button>
        </div>
      </template>

      <el-form :inline="true" class="search-form">
        <el-form-item label="关键字">
          <el-input
            v-model="searchKeyword"
            placeholder="供应商名称/联系人/电话"
            clearable
            style="width: 220px"
            @keyup.enter="handleSearch"
          >
            <template #prefix>
              <el-icon><Search /></el-icon>
            </template>
          </el-input>
        </el-form-item>
        <el-form-item label="等级">
          <el-select v-model="searchLevel" placeholder="全部等级" clearable style="width: 120px">
            <el-option label="A 级" value="A" />
            <el-option label="B 级" value="B" />
            <el-option label="C 级" value="C" />
            <el-option label="D 级" value="D" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchStatus" placeholder="全部状态" clearable style="width: 120px">
            <el-option label="合作中" value="active" />
            <el-option label="已停用" value="inactive" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="paginatedData" v-loading="!suppliers.length" style="width: 100%">
        <el-table-column prop="name" label="供应商名称" min-width="180" show-overflow-tooltip />
        <el-table-column prop="contactPerson" label="联系人" width="100" />
        <el-table-column prop="phone" label="电话" width="120" />
        <el-table-column label="等级" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelTagType(row.level)" size="small">
              {{ row.level }}级
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="评分" width="120">
          <template #default="{ row }">
            <el-rate v-model="row.rating" disabled show-score text-color="#ff9900" />
          </template>
        </el-table-column>
        <el-table-column label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="getStatusTagType(row.status)" size="small">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button type="primary" link :icon="View" @click="handleView(row)">
              详情
            </el-button>
            <el-button type="primary" link :icon="Edit" @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="success" link :icon="Star" @click="handleRateSupplier(row)">
              评价
            </el-button>
            <el-button type="danger" link :icon="Delete" @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-pagination
        v-model:current-page="page"
        v-model:page-size="pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        class="pagination"
      />
    </el-card>

    <el-dialog v-model="dialogVisible" :title="isEdit ? '编辑供应商' : '添加供应商'" width="700px">
      <el-form :model="formData" label-width="120px">
        <el-form-item label="供应商名称" required>
          <el-input v-model="formData.name" placeholder="请输入供应商名称" />
          <div v-if="errors.name" class="error-text">{{ errors.name }}</div>
        </el-form-item>
        <el-form-item label="联系人" required>
          <el-input v-model="formData.contactPerson" placeholder="请输入联系人姓名" />
          <div v-if="errors.contactPerson" class="error-text">{{ errors.contactPerson }}</div>
        </el-form-item>
        <el-form-item label="联系电话" required>
          <el-input v-model="formData.phone" placeholder="请输入联系电话" />
          <div v-if="errors.phone" class="error-text">{{ errors.phone }}</div>
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="formData.email" placeholder="请输入邮箱地址" />
          <div v-if="errors.email" class="error-text">{{ errors.email }}</div>
        </el-form-item>
        <el-form-item label="地址" required>
          <el-input v-model="formData.address" placeholder="请输入详细地址" type="textarea" :rows="2" />
          <div v-if="errors.address" class="error-text">{{ errors.address }}</div>
        </el-form-item>
        <el-form-item label="合作等级" required>
          <el-select v-model="formData.level" placeholder="请选择等级" style="width: 100%">
            <el-option label="A 级" value="A" />
            <el-option label="B 级" value="B" />
            <el-option label="C 级" value="C" />
            <el-option label="D 级" value="D" />
          </el-select>
        </el-form-item>
        <el-form-item label="开户银行">
          <el-input v-model="formData.bankName" placeholder="请输入开户银行" />
        </el-form-item>
        <el-form-item label="银行账号">
          <el-input v-model="formData.bankAccount" placeholder="请输入银行账号" />
        </el-form-item>
        <el-form-item label="税号">
          <el-input v-model="formData.taxNumber" placeholder="请输入税号" />
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="formData.remark" placeholder="请输入备注信息" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmitSupplier">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailVisible" title="供应商详情" width="800px">
      <el-descriptions v-if="currentSupplier" :column="2" border>
        <el-descriptions-item label="供应商名称">{{ currentSupplier.name }}</el-descriptions-item>
        <el-descriptions-item label="联系人">{{ currentSupplier.contactPerson }}</el-descriptions-item>
        <el-descriptions-item label="联系电话">{{ currentSupplier.phone }}</el-descriptions-item>
        <el-descriptions-item label="邮箱">{{ currentSupplier.email || '-' }}</el-descriptions-item>
        <el-descriptions-item label="地址">{{ currentSupplier.address || '-' }}</el-descriptions-item>
        <el-descriptions-item label="合作等级">
          <el-tag :type="getLevelTagType(currentSupplier.level)" size="small">
            {{ currentSupplier.level }}级
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="评分">
          <el-rate v-model="currentSupplier.rating" disabled show-score text-color="#ff9900" />
        </el-descriptions-item>
        <el-descriptions-item label="状态">
          <el-tag :type="getStatusTagType(currentSupplier.status)" size="small">
            {{ getStatusLabel(currentSupplier.status) }}
          </el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="开户银行">{{ currentSupplier.bankName || '-' }}</el-descriptions-item>
        <el-descriptions-item label="银行账号">{{ currentSupplier.bankAccount || '-' }}</el-descriptions-item>
        <el-descriptions-item label="税号">{{ currentSupplier.taxNumber || '-' }}</el-descriptions-item>
        <el-descriptions-item label="注册时间">{{ currentSupplier.createdAt || '-' }}</el-descriptions-item>
        <el-descriptions-item label="备注" :span="2">{{ currentSupplier.remark || '-' }}</el-descriptions-item>
      </el-descriptions>
      <template #footer>
        <el-button @click="detailVisible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.supplier-list {
  padding: 0;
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

.search-form {
  margin-bottom: 16px;
}

.pagination {
  margin-top: 16px;
  justify-content: flex-end;
}

.error-text {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
}
</style>
