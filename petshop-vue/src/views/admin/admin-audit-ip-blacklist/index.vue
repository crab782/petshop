<template>
  <div class="audit-ip-blacklist">
    <el-card shadow="hover">
      <template #header>
        <div class="flex justify-between items-center">
          <span class="font-bold">IP 黑名单管理</span>
          <el-button type="primary" @click="handleAdd">
            <el-icon><Plus /></el-icon>
            添加
          </el-button>
        </div>
      </template>

      <el-form :model="queryParams" :inline="true" class="mb-4">
        <el-form-item label="IP 地址">
          <el-input v-model="queryParams.ipAddress" placeholder="请输入 IP" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="queryParams.enabled" placeholder="请选择" clearable>
            <el-option label="启用" :value="true" />
            <el-option label="禁用" :value="false" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table :data="tableData" v-loading="loading" style="width: 100%">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="ipAddress" label="IP 地址" width="140" />
        <el-table-column prop="blockType" label="类型" width="100" />
        <el-table-column prop="blockReason" label="原因" min-width="200" show-overflow-tooltip />
        <el-table-column prop="enabled" label="状态" width="80">
          <template #default="{ row }">
            <el-switch v-model="row.enabled" @change="toggleStatus(row)" />
          </template>
        </el-table-column>
        <el-table-column prop="expireAt" label="过期时间" width="180" />
        <el-table-column prop="hitCount" label="命中次数" width="80" />
        <el-table-column prop="createdAt" label="创建时间" width="180" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleEdit(row)">编辑</el-button>
            <el-button type="danger" size="small" @click="handleDelete(row)">删除</el-button>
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
import { Plus } from '@element-plus/icons-vue';
import { getIpBlacklistPage, toggleIpBlacklist, removeFromIpBlacklist } from '@/api/audit';
import { ElMessage, ElMessageBox } from 'element-plus';

const loading = ref(false);
const total = ref(0);

const queryParams = reactive({
  ipAddress: '',
  enabled: null as boolean | null,
  pageNum: 1,
  pageSize: 10,
});

const tableData = ref<any[]>([]);

const handleQuery = async () => {
  loading.value = true;
  try {
    const res = await getIpBlacklistPage(queryParams);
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
  queryParams.ipAddress = '';
  queryParams.enabled = null;
  queryParams.pageNum = 1;
  handleQuery();
};

const toggleStatus = async (row: any) => {
  try {
    await toggleIpBlacklist(row.id, row.enabled);
    ElMessage.success('操作成功');
  } catch (error) {
    ElMessage.error('操作失败');
    row.enabled = !row.enabled;
  }
};

const handleAdd = () => {
  ElMessage.info('添加功能待实现');
};

const handleEdit = (row: any) => {
  ElMessage.info('编辑功能待实现');
};

const handleDelete = async (row: any) => {
  try {
    await ElMessageBox.confirm('确定要删除吗？', '提示', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    });
    await removeFromIpBlacklist(row.id);
    ElMessage.success('删除成功');
    handleQuery();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('删除失败');
  }
};

onMounted(() => {
  handleQuery();
});
</script>

<style scoped>
.audit-ip-blacklist { padding: 20px; }
.mb-4 { margin-bottom: 1rem; }
.mt-4 { margin-top: 1rem; }
</style>
