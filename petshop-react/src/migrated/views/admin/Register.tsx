// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/Register.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, computed } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { User, Lock, Mail, Phone, PawPrint } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { useForm, useAsync } from '@/migration/compat/composables'
import { adminRegister, type AdminRegisterData } from '@/api/auth'

export const Register = RegisterPage
export default function RegisterPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

interface FormData {
  email: string
  password: string
  confirmPassword: string
  phone: string
  username: string
  agreeToTerms: boolean
}

const initialFormData: FormData = {
  email: '',
  password: '',
  confirmPassword: '',
  phone: '',
  username: '',
  agreeToTerms: false
}

const {
  formData,
  errors,
  isSubmitting,
  isValid,
  setFieldError,
  clearErrors,
  validate,
  handleSubmit
} = useForm<FormData>(initialFormData)

const termsDialogVisible = ref(false)
const formErrors = ref<Record<string, string>>({})

const validationRules: Record<keyof FormData, (value: any) => string | null> = {
  email: () => null,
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
  username: () => null,
  agreeToTerms: (value: boolean) => {
    if (!value) return '请阅读并同意注册协议'
    return null
  }
}

const {
  loading: registerLoading,
  error: registerError,
  execute: executeRegister
} = useAsync(async (data: AdminRegisterData) => {
  return await adminRegister(data)
})

const validateForm = (): boolean => {
  formErrors.value = {}
  
  if (!formData.email) {
    formErrors.value.email = '请输入邮箱'
  }
  
  if (!formData.phone) {
    formErrors.value.phone = '请输入联系电话'
  } else if (!/^1[3-9]\d{9}$/.test(formData.phone)) {
    formErrors.value.phone = '请输入正确的手机号格式'
  }
  
  if (!formData.password) {
    formErrors.value.password = '请输入密码'
  } else if (formData.password.length < 6) {
    formErrors.value.password = '密码至少6个字符'
  }
  
  if (!formData.confirmPassword) {
    formErrors.value.confirmPassword = '请确认密码'
  } else if (formData.confirmPassword !== formData.password) {
    formErrors.value.confirmPassword = '两次输入的密码不一致'
  }
  
  if (!formData.agreeToTerms) {
    formErrors.value.agreeToTerms = '请阅读并同意注册协议'
  }
  
  return Object.keys(formErrors.value).length === 0
}

const handleRegister = async () => {
  if (!validateForm()) return

  const registerData: AdminRegisterData = {
    email: formData.email,
    password: formData.password,
    phone: formData.phone,
    username: formData.username
  }

  try {
    const result = await executeRegister(registerData)

    if (result) {
      toast.success('注册成功，请等待审核')
      router.push('/admin/login')
    }
  } catch (error: any) {
    const errorMessage = error.response?.data?.message || error.message || '注册失败，请稍后重试'
    toast.error(errorMessage)
  }
}

const goToLogin = () => {
  router.push('/admin/login')
}

const goToUserRegister = () => {
  router.push('/register')
}

