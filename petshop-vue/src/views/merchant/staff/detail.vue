<template>
  <div class="staff-detail-container p-6">
    <Card>
      <CardHeader class="flex flex-row items-center justify-between space-y-0 pb-6">
        <CardTitle class="text-2xl font-bold">员工详情</CardTitle>
        <Button variant="outline" @click="handleBack">返回</Button>
      </CardHeader>
      <CardContent>
        <div class="grid gap-6 md:grid-cols-[300px_1fr]">
          <div class="staff-avatar text-center p-6 border rounded-lg">
            <Avatar class="w-[120px] h-[120px] mx-auto text-4xl">
              {{ staffInfo.name?.charAt(0) || '?' }}
            </Avatar>
            <div class="staff-name text-xl font-bold mt-4 mb-2 text-gray-900">{{ staffInfo.name }}</div>
            <div class="staff-role text-sm text-gray-500 mb-4">{{ staffInfo.roleName }}</div>
            <Badge :variant="staffInfo.status === 'enabled' ? 'default' : 'destructive'" class="text-sm px-3 py-1">
              {{ staffInfo.status === 'enabled' ? '在职' : '离职' }}
            </Badge>
          </div>

          <div class="space-y-6">
            <div>
              <h3 class="text-lg font-semibold mb-4">基本信息</h3>
              <div class="border rounded-lg overflow-hidden">
                <div class="grid grid-cols-2 divide-x divide-y border-b">
                  <div class="flex border-r border-b bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">员工编号</span>
                    <span class="text-sm">{{ staffInfo.employeeNo }}</span>
                  </div>
                  <div class="flex border-b bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">姓名</span>
                    <span class="text-sm">{{ staffInfo.name }}</span>
                  </div>
                  <div class="flex border-r border-b px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">手机号</span>
                    <span class="text-sm">{{ staffInfo.phone }}</span>
                  </div>
                  <div class="flex border-b px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">邮箱</span>
                    <span class="text-sm">{{ staffInfo.email }}</span>
                  </div>
                  <div class="flex border-r border-b bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">角色</span>
                    <span class="text-sm">{{ staffInfo.roleName }}</span>
                  </div>
                  <div class="flex border-b bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">职位</span>
                    <span class="text-sm">{{ staffInfo.position || '-' }}</span>
                  </div>
                  <div class="flex border-r border-b px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">部门</span>
                    <span class="text-sm">{{ staffInfo.department || '-' }}</span>
                  </div>
                  <div class="flex border-b px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">入职日期</span>
                    <span class="text-sm">{{ staffInfo.hireDate }}</span>
                  </div>
                  <div class="flex border-r bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">状态</span>
                    <Badge :variant="staffInfo.status === 'enabled' ? 'default' : 'destructive'">
                      {{ staffInfo.status === 'enabled' ? '启用' : '禁用' }}
                    </Badge>
                  </div>
                  <div class="flex px-4 py-2">
                    <span class="text-sm text-muted-foreground w-20 flex-shrink-0">创建时间</span>
                    <span class="text-sm">{{ staffInfo.createdAt }}</span>
                  </div>
                </div>
              </div>
            </div>

            <hr class="border-gray-200" />

            <div>
              <h3 class="text-lg font-semibold mb-4">详细信息</h3>
              <div class="border rounded-lg overflow-hidden">
                <div class="divide-y">
                  <div class="flex border-b bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-28 flex-shrink-0">身份证号</span>
                    <span class="text-sm">{{ staffInfo.idCard || '-' }}</span>
                  </div>
                  <div class="flex border-b px-4 py-2">
                    <span class="text-sm text-muted-foreground w-28 flex-shrink-0">联系地址</span>
                    <span class="text-sm">{{ staffInfo.address || '-' }}</span>
                  </div>
                  <div class="grid grid-cols-2 divide-x border-b bg-muted/50">
                    <div class="flex px-4 py-2">
                      <span class="text-sm text-muted-foreground w-28 flex-shrink-0">紧急联系人</span>
                      <span class="text-sm">{{ staffInfo.emergencyContact || '-' }}</span>
                    </div>
                    <div class="flex px-4 py-2">
                      <span class="text-sm text-muted-foreground w-32 flex-shrink-0">紧急联系电话</span>
                      <span class="text-sm">{{ staffInfo.emergencyPhone || '-' }}</span>
                    </div>
                  </div>
                  <div class="flex border-b px-4 py-2">
                    <span class="text-sm text-muted-foreground w-28 flex-shrink-0">银行卡号</span>
                    <span class="text-sm">{{ staffInfo.bankCard || '-' }}</span>
                  </div>
                  <div class="flex border-b bg-muted/50 px-4 py-2">
                    <span class="text-sm text-muted-foreground w-28 flex-shrink-0">开户行</span>
                    <span class="text-sm">{{ staffInfo.bankName || '-' }}</span>
                  </div>
                  <div class="flex px-4 py-2">
                    <span class="text-sm text-muted-foreground w-28 flex-shrink-0">备注</span>
                    <span class="text-sm">{{ staffInfo.remarks || '-' }}</span>
                  </div>
                </div>
              </div>
            </div>

            <hr class="border-gray-200" />

            <div class="stats-section">
              <h3 class="text-lg font-semibold mb-4">工作统计</h3>
              <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card class="hover:shadow-md transition-shadow">
                  <CardContent class="p-4">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center text-white">
                        <Wrench class="w-6 h-6" />
                      </div>
                      <div>
                        <div class="text-xl font-bold text-gray-900">{{ stats.totalServices }}</div>
                        <div class="text-xs text-gray-500">服务次数</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card class="hover:shadow-md transition-shadow">
                  <CardContent class="p-4">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center text-white">
                        <Package class="w-6 h-6" />
                      </div>
                      <div>
                        <div class="text-xl font-bold text-gray-900">¥{{ stats.totalRevenue }}</div>
                        <div class="text-xs text-gray-500">总收入</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card class="hover:shadow-md transition-shadow">
                  <CardContent class="p-4">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center text-white">
                        <Star class="w-6 h-6" />
                      </div>
                      <div>
                        <div class="text-xl font-bold text-gray-900">{{ stats.avgRating }}</div>
                        <div class="text-xs text-gray-500">平均评分</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
                <Card class="hover:shadow-md transition-shadow">
                  <CardContent class="p-4">
                    <div class="flex items-center gap-4">
                      <div class="w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center text-white">
                        <FileCheck class="w-6 h-6" />
                      </div>
                      <div>
                        <div class="text-xl font-bold text-gray-900">{{ stats.completedOrders }}</div>
                        <div class="text-xs text-gray-500">完成订单</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>

            <div class="action-buttons flex justify-center gap-3 pt-4">
              <Button @click="handleEdit">编辑员工</Button>
              <Button variant="secondary" @click="handleResetPassword">重置密码</Button>
              <Button variant="destructive" @click="handleDelete">删除员工</Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { toast } from 'sonner'
