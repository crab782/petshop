<template>
  <div class="shop-staff-container">
    <h2>店铺员工管理</h2>
    <el-table :data="staffList" style="width: 100%">
      <el-table-column prop="name" label="姓名" />
      <el-table-column prop="role" label="角色" />
      <el-table-column prop="status" label="状态" />
      <el-table-column label="操作">
        <template #default>
          <el-button size="small">编辑</el-button>
          <el-button size="small" type="danger">删除</el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const staffList = ref([])
</script>

<style scoped>
.shop-staff-container {
  padding: 20px;
}
</style>
