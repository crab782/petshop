// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-applications/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElImage, ElInput, ElOption, ElSelect, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getApplicationById, createApplication, updateApplication, type Application } from '@/api/open-api/application'
import './create.migrated.css'
import { ElMessage } from '@/migration/compat/element'


export const Create = CreatePage
export default function CreatePage() {
  const __vm = useCompatSetup(() => {
type FormInstance = any
type FormRules = any
const router = useRouter()
const route = useRoute()
const formRef = ref<FormInstance>()

const isEdit = computed(() => !!route.query.id)

const form = reactive<Partial<Application>>({
  name: '',
  icon: '',
  description: '',
  category: '',
  callbackUrl: '',
  ipWhitelist: []
})

const newIp = ref('')

const rules = reactive<FormRules>({
  name: [
    { required: true, message: '请输入应用名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  description: [
    { required: true, message: '请输入应用描述', trigger: 'blur' },
    { max: 200, message: '不能超过 200 个字符', trigger: 'blur' }
  ],
  category: [
    { required: true, message: '请选择应用分类', trigger: 'change' }
  ],
  callbackUrl: [
    { required: true, message: '请输入回调地址', trigger: 'blur' },
    { type: 'url', message: '请输入有效的 URL', trigger: 'blur' }
  ]
})

const submitting = ref(false)

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getApplicationById(id)
      Object.assign(form, data)
    } catch (error) {
      ElMessage.error('获取应用详情失败')
    }
  }
}

const handleAddIp = () => {
  if (newIp.value && !form.ipWhitelist?.includes(newIp.value)) {
    form.ipWhitelist?.push(newIp.value)
    newIp.value = ''
  }
}

const handleRemoveIp = (index: number) => {
  form.ipWhitelist?.splice(index, 1)
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value && form.id) {
        await updateApplication(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await createApplication(form)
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
  if (!isEdit.value) {
    form.ipWhitelist = []
  }
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-reazlc app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >{isEdit.value ? '编辑应用' : '创建应用'}</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={form} rules={rules} label-width={"120px"} style={["max-width: 700px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"应用名称"} prop={"name"}><ElInput modelValue={form.name} onUpdate={(v) => { form.name = v }} placeholder={"请输入应用名称"} maxLength={"50"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"应用图标"} prop={"icon"}><ElInput modelValue={form.icon} onUpdate={(v) => { form.icon = v }} placeholder={"请输入图标 URL"} />
{form.icon ? (<ElImage src={form.icon} style={["width: 100px; height: 100px; margin-top: 10px; border-radius: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />) : null}</ElFormItem>
<ElFormItem label={"应用描述"} prop={"description"}><ElInput modelValue={form.description} onUpdate={(v) => { form.description = v }} type={"textarea"} rows={4} placeholder={"请输入应用描述"} maxLength={"200"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"分类"} prop={"category"}><ElSelect modelValue={form.category} onUpdate={(v) => { form.category = v }} placeholder={"请选择应用分类"}><ElOption label={"电商应用"} value={"ecommerce"} />
<ElOption label={"社交应用"} value={"social"} />
<ElOption label={"工具应用"} value={"tool"} />
<ElOption label={"企业应用"} value={"enterprise"} />
<ElOption label={"其他"} value={"other"} /></ElSelect></ElFormItem>
<ElFormItem label={"回调地址"} prop={"callbackUrl"}><ElInput modelValue={form.callbackUrl} onUpdate={(v) => { form.callbackUrl = v }} placeholder={"请输入回调地址，如：https://example.com/callback"} /></ElFormItem>
<ElFormItem label={"IP 白名单"}>{(form.ipWhitelist)?.map((ip, index) => (<ElTag key={index} closable={true} onClose={(e) => { handleRemoveIp(index) }} style={["margin-right: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{ip}</ElTag>))}
<ElInput modelValue={newIp.value} onUpdate={(v) => { newIp.value = v }} placeholder={"输入 IP 后按回车添加"} onKeyUp={(e) => { if (e.key !== "Enter") return; return (handleAddIp)(e) }} style={["width: 200px; display: inline-block"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}>提交</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
