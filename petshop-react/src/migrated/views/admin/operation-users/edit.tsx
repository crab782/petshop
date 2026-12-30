/* 由 petshop-vue 自动迁移生成：views/admin/operation-users/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, onMounted, computed } from '@/migration/compat'
import { toast } from 'sonner'
import {
  getOperationUserById,
  addOperationUser,
  updateOperationUser,
  getOperationRoles,
  getPermissions,
  type OperationUser,
  type OperationRole,
  type Permission
} from '@/api/admin/operationUser'
import { ArrowLeft } from '@/migration/compat/icons'
import { useRouter, useRoute } from '@/migration/compat/router'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { RouterLinkCompat } from '@/migration/compat/jsx'


export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()
const route = useRoute()

const loading = ref(false)
const saving = ref(false)
const isEdit = ref(false)
const currentUserId = ref<number | null>(null)
const formErrors = ref<Record<string, string>>({})

const roleList = ref<OperationRole[]>([])
const permissionList = ref<Permission[]>([])

const formData = ref({
  name: '',
  phone: '',
  email: '',
  roleId: 0,
  position: '',
  department: '',
  entryDate: '',
  status: 'active' as 'active' | 'disabled',
  permissions: [] as number[]
})

const roleOptions = computed(() => {
  return roleList.value.map(role => ({
    label: role.name,
    value: role.id
  }))
})

const departmentOptions = [
  { label: '运营部', value: '运营部' },
  { label: '客服部', value: '客服部' },
  { label: '市场部', value: '市场部' },
  { label: '技术部', value: '技术部' },
  { label: '人力资源部', value: '人力资源部' },
  { label: '财务部', value: '财务部' }
]

const loadRoles = async () => {
  try {
    const data = await getOperationRoles()
    roleList.value = data.content
  } catch (error) {
    toast.error('加载角色列表失败')
  }
}

const loadPermissions = async () => {
  try {
    const data = await getPermissions()
    permissionList.value = data
  } catch (error) {
    toast.error('加载权限列表失败')
  }
}

const loadUser = async () => {
  const userId = route.query.id as string
  if (!userId) {
    isEdit.value = false
    return
  }

  isEdit.value = true
  currentUserId.value = parseInt(userId)
  loading.value = true

  try {
    const data = await getOperationUserById(currentUserId.value)
    formData.value = {
      name: data.realName,
      phone: data.phone || '',
      email: data.email || '',
      roleId: (data.roles as any)?.[0]?.id || 0,
      position: data.position || '',
      department: data.department || '',
      entryDate: data.entryDate || '',
      status: data.status as 'active' | 'disabled',
      permissions: []
    }
  } catch (error) {
    toast.error('加载用户信息失败')
  } finally {
    loading.value = false
  }
}

const handlePermissionChange = (node: Permission, checked: boolean) => {
  if (checked) {
    if (!formData.value.permissions.includes(node.id)) {
      formData.value.permissions.push(node.id)
    }
  } else {
    const idx = formData.value.permissions.indexOf(node.id)
    if (idx > -1) {
      formData.value.permissions.splice(idx, 1)
    }
  }
}

const isPermissionChecked = (permissionId: number): boolean => {
  return formData.value.permissions.includes(permissionId)
}

const validateForm = () => {
  formErrors.value = {}
  let valid = true

  if (!formData.value.name.trim()) {
    formErrors.value.name = '请输入姓名'
    valid = false
  }

  if (!formData.value.phone.trim()) {
    formErrors.value.phone = '请输入电话'
    valid = false
  } else if (!/^1[3-9]\d{9}$/.test(formData.value.phone)) {
    formErrors.value.phone = '请输入正确的手机号'
    valid = false
  }

  if (!formData.value.email.trim()) {
    formErrors.value.email = '请输入邮箱'
    valid = false
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.value.email)) {
    formErrors.value.email = '请输入正确的邮箱格式'
    valid = false
  }

  if (!formData.value.roleId) {
    formErrors.value.roleId = '请选择角色'
    valid = false
  }

  if (!formData.value.position.trim()) {
    formErrors.value.position = '请输入岗位'
    valid = false
  }

  return valid
}

const handleSubmit = async () => {
  if (!validateForm()) return

  saving.value = true
  try {
    const submitData = {
      username: formData.value.name,
      password: '123456',
      realName: formData.value.name,
      phone: formData.value.phone,
      email: formData.value.email,
      position: formData.value.position,
      department: formData.value.department,
      entryDate: formData.value.entryDate,
      roleIds: formData.value.roleId ? [formData.value.roleId] : []
    }

    if (isEdit.value && currentUserId.value) {
      await updateOperationUser(currentUserId.value, submitData)
      toast.success('更新成功')
    } else {
      await addOperationUser(submitData)
      toast.success('添加成功')
    }

    router.back()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '添加失败')
  } finally {
    saving.value = false
  }
}

const handleBack = () => {
  router.back()
}

onMounted(async () => {
  await loadRoles()
  await loadPermissions()
  await loadUser()
})

    return { __jsx: () => (
<div className={"vs-bttpmf p-6 space-y-6"}><nav className={"flex text-sm text-muted-foreground mb-4"}><RouterLinkCompat className={"hover:text-foreground"} to={"/admin/dashboard"}>首页</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<RouterLinkCompat className={"hover:text-foreground"} to={"/admin/operation-users"}>运营人员管理</RouterLinkCompat>
<span className={"mx-2"}>/</span>
<span className={"text-foreground font-medium"}>{isEdit.value ? '编辑运营人员' : '添加运营人员'}</span></nav>
<Card><CardHeader ><div className={"flex justify-between items-center"}><CardTitle >{isEdit.value ? '编辑运营人员' : '添加运营人员'}</CardTitle>
<Button variant={"outline"} onClick={handleBack}><ArrowLeft className={"mr-2 h-4 w-4"} />
返回</Button></div></CardHeader>
<CardContent ><div className={"space-y-6"}><div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >姓名 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入姓名"} />
{formErrors.value?.name ? (<p className={"text-sm text-destructive"}>{formErrors.value?.name}</p>) : null}</div>
<div className={"space-y-2"}><Label >电话 
<span className={"text-destructive"}>*</span></Label>
<<<<<<< HEAD
<Input value={formData.value?.phone ?? ''} onChange={(e) => { formData.value.phone = e.target?.value ?? e }} placeholder={"请输入手机号"} maxLength={"11"} />
=======
<Input placeholder={"请输入手机号"} maxLength={11} />
>>>>>>> origin/main
{formErrors.value?.phone ? (<p className={"text-sm text-destructive"}>{formErrors.value?.phone}</p>) : null}</div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >邮箱 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.value?.email ?? ''} onChange={(e) => { formData.value.email = e.target?.value ?? e }} placeholder={"请输入邮箱"} type={"email"} />
{formErrors.value?.email ? (<p className={"text-sm text-destructive"}>{formErrors.value?.email}</p>) : null}</div>
<div className={"space-y-2"}><Label >角色 
<span className={"text-destructive"}>*</span></Label>
<<<<<<< HEAD
<Select value={formData.value?.roleId} onValueChange={(v) => { formData.value.roleId = v }}><SelectTrigger ><SelectValue placeholder={"请选择角色"} /></SelectTrigger>
<SelectContent >{(roleOptions.value)?.map((option) => (<SelectItem key={option.value} value={option.value}>{option.label}</SelectItem>))}</SelectContent></Select>
=======
<Select ><SelectTrigger ><SelectValue placeholder={"请选择角色"} /></SelectTrigger>
<SelectContent >{(roleOptions.value)?.map((option) => (<SelectItem key={option.value} value={String(option.value)}>{option.label}</SelectItem>))}</SelectContent></Select>
>>>>>>> origin/main
{formErrors.value?.roleId ? (<p className={"text-sm text-destructive"}>{formErrors.value?.roleId}</p>) : null}</div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >岗位 
<span className={"text-destructive"}>*</span></Label>
<Input value={formData.value?.position ?? ''} onChange={(e) => { formData.value.position = e.target?.value ?? e }} placeholder={"请输入岗位名称"} />
{formErrors.value?.position ? (<p className={"text-sm text-destructive"}>{formErrors.value?.position}</p>) : null}</div>
<div className={"space-y-2"}><Label >部门</Label>
<Select value={formData.value?.department} onValueChange={(v) => { formData.value.department = v }}><SelectTrigger ><SelectValue placeholder={"请选择部门"} /></SelectTrigger>
<SelectContent >{(departmentOptions)?.map((dept) => (<SelectItem key={dept.value} value={dept.value}>{dept.label}</SelectItem>))}</SelectContent></Select></div></div>
<div className={"grid grid-cols-2 gap-4"}><div className={"space-y-2"}><Label >入职日期</Label>
<Input value={formData.value?.entryDate ?? ''} onChange={(e) => { formData.value.entryDate = e.target?.value ?? e }} type={"date"} /></div>
<div className={"space-y-2"}><Label >状态</Label>
<div className={"flex gap-4"}><div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"radio"} value={"active"} value={formData.value?.status ?? ''} onChange={(e) => { formData.value.status = e.target.value }} id={"status-active"} />
<Label htmlFor={"status-active"}>正常</Label></div>
<div className={"flex items-center gap-2"}><input className={"w-4 h-4"} type={"radio"} value={"disabled"} value={formData.value?.status ?? ''} onChange={(e) => { formData.value.status = e.target.value }} id={"status-disabled"} />
<Label htmlFor={"status-disabled"}>禁用</Label></div></div></div></div>
<div className={"space-y-2"}><Label >权限配置</Label>
<div className={"border rounded-lg p-3 max-h-[300px] overflow-y-auto space-y-2"}>{(permissionList.value)?.map((permission) => (<><div className={"flex items-center gap-2"}><Checkbox checked={isPermissionChecked(permission.id)} onCheckedChange={(checked) => { handlePermissionChange(permission, checked === true) }} />
<Label className={"font-medium"}>{permission.name}</Label></div>
{permission.children ? (<div className={"ml-6 space-y-2"}>{(permission.children)?.map((child) => (<div className={"flex items-center gap-2"} key={child.id}><Checkbox checked={isPermissionChecked(child.id)} onCheckedChange={(checked) => { handlePermissionChange(child, checked === true) }} />
<Label >{child.name}</Label></div>))}</div>) : null}</>))}</div></div>
<div className={"flex gap-2 pt-4"}><Button onClick={handleSubmit} disabled={saving.value}>保存</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
