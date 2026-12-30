// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/Register.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { User, Lock, Mail, Phone, Store, Upload } from '@/migration/compat/icons'
import { useForm, useAsync } from '@/migration/compat/composables'
import { merchantRegister, type MerchantRegisterData } from '@/api/auth'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader } from '@/components/ui/card'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { toast } from 'sonner'

export const Register = RegisterPage
export default function RegisterPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

interface FormData {
  email: string
  password: string
  confirmPassword: string
  phone: string
  contactPerson: string
  name: string
  logo: string
  address: string
  agreeToTerms: boolean
}

const initialFormData: FormData = {
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  contactPerson: '',
  name: '',
  logo: '',
  address: '',
  agreeToTerms: false
}

const {
  formData,
  errors,
  isSubmitting,
  validate,
  handleSubmit
} = useForm<FormData>(initialFormData)

const logoInputMethod = ref<'url' | 'upload'>('url')
const logoUrl = ref('')
const termsDialogVisible = ref(false)
const formErrors = ref<Partial<Record<keyof FormData, string>>>({})

const validationRules: Record<keyof FormData, (value: any) => string | null> = {
  email: (value: string) => {
    if (!value) return '请输入邮箱'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) return '邮箱格式不正确'
    return null
  },
  password: (value: string) => {
    if (!value) return '请输入密码'
    if (value.length < 6) return '密码至少6个字符'
    return null
  },
  confirmPassword: (value: string) => {
    if (!value) return '请确认密码'
    if (value !== formData.password) return '两次输入的密码不一致'
    return null
  },
  phone: (value: string) => {
    if (!value) return '请输入联系电话'
    if (value.length > 20) return '联系电话最多20个字符'
    const phoneRegex = /^1[3-9]\d{9}$/
    if (!phoneRegex.test(value)) return '请输入正确的手机号格式'
    return null
  },
  contactPerson: () => null,
  name: () => null,
  logo: () => null,
  address: () => null,
  agreeToTerms: (value: boolean) => {
    if (!value) return '请阅读并同意注册协议'
    return null
  }
}

const {
  loading: registerLoading,
  error: registerError,
  execute: executeRegister
} = useAsync(async (data: MerchantRegisterData) => {
  return await merchantRegister(data)
})

const handleLogoUrlInput = (value: string) => {
  logoUrl.value = value
  formData.logo = value
}

const handleLogoUploadChange = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const url = URL.createObjectURL(target.files[0])
    logoUrl.value = url
    formData.logo = url
  }
  return false
}

