/* 由 petshop-vue 自动迁移生成：views/merchant/application/enterprise.vue */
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

export const Enterprise = EnterprisePage
export default function EnterprisePage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const submitting = ref(false)
const errors = reactive<Record<string, string>>({})

const formData = reactive({
  merchantType: 'enterprise' as const,
  merchantName: '',
  creditCode: '',
  registeredCapital: undefined as number | undefined,
  establishedDate: '',
  legalRepresentative: '',
  businessScope: '',
  contactPerson: '',
  contactPhone: '',
  contactEmail: '',
  registeredAddress: '',
  businessAddress: '',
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

const validateCreditCode = (value: string) => {
  if (!value) return '请输入统一社会信用代码'
  if (!/^[0-9A-HJ-NPQRTUWXY]{2}\d{6}[0-9A-HJ-NPQRTUWXY]{10}$/.test(value)) return '请输入正确的统一社会信用代码格式'
  return ''
}

const validate = () => {
  Object.keys(errors).forEach(key => errors[key] = '')
  let valid = true

  if (!formData.merchantName.trim()) {
    errors.merchantName = '请输入商户名称'
    valid = false
  } else if (formData.merchantName.length < 2) {
    errors.merchantName = '长度在 2 到 100 个字符'
    valid = false
  }

  const creditError = validateCreditCode(formData.creditCode)
  if (creditError) {
    errors.creditCode = creditError
    valid = false
  }

  if (!formData.establishedDate) {
    errors.establishedDate = '请选择成立日期'
    valid = false
  }

  if (!formData.legalRepresentative.trim()) {
    errors.legalRepresentative = '请输入法人代表姓名'
    valid = false
  } else if (formData.legalRepresentative.length < 2) {
    errors.legalRepresentative = '长度在 2 到 50 个字符'
    valid = false
  }

  if (!formData.businessScope.trim()) {
    errors.businessScope = '请输入经营范围'
    valid = false
  } else if (formData.businessScope.length > 500) {
    errors.businessScope = '不能超过 500 个字符'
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

  if (!formData.registeredAddress.trim()) {
    errors.registeredAddress = '请输入注册地址'
    valid = false
  } else if (formData.registeredAddress.length > 255) {
    errors.registeredAddress = '不能超过 255 个字符'
    valid = false
  }

  if (!formData.businessAddress.trim()) {
    errors.businessAddress = '请输入经营地址'
    valid = false
  } else if (formData.businessAddress.length > 255) {
    errors.businessAddress = '不能超过 255 个字符'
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
<div className={"vs-vd8scp max-w-4xl mx-auto p-6"}><Card ><CardHeader className={"flex flex-row items-center justify-between pb-2"}><Button variant={"outline"} onClick={goBack}><ArrowLeft className={"w-4 h-4 mr-2"} />
 返回 </Button>
<CardTitle className={"text-xl font-semibold text-gray-900"}>企业商户入驻申请</CardTitle>
<div className={"w-20"} /></CardHeader>
<CardContent ><form className={"space-y-6"} onSubmit={(e) => { e.preventDefault(); return handleSubmit() }}><div className={"border-b pb-2 mb-4"}><h3 className={"font-semibold text-gray-900"}>企业基本信息</h3></div>
<div className={"space-y-2"}><Label htmlFor={"merchantName"}>商户名称 
<span className={"text-red-500"}>*</span></Label>
<Input id={"merchantName"} value={formData.merchantName ?? ''} onChange={(e) => { (formData.merchantName as any) = e.target?.value ?? e }} placeholder={"请输入企业商户名称"} maxLength={100} className={cn("", { 'border-red-500': errors.merchantName })} />
{errors.merchantName ? (<p className={"text-sm text-red-500"}>{errors.merchantName}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.merchantName.length}
/100</p></div>
<div className={"space-y-2"}><Label htmlFor={"creditCode"}>统一社会信用代码 
<span className={"text-red-500"}>*</span></Label>
<Input id={"creditCode"} value={formData.creditCode ?? ''} onChange={(e) => { (formData.creditCode as any) = e.target?.value ?? e }} placeholder={"请输入统一社会信用代码"} maxLength={18} className={cn("", { 'border-red-500': errors.creditCode })} />
{errors.creditCode ? (<p className={"text-sm text-red-500"}>{errors.creditCode}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"registeredCapital"}>注册资本 
<span className={"text-red-500"}>*</span></Label>
<Input id={"registeredCapital"} value={formData.registeredCapital ?? ''} onChange={(e) => { (formData.registeredCapital as any) = e.target?.value ?? e }} type={"number"} min={0} step={1} placeholder={"请输入注册资本（万元）"} className={cn("", { 'border-red-500': errors.registeredCapital })} />
{errors.registeredCapital ? (<p className={"text-sm text-red-500"}>{errors.registeredCapital}</p>) : null}
<p className={"text-xs text-gray-400"}>单位：万元</p></div>
<div className={"space-y-2"}><Label htmlFor={"establishedDate"}>成立日期 
<span className={"text-red-500"}>*</span></Label>
<Input id={"establishedDate"} value={formData.establishedDate ?? ''} onChange={(e) => { (formData.establishedDate as any) = e.target?.value ?? e }} type={"date"} className={cn("", { 'border-red-500': errors.establishedDate })} />
{errors.establishedDate ? (<p className={"text-sm text-red-500"}>{errors.establishedDate}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"legalRepresentative"}>法人代表 
<span className={"text-red-500"}>*</span></Label>
<Input id={"legalRepresentative"} value={formData.legalRepresentative ?? ''} onChange={(e) => { (formData.legalRepresentative as any) = e.target?.value ?? e }} placeholder={"请输入法人代表姓名"} maxLength={50} className={cn("", { 'border-red-500': errors.legalRepresentative })} />
{errors.legalRepresentative ? (<p className={"text-sm text-red-500"}>{errors.legalRepresentative}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"businessScope"}>经营范围 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"businessScope"} value={formData.businessScope ?? ''} onChange={(e) => { formData.businessScope = e.target.value }} rows={4} placeholder={"请输入经营范围"} maxLength={500} className={cn("w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400", { 'border-red-500': errors.businessScope })} />
{errors.businessScope ? (<p className={"text-sm text-red-500"}>{errors.businessScope}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.businessScope.length}
/500</p></div>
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
<div className={"border-b pb-2 mb-4 mt-6"}><h3 className={"font-semibold text-gray-900"}>经营地址</h3></div>
<div className={"space-y-2"}><Label htmlFor={"registeredAddress"}>注册地址 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"registeredAddress"} value={formData.registeredAddress ?? ''} onChange={(e) => { formData.registeredAddress = e.target.value }} rows={3} placeholder={"请输入企业注册地址"} maxLength={255} className={cn("w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400", { 'border-red-500': errors.registeredAddress })} />
{errors.registeredAddress ? (<p className={"text-sm text-red-500"}>{errors.registeredAddress}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.registeredAddress.length}
/255</p></div>
<div className={"space-y-2"}><Label htmlFor={"businessAddress"}>经营地址 
<span className={"text-red-500"}>*</span></Label>
<textarea id={"businessAddress"} value={formData.businessAddress ?? ''} onChange={(e) => { formData.businessAddress = e.target.value }} rows={3} placeholder={"请输入实际经营地址"} maxLength={255} className={cn("w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400", { 'border-red-500': errors.businessAddress })} />
{errors.businessAddress ? (<p className={"text-sm text-red-500"}>{errors.businessAddress}</p>) : null}
<p className={"text-xs text-gray-400"}>{formData.businessAddress.length}
/255</p></div>
<div className={"border-b pb-2 mb-4 mt-6"}><h3 className={"font-semibold text-gray-900"}>备注信息</h3></div>
<div className={"space-y-2"}><Label htmlFor={"remarks"}>备注</Label>
<textarea className={"w-full px-3 py-2 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-gray-400"} id={"remarks"} value={formData.remarks ?? ''} onChange={(e) => { formData.remarks = e.target.value }} rows={3} placeholder={"请输入备注信息（选填）"} maxLength={500} />
<p className={"text-xs text-gray-400"}>{formData.remarks.length}
/500</p></div>
<div className={"bg-blue-50 border border-blue-200 rounded-lg p-4"}><h4 className={"font-medium text-blue-800 mb-2"}>温馨提示</h4>
<ul className={"text-sm text-blue-700 space-y-1"}><li >1. 请确保填写的信息真实、准确、完整，并与营业执照等证件一致</li>
<li >2. 提交后需上传营业执照等相关资质证件</li>
<li >3. 工作人员将在 1-3 个工作日内完成审核</li>
<li >4. 审核结果将通过短信和邮箱通知您</li></ul></div>
<div className={"flex gap-3 justify-end pt-4"}><Button type={"button"} variant={"outline"} onClick={goBack}>取消</Button>
<Button type={"submit"} disabled={submitting.value}>{submitting.value ? (<span className={"animate-spin mr-2"}>⏳</span>) : null}
 
{submitting.value ? '提交中...' : '提交申请'}</Button></div></form></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
