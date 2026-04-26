<script setup lang="ts">
import { FolderOpened } from '@element-plus/icons-vue'

const pageTitle = '资料管理'
</script>

<template>
  <div class="oa-materials">
    <el-card shadow="never">
      <template #header>
        <div class="card-header">
          <h2>{{ pageTitle }}</h2>
        </div>
      </template>
      
      <el-empty
        description="功能开发中..."
        :image-size="200"
      >
        <template #image>
          <el-icon :size="100" color="#909399">
            <FolderOpened />
          </el-icon>
        </template>
        <el-button type="primary" @click="$router.push('/merchant/oa')">
          返回首页
        </el-button>
      </el-empty>
    </el-card>
  </div>
</template>

<style scoped>
.oa-materials {
  max-width: 1200px;
  margin: 0 auto;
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
</style>
