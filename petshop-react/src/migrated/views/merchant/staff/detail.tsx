// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/staff/detail.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat } from '@/migration/compat/element'
import { ref, reactive, onMounted } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Wrench, Package, Star, FileCheck } from '@/migration/compat/icons'
import { getStaffDetail, deleteStaff, resetStaffPassword, getStaffStats } from '@/api/merchantStaff'
import type { StaffDetail } from '@/api/merchantStaff'

export const Detail = DetailPage
export default function DetailPage() {
  const __vm = useCompatSetup(() => {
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

    return { __jsx: () => (
<div className={"vs-ls0w6h staff-detail-container p-6"}><ElCompat __tag="Card"><ElCompat __tag="CardHeader"><ElCompat __tag="CardTitle">员工详情</ElCompat>
<ElCompat __tag="Button">返回</ElCompat></ElCompat>
<ElCompat __tag="CardContent"><div className={"grid gap-6 md:grid-cols-[300px_1fr]"}><div className={"staff-avatar text-center p-6 border rounded-lg"}><ElCompat __tag="Avatar">{staffInfo.value?.name?.charAt(0) || '?'}</ElCompat>
<div className={"staff-name text-xl font-bold mt-4 mb-2 text-gray-900"}>{staffInfo.value?.name}</div>
<div className={"staff-role text-sm text-gray-500 mb-4"}>{staffInfo.value?.roleName}</div>
<ElCompat __tag="Badge">{staffInfo.value?.status === 'enabled' ? '在职' : '离职'}</ElCompat></div>
<div className={"space-y-6"}><div ><h3 className={"text-lg font-semibold mb-4"}>基本信息</h3>
<div className={"border rounded-lg overflow-hidden"}><div className={"grid grid-cols-2 divide-x divide-y border-b"}><div className={"flex border-r border-b bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>员工编号</span>
<span className={"text-sm"}>{staffInfo.value?.employeeNo}</span></div>
<div className={"flex border-b bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>姓名</span>
<span className={"text-sm"}>{staffInfo.value?.name}</span></div>
<div className={"flex border-r border-b px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>手机号</span>
<span className={"text-sm"}>{staffInfo.value?.phone}</span></div>
<div className={"flex border-b px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>邮箱</span>
<span className={"text-sm"}>{staffInfo.value?.email}</span></div>
<div className={"flex border-r border-b bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>角色</span>
<span className={"text-sm"}>{staffInfo.value?.roleName}</span></div>
<div className={"flex border-b bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>职位</span>
<span className={"text-sm"}>{staffInfo.value?.position || '-'}</span></div>
<div className={"flex border-r border-b px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>部门</span>
<span className={"text-sm"}>{staffInfo.value?.department || '-'}</span></div>
<div className={"flex border-b px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>入职日期</span>
<span className={"text-sm"}>{staffInfo.value?.hireDate}</span></div>
<div className={"flex border-r bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>状态</span>
<ElCompat __tag="Badge">{staffInfo.value?.status === 'enabled' ? '启用' : '禁用'}</ElCompat></div>
<div className={"flex px-4 py-2"}><span className={"text-sm text-muted-foreground w-20 flex-shrink-0"}>创建时间</span>
<span className={"text-sm"}>{staffInfo.value?.createdAt}</span></div></div></div></div>
<hr className={"border-gray-200"} />
<div ><h3 className={"text-lg font-semibold mb-4"}>详细信息</h3>
<div className={"border rounded-lg overflow-hidden"}><div className={"divide-y"}><div className={"flex border-b bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-28 flex-shrink-0"}>身份证号</span>
<span className={"text-sm"}>{staffInfo.value?.idCard || '-'}</span></div>
<div className={"flex border-b px-4 py-2"}><span className={"text-sm text-muted-foreground w-28 flex-shrink-0"}>联系地址</span>
<span className={"text-sm"}>{staffInfo.value?.address || '-'}</span></div>
<div className={"grid grid-cols-2 divide-x border-b bg-muted/50"}><div className={"flex px-4 py-2"}><span className={"text-sm text-muted-foreground w-28 flex-shrink-0"}>紧急联系人</span>
<span className={"text-sm"}>{staffInfo.value?.emergencyContact || '-'}</span></div>
<div className={"flex px-4 py-2"}><span className={"text-sm text-muted-foreground w-32 flex-shrink-0"}>紧急联系电话</span>
<span className={"text-sm"}>{staffInfo.value?.emergencyPhone || '-'}</span></div></div>
<div className={"flex border-b px-4 py-2"}><span className={"text-sm text-muted-foreground w-28 flex-shrink-0"}>银行卡号</span>
<span className={"text-sm"}>{staffInfo.value?.bankCard || '-'}</span></div>
<div className={"flex border-b bg-muted/50 px-4 py-2"}><span className={"text-sm text-muted-foreground w-28 flex-shrink-0"}>开户行</span>
<span className={"text-sm"}>{staffInfo.value?.bankName || '-'}</span></div>
<div className={"flex px-4 py-2"}><span className={"text-sm text-muted-foreground w-28 flex-shrink-0"}>备注</span>
<span className={"text-sm"}>{staffInfo.value?.remarks || '-'}</span></div></div></div></div>
<hr className={"border-gray-200"} />
<div className={"stats-section"}><h3 className={"text-lg font-semibold mb-4"}>工作统计</h3>
<div className={"grid gap-4 sm:grid-cols-2 lg:grid-cols-4"}><ElCompat __tag="Card"><ElCompat __tag="CardContent"><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-blue-500 flex items-center justify-center text-white"}><Wrench className={"w-6 h-6"} /></div>
<div ><div className={"text-xl font-bold text-gray-900"}>{stats.totalServices}</div>
<div className={"text-xs text-gray-500"}>服务次数</div></div></div></ElCompat></ElCompat>
<ElCompat __tag="Card"><ElCompat __tag="CardContent"><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-green-500 flex items-center justify-center text-white"}><Package className={"w-6 h-6"} /></div>
<div ><div className={"text-xl font-bold text-gray-900"}>¥
{stats.totalRevenue}</div>
<div className={"text-xs text-gray-500"}>总收入</div></div></div></ElCompat></ElCompat>
<ElCompat __tag="Card"><ElCompat __tag="CardContent"><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-yellow-500 flex items-center justify-center text-white"}><Star className={"w-6 h-6"} /></div>
<div ><div className={"text-xl font-bold text-gray-900"}>{stats.avgRating}</div>
<div className={"text-xs text-gray-500"}>平均评分</div></div></div></ElCompat></ElCompat>
<ElCompat __tag="Card"><ElCompat __tag="CardContent"><div className={"flex items-center gap-4"}><div className={"w-12 h-12 rounded-lg bg-red-500 flex items-center justify-center text-white"}><FileCheck className={"w-6 h-6"} /></div>
<div ><div className={"text-xl font-bold text-gray-900"}>{stats.completedOrders}</div>
<div className={"text-xs text-gray-500"}>完成订单</div></div></div></ElCompat></ElCompat></div></div>
<div className={"action-buttons flex justify-center gap-3 pt-4"}><ElCompat __tag="Button">编辑员工</ElCompat>
<ElCompat __tag="Button">重置密码</ElCompat>
<ElCompat __tag="Button">删除员工</ElCompat></div></div></div></ElCompat></ElCompat></div>
    ) }
  })
  return __vm.__jsx()
}
