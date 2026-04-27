<template>
  <div class="audit-operation-log">
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="font-bold">操作日志</span>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="queryParams" :inline="true" class="mb-4">
        <el-form-item label="操作人员">
          <el-input v-model="queryParams.operatorName" placeholder="请输入操作人员" clearable />
        </el-form-item>
        <el-form-item label="操作模块">
          <el-select v-model="queryParams.operationModule" placeholder="请选择" clearable>
            <el-option label="用户管理" value="USER" />
            <el-option label="商家管理" value="MERCHANT" />
            <el-option label="商品管理" value="PRODUCT" />
            <el-option label="服务管理" value="SERVICE" />
            <el-option label="订单管理" value="ORDER" />
          </el-select>
        </el-form-item>
        <el-form-item label="操作类型">
          <el-select v-model="queryParams.operationType" placeholder="请选择" clearable>
            <el-option label="创建" value="CREATE" />
            <el-option label="修改" value="UPDATE" />
            <el-option label="删除" value="DELETE" />
            <el-option label="查询" value="QUERY" />
            <el-option label="导出" value="EXPORT" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable>
            <el-option label="成功" value="success" />
            <el-option label="失败" value="failure" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <!-- 表格 -->
      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="operatorName" label="操作人员" width="120" />
        <el-table-column prop="operationModule" label="模块" width="120" />
        <el-table-column prop="operationType" label="类型" width="100" />
        <el-table-column prop="operationDescription" label="描述" min-width="200" show-overflow-tooltip />
        <el-table-column prop="ipAddress" label="IP 地址" width="140" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            <el-tag :type="row.status === 'success' ? 'success' : 'danger'" size="small">
              {{ row.status === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="executionTime" label="耗时 (ms)" width="80" />
        <el-table-column prop="createdAt" label="操作时间" width="180" />
        <el-table-column label="操作" width="100">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleDetail(row)">
              详情
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <el-pagination
        v-model:current-page="queryParams.pageNum"
        v-model:page-size="queryParams.pageSize"
        :total="total"
        :page-sizes="[10, 20, 50, 100]"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleQuery"
        @current-change="handleQuery"
        class="mt-4"
      />
    </el-card>

    <!-- 详情对话框 -->
    <el-dialog v-model="detailVisible" title="操作日志详情" width="800px">
      <el-descriptions :column="2" border v-if="currentRow">
        <el-descriptions-item label="操作人员">{{ currentRow.operatorName }}</el-descriptions-item>
        <el-descriptions-item label="操作模块">{{ currentRow.operationModule }}</el-descriptions-item>
        <el-descriptions-item label="操作类型">{{ currentRow.operationType }}</el-descriptions-item>
        <el-descriptions-item label="请求 URL">{{ currentRow.requestUrl }}</el-descriptions-item>
        <el-descriptions-item label="请求方法">{{ currentRow.requestMethod }}</el-descriptions-item>
        <el-descriptions-item label="IP 地址">{{ currentRow.ipAddress }}</el-descriptions-item>
        <el-descriptions-item label="状态">{{ currentRow.status }}</el-descriptions-item>
        <el-descriptions-item label="耗时">{{ currentRow.executionTime }}ms</el-descriptions-item>
        <el-descriptions-item label="操作描述" :span="2">{{ currentRow.operationDescription }}</el-descriptions-item>
        <el-descriptions-item label="请求参数" :span="2">
          <el-input
            v-model="currentRow.requestParams"
            type="textarea"
            :rows="4"
            readonly
          />
        </el-descriptions-item>
      </el-descriptions>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Download } from '@element-plus/icons-vue';
import { getOperationLogPage, exportOperationLog } from '@/api/audit';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const detailVisible = ref(false);
const total = ref(0);
const currentRow = ref<any>(null);

const queryParams = reactive({
  operatorName: '',
  operationModule: '',
  operationType: '',
  status: '',
  pageNum: 1,
  pageSize: 10,
});

const tableData = ref<any[]>([]);

// 查询
const handleQuery = async () => {
  loading.value = true;
  try {
    const res = await getOperationLogPage(queryParams);
    if (res.code === 200) {
      tableData.value = res.data.records || [];
      total.value = res.data.total || 0;
    }
  } catch (error) {
    ElMessage.error('查询失败');
  } finally {
    loading.value = false;
  }
};

// 重置查询
const resetQuery = () => {
  queryParams.operatorName = '';
  queryParams.operationModule = '';
  queryParams.operationType = '';
  queryParams.status = '';
  queryParams.pageNum = 1;
  handleQuery();
};

// 导出
const handleExport = async () => {
  try {
    const res = await exportOperationLog(queryParams);
    if (res.code === 200) {
      ElMessage.success('导出成功');
    }
  } catch (error) {
    ElMessage.error('导出失败');
  }
};

// 查看详情
const handleDetail = (row: any) => {
  currentRow.value = row;
  detailVisible.value = true;
};

onMounted(() => {
  handleQuery();
});
</script>

<style scoped>
.audit-operation-log {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mt-4 {
  margin-top: 1rem;
}
</style>
