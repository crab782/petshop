<template>
  <div class="workflow-definitions">
    <el-card>
      <template #header>
        <div class="card-header">
          <span>流程定义管理</span>
          <el-button type="primary" @click="showCreateDialog">
            <el-icon><Plus /></el-icon>
            新建流程
          </el-button>
        </div>
      </template>

      <el-form :inline="true" class="search-form">
        <el-form-item label="流程分类">
          <el-select v-model="searchForm.category" placeholder="请选择分类" clearable>
            <el-option label="审批流程" value="approval" />
            <el-option label="业务流程" value="business" />
            <el-option label="管理流程" value="management" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="resetSearch">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" stripe>
        <el-table-column prop="processName" label="流程名称" />
        <el-table-column prop="processKey" label="流程标识" />
        <el-table-column prop="category" label="分类">
          <template #default="{ row }">
            <el-tag v-if="row.category === 'approval'" type="success">审批流程</el-tag>
            <el-tag v-else-if="row.category === 'business'" type="primary">业务流程</el-tag>
            <el-tag v-else-if="row.category === 'management'" type="warning">管理流程</el-tag>
            <el-tag v-else>{{ row.category }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="version" label="版本" width="80" />
        <el-table-column prop="suspended" label="状态" width="100">
          <template #default="{ row }">
            <el-tag v-if="!row.suspended" type="success">已激活</el-tag>
            <el-tag v-else type="danger">已挂起</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" width="180" />
        <el-table-column label="操作" width="280" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="viewDetail(row)">查看</el-button>
            <el-button link type="primary" @click="designProcess(row)">设计</el-button>
            <el-button
              link
              :type="row.suspended ? 'success' : 'warning'"
              @click="toggleStatus(row)"
            >
              {{ row.suspended ? '激活' : '挂起' }}
            </el-button>
            <el-button link type="primary" @click="exportProcess(row)">导出</el-button>
            <el-button link type="danger" @click="deleteProcess(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="createDialogVisible" title="新建流程定义" width="600px">
      <el-form :model="createForm" :rules="createRules" ref="createFormRef" label-width="100px">
        <el-form-item label="流程标识" prop="processKey">
          <el-input v-model="createForm.processKey" placeholder="请输入流程标识" />
        </el-form-item>
        <el-form-item label="流程名称" prop="processName">
          <el-input v-model="createForm.processName" placeholder="请输入流程名称" />
        </el-form-item>
        <el-form-item label="流程分类" prop="category">
          <el-select v-model="createForm.category" placeholder="请选择分类">
            <el-option label="审批流程" value="approval" />
            <el-option label="业务流程" value="business" />
            <el-option label="管理流程" value="management" />
          </el-select>
        </el-form-item>
        <el-form-item label="流程描述">
          <el-input
            v-model="createForm.description"
            type="textarea"
            :rows="3"
            placeholder="请输入流程描述"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="createProcess" :loading="createLoading">
          创建并设计
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { workflowApi, type ProcessDefinitionDTO, type ProcessDefinitionCreateRequest } from '@/api/workflow'

const router = useRouter()

const loading = ref(false)
const tableData = ref<ProcessDefinitionDTO[]>([])

const searchForm = ref({
  category: ''
})

const createDialogVisible = ref(false)
const createLoading = ref(false)
const createFormRef = ref()
const createForm = ref<ProcessDefinitionCreateRequest>({
  processKey: '',
  processName: '',
  category: '',
  description: '',
  bpmnXml: ''
})

const createRules = {
  processKey: [{ required: true, message: '请输入流程标识', trigger: 'blur' }],
  processName: [{ required: true, message: '请输入流程名称', trigger: 'blur' }],
  category: [{ required: true, message: '请选择流程分类', trigger: 'change' }]
}

const loadData = async () => {
  loading.value = true
  try {
    const response = await workflowApi.listProcessDefinitions(searchForm.value.category)
    tableData.value = response.data
  } catch (error: any) {
    ElMessage.error(error.message || '加载数据失败')
  } finally {
    loading.value = false
  }
}

const resetSearch = () => {
  searchForm.value.category = ''
  loadData()
}

const showCreateDialog = () => {
  createForm.value = {
    processKey: '',
    processName: '',
    category: '',
    description: '',
    bpmnXml: ''
  }
  createDialogVisible.value = true
}

const createProcess = async () => {
  await createFormRef.value.validate()
  
  const defaultBpmn = `<?xml version="1.0" encoding="UTF-8"?>
<definitions xmlns="http://www.omg.org/spec/BPMN/20100524/MODEL"
             xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
             xmlns:activiti="http://activiti.org/bpmn"
             targetNamespace="http://petshop.com/workflow">
  <process id="${createForm.value.processKey}" name="${createForm.value.processName}" isExecutable="true">
    <startEvent id="startEvent" name="开始"/>
    <endEvent id="endEvent" name="结束"/>
  </process>
</definitions>`
  
  createForm.value.bpmnXml = defaultBpmn
  
  createLoading.value = true
  try {
    const response = await workflowApi.deployProcess(createForm.value)
    ElMessage.success('创建成功')
    createDialogVisible.value = false
    loadData()
    router.push(`/admin/workflow/designer/${response.data.id}`)
  } catch (error: any) {
    ElMessage.error(error.message || '创建失败')
  } finally {
    createLoading.value = false
  }
}

const viewDetail = (row: ProcessDefinitionDTO) => {
  router.push(`/admin/workflow/definitions/${row.id}`)
}

const designProcess = (row: ProcessDefinitionDTO) => {
  router.push(`/admin/workflow/designer/${row.id}`)
}

const toggleStatus = async (row: ProcessDefinitionDTO) => {
  const action = row.suspended ? '激活' : '挂起'
  try {
    await ElMessageBox.confirm(`确定要${action}该流程定义吗？`, '提示', {
      type: 'warning'
    })
    
    if (row.suspended) {
      await workflowApi.activateProcessDefinition(row.id.toString())
    } else {
      await workflowApi.suspendProcessDefinition(row.id.toString())
    }
    
    ElMessage.success(`${action}成功`)
    loadData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || `${action}失败`)
    }
  }
}

const exportProcess = async (row: ProcessDefinitionDTO) => {
  try {
    const response = await workflowApi.exportProcessDefinition(row.id.toString())
    const blob = new Blob([response.data], { type: 'application/xml' })
    const url = window.URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `${row.processKey}.bpmn20.xml`
    link.click()
    window.URL.revokeObjectURL(url)
    ElMessage.success('导出成功')
  } catch (error: any) {
    ElMessage.error(error.message || '导出失败')
  }
}

const deleteProcess = async (row: ProcessDefinitionDTO) => {
  try {
    await ElMessageBox.confirm('确定要删除该流程定义吗？删除后无法恢复！', '警告', {
      type: 'warning'
    })
    
    await workflowApi.deleteProcessDefinition(row.id.toString())
    ElMessage.success('删除成功')
    loadData()
  } catch (error: any) {
    if (error !== 'cancel') {
      ElMessage.error(error.message || '删除失败')
    }
  }
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.workflow-definitions {
  padding: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.search-form {
  margin-bottom: 20px;
}
</style>
