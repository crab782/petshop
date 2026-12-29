// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/crm/customers/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted } from '@/migration/compat'
import { getRouter, getRoute } from '@/migration/compat/router'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ArrowLeft } from '@/migration/compat/icons'
import { getMemberDetail, type Member } from '@/api/crm'
import { toast } from 'sonner'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = getRouter()
const route = getRoute()

const memberId = ref(Number(route.params.id) || 0)
const loading = ref(false)
const submitting = ref(false)
const member = ref<Member | null>(null)

const formData = ref({
  username: '',
  phone: '',
  email: '',
  levelId: 0,
  birthday: '',
  remark: ''
})

const levelOptions = [
  { value: 1, label: '普通会员' },
  { value: 2, label: '白银会员' },
  { value: 3, label: '黄金会员' },
  { value: 4, label: '铂金会员' },
  { value: 5, label: '钻石会员' }
]

const fetchMemberDetail = async () => {
  loading.value = true
  try {
    const res = await getMemberDetail(memberId.value)
    member.value = res
    formData.value = {
      username: res.username || '',
      phone: res.phone || '',
      email: res.email || '',
      levelId: res.levelId || 1,
      birthday: res.birthday?.split('T')[0] || '',
      remark: res.remark || ''
    }
  } catch (error) {
    console.error('获取会员信息失败:', error)
    toast.error('获取会员信息失败')
  } finally {
    loading.value = false
  }
}

const handleSubmit = async () => {
  if (!formData.value.username) {
    toast.warning('请填写会员名称')
    return
  }
  if (!formData.value.phone) {
    toast.warning('请填写手机号')
    return
  }

  submitting.value = true
  try {
    await new Promise(resolve => setTimeout(resolve, 800))
    toast.success('会员信息更新成功')
    router.push(`/merchant/crm/members/detail/${memberId.value}`)
  } catch (error) {
    toast.error('更新失败，请稍后重试')
  } finally {
    submitting.value = false
  }
}

const handleBack = () => {
  router.push(`/merchant/crm/members/detail/${memberId.value}`)
}

onMounted(() => {
  fetchMemberDetail()
})

    return { __jsx: () => (
<div className={"vs-mqs3ws customer-edit-page p-6"}><div className={"flex items-center gap-4 mb-6"}><Button variant={"outline"} size={"sm"} onClick={handleBack}><ArrowLeft className={"h-4 w-4 mr-1"} />
 返回 </Button>
<h1 className={"text-xl font-semibold"}>编辑会员信息</h1></div>
<div className={"animate-pulse space-y-4"}>{(4)?.map((i) => (<div className={"h-16 bg-gray-200 rounded-lg"} key={i} />))}</div>
null
<div className={"flex gap-3 mt-4"}><Button onClick={handleSubmit} disabled={submitting.value}>{submitting.value ? '保存中...' : '保存'}</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div>
    ) }
  })
  return __vm.__jsx()
}
