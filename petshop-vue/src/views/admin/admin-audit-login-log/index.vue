<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle class="font-bold">登录行为审计</CardTitle>
          <Button variant="secondary" @click="handleExport">
            <Download class="w-4 h-4 mr-2" />
            导出
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 mb-4">
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">用户名</Label>
            <Input v-model="queryParams.username" placeholder="请输入用户名" class="w-40" />
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">用户类型</Label>
            <Select v-model="queryParams.userType">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="USER">用户</SelectItem>
                <SelectItem value="MERCHANT">商家</SelectItem>
                <SelectItem value="ADMIN">管理员</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">登录结果</Label>
            <Select v-model="queryParams.loginResult">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="success">成功</SelectItem>
                <SelectItem value="failure">失败</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex items-center gap-2">
            <Label class="whitespace-nowrap">是否异常</Label>
            <Select v-model="queryParams.isAbnormal">
              <SelectTrigger class="w-32">
                <SelectValue placeholder="请选择" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="true">是</SelectItem>
                <SelectItem value="false">否</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleQuery">查询</Button>
            <Button variant="outline" @click="resetQuery">重置</Button>
          </div>
        </div>

        <div class="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead class="w-20">ID</TableHead>
                <TableHead class="w-28">用户名</TableHead>
                <TableHead class="w-24">用户类型</TableHead>
                <TableHead class="w-32">登录 IP</TableHead>
                <TableHead class="w-28">登录地点</TableHead>
                <TableHead class="w-20">设备类型</TableHead>
                <TableHead class="w-20">结果</TableHead>
                <TableHead class="w-20">异常</TableHead>
                <TableHead class="w-40">登录时间</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-if="loading">
                <TableCell colspan="9" class="text-center py-8 text-muted-foreground">
                  加载中...
                </TableCell>
              </TableRow>
              <TableRow v-else-if="tableData.length === 0">
                <TableCell colspan="9" class="text-center py-8 text-muted-foreground">
                  暂无数据
                </TableCell>
              </TableRow>
              <TableRow v-for="row in tableData" :key="row.id">
                <TableCell>{{ row.id }}</TableCell>
                <TableCell>{{ row.username }}</TableCell>
                <TableCell>{{ row.userType }}</TableCell>
                <TableCell>{{ row.loginIp }}</TableCell>
                <TableCell>{{ row.loginLocation }}</TableCell>
                <TableCell>{{ row.deviceType }}</TableCell>
                <TableCell>
                  <Badge :variant="row.loginResult === 'success' ? 'success' : 'destructive'">
                    {{ row.loginResult === 'success' ? '成功' : '失败' }}
                  </Badge>
                </TableCell>
                <TableCell>
                  <Badge :variant="row.isAbnormal ? 'destructive' : 'secondary'">
                    {{ row.isAbnormal ? '是' : '否' }}
                  </Badge>
                </TableCell>
                <TableCell>{{ row.loginTime }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>

        <div class="flex items-center justify-between mt-4">
          <div class="text-sm text-muted-foreground">
            共 {{ total }} 条记录
          </div>
          <div class="flex items-center gap-4">
            <div class="flex items-center gap-2">
              <span class="text-sm">每页</span>
              <Select v-model="queryParams.pageSize" @update:model-value="handleQuery">
                <SelectTrigger class="w-20">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                  <SelectItem value="100">100</SelectItem>
                </SelectContent>
              </Select>
              <span class="text-sm">条</span>
            </div>
            <div class="flex items-center gap-2">
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum === 1" @click="handlePageChange(1)">
                首页
              </Button>
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum === 1" @click="handlePageChange(queryParams.pageNum - 1)">
                上一页
              </Button>
              <span class="text-sm">第 {{ queryParams.pageNum }} 页</span>
              <Button variant="outline" size="sm" :disabled="queryParams.pageNum * parseInt(queryParams.pageSize) >= total" @click="handlePageChange(queryParams.pageNum + 1)">
                下一页
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Download } from 'lucide-vue-next'
import { toast } from 'sonner'
import { getLoginLogPage, exportLoginLog } from '@/api/audit'
import Card from '@/components/ui/card/Card.vue'
import CardHeader from '@/components/ui/card/CardHeader.vue'
import CardTitle from '@/components/ui/card/CardTitle.vue'
import CardContent from '@/components/ui/card/CardContent.vue'
import Button from '@/components/ui/button/Button.vue'
import Input from '@/components/ui/input/Input.vue'
import Label from '@/components/ui/label/Label.vue'
import Select from '@/components/ui/select/Select.vue'
import SelectTrigger from '@/components/ui/select/SelectTrigger.vue'
import SelectValue from '@/components/ui/select/SelectValue.vue'
import SelectContent from '@/components/ui/select/SelectContent.vue'
import SelectItem from '@/components/ui/select/SelectItem.vue'
import Table from '@/components/ui/table/Table.vue'
import TableHeader from '@/components/ui/table/TableHeader.vue'
import TableBody from '@/components/ui/table/TableBody.vue'
import TableRow from '@/components/ui/table/TableRow.vue'
import TableHead from '@/components/ui/table/TableHead.vue'
import TableCell from '@/components/ui/table/TableCell.vue'
import Badge from '@/components/ui/badge/Badge.vue'

const loading = ref(false)
const total = ref(0)

const queryParams = reactive({
  username: '',
  userType: '',
  loginResult: '',
  isAbnormal: null as string | null,
  pageNum: 1,
  pageSize: '10',
})

const tableData = ref<any[]>([])

const handleQuery = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      isAbnormal: queryParams.isAbnormal === 'true' ? true : queryParams.isAbnormal === 'false' ? false : null,
      pageSize: parseInt(queryParams.pageSize),
    }
    const res = await getLoginLogPage(params)
    if (res.code === 200) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (error) {
    toast.error('查询失败')
  } finally {
    loading.value = false
  }
}

const resetQuery = () => {
  queryParams.username = ''
  queryParams.userType = ''
  queryParams.loginResult = ''
  queryParams.isAbnormal = null
  queryParams.pageNum = 1
  handleQuery()
}

const handlePageChange = (page: number) => {
  queryParams.pageNum = page
  handleQuery()
}

const handleExport = async () => {
  try {
    const res = await exportLoginLog(queryParams)
    if (res.code === 200) {
      toast.success('导出成功')
    }
  } catch (error) {
    toast.error('导出失败')
  }
}

onMounted(() => {
  handleQuery()
})
</script>
