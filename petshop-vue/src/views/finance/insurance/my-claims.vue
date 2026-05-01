<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>我的理赔</CardTitle>
          <Button @click="handleSearch">刷新</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-5">
          <div class="space-y-2">
            <Label>理赔状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="submitted">已提交</SelectItem>
                <SelectItem value="under_review">审核中</SelectItem>
                <SelectItem value="approved">已批准</SelectItem>
                <SelectItem value="rejected">已拒绝</SelectItem>
                <SelectItem value="paid">已赔付</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div class="flex gap-2">
            <Button @click="handleSearch">查询</Button>
            <Button variant="outline" @click="handleReset">重置</Button>
          </div>
        </div>

        <div v-if="loading" class="flex justify-center items-center py-10">
          <svg class="animate-spin h-8 w-8 text-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
            <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
        <div v-else class="overflow-x-auto">
          <table class="w-full border-collapse">
            <thead>
              <tr class="border-b bg-muted/50">
                <th class="p-3 text-left text-sm font-medium w-44">理赔号</th>
                <th class="p-3 text-left text-sm font-medium w-44">保单号</th>
                <th class="p-3 text-left text-sm font-medium w-28">理赔金额</th>
                <th class="p-3 text-left text-sm font-medium w-28">批准金额</th>
                <th class="p-3 text-left text-sm font-medium min-w-[150px]">理赔原因</th>
                <th class="p-3 text-left text-sm font-medium w-44">提交时间</th>
                <th class="p-3 text-center text-sm font-medium w-24">状态</th>
                <th class="p-3 text-left text-sm font-medium w-24">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in claims" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3 text-sm">{{ row.claimNumber }}</td>
                <td class="p-3 text-sm">{{ row.policyNumber }}</td>
                <td class="p-3 text-sm">¥{{ row.claimAmount.toLocaleString() }}</td>
                <td class="p-3 text-sm">
                  <span v-if="row.approvedAmount">¥{{ row.approvedAmount.toLocaleString() }}</span>
                  <span v-else>-</span>
                </td>
                <td class="p-3 text-sm truncate max-w-[150px]">{{ row.reason }}</td>
                <td class="p-3 text-sm">{{ row.submittedAt }}</td>
                <td class="p-3 text-center">
                  <Badge v-if="row.status === 'submitted'" variant="secondary">已提交</Badge>
                  <Badge v-else-if="row.status === 'under_review'" class="bg-yellow-500">审核中</Badge>
                  <Badge v-else-if="row.status === 'approved'" class="bg-green-500">已批准</Badge>
                  <Badge v-else-if="row.status === 'rejected'" variant="destructive">已拒绝</Badge>
                  <Badge v-else-if="row.status === 'paid'" class="bg-blue-500">已赔付</Badge>
                </td>
                <td class="p-3">
                  <Button variant="link" class="p-0 h-auto text-primary" @click="handleViewDetail(row)">详情</Button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        <div class="flex justify-between items-center mt-5">
          <div class="text-sm text-muted-foreground">
            共 {{ pagination.total }} 条记录
          </div>
          <div class="flex items-center gap-2">
            <Button variant="outline" size="sm" :disabled="pagination.page === 1" @click="handlePrevPage">上一页</Button>
            <span class="text-sm">第 {{ pagination.page }} 页</span>
            <Button variant="outline" size="sm" :disabled="pagination.page * pagination.size >= pagination.total" @click="handleNextPage">下一页</Button>
          </div>
        </div>
      </CardContent>
    </Card>

    <Dialog v-model:open="detailDialogVisible">
      <DialogContent class="max-w-2xl">
        <DialogHeader>
          <DialogTitle>理赔详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentClaim" class="py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">理赔号</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.claimNumber }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保单号</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.policyNumber }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">状态</div>
              <div class="px-4 py-3 text-sm flex-1">
                <Badge v-if="currentClaim.status === 'submitted'" variant="secondary">已提交</Badge>
                <Badge v-else-if="currentClaim.status === 'under_review'" class="bg-yellow-500">审核中</Badge>
                <Badge v-else-if="currentClaim.status === 'approved'" class="bg-green-500">已批准</Badge>
                <Badge v-else-if="currentClaim.status === 'rejected'" variant="destructive">已拒绝</Badge>
                <Badge v-else-if="currentClaim.status === 'paid'" class="bg-blue-500">已赔付</Badge>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">理赔金额</div>
              <div class="px-4 py-3 text-sm flex-1">¥{{ currentClaim.claimAmount.toLocaleString() }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">批准金额</div>
              <div class="px-4 py-3 text-sm flex-1">
                <span v-if="currentClaim.approvedAmount">¥{{ currentClaim.approvedAmount.toLocaleString() }}</span>
                <span v-else>-</span>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">提交时间</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.submittedAt }}</div>
            </div>
            <div class="flex border rounded-md col-span-2">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">理赔原因</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.reason }}</div>
            </div>
            <div class="flex border rounded-md col-span-2">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">理赔描述</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.description || '暂无' }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">审核时间</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.reviewedAt || '暂无' }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">审核人</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.reviewerName || '暂无' }}</div>
            </div>
            <div class="flex border rounded-md col-span-2">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">审核意见</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.reviewComment || '暂无' }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">赔付时间</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.paidAt || '暂无' }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">创建时间</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentClaim.createdAt }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getMyClaims, type InsuranceClaim } from '@/api/insurance'

const loading = ref(false)
const claims = ref<InsuranceClaim[]>([])
const detailDialogVisible = ref(false)
const currentClaim = ref<InsuranceClaim | null>(null)

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const userId = ref(1)

const fetchClaims = async () => {
  loading.value = true
  try {
    const params = {
      userId: userId.value,
      status: searchForm.status || undefined,
      page: pagination.page - 1,
      size: pagination.size
    }
    const data = await getMyClaims(params)
    claims.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    alert('获取理赔列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchClaims()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handlePrevPage = () => {
  if (pagination.page > 1) {
    pagination.page--
    fetchClaims()
  }
}

const handleNextPage = () => {
  if (pagination.page * pagination.size < pagination.total) {
    pagination.page++
    fetchClaims()
  }
}

const handleViewDetail = (claim: InsuranceClaim) => {
  currentClaim.value = claim
  detailDialogVisible.value = true
}

onMounted(() => {
  fetchClaims()
})
</script>
