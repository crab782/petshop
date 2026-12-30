// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/Login.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { Phone, Lock } from '@/migration/compat/icons'
import axios from 'axios'
import { toast } from 'sonner'

export const Login = LoginPage
export default function LoginPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const loginForm = ref({
  phone: '',
  password: ''
})
const loginLoading = ref(false)
const formErrors = ref({
  phone: '',
  password: ''
})

const validatePhone = (phone: string) => {
  if (!phone) {
    formErrors.value.phone = '请输入手机号'
    return false
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    formErrors.value.phone = '请输入正确的手机号格式'
    return false
  }
  formErrors.value.phone = ''
  return true
}

const validatePassword = (password: string) => {
  if (!password) {
    formErrors.value.password = '请输入密码'
    return false
  }
  if (password.length < 6) {
    formErrors.value.password = '密码至少6个字符'
    return false
  }
  formErrors.value.password = ''
  return true
}

const handleLogin = async () => {
  const isPhoneValid = validatePhone(loginForm.value.phone)
  const isPasswordValid = validatePassword(loginForm.value.password)

  if (!isPhoneValid || !isPasswordValid) return

  loginLoading.value = true

  try {
    const response = await axios.post('/api/auth/merchant/login', {
      loginIdentifier: loginForm.value.phone,
      password: loginForm.value.password
    })

    if (response.data.code === 200 || response.data.code === 0) {
      const result = response.data.data
      if (result.token) {
        localStorage.setItem('merchant_token', result.token)
      }
      if (result.user) {
        localStorage.setItem('merchantInfo', JSON.stringify(result.user))
      }
      toast.success('登录成功')
      router.push('/merchant/home')
    } else {
      toast.error(response.data.message || '登录失败')
    }
  } catch (error: any) {
    toast.error(error.response?.data?.message || '登录失败，请检查手机号和密码')
  } finally {
    loginLoading.value = false
  }
}

const goToRegister = () => {
  router.push('/merchant/register')
}

const goToUserLogin = () => {
  router.push('/login')
}

    return { __jsx: () => (
<div className={"vs-yh7ajm min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-300 p-5 font-sans"}><div className={"w-full max-w-[450px] bg-white rounded-xl shadow-[0_20px_40px_rgba(0,0,0,0.1)] p-10 relative overflow-hidden before:content-[''] before:absolute before:top-0 before:left-0 before:right-0 before:h-1 before:bg-gradient-to-r before:from-green-500 before:to-green-600"}><div className={"text-center mb-8"}><div className={"flex items-center justify-center mb-5"}><div className={"text-4xl mr-2.5"}>🐶</div>
<h1 className={"text-xl font-semibold"}>宠物服务平台</h1></div>
<h2 className={"text-2xl font-bold mb-2"}>商家端登录</h2>
<p className={"text-sm text-gray-600 mb-5"}>欢迎回来，商家朋友</p></div>
<form className={"mb-5"} onSubmit={(e) => { e.preventDefault(); return (handleLogin)(e) }}><div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>手机号</label>
<div className={"relative"}><Phone className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input value={loginForm.value?.phone ?? ''} onChange={(e) => { loginForm.value.phone = e.target.value }} type={"text"} placeholder={"请输入手机号"} onBlur={(e) => { validatePhone(loginForm.value?.phone) }} className={cn("w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all", { 'border-red-500': formErrors.value?.phone })} /></div>
{formErrors.value?.phone ? (<p className={"text-red-500 text-xs mt-1"}>{formErrors.value?.phone}</p>) : null}</div>
<div className={"mb-5"}><label className={"text-sm font-medium text-gray-700 mb-2 block"}>密码</label>
<div className={"relative"}><Lock className={"absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400"} />
<input value={loginForm.value?.password ?? ''} onChange={(e) => { loginForm.value.password = e.target.value }} type={"password"} placeholder={"请输入密码"} onBlur={(e) => { validatePassword(loginForm.value?.password) }} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleLogin)(e) }} className={cn("w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20 transition-all", { 'border-red-500': formErrors.value?.password })} /></div>
{formErrors.value?.password ? (<p className={"text-red-500 text-xs mt-1"}>{formErrors.value?.password}</p>) : null}</div>
<button className={"w-full py-3.5 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-lg text-base font-semibold cursor-pointer transition-all hover:from-green-600 hover:to-green-700 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-green-500/30 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0 disabled:hover:shadow-none mt-2.5"} type={"submit"} disabled={loginLoading.value}>{loginLoading.value ? '登录中...' : '登录'}</button>
<div className={"flex items-center justify-center mt-5 gap-2"}><span className={"text-sm text-gray-600"}>还没有账号？</span>
<button className={"text-sm text-green-500 font-medium hover:underline"} type={"button"} onClick={goToRegister}> 立即注册 </button></div>
<div className={"flex items-center my-5"}><div className={"flex-1 h-px bg-gray-200"} />
<span className={"px-3 text-xs text-gray-400"}>或</span>
<div className={"flex-1 h-px bg-gray-200"} /></div>
<div className={"flex items-center justify-center"}><button className={"text-sm text-green-500 font-medium hover:underline"} type={"button"} onClick={goToUserLogin}> 用户登录 </button></div></form>
<div className={"flex justify-around mt-8 pt-5 border-t border-gray-100"}><div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>📊</span>
<span className={"text-xs text-gray-600"}>数据分析</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>🛠️</span>
<span className={"text-xs text-gray-600"}>服务管理</span></div>
<div className={"flex flex-col items-center gap-1"}><span className={"text-xl"}>💳</span>
<span className={"text-xs text-gray-600"}>订单处理</span></div></div></div></div>
    ) }
  })
  return __vm.__jsx()
}