const showTermsDialog = () => {
  termsDialogVisible.value = true
}

    return { __jsx: () => (
<div className={"vs-mjldk3 min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-100 to-slate-300 p-5"}><Card className={"w-full max-w-[450px] relative overflow-hidden"}><div className={"absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"} />
<CardHeader className={"text-center pb-6"}><div className={"flex items-center justify-center mb-5"}><PawPrint className={"h-9 w-9 mr-2.5 text-green-600"} />
<h1 className={"text-xl font-semibold text-foreground"}>宠物服务平台</h1></div>
<CardTitle className={"text-2xl font-bold"}>平台注册</CardTitle>
<p className={"text-sm text-muted-foreground mt-2"}>创建您的管理员账号，开始管理平台</p></CardHeader>
<CardContent ><form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return (handleRegister)(e) }}><div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>邮箱</label>
<div className={"relative"}><Mail className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input value={formData.value?.email ?? ''} onChange={(e) => { formData.value.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} className={cn("pl-10", formErrors.value?.email ? 'border-red-500' : '')} /></div>
{formErrors.value?.email ? (<p className={"text-xs text-red-500"}>{formErrors.value?.email}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>联系电话</label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input value={formData.value?.phone ?? ''} onChange={(e) => { formData.value.phone = e.target?.value ?? e }} placeholder={"请输入联系电话"} className={cn("pl-10", formErrors.value?.phone ? 'border-red-500' : '')} /></div>
{formErrors.value?.phone ? (<p className={"text-xs text-red-500"}>{formErrors.value?.phone}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>用户名</label>
<div className={"relative"}><User className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-10"} value={formData.value?.username ?? ''} onChange={(e) => { formData.value.username = e.target?.value ?? e }} placeholder={"请输入用户名"} /></div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>密码</label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input value={formData.value?.password ?? ''} onChange={(e) => { formData.value.password = e.target?.value ?? e }} type={"password"} placeholder={"请输入密码"} className={cn("pl-10", formErrors.value?.password ? 'border-red-500' : '')} /></div>
{formErrors.value?.password ? (<p className={"text-xs text-red-500"}>{formErrors.value?.password}</p>) : null}</div>
<div className={"space-y-2"}><label className={"text-sm font-medium text-foreground/80"}>确认密码</label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input value={formData.value?.confirmPassword ?? ''} onChange={(e) => { formData.value.confirmPassword = e.target?.value ?? e }} type={"password"} placeholder={"请再次输入密码"} className={cn("pl-10", formErrors.value?.confirmPassword ? 'border-red-500' : '')} /></div>
{formErrors.value?.confirmPassword ? (<p className={"text-xs text-red-500"}>{formErrors.value?.confirmPassword}</p>) : null}</div>
<div className={"space-y-2"}><div className={"flex items-center gap-2"}><Checkbox id={"terms"} modelValue={formData.value?.agreeToTerms} onUpdate={(v) => { formData.value.agreeToTerms = v }} />
<label className={"text-sm"} htmlFor={"terms"}> 我已阅读并同意 
<button className={"text-green-600 hover:text-green-700 hover:underline"} type={"button"} onClick={(e) => { e.preventDefault(); return (showTermsDialog)(e) }}>《平台管理员注册协议》</button></label></div>
{formErrors.value?.agreeToTerms ? (<p className={"text-xs text-red-500"}>{formErrors.value?.agreeToTerms}</p>) : null}</div>
<Button className={"w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white font-semibold py-3.5"} type={"button"} disabled={registerLoading.value || isSubmitting.value} onClick={handleRegister}>{registerLoading.value || isSubmitting.value ? '注册中...' : '注册'}</Button>
<div className={"flex items-center justify-center gap-2 mt-5"}><span className={"text-sm text-muted-foreground"}>已有账号？</span>
<button className={"text-sm text-green-600 hover:text-green-700 font-medium hover:underline"} type={"button"} onClick={goToLogin}> 立即登录 </button></div>
<div className={"flex items-center my-5"}><div className={"flex-1 h-px bg-gray-200"} />
<span className={"px-3 text-xs text-muted-foreground"}>或</span>
<div className={"flex-1 h-px bg-gray-200"} /></div>
<div className={"flex items-center justify-center"}><button className={"text-sm text-green-600 hover:text-green-700 font-medium hover:underline"} type={"button"} onClick={goToUserRegister}> 用户注册 </button></div></form>
<div className={"flex justify-around mt-8 pt-5 border-t"}><div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>👥</span>
<span className={"text-xs text-muted-foreground"}>用户管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🏪</span>
<span className={"text-xs text-muted-foreground"}>商家管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>⚙️</span>
<span className={"text-xs text-muted-foreground"}>系统设置</span></div></div></CardContent></Card>
<Dialog open={termsDialogVisible.value} onOpenChange={(v) => { termsDialogVisible.value = v }}><DialogContent className={"max-w-[600px] max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >平台管理员注册协议</DialogTitle></DialogHeader>
<div className={"space-y-4 py-4"}><h3 className={"text-base font-semibold"}>第一章 总则</h3>
<p className={"text-sm text-muted-foreground leading-relaxed"}>本协议是您与本平台之间就平台管理员注册相关事宜所订立的契约，请您仔细阅读本注册协议，您点击"同意并继续"按钮后，本协议即构成对双方有约束力的法律文件。</p>
<h3 className={"text-base font-semibold"}>第二章 管理员注册</h3>
<p className={"text-sm text-muted-foreground"}>第一条 管理员注册条件：</p>
<ul className={"text-sm text-muted-foreground list-disc pl-5 space-y-1"}><li >具有完全民事行为能力的自然人</li>
<li >提供真实有效的个人信息</li>
<li >遵守平台各项规则和管理制度</li>
<li >具备一定的管理能力和责任心</li></ul>
<h3 className={"text-base font-semibold"}>第三章 权利与义务</h3>
<p className={"text-sm text-muted-foreground"}>第二条 管理员权利：</p>
<ul className={"text-sm text-muted-foreground list-disc pl-5 space-y-1"}><li >管理平台用户和商家</li>
<li >管理平台服务和商品</li>
<li >管理平台系统设置</li>
<li >获取平台运营数据</li></ul>
<p className={"text-sm text-muted-foreground"}>第三条 管理员义务：</p>
<ul className={"text-sm text-muted-foreground list-disc pl-5 space-y-1"}><li >保证管理行为的合法性</li>
<li >保护用户和商家的合法权益</li>
<li >维护平台的正常运行</li>
<li >保守平台商业秘密</li></ul>
<h3 className={"text-base font-semibold"}>第四章 审核与违规处理</h3>
<p className={"text-sm text-muted-foreground"}>第四条 平台有权对管理员提交的资料进行审核，审核通过后方可获得管理员权限。</p>
<p className={"text-sm text-muted-foreground"}>第五条 管理员如有违规行为，平台有权根据情节轻重进行处罚，包括但不限于：警告、限制权限、终止合作等。</p>
<h3 className={"text-base font-semibold"}>第五章 附则</h3>
<p className={"text-sm text-muted-foreground"}>第六条 本协议自管理员注册成功之日起生效。</p>
<p className={"text-sm text-muted-foreground"}>第七条 本协议的解释权归平台所有。</p></div>
<DialogFooter ><Button onClick={(e) => { termsDialogVisible.value = false }}>我已阅读</Button></DialogFooter></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
