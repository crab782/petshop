// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/roles/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card, CardHeader, CardContent } from '@/components/ui/card'
import { getRoleDetail, createRole, updateRole } from '@/api/merchantRole'
import { getPermissionList } from '@/api/merchantPermission'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
interface Permission {
  code: string
  name: string
  children?: Permission[]
}

const router = useRouter()
const route = useRoute()
const submitLoading = ref(false)
const permissionTree = ref<Permission[]>([])

const form = reactive({
  name: '',
  description: '',
  permissions: [] as string[]
})

const isEdit = computed(() => !!route.query.id)

const fetchPermissionList = async () => {
  try {
    const res = await getPermissionList()
    permissionTree.value = res.data || []
  } catch (error) {
    toast.error('获取权限列表失败')
  }
}

const fetchRoleDetail = async (id: number) => {
  try {
    const res = await getRoleDetail(id)
    const data = res.data
    form.name = data.name
    form.description = data.description
    form.permissions = data.permissions || []
  } catch (error) {
    toast.error('获取角色详情失败')
  }
}

const handleTogglePermission = (code: string) => {
  const index = form.permissions.indexOf(code)
  if (index > -1) {
    form.permissions.splice(index, 1)
  } else {
    form.permissions.push(code)
  }
}

const handleSubmit = async () => {
  if (!form.name) {
    toast.error('请输入角色名称')
    return
  }

  if (form.name.length < 2) {
    toast.error('角色名称至少 2 个字符')
    return
  }

  if (form.permissions.length === 0) {
    toast.warning('请至少选择一个权限')
    return
  }

  submitLoading.value = true
  try {
    if (isEdit.value) {
      const roleId = route.query.id as string
      await updateRole(Number(roleId), {
        name: form.name,
        description: form.description,
        permissionCodes: form.permissions
      })
      toast.success('更新成功')
    } else {
      await createRole({
        name: form.name,
        description: form.description,
        permissionCodes: form.permissions
      })
      toast.success('创建成功')
    }
    handleBack()
  } catch (error) {
    toast.error(isEdit.value ? '更新失败' : '创建失败')
  } finally {
    submitLoading.value = false
  }
}

const handleBack = () => {
  router.push('/merchant/roles')
}

onMounted(() => {
  fetchPermissionList()
  if (route.query.id) {
    fetchRoleDetail(Number(route.query.id))
  }
})

    return { __jsx: () => (
<div className={"vs-xq8vvx role-edit-container max-w-2xl mx-auto"}><Card ><CardHeader ><div className={"flex items-center justify-between"}><h2 className={"text-xl font-semibold"}>{isEdit.value ? '编辑角色' : '创建角色'}</h2>
<Button variant={"outline"} onClick={handleBack}>返回</Button></div></CardHeader>
<CardContent ><div className={"space-y-6"}><div className={"space-y-2"}><label className={"text-sm font-medium"}>角色名称 
<span className={"text-red-500"}>*</span></label>
<input className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"} value={form.name ?? ''} onChange={(e) => { form.name = e.target.value }} placeholder={"请输入角色名称"} maxLength={"50"} />
<div className={"text-xs text-muted-foreground text-right"}>{form.name.length}
/50</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>描述</label>
<textarea className={"w-full rounded-md border border-input bg-background px-3 py-2 text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-ring"} value={form.description ?? ''} onChange={(e) => { form.description = e.target.value }} placeholder={"请输入角色描述"} maxLength={"255"} />
<div className={"text-xs text-muted-foreground text-right"}>{form.description.length}
/255</div></div>
<div className={"space-y-2"}><label className={"text-sm font-medium"}>权限选择 
<span className={"text-red-500"}>*</span></label>
<div className={"border rounded-md p-4 max-h-80 overflow-y-auto space-y-1"}>{(permissionTree.value)?.map((perm) => (<><div className={"flex items-center gap-2 p-2 rounded hover:bg-muted"}><input className={"rounded"} type={"checkbox"} checked={form.permissions.includes(perm.code)} onChange={(e) => { handleTogglePermission(perm.code) }} />
<span className={"text-sm font-medium"}>{perm.name}</span></div>
{(perm.children)?.map((child) => (<div className={"flex items-center gap-2 p-2 pl-8 rounded hover:bg-muted"} key={child.code}><input className={"rounded"} type={"checkbox"} checked={form.permissions.includes(child.code)} onChange={(e) => { handleTogglePermission(child.code) }} />
<span className={"text-sm"}>{child.name}</span></div>))}</>))}</div>
{form.permissions.length === 0 ? (<div className={"text-xs text-destructive mt-1"}>请至少选择一个权限</div>) : null}</div>
<div className={"flex gap-2 pt-4"}><Button onClick={handleSubmit} loading={submitLoading.value}>保存</Button>
<Button variant={"outline"} onClick={handleBack}>取消</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