import { Wrench, Package, Star, FileCheck } from 'lucide-vue-next'
import { getStaffDetail, deleteStaff, resetStaffPassword, getStaffStats } from '@/api/merchantStaff'
import type { StaffDetail } from '@/api/merchantStaff'

const router = useRouter()
const route = useRoute()

const staffInfo = ref<StaffDetail>({} as StaffDetail)
const stats = reactive({
  totalServices: 0,
  totalRevenue: 0,
  avgRating: 0,
  totalOrders: 0,
  completedOrders: 0
})

const fetchStaffDetail = async (id: number) => {
  try {
    const res = await getStaffDetail(id)
    staffInfo.value = res.data
  } catch (error) {
    toast.error('获取员工详情失败')
  }
}

const fetchStaffStats = async (id: number) => {
  try {
    const res = await getStaffStats(id)
    stats.totalServices = res.data.totalServices || 0
    stats.totalRevenue = res.data.totalRevenue || 0
    stats.avgRating = res.data.avgRating || 0
    stats.totalOrders = res.data.totalOrders || 0
    stats.completedOrders = res.data.completedOrders || 0
  } catch (error) {
    toast.error('获取员工统计失败')
  }
}

const handleBack = () => {
  router.push('/merchant/staff')
}

const handleEdit = () => {
  router.push(`/merchant/staff/edit?id=${staffInfo.value.id}`)
}

const handleResetPassword = async () => {
  try {
    if (!confirm('确定要重置该员工的密码吗？')) return

    await resetStaffPassword(staffInfo.value.id, { newPassword: '123456' })
    toast.success('密码已重置为 123456')
  } catch (error: any) {
    toast.error('重置密码失败')
  }
}

const handleDelete = async () => {
  try {
    if (!confirm('确定要删除该员工吗？')) return

    await deleteStaff(staffInfo.value.id)
    toast.success('删除成功')
    handleBack()
  } catch (error: any) {
    toast.error('删除失败')
  }
}

onMounted(() => {
  const staffId = route.query.id as string
  if (staffId) {
    fetchStaffDetail(Number(staffId))
    fetchStaffStats(Number(staffId))
  } else {
    toast.error('员工 ID 不能为空')
    handleBack()
  }
})
</script>
