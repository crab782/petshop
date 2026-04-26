<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, Plus, Edit, Delete, Refresh } from '@element-plus/icons-vue'
import type {
  ApprovalProcess,
  ApprovalProcessNode,
  ApprovalProcessQuery,
  CreateApprovalProcessData,
  Staff
} from '@/api/oa'
import {
  getApprovalProcesses,
  getApprovalProcessById,
  createApprovalProcess,
  updateApprovalProcess,
  deleteApprovalProcess,
  getStaffList
} from '@/api/oa'

const router = useRouter()

// 加载状态
const loading = ref(false)
const dialogVisible = ref(false)
const dialogTitle = ref('新增流程')
const formRef = ref()

// 流程列表数据
const processList = ref<ApprovalProcess[]>([])
const total = ref(0)

// 查询参数
const queryParams = reactive<ApprovalProcessQuery>({
  page: 1,
  pageSize: 10,
  keyword: undefined,
  status: undefined
})

// 状态选项
const statusOptions = [
  { value: 'active', label: '启用中', type: 'success' },
  { value: 'inactive', label: '已禁用', type: 'info' }
]

// 表单数据
const formData = ref<CreateApprovalProcessData>({
  name: '',
  description: '',
  type: '',
  status: 'active',
  nodes: []
})

// 表单验证规则
const rules = {
  name: [
    { required: true, message: '请输入流程名称', trigger: 'blur' },
    { min: 2, max: 100, message: '长度在 2 到 100 个字符', trigger: 'blur' }
  ],
  type: [
    { required: true, message: '请选择流程类型', trigger: 'change' }
  ]
}

// 流程类型选项
const typeOptions = [
  { value: 'leave', label: '请假审批' },
  { value: 'expense', label: '费用报销' },
  { value: 'purchase', label: '采购申请' },
  { value: 'contract', label: '合同审批' },
  { value: 'other', label: '其他' }
]

// 员工列表
const staffList = ref<Staff[]>([])

