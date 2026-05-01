<template>
  <div class="p-5">
    <Card>
      <CardHeader>
        <div class="flex justify-between items-center">
          <CardTitle>我的保单</CardTitle>
          <Button @click="handleSearch">刷新</Button>
        </div>
      </CardHeader>
      <CardContent>
        <div class="flex flex-wrap gap-4 items-end mb-5">
          <div class="space-y-2">
            <Label>保单状态</Label>
            <Select v-model="searchForm.status">
              <SelectTrigger class="w-[150px]">
                <SelectValue placeholder="请选择状态" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="pending">待生效</SelectItem>
                <SelectItem value="active">生效中</SelectItem>
                <SelectItem value="expired">已过期</SelectItem>
                <SelectItem value="cancelled">已取消</SelectItem>
                <SelectItem value="claimed">已理赔</SelectItem>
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
                <th class="p-3 text-left text-sm font-medium w-44">保单号</th>
                <th class="p-3 text-left text-sm font-medium min-w-[150px]">产品名称</th>
                <th class="p-3 text-left text-sm font-medium w-28">宠物名称</th>
                <th class="p-3 text-left text-sm font-medium w-28">保额</th>
                <th class="p-3 text-left text-sm font-medium w-28">保费</th>
                <th class="p-3 text-left text-sm font-medium w-28">生效日期</th>
                <th class="p-3 text-left text-sm font-medium w-28">到期日期</th>
                <th class="p-3 text-center text-sm font-medium w-24">状态</th>
                <th class="p-3 text-left text-sm font-medium w-48">操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in policies" :key="row.id" class="border-b hover:bg-muted/50">
                <td class="p-3 text-sm">{{ row.policyNumber }}</td>
                <td class="p-3 text-sm">{{ row.productName }}</td>
                <td class="p-3 text-sm">{{ row.petName }}</td>
                <td class="p-3 text-sm">¥{{ row.coverageAmount.toLocaleString() }}</td>
                <td class="p-3 text-sm">¥{{ row.premium.toLocaleString() }}</td>
                <td class="p-3 text-sm">{{ row.startDate }}</td>
                <td class="p-3 text-sm">{{ row.endDate }}</td>
                <td class="p-3 text-center">
                  <Badge v-if="row.status === 'pending'" class="bg-yellow-500">待生效</Badge>
                  <Badge v-else-if="row.status === 'active'" class="bg-green-500">生效中</Badge>
                  <Badge v-else-if="row.status === 'expired'" variant="secondary">已过期</Badge>
                  <Badge v-else-if="row.status === 'cancelled'" variant="destructive">已取消</Badge>
                  <Badge v-else-if="row.status === 'claimed'" class="bg-blue-500">已理赔</Badge>
                </td>
                <td class="p-3">
                  <div class="flex gap-2">
                    <Button variant="link" class="p-0 h-auto text-primary" @click="handleViewDetail(row)">详情</Button>
                    <Button
                      v-if="row.status === 'active' || row.status === 'pending'"
                      variant="link"
                      class="p-0 h-auto text-yellow-600"
                      @click="handleCancel(row)"
                    >
                      取消
                    </Button>
                    <Button
                      v-if="row.status === 'active'"
                      variant="link"
                      class="p-0 h-auto text-green-600"
                      @click="handleClaim(row)"
                    >
                      理赔
                    </Button>
                  </div>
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
          <DialogTitle>保单详情</DialogTitle>
        </DialogHeader>
        <div v-if="currentPolicy" class="py-4">
          <div class="grid grid-cols-2 gap-4">
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保单号</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.policyNumber }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">状态</div>
              <div class="px-4 py-3 text-sm flex-1">
                <Badge v-if="currentPolicy.status === 'pending'" class="bg-yellow-500">待生效</Badge>
                <Badge v-else-if="currentPolicy.status === 'active'" class="bg-green-500">生效中</Badge>
                <Badge v-else-if="currentPolicy.status === 'expired'" variant="secondary">已过期</Badge>
                <Badge v-else-if="currentPolicy.status === 'cancelled'" variant="destructive">已取消</Badge>
                <Badge v-else-if="currentPolicy.status === 'claimed'" class="bg-blue-500">已理赔</Badge>
              </div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">产品名称</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.productName }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保险类型</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.productType }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">宠物名称</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.petName }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保险公司</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.insuranceCompany }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保额</div>
              <div class="px-4 py-3 text-sm flex-1">¥{{ currentPolicy.coverageAmount.toLocaleString() }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保费</div>
              <div class="px-4 py-3 text-sm flex-1">¥{{ currentPolicy.premium.toLocaleString() }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">生效日期</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.startDate }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">到期日期</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.endDate }}</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">保障期限</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.coveragePeriod }}天</div>
            </div>
            <div class="flex border rounded-md">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">等待期</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.waitingPeriod }}天</div>
            </div>
            <div class="flex border rounded-md col-span-2">
              <div class="bg-muted px-4 py-3 text-sm text-muted-foreground border-r w-28">创建时间</div>
              <div class="px-4 py-3 text-sm flex-1">{{ currentPolicy.createdAt }}</div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { getMyPolicies, cancelPolicy, type InsurancePolicy } from '@/api/insurance'

const router = useRouter()

const loading = ref(false)
const policies = ref<InsurancePolicy[]>([])
const detailDialogVisible = ref(false)
const currentPolicy = ref<InsurancePolicy | null>(null)

const searchForm = reactive({
  status: ''
})

const pagination = reactive({
  page: 1,
  size: 10,
  total: 0
})

const userId = ref(1)

const fetchPolicies = async () => {
  loading.value = true
  try {
    const params = {
      userId: userId.value,
      status: searchForm.status || undefined,
      page: pagination.page - 1,
      size: pagination.size
    }
    const data = await getMyPolicies(params)
    policies.value = data.content || []
    pagination.total = data.totalElements || 0
  } catch (error) {
    alert('获取保单列表失败')
  } finally {
    loading.value = false
  }
}

const handleSearch = () => {
  pagination.page = 1
  fetchPolicies()
}

const handleReset = () => {
  searchForm.status = ''
  handleSearch()
}

const handlePrevPage = () => {
  if (pagination.page > 1) {
    pagination.page--
    fetchPolicies()
  }
}

const handleNextPage = () => {
  if (pagination.page * pagination.size < pagination.total) {
    pagination.page++
    fetchPolicies()
  }
}

const handleViewDetail = (policy: InsurancePolicy) => {
  currentPolicy.value = policy
  detailDialogVisible.value = true
}

const handleCancel = async (policy: InsurancePolicy) => {
  if (!confirm('确定要取消该保单吗？')) return
  
  try {
    await cancelPolicy(policy.id, '用户主动取消')
    alert('保单已取消')
    fetchPolicies()
  } catch (error) {
    alert('取消保单失败')
  }
}

const handleClaim = (policy: InsurancePolicy) => {
  router.push({
    path: '/finance/insurance/claim-apply',
    query: { policyId: policy.id }
  })
}

onMounted(() => {
  fetchPolicies()
})
</script>
