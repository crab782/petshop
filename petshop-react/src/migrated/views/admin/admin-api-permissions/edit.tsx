// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-api-permissions/edit.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElInput, ElOption, ElSelect } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getPermissionById, createPermission, updatePermission, getPermissions, type Permission } from '@/api/open-api/permission'
import './edit.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()

const isEdit = computed(() => route.query.action === 'edit')

const form = reactive<Partial<Permission>>({
  name: '',
  code: '',
  description: '',
  path: '',
  method: 'GET',
  category: '',
  parentId: null
})

const parentOptions = ref<Permission[]>([])

const rules = reactive<FormRules>({
  name: [{ required: true, message: '请输入权限名称', trigger: 'blur' }],
  code: [{ required: true, message: '请输入权限代码', trigger: 'blur' }],
  path: [{ required: true, message: '请输入 API 路径', trigger: 'blur' }],
  method: [{ required: true, message: '请选择请求方法', trigger: 'change' }]
})

const submitting = ref(false)

const fetchParentOptions = async () => {
  try {
    const data = await getPermissions({})
    parentOptions.value = data?.filter(p => !p.parentId) || []
  } catch (error) {
  }
}

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getPermissionById(id)
      Object.assign(form, data)
    } catch (error) {
      ElMessage.error('获取权限详情失败')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value && form.id) {
        await updatePermission(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await createPermission(form)
        ElMessage.success('创建成功')
      }
      handleBack()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '创建失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchParentOptions()
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-lrka6y app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >{isEdit.value ? '编辑权限' : '新建权限'}</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={form} rules={rules} label-width={"120px"} style={["max-width: 600px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"权限名称"} prop={"name"}><ElInput modelValue={form.name} onUpdate={(v) => { form.name = v }} placeholder={"请输入权限名称"} /></ElFormItem>
<ElFormItem label={"权限代码"} prop={"code"}><ElInput modelValue={form.code} onUpdate={(v) => { form.code = v }} placeholder={"请输入权限代码，如：api:user:list"} /></ElFormItem>
<ElFormItem label={"描述"} prop={"description"}><ElInput modelValue={form.description} onUpdate={(v) => { form.description = v }} type={"textarea"} rows={3} placeholder={"请输入权限描述"} /></ElFormItem>
<ElFormItem label={"API 路径"} prop={"path"}><ElInput modelValue={form.path} onUpdate={(v) => { form.path = v }} placeholder={"请输入 API 路径，如：/api/users"} /></ElFormItem>
<ElFormItem label={"请求方法"} prop={"method"}><ElSelect modelValue={form.method} onUpdate={(v) => { form.method = v }} placeholder={"请选择请求方法"}><ElOption label={"GET"} value={"GET"} />
<ElOption label={"POST"} value={"POST"} />
<ElOption label={"PUT"} value={"PUT"} />
<ElOption label={"DELETE"} value={"DELETE"} />
<ElOption label={"PATCH"} value={"PATCH"} /></ElSelect></ElFormItem>
<ElFormItem label={"分类"} prop={"category"}><ElInput modelValue={form.category} onUpdate={(v) => { form.category = v }} placeholder={"请输入分类，如：user、order"} /></ElFormItem>
<ElFormItem label={"父级权限"}><ElSelect modelValue={form.parentId} onUpdate={(v) => { form.parentId = v }} placeholder={"请选择父级权限（可选）"} clearable={true}>{(parentOptions.value)?.map((item) => (<ElOption key={item.id} label={item.name} value={item.id} />))}</ElSelect></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}>提交</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
