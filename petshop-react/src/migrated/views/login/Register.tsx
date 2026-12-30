// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/login/Register.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { User, Lock, Mail, Phone, Eye, EyeOff } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import axios from 'axios'

export const Register = RegisterPage
export default function RegisterPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const registerForm = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const errors = reactive({
  username: '',
  email: '',
  password: '',
  confirmPassword: '',
  phone: ''
})

const registerLoading = ref(false)
const showPassword = ref(false)
const showConfirmPassword = ref(false)

const validateUsername = () => {
  errors.username = ''
  return true
}

const validateEmail = () => {
  errors.email = ''
  return true
}

const validatePassword = () => {
  if (!registerForm.password) {
    errors.password = '请输入密码'
    return false
  }
  if (registerForm.password.length < 6 || registerForm.password.length > 20) {
    errors.password = '密码长度为6-20个字符'
    return false
  }
  errors.password = ''
  return true
}

const validateConfirmPassword = () => {
  if (!registerForm.confirmPassword) {
    errors.confirmPassword = '请确认密码'
    return false
  }
  if (registerForm.confirmPassword !== registerForm.password) {
    errors.confirmPassword = '两次输入的密码不一致'
    return false
  }
  errors.confirmPassword = ''
  return true
}

const validatePhone = () => {
  if (!registerForm.phone) {
    errors.phone = '请输入手机号（必填且唯一）'
    return false
  }
  if (!/^1[3-9]\d{9}$/.test(registerForm.phone)) {
    errors.phone = '请输入正确的11位手机号格式'
    return false
  }
  errors.phone = ''
  return true
}

const handleRegister = async () => {
  const isUsernameValid = validateUsername()
  const isEmailValid = validateEmail()
  const isPasswordValid = validatePassword()
  const isConfirmPasswordValid = validateConfirmPassword()
  const isPhoneValid = validatePhone()

  if (!isUsernameValid || !isEmailValid || !isPasswordValid || !isConfirmPasswordValid || !isPhoneValid) return

  registerLoading.value = true

  try {
    const response = await axios.post('/api/auth/register', {
      username: registerForm.username,
      email: registerForm.email,
      password: registerForm.password,
      phone: registerForm.phone
    })

    if (response.data.code === 200 || response.data.code === 0) {
      toast.success('注册成功，请登录')
      router.push('/login')
    } else {
      toast.error(response.data.message || '注册失败')
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || '注册失败，请稍后重试')
  } finally {
    registerLoading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}

const goToMerchantRegister = () => {
  router.push('/merchant/register')
}

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

const toggleConfirmPasswordVisibility = () => {
  showConfirmPassword.value = !showConfirmPassword.value
}

    return { __jsx: () => (
<div className={"vs-41u6t3 min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 p-5"}><div className={"w-full max-w-md bg-white rounded-xl shadow-lg p-10 relative overflow-hidden"}><div className={"absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"} />
<div className={"text-center mb-8"}><div className={"flex items-center justify-center mb-5"}><span className={"text-4xl mr-2"}>🐶</span>
<h1 className={"text-xl font-semibold text-gray-800"}>宠物服务平台</h1></div>
<h2 className={"text-2xl font-bold text-gray-800 mb-2"}>用户注册</h2>
<p className={"text-sm text-gray-500"}>创建您的账号</p></div>
<form className={"space-y-4"} onSubmit={(e) => { e.preventDefault(); return (handleRegister)(e) }}><div className={"space-y-2"}><Label htmlFor={"username"}> 用户名 
<span className={"text-xs text-gray-400 font-normal"}>(可重复)</span></Label>
<div className={"relative"}><User className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 h-11"} id={"username"} value={registerForm.username ?? ''} onChange={(e) => { registerForm.username = e.target?.value ?? e }} type={"text"} placeholder={"请输入用户名"} onBlur={validateUsername} /></div>
{errors.username ? (<p className={"text-sm text-red-500"}>{errors.username}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"email"}> 邮箱 
<span className={"text-xs text-gray-400 font-normal"}>(可重复)</span></Label>
<div className={"relative"}><Mail className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 h-11"} id={"email"} value={registerForm.email ?? ''} onChange={(e) => { registerForm.email = e.target?.value ?? e }} type={"email"} placeholder={"请输入邮箱"} onBlur={validateEmail} /></div>
{errors.email ? (<p className={"text-sm text-red-500"}>{errors.email}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"phone"}> 手机号 
<span className={"text-xs text-red-500 font-normal"}>(必填且唯一)</span></Label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 h-11"} id={"phone"} value={registerForm.phone ?? ''} onChange={(e) => { registerForm.phone = e.target?.value ?? e }} type={"text"} placeholder={"请输入11位手机号"} onBlur={validatePhone} /></div>
{errors.phone ? (<p className={"text-sm text-red-500"}>{errors.phone}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"password"}>密码</Label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 pr-10 h-11"} id={"password"} value={registerForm.password ?? ''} onChange={(e) => { registerForm.password = e.target?.value ?? e }} type={showPassword.value ? 'text' : 'password'} placeholder={"请输入密码"} onBlur={validatePassword} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={togglePasswordVisibility}>{!showPassword.value ? (<Eye className={"h-4 w-4"} />) : (<EyeOff className={"h-4 w-4"} />)}
null</button></div>
{errors.password ? (<p className={"text-sm text-red-500"}>{errors.password}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"confirmPassword"}>确认密码</Label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 pr-10 h-11"} id={"confirmPassword"} value={registerForm.confirmPassword ?? ''} onChange={(e) => { registerForm.confirmPassword = e.target?.value ?? e }} type={showConfirmPassword.value ? 'text' : 'password'} placeholder={"请再次输入密码"} onBlur={validateConfirmPassword} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={toggleConfirmPasswordVisibility}>{!showConfirmPassword.value ? (<Eye className={"h-4 w-4"} />) : (<EyeOff className={"h-4 w-4"} />)}
null</button></div>
{errors.confirmPassword ? (<p className={"text-sm text-red-500"}>{errors.confirmPassword}</p>) : null}</div>
<Button className={"w-full h-11 text-base font-semibold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"} type={"submit"} loading={registerLoading.value}> 注册 </Button>
<div className={"flex items-center justify-center gap-2 mt-4"}><span className={"text-sm text-gray-500"}>已有账号？</span>
<button className={"text-sm font-medium text-green-600 hover:text-green-700 hover:underline"} type={"button"} onClick={goToLogin}> 立即登录 </button></div>
<div className={"flex items-center justify-center gap-2 mt-3"}><span className={"text-sm text-gray-500"}>是商家？</span>
<button className={"text-sm font-medium text-green-600 hover:text-green-700 hover:underline"} type={"button"} onClick={goToMerchantRegister}> 商家入驻 </button></div></form>
<div className={"flex justify-around mt-8 pt-5 border-t border-gray-100"}><div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🐾</span>
<span className={"text-xs text-gray-500"}>宠物管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>📅</span>
<span className={"text-xs text-gray-500"}>在线预约</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🛍️</span>
<span className={"text-xs text-gray-500"}>宠物商城</span></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
