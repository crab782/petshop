<template>
  <div class="audit-login-log">
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="font-bold">登录行为审计</span>
          <el-button type="success" @click="handleExport">
            <el-icon><Download /></el-icon>
            导出
          </el-button>
        </div>
      </template>

      <!-- 搜索表单 -->
      <el-form :model="queryParams" :inline="true" class="mb-4">
        <el-form-item label="用户名">
          <el-input v-model="queryParams.username" placeholder="请输入用户名" clearable />
        </el-form-item>
        <el-form-item label="用户类型">
          <el-select v-model="queryParams.userType" placeholder="请选择" clearable>
            <el-option label="用户" value="USER" />
            <el-option label="商家" value="MERCHANT" />
            <el-option label="管理员" value="ADMIN" />
          </el-select>
        </el-form-item>
        <el-form-item label="登录结果">
          <el-select v-model="queryParams.loginResult" placeholder="请选择" clearable>
            <el-option label="成功" value="success" />
            <el-option label="失败" value="failure" />
          </el-select>
        </el-form-item>
        <el-form-item label="是否异常">
          <el-select v-model="queryParams.isAbnormal" placeholder="请选择" clearable>
            <el-option label="是" :value="true" />
            <el-option label="否" :value="false" />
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
        <el-table-column prop="username" label="用户名" width="120" />
        <el-table-column prop="userType" label="用户类型" width="100" />
        <el-table-column prop="loginIp" label="登录 IP" width="140" />
        <el-table-column prop="loginLocation" label="登录地点" width="120" />
        <el-table-column prop="deviceType" label="设备类型" width="80" />
        <el-table-column prop="loginResult" label="结果" width="80">
          <template #default="{ row }">
            <el-tag :type="row.loginResult === 'success' ? 'success' : 'danger'" size="small">
              {{ row.loginResult === 'success' ? '成功' : '失败' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="isAbnormal" label="异常" width="80">
          <template #default="{ row }">
            <el-tag :type="row.isAbnormal ? 'danger' : 'info'" size="small">
              {{ row.isAbnormal ? '是' : '否' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="loginTime" label="登录时间" width="180" />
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { Download } from '@element-plus/icons-vue';
import { getLoginLogPage, exportLoginLog } from '@/api/audit';
import { ElMessage } from 'element-plus';

const loading = ref(false);
const total = ref(0);

const queryParams = reactive({
  username: '',
  userType: '',
  loginResult: '',
  isAbnormal: null as boolean | null,
  pageNum: 1,
  pageSize: 10,
});

const tableData = ref<any[]>([]);

const handleQuery = async () => {
  loading.value = true;
  try {
    const res = await getLoginLogPage(queryParams);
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
  queryParams.username = '';
  queryParams.userType = '';
  queryParams.loginResult = '';
  queryParams.isAbnormal = null;
  queryParams.pageNum = 1;
  handleQuery();
};

const handleExport = async () => {
  try {
    const res = await exportLoginLog(queryParams);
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
.audit-login-log {
  padding: 20px;
}

.mb-4 {
  margin-bottom: 1rem;
}

.mt-4 {
  margin-top: 1rem;
}
</style>
