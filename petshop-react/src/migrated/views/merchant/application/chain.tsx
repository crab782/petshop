/* 由 petshop-vue 自动迁移生成：views/merchant/application/chain.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, reactive } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { submitApplication } from '@/api/merchant/merchant-application'

export const Chain = ChainPage
export default function ChainPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const submitting = ref(false)
const errors = reactive<Record<string, string>>({})

const formData = reactive({
  merchantType: 'chain' as const,
  brandName: '',
  merchantName: '',
  chainStoreCount: 2,
  businessAddress: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  remarks: '',
})

const validatePhone = (value: string) => {
  if (!value) return '请输入联系电话'
  if (!/^1[3-9]\d{9}$/.test(value)) return '请输入正确的手机号'
  return ''
}

const validateEmail = (value: string) => {
  if (!value) return '请输入邮箱地址'
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '请输入正确的邮箱格式'
  return ''
}

const validate = () => {
  errors.brandName = ''
  errors.merchantName = ''
  errors.chainStoreCount = ''
  errors.businessAddress = ''
  errors.contactPerson = ''
  errors.contactPhone = ''
  errors.contactEmail = ''

  let valid = true

  if (!formData.brandName.trim()) {
    errors.brandName = '请输入品牌名称'
    valid = false
  } else if (formData.brandName.length < 2) {
    errors.brandName = '长度在 2 到 100 个字符'
    valid = false
  }

  if (!formData.merchantName.trim()) {
    errors.merchantName = '请输入商户名称'
    valid = false
  } else if (formData.merchantName.length < 2) {
    errors.merchantName = '长度在 2 到 100 个字符'
    valid = false
  }

  if (!formData.chainStoreCount || formData.chainStoreCount < 2) {
    errors.chainStoreCount = '门店数量至少为 2'
    valid = false
  }

  if (!formData.businessAddress.trim()) {
    errors.businessAddress = '请输入总部地址'
    valid = false
  } else if (formData.businessAddress.length > 255) {
    errors.businessAddress = '不能超过 255 个字符'
    valid = false
  }

  if (!formData.contactPerson.trim()) {
    errors.contactPerson = '请输入联系人姓名'
    valid = false
  } else if (formData.contactPerson.length < 2) {
    errors.contactPerson = '长度在 2 到 50 个字符'
    valid = false
  }

  const phoneError = validatePhone(formData.contactPhone)
  if (phoneError) {
    errors.contactPhone = phoneError
    valid = false
  }

  const emailError = validateEmail(formData.contactEmail)
  if (emailError) {
    errors.contactEmail = emailError
    valid = false
  }

  return valid
}

const goBack = () => {
  router.back()
}

const handleSubmit = async () => {
  if (!validate()) {
    toast.warning('请填写完整的申请信息')
    return
  }

  submitting.value = true
  try {
    await submitApplication(formData)
    toast.success('申请提交成功，请等待审核')
    router.push('/merchant/application/status')
  } catch (error) {
    console.error('提交申请失败:', error)
  } finally {
    submitting.value = false
  }
}

    return { __jsx: () => (
<div className={"vs-riuhi3 max-w-4xl mx-auto p-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-2"}><Button variant={"outline"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl font-semibold text-gray-900"}>连锁品牌入驻申请</CardTitle>
<div className={"w-20"} /></CardHeader>
<CardContent ><form className={"space-y-6"} onSubmit={(e) => { e.preventDefault(); return handleSubmit() }}><div className={"border-b pb-2 mb-4"}><h3 className={"font-semibold text-gray-900"}>品牌基本信息</h3></div>
<div className={"space-y-2"}><Label htmlFor={"brandName"}>品牌名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"brandName"} value={formData.brandName ?? ''} onChange={(e) => { (formData.brandName as any) = e.target?.value ?? e }} placeholder={"请输入品牌名称"} maxLength={100} className={cn("", { 'border-red-500': errors.brandName })} />
{errors.brandName ? (<p className={"text-sm text-red-500"}>{errors.brandName}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.brandName.length}
/100</p></div>
<div className={"space-y-2"}><Label htmlFor={"merchantName"}>商户名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"merchantName"} value={formData.merchantName ?? ''} onChange={(e) => { (formData.merchantName as any) = e.target?.value ?? e }} placeholder={"请输入运营公司商户名称"} maxLength={100} className={cn("", { 'border-red-500': errors.merchantName })} />
{errors.merchantName ? (<p className={"text-sm text-red-500"}>{errors.merchantName}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.merchantName.length}
/100</p></div>
<div className={"space-y-2"}><Label htmlFor={"chainStoreCount"}>连锁门店数量 
<span className={"text-red-500"}>*</span></Label>
<Input id={"chainStoreCount"} value={formData.chainStoreCount ?? ''} onChange={(e) => { (formData.chainStoreCount as any) = e.target?.value ?? e }} type={"number"} min={2} step={1} placeholder={"请输入门店数量"} className={cn("", { 'border-red-500': errors.chainStoreCount })} />
{errors.chainStoreCount ? (<p className={"text-sm text-red-500"}>{errors.chainStoreCount}</p>) : null}
<p className={"text-xs text-gray-400"}>至少 2 家门店</p></div>
<div className={"space-y-2"}><Label htmlFor={"businessAddress"}>总部地址 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"businessAddress"} value={formData.businessAddress ?? ''} onChange={(e) => { formData.businessAddress = e.target.value }} rows={3} placeholder={"请输入品牌总部地址"} maxLength={255} className={cn("w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400", { 'border-red-500': errors.businessAddress })} />
{errors.businessAddress ? (<p className={"text-sm text-red-500"}>{errors.businessAddress}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.businessAddress.length}
/255</p></div>
<div className={"border-b pb-2 mb-4 mt-6"}><h3 className={"font-semibold text-gray-900"}>联系人信息</h3></div>
<div className={"space-y-2"}><Label htmlFor={"contactPerson"}>联系人 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contactPerson"} value={formData.contactPerson ?? ''} onChange={(e) => { (formData.contactPerson as any) = e.target?.value ?? e }} placeholder={"请输入联系人姓名"} maxLength={50} className={cn("", { 'border-red-500': errors.contactPerson })} />
{errors.contactPerson ? (<p className={"text-sm text-red-500"}>{errors.contactPerson}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"contactPhone"}>联系电话 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contactPhone"} value={formData.contactPhone ?? ''} onChange={(e) => { (formData.contactPhone as any) = e.target?.value ?? e }} placeholder={"请输入联系电话"} maxLength={20} className={cn("", { 'border-red-500': errors.contactPhone })} />
{errors.contactPhone ? (<p className={"text-sm text-red-500"}>{errors.contactPhone}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"contactEmail"}>邮箱 
<span className={"text-red-500"}>*</span></Label>
<Input id={"contactEmail"} value={formData.contactEmail ?? ''} onChange={(e) => { (formData.contactEmail as any) = e.target?.value ?? e }} type={"email"} placeholder={"请输入邮箱地址"} maxLength={100} className={cn("", { 'border-red-500': errors.contactEmail })} />
{errors.contactEmail ? (<p className={"text-sm text-red-500"}>{errors.contactEmail}</p>) : null}</div>
<div className={"border-b pb-2 mb-4 mt-6"}><h3 className={"font-semibold text-gray-900"}>备注信息</h3></div>
<div className={"space-y-2"}><Label htmlFor={"remarks"}>备注</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} id={"remarks"} value={formData.remarks ?? ''} onChange={(e) => { formData.remarks = e.target.value }} rows={4} placeholder={"请输入备注信息，如品牌介绍、门店分布等（选填）"} maxLength={500} />
<p className={"text-xs text-gray-400"}>{formData.remarks.length}
/500</p></div>
<div className={"bg-blue-50 border border-blue-200 rounded-lg p-4"}><h4 className={"font-medium text-blue-800 mb-2"}>温馨提示</h4>
<ul className={"text-sm text-blue-700 space-y-1"}><li >1. 连锁品牌申请需提供至少 2 家直营门店的证明材料</li>
<li >2. 请确保填写的信息真实、准确、完整</li>
<li >3. 提交后需上传品牌注册证明、各门店营业执照等资质证件</li>
<li >4. 工作人员将在 1-3 个工作日内完成审核</li>
<li >5. 审核结果将通过短信和邮箱通知您</li></ul></div>
<div className={"flex gap-3 justify-end pt-4"}><Button type={"button"} variant={"outline"} onClick={goBack}>取消</Button>
<Button type={"submit"} disabled={submitting.value}>{submitting.value ? (<span className={"animate-spin mr-2"}>⏳</span>) : null}
 
{submitting.value ? '提交中...' : '提交申请'}</Button></div></form></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
