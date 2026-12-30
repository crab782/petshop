// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/login/Login.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { toast } from 'sonner'
import { Lock, Phone, Store, Settings, Eye, EyeOff } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import request from '@/api/request'

export const Login = LoginPage
export default function LoginPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loginForm = reactive({
  phone: '',
  password: ''
})

const errors = reactive({
  phone: '',
  password: ''
})

const loginLoading = ref(false)
const showPassword = ref(false)

const validatePhone = () => {
  if (!loginForm.phone) {
    errors.phone = '请输入手机号'
    return false
  }
  if (!/^1[3-9]\d{9}$/.test(loginForm.phone)) {
    errors.phone = '请输入正确的11位手机号格式'
    return false
  }
  errors.phone = ''
  return true
}

const validatePassword = () => {
  if (!loginForm.password) {
    errors.password = '请输入密码'
    return false
  }
  if (loginForm.password.length < 6) {
    errors.password = '密码长度至少6位'
    return false
  }
  errors.password = ''
  return true
}

const handleLogin = async () => {
  const isPhoneValid = validatePhone()
  const isPasswordValid = validatePassword()

  if (!isPhoneValid || !isPasswordValid) return

  loginLoading.value = true

  try {
    const response = await request.post('/api/auth/login', {
      loginIdentifier: loginForm.phone,
      password: loginForm.password,
      role: 'user'
    })

    if (response.token) {
      localStorage.setItem('user_token', response.token)
    }
    if (response.user) {
      localStorage.setItem('userInfo', JSON.stringify(response.user))
    }
    toast.success('登录成功')
    router.push('/user/home')
  } catch (error: any) {
    toast.error(error.response?.data?.message || '登录失败，请检查手机号和密码')
  } finally {
    loginLoading.value = false
  }
}

const goToRegister = () => {
  router.push('/register')
}

const goToForgotPassword = () => {
  router.push('/forgot-password')
}

const goToMerchantLogin = () => {
  router.push('/merchant/login')
}

const goToAdminLogin = () => {
  router.push('/admin/login')
}

const togglePasswordVisibility = () => {
  showPassword.value = !showPassword.value
}

    return { __jsx: () => (
<div className={"vs-ysbea5 min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-200 p-5"}><div className={"w-full max-w-md bg-white rounded-xl shadow-lg p-10 relative overflow-hidden"}><div className={"absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-green-500 to-green-600"} />
<div className={"text-center mb-8"}><div className={"flex items-center justify-center mb-5"}><span className={"text-4xl mr-2"}>🐶</span>
<h1 className={"text-xl font-semibold text-gray-800"}>宠物服务平台</h1></div>
<h2 className={"text-2xl font-bold text-gray-800 mb-2"}>用户登录</h2>
<p className={"text-sm text-gray-500"}>欢迎回来</p></div>
<form className={"space-y-5"} onSubmit={(e) => { e.preventDefault(); return (handleLogin)(e) }}><div className={"space-y-2"}><Label htmlFor={"phone"}>手机号</Label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 h-11"} id={"phone"} value={loginForm.phone ?? ''} onChange={(e) => { loginForm.phone = e.target?.value ?? e }} type={"text"} placeholder={"请输入11位手机号"} onBlur={validatePhone} /></div>
{errors.phone ? (<p className={"text-sm text-red-500"}>{errors.phone}</p>) : null}</div>
<div className={"space-y-2"}><Label htmlFor={"password"}>密码</Label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400"} />
<Input className={"pl-10 pr-10 h-11"} id={"password"} value={loginForm.password ?? ''} onChange={(e) => { loginForm.password = e.target?.value ?? e }} type={showPassword.value ? 'text' : 'password'} placeholder={"请输入密码"} onBlur={validatePassword} />
<button className={"absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"} type={"button"} onClick={togglePasswordVisibility}>{!showPassword.value ? (<Eye className={"h-4 w-4"} />) : (<EyeOff className={"h-4 w-4"} />)}
null</button></div>
{errors.password ? (<p className={"text-sm text-red-500"}>{errors.password}</p>) : null}
<div className={"flex justify-end"}><button className={"text-sm font-medium text-green-600 hover:text-green-700 hover:underline"} type={"button"} onClick={goToForgotPassword}> 忘记密码？ </button></div></div>
<Button className={"w-full h-11 text-base font-semibold bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700"} type={"submit"} loading={loginLoading.value}> 登录 </Button>
<div className={"flex items-center justify-center gap-2 mt-4"}><span className={"text-sm text-gray-500"}>还没有账号？</span>
<button className={"text-sm font-medium text-green-600 hover:text-green-700 hover:underline"} type={"button"} onClick={goToRegister}> 立即注册 </button></div>
<div className={"flex items-center justify-center gap-2 mt-4 p-3 rounded-lg border border-dashed border-orange-400 bg-orange-50 cursor-pointer hover:bg-orange-100 hover:border-orange-500 transition-all"} onClick={goToMerchantLogin}><Store className={"h-5 w-5 text-orange-500"} />
<span className={"text-sm font-medium text-orange-600"}>商家登录</span></div>
<div className={"flex items-center justify-center gap-2 mt-3 p-3 rounded-lg border border-dashed border-blue-400 bg-blue-50 cursor-pointer hover:bg-blue-100 hover:border-blue-500 transition-all"} onClick={goToAdminLogin}><Settings className={"h-5 w-5 text-blue-500"} />
<span className={"text-sm font-medium text-blue-600"}>平台登录</span></div></form>
<div className={"flex justify-around mt-8 pt-5 border-t border-gray-100"}><div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🐾</span>
<span className={"text-xs text-gray-500"}>宠物服务</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>📅</span>
<span className={"text-xs text-gray-500"}>在线预约</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🛒</span>
<span className={"text-xs text-gray-500"}>宠物商城</span></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
