<template>
  <div class="audit-api-log">
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="font-bold">API 审计日志</span>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </div>
      </template>

      <el-form :model="queryParams" :inline="true" class="mb-4">
        <el-form-item label="请求 URL">
          <el-input v-model="queryParams.requestUrl" placeholder="请输入 URL" clearable />
        </el-form-item>
        <el-form-item label="请求方法">
          <el-select v-model="queryParams.requestMethod" placeholder="请选择" clearable>
            <el-option label="GET" value="GET" />
            <el-option label="POST" value="POST" />
            <el-option label="PUT" value="PUT" />
            <el-option label="DELETE" value="DELETE" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否拦截">
          <el-select v-model="queryParams.isBlocked" placeholder="请选择" clearable>
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="requestId" label="请求 ID" width="200" />
        <el-table-column prop="requestUrl" label="请求 URL" min-width="200" show-overflow-tooltip />
        <el-table-column prop="requestMethod" label="方法" width="80" />
        <el-table-column prop="responseCode" label="状态码" width="80" />
        <el-table-column prop="executionTime" label="耗时 (ms)" width="80" />
        <el-table-column prop="ipAddress" label="IP 地址" width="140" />
        <el-table-column prop="isBlocked" label="拦截" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isBlocked ? 'danger' : 'success'" size="small">
              {{ row.isBlocked ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="requestTime" label="请求时间" width="180" />
      </el-table>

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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Download } from '@element-plus/icons-vue';
import { getApiLogPage, exportApiLog } from '@/api/audit';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const total = ref(0);

const queryParams = reactive({
  requestUrl: '',
  requestMethod: '',
  isBlocked: null as boolean | null,
  pageNum: 1,
  pageSize: 10,
});

const tableData = ref<any[]>([]);

const handleQuery = async () => {
  loading.value = true;
  try {
    const res = await getApiLogPage(queryParams);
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

const resetQuery = () => {
  queryParams.requestUrl = '';
  queryParams.requestMethod = '';
  queryParams.isBlocked = null;
  queryParams.pageNum = 1;
  handleQuery();
};

const handleExport = async () => {
  try {
    const res = await exportApiLog(queryParams);
    if (res.code === 200) {
      ElMessage.success('导出成功');
    }
  } catch (error) {
    ElMessage.error('导出失败');
  }
};

onMounted(() => {
  handleQuery();
});
</script>

<style scoped>
.audit-api-log {
  padding: 20px;
}

.mb-4 { margin-bottom: 1rem; }
.mt-4 { margin-top: 1rem; }
</style>
