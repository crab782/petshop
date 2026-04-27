<template>
  <div class="audit-security-alert">
    <el-card shadow="hover">
      <template #header>
        <span class="font-bold">安全告警管理</span>
      </template>

      <el-form :model="queryParams" :inline="true" class="mb-4">
        <el-form-item label="告警类型">
          <el-select v-model="queryParams.alertType" placeholder="请选择" clearable>
            <el-option label="异地登录" value="ABNORMAL_LOCATION" />
            <el-option label="频繁请求" value="FREQUENT_REQUEST" />
            <el-option label="异常操作" value="ABNORMAL_OPERATION" />
          </el-select>
        </el-form-item>
        <el-form-item label="告警级别">
          <el-select v-model="queryParams.alertLevel" placeholder="请选择" clearable>
            <el-option label="低" value="LOW" />
            <el-option label="中" value="MEDIUM" />
            <el-option label="高" value="HIGH" />
            <el-option label="严重" value="CRITICAL" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.status" placeholder="请选择" clearable>
            <el-option label="待处理" value="PENDING" />
            <el-option label="处理中" value="PROCESSING" />
            <el-option label="已解决" value="RESOLVED" />
            <el-option label="已忽略" value="IGNORED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="alertType" label="类型" width="140" />
        <el-table-column prop="alertLevel" label="级别" width="80">
          <template #default="{ row }">
            <el-tag :type="getLevelType(row.alertLevel)" size="small">{{ row.alertLevel }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="alertTitle" label="标题" min-width="200" />
        <el-table-column prop="status" label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)" size="small">{{ row.status }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="时间" width="180" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleDetail(row)">详情</el-button>
            <el-button type="success" size="small" @click="handleProcess(row)" v-if="row.status === 'PENDING'">
              处理
            </el-button>
            <el-button type="info" size="small" @click="handleIgnore(row)" v-if="row.status === 'PENDING'">
              忽略
            </el-button>
          </template>
        </el-table-column>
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
import { getSecurityAlertPage, handleSecurityAlert, ignoreSecurityAlert } from '@/api/audit';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const total = ref(0);

const queryParams = reactive({
  alertType: '',
  alertLevel: '',
  status: '',
  pageNum: 1,
  pageSize: 10,
});

const tableData = ref<any[]>([]);

const handleQuery = async () => {
  loading.value = true;
  try {
    const res = await getSecurityAlertPage(queryParams);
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
  queryParams.alertType = '';
  queryParams.alertLevel = '';
  queryParams.status = '';
  queryParams.pageNum = 1;
  handleQuery();
};

const getLevelType = (level: string) => {
  const map: Record<string, any> = { LOW: 'info', MEDIUM: 'warning', HIGH: 'danger', CRITICAL: 'danger' };
  return map[level] || 'info';
};

const getStatusType = (status: string) => {
  const map: Record<string, any> = { PENDING: 'warning', PROCESSING: 'primary', RESOLVED: 'success', IGNORED: 'info' };
  return map[status] || 'info';
};

const handleDetail = (row: any) => {
  ElMessageBox.alert(row.alertContent || '暂无详情', '告警详情', { confirmButtonText: '确定' });
};

const handleProcess = async (row: any) => {
  try {
    const result = await ElMessageBox.prompt('请输入处理结果', '处理告警', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    });
    await handleSecurityAlert(row.id, result.value);
    ElMessage.success('处理成功');
    handleQuery();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('处理失败');
  }
};

const handleIgnore = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要忽略此告警吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await ignoreSecurityAlert(row.id);
    ElMessage.success('忽略成功');
    handleQuery();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('忽略失败');
  }
};

onMounted(() => {
  handleQuery();
});
</script>

<style scoped>
.audit-security-alert { padding: 20px; }
.mb-4 { margin-bottom: 1rem; }
.mt-4 { margin-top: 1rem; }
</style>