const handleRegister = async () => {
  if (!formData.agreeToTerms) {
    toast.warning('请阅读并同意注册协议')
    return
  }

  const isValid = validate(validationRules)
  if (!isValid) {
    return
  }

  const registerData: MerchantRegisterData = {
    email: formData.email,
    password: formData.password,
    phone: formData.phone,
    contactPerson: formData.contactPerson,
    name: formData.name,
    logo: formData.logo || undefined,
    address: formData.address
  }

  try {
    const result = await executeRegister(registerData)

    if (result) {
      toast.success('注册成功，请等待审核')
      router.push('/login')
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || '注册失败，请稍后重试'
    toast.error(errorMessage)
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToUserRegister = () => {
  router.push('/register')
}

const showTermsDialog = () => {
  termsDialogVisible.value = true
}

    return { __jsx: () => (
<div className={"vs-4hadfe min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 p-5 font-sans"}><div className={"w-full max-w-[450px] bg-white rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] p-10 relative overflow-hidden before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-gradient-to-r before:from-green-500 before:to-green-600"}><div className={"text-center mb-8"}><div className={"flex items-center justify-center mb-5"}><div className={"text-4xl mr-2.5"}>🐶</div>
<h1 className={"text-xl font-semibold"}>宠物服务平台</h1></div>
<h2 className={"text-2xl font-bold mb-2"}>商家注册</h2>
<p className={"text-sm text-gray-600 mb-5"}>创建您的店铺账号，开始您的宠物服务之旅</p></div>
<form className={"mb-5"} onSubmit={(e) => { e.preventDefault(); return (handleRegister)(e) }}><div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>邮箱</label>
<div className={"relative"}><Mail className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input value={formData.value?.email ?? ''} onChange={(e) => { formData.value.email = e.target.value }} type={"email"} placeholder={"请输入邮箱"} className={cn("w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all", { 'border-red-500': errors.value?.email })} /></div>
{errors.value?.email ? (<p className={"text-red-500 text-xs mt-1"}>{errors.value?.email}</p>) : null}</div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>联系电话</label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input value={formData.value?.phone ?? ''} onChange={(e) => { formData.value.phone = e.target.value }} type={"text"} placeholder={"请输入联系电话"} className={cn("w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all", { 'border-red-500': errors.value?.phone })} /></div>
{errors.value?.phone ? (<p className={"text-red-500 text-xs mt-1"}>{errors.value?.phone}</p>) : null}</div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>联系人</label>
<input className={"w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"} value={formData.value?.contactPerson ?? ''} onChange={(e) => { formData.value.contactPerson = e.target.value }} type={"text"} placeholder={"请输入联系人姓名"} /></div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>商家名称</label>
<div className={"relative"}><Store className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input className={"w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"} value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target.value }} type={"text"} placeholder={"请输入商家名称"} /></div></div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>商家Logo</label>
<div className={"w-full"}><div className={"flex gap-4 mb-3"}><button type={"button"} onClick={(e) => { logoInputMethod.value = 'url' }} className={cn("px-3 py-1.5 text-sm rounded-md border transition-colors", logoInputMethod.value === 'url' ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50')}> URL输入 </button>
<button type={"button"} onClick={(e) => { logoInputMethod.value = 'upload' }} className={cn("px-3 py-1.5 text-sm rounded-md border transition-colors", logoInputMethod.value === 'upload' ? 'bg-green-500 text-white border-green-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50')}> 本地上传 </button></div>
<div className={"flex items-start gap-4"}><div className={"flex-1"}>{logoInputMethod.value === 'url' ? (<div ><input className={"w-full px-4 py-2 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all text-sm"} value={formData.value?.logo ?? ''} onChange={(e) => { formData.value.logo = e.target.value }} type={"text"} placeholder={"请输入Logo图片URL"} onInput={(e) => { (e: any) => handleLogoUrlInput(e.target.value) }} /></div>) : (<div ><label className={"cursor-pointer inline-block px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors text-sm"}><Upload className={"w-4 h-4 inline-block mr-1"} />
 选择图片 
<input className={"hidden"} type={"file"} accept={"image/*"} onChange={handleLogoUploadChange} /></label></div>)}
null</div>
<div className={"flex flex-col items-center gap-1"}><div className={"w-[60px] h-[60px] rounded-full overflow-hidden bg-gray-100 flex items-center justify-center"}>{logoUrl.value ? (<img className={"w-full h-full object-cover"} src={logoUrl.value} />) : (<Store className={"w-6 h-6 text-gray-400"} />)}
null</div></div></div></div></div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>地址</label>
<input className={"w-full px-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all"} value={formData.value?.address ?? ''} onChange={(e) => { formData.value.address = e.target.value }} type={"text"} placeholder={"请输入地址"} /></div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>密码</label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input value={formData.value?.password ?? ''} onChange={(e) => { formData.value.password = e.target.value }} type={"password"} placeholder={"请输入密码"} className={cn("w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all", { 'border-red-500': errors.value?.password })} /></div>
{errors.value?.password ? (<p className={"text-red-500 text-xs mt-1"}>{errors.value?.password}</p>) : null}</div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>确认密码</label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input value={formData.value?.confirmPassword ?? ''} onChange={(e) => { formData.value.confirmPassword = e.target.value }} type={"password"} placeholder={"请再次输入密码"} className={cn("w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all", { 'border-red-500': errors.value?.confirmPassword })} /></div>
{errors.value?.confirmPassword ? (<p className={"text-red-500 text-xs mt-1"}>{errors.value?.confirmPassword}</p>) : null}</div>
<div className={"mb-5"}><div className={"flex items-center"}><input className={"w-4 h-4 text-green-500 border-gray-300 rounded focus:ring-green-500"} type={"checkbox"} id={"agreeToTerms"} value={formData.value?.agreeToTerms ?? ''} onChange={(e) => { formData.value.agreeToTerms = e.target.checked }} />
<label className={"ml-2 text-sm text-gray-600"} htmlFor={"agreeToTerms"}> 我已阅读并同意 
<button className={"text-green-500 hover:underline"} type={"button"} onClick={(e) => { e.preventDefault(); return (showTermsDialog)(e) }}>《商家注册协议》</button></label></div>
{errors.value?.agreeToTerms ? (<p className={"text-red-500 text-xs mt-1"}>{errors.value?.agreeToTerms}</p>) : null}</div>
<button className={"w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:from-green-600 hover:to-green-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2.5 relative overflow-hidden"} type={"submit"} disabled={registerLoading.value || isSubmitting.value}>{registerLoading.value || isSubmitting.value ? '注册中...' : '注册'}</button>
<div className={"flex items-center justify-center mt-5 gap-2"}><span className={"text-sm text-gray-600"}>已有账号？</span>
<button className={"text-sm text-green-500 font-medium hover:underline"} type={"button"} onClick={goToLogin}> 立即登录 </button></div>
<div className={"flex items-center my-5"}><div className={"flex-1 h-px bg-gray-200"} />
<span className={"px-3 text-xs text-gray-400"}>或</span>
<div className={"flex-1 h-px bg-gray-200"} /></div>
<div className={"flex items-center justify-center"}><button className={"text-sm text-green-500 font-medium hover:underline"} type={"button"} onClick={goToUserRegister}> 用户注册 </button></div></form>
<div className={"flex justify-around mt-8 pt-5 border-t border-gray-100"}><div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>📊</span>
<span className={"text-xs text-gray-600"}>数据分析</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🛠️</span>
<span className={"text-xs text-gray-600"}>服务管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>💳</span>
<span className={"text-xs text-gray-600"}>订单处理</span></div></div></div>
<Dialog open={termsDialogVisible.value} onOpenChange={(v) => { termsDialogVisible.value = v }}><DialogContent className={"max-w-[600px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >商家注册协议</DialogTitle></DialogHeader>
<div className={"py-4"}><div className={"max-h-[400px] overflow-y-auto px-2.5"}><h3 className={"text-base text-gray-800 my-4"}>第一章 总则</h3>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>本协议是您与本平台之间就商家入驻相关事宜所订立的契约，请您仔细阅读本注册协议，您点击"同意并继续"按钮后，本协议即构成对双方有约束力的法律文件。</p>
<h3 className={"text-base text-gray-800 my-4"}>第二章 商家入驻</h3>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第一条 商家入驻条件：</p>
<ul className={"my-2 pl-5"}><li className={"text-sm text-gray-600 leading-relaxed"}>具有合法经营资格的商户</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>提供真实有效的商家信息</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>遵守平台各项规则和管理制度</li></ul>
<h3 className={"text-base text-gray-800 my-4"}>第三章 权利与义务</h3>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第二条 商家权利：</p>
<ul className={"my-2 pl-5"}><li className={"text-sm text-gray-600 leading-relaxed"}>在平台开展经营活动</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>获取平台提供的相关服务</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>对平台管理提出建议和意见</li></ul>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第三条 商家义务：</p>
<ul className={"my-2 pl-5"}><li className={"text-sm text-gray-600 leading-relaxed"}>保证商品和服务的质量</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>遵守国家法律法规</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>保护消费者合法权益</li>
<li className={"text-sm text-gray-600 leading-relaxed"}>按时缴纳相关费用</li></ul>
<h3 className={"text-base text-gray-800 my-4"}>第四章 审核与违规处理</h3>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第四条 平台有权对商家提交的资料进行审核，审核通过后方可开展经营活动。</p>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第五条 商家如有违规行为，平台有权根据情节轻重进行处罚，包括但不限于：警告、限制功能、终止合作等。</p>
<h3 className={"text-base text-gray-800 my-4"}>第五章 附则</h3>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第六条 本协议自商家注册成功之日起生效。</p>
<p className={"text-sm text-gray-600 leading-relaxed my-2"}>第七条 本协议的解释权归平台所有。</p></div></div>
<DialogFooter ><Button onClick={(e) => { termsDialogVisible.value = false }}>我已阅读</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