// 获取流程列表
const getProcessList = async () => {
  loading.value = true
  try {
    const res = await getApprovalProcesses(queryParams)
    processList.value = res.list || []
    total.value = res.total || 0
  } catch (error) {
    console.error('获取流程列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 获取员工列表
const getStaffListData = async () => {
  try {
    const res = await getStaffList()
    staffList.value = res || []
  } catch (error) {
    console.error('获取员工列表失败:', error)
  }
}

// 重置查询
const resetQuery = () => {
  queryParams.page = 1
  queryParams.keyword = undefined
  queryParams.status = undefined
  getProcessList()
}

// 分页变化
const handlePageChange = (page: number) => {
  queryParams.page = page
  getProcessList()
}

// 每页条数变化
const handlePageSizeChange = (pageSize: number) => {
  queryParams.page = 1
  queryParams.pageSize = pageSize
  getProcessList()
}

// 打开新增对话框
const handleAdd = () => {
  dialogTitle.value = '新增流程'
  formData.value = {
    name: '',
    description: '',
    type: '',
    status: 'active',
    nodes: [{ order: 1, nodeName: '审批节点 1', approverId: 0 }]
  }
  dialogVisible.value = true
}

// 打开编辑对话框
const handleEdit = async (row: ApprovalProcess) => {
  dialogTitle.value = '编辑流程'
  try {
    const data = await getApprovalProcessById(row.id)
    formData.value = {
      name: data.name,
      description: data.description || '',
      type: data.type,
      status: data.status,
      nodes: data.nodes || []
    }
    dialogVisible.value = true
  } catch (error) {
    console.error('获取流程详情失败:', error)
  }
}

// 删除流程
const handleDelete = async (row: ApprovalProcess) => {
  try {
    await ElMessageBox.confirm('确定要删除该流程吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning'
    })
    
    await deleteApprovalProcess(row.id)
    ElMessage.success('删除成功')
    getProcessList()
  } catch (error: any) {
    if (error !== 'cancel') {
      console.error('删除流程失败:', error)
    }
  }
}

// 添加节点
const addNode = () => {
  const order = formData.value.nodes.length + 1
  formData.value.nodes.push({
    order,
    approverId: 0,
    nodeName: `审批节点 ${order}`
  })
}

// 删除节点
const removeNode = (index: number) => {
  if (formData.value.nodes.length <= 1) {
    ElMessage.warning('至少保留一个节点')
    return
  }
  formData.value.nodes.splice(index, 1)
  // 重新排序
  formData.value.nodes.forEach((node, idx) => {
    node.order = idx + 1
    node.nodeName = `审批节点 ${idx + 1}`
  })
}

// 提交表单
const submitForm = async (formEl: any) => {
  if (!formEl) return
  
  await formEl.validate(async (valid: boolean) => {
    if (!valid) return
    
    if (formData.value.nodes.length === 0) {
      ElMessage.warning('请至少添加一个审批节点')
      return
    }
    
    try {
      if (formData.value.id) {
        await updateApprovalProcess(formData.value.id, formData.value)
        ElMessage.success('更新成功')
      } else {
        await createApprovalProcess(formData.value)
        ElMessage.success('创建成功')
      }
      dialogVisible.value = false
      getProcessList()
    } catch (error) {
      console.error('提交流程失败:', error)
    }
  })
}

// 格式化日期
const formatDate = (date: string) => {
  return new Date(date).toLocaleString('zh-CN')
}

onMounted(() => {
  getProcessList()
  getStaffListData()
})
</script>

<template>
  <div class="approval-process">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>审批流程配置</h2>
          <el-button type="primary" :icon="Plus" @click="handleAdd">
            新增流程
          </el-button>
        </div>
      </template>

      <!-- 筛选条件 -->
      <el-form :model="queryParams" inline>
        <el-form-item label="关键字">
          <el-input
            v-model="queryParams.keyword"
            placeholder="搜索流程名称"
            style="width: 200px"
            clearable
            @keyup.enter="getProcessList"
          />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable style="width: 120px">
            <el-option
              v-for="option in statusOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :icon="Search" @click="getProcessList">
            查询
          </el-button>
          <el-button :icon="Refresh" @click="resetQuery">
            重置
          </el-button>
        </el-form-item>
      </el-form>

      <!-- 流程列表表格 -->
      <el-table :data="processList" v-loading="loading" border stripe>
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="name" label="流程名称" min-width="150" />
        <el-table-column prop="type" label="类型" width="120">
          <template #default="{ row }">
            <span>{{ typeOptions.find(opt => opt.value === row.type)?.label || row.type }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="nodeCount" label="节点数" width="80" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="statusOptions.find(opt => opt.value === row.status)?.type">
              {{ statusOptions.find(opt => opt.value === row.status)?.label || row.status }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" width="160">
          <template #default="{ row }">
            {{ formatDate(row.createdAt) }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="180" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" :icon="Edit" @click="handleEdit(row)">
              编辑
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

    <!-- 新增/编辑对话框 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="700px"
      :close-on-click-modal="false"
    >
      <el-form ref="formRef" :model="formData" :rules="rules" label-width="120px">
        <el-form-item label="流程名称" prop="name">
          <el-input
            v-model="formData.name"
            placeholder="请输入流程名称"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="流程类型" prop="type">
          <el-select v-model="formData.type" placeholder="请选择流程类型" style="width: 100%">
            <el-option
              v-for="option in typeOptions"
              :key="option.value"
              :label="option.label"
              :value="option.value"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="流程描述" prop="description">
          <el-input
            v-model="formData.description"
            type="textarea"
            :rows="3"
            placeholder="请输入流程描述（选填）"
            maxlength="500"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="状态" prop="status">
          <el-switch
            v-model="formData.status"
            active-value="active"
            inactive-value="inactive"
            active-text="启用"
            inactive-text="禁用"
          />
        </el-form-item>

        <el-form-item label="审批节点配置">
          <div class="nodes-container">
            <div v-for="(node, index) in formData.nodes" :key="index" class="node-item">
              <span class="node-label">{{ node.nodeName }}</span>
              <el-select
                v-model="node.approverId"
                placeholder="请选择审批人"
                style="width: 200px"
              >
                <el-option
                  v-for="staff in staffList"
                  :key="staff.id"
                  :label="staff.name"
                  :value="staff.id"
                />
              </el-select>
              <el-input
                v-model="node.nodeName"
                placeholder="节点名称"
                style="width: 150px"
              />
              <el-button
                link
                type="danger"
                :icon="Delete"
                @click="removeNode(index)"
              />
            </div>
            <el-button type="primary" plain :icon="Plus" @click="addNode" style="margin-top: 10px">
              添加节点
            </el-button>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm(formRef)">
          确定
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<style scoped>
.approval-process {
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

.nodes-container {
  width: 100%;
}

.node-item {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 10px;
  padding: 10px;
  background-color: #f5f7fa;
  border-radius: 4px;
}

.node-label {
  min-width: 100px;
  font-weight: bold;
  color: #606266;
}
</style>
