// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-api-keys/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElAlert, ElButton, ElCard, ElDatePicker, ElDescriptions, ElDescriptionsItem, ElDialog, ElForm, ElFormItem, ElInput, ElOption, ElSelect, ElTag } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { createApiKey, type CreateApiKeyParams, type ApiKey } from '@/api/open-api/api-key'
import { getMyApplications, type Application } from '@/api/open-api/application'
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

const form = reactive<CreateApiKeyParams>({
  applicationId: 0,
  keyName: '',
  type: 'test',
  permissions: [],
  expiresAt: undefined
})

const applications = ref<Application[]>([])
const submitting = ref(false)

const createdKey = ref<ApiKey | null>(null)
const secretKey = ref<string>('')
const resultDialogVisible = ref(false)

const rules = reactive<FormRules>({
  applicationId: [{ required: true, message: '请选择应用', trigger: 'change' }],
  keyName: [{ required: true, message: '请输入密钥名称', trigger: 'blur' }],
  type: [{ required: true, message: '请选择密钥类型', trigger: 'change' }],
  permissions: [{ required: true, message: '请选择权限范围', trigger: 'change', type: 'array' }]
})

const fetchApplications = async () => {
  try {
    const data = await getMyApplications({})
    applications.value = data || []
    
    const applicationId = Number(route.query.applicationId)
    if (applicationId && applications.value.find(app => app.id === applicationId)) {
      form.applicationId = applicationId
    }
  } catch (error) {
    ElMessage.error('获取应用列表失败')
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      const data = await createApiKey(form)
      createdKey.value = data.apiKey
      secretKey.value = data.secretKey || ''
      resultDialogVisible.value = true
    } catch (error) {
      ElMessage.error('创建密钥失败')
    } finally {
      submitting.value = false
    }
  })
}

const copyToClipboard = (text: string | undefined) => {
  if (!text) return
  navigator.clipboard.writeText(text)
  ElMessage.success('复制成功')
}

const handleCloseResult = () => {
  resultDialogVisible.value = false
  router.back()
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchApplications()
})

    return { __jsx: () => (
<div className={"vs-nvn69g app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >创建密钥</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={form} rules={rules} label-width={"120px"} style={["max-width: 700px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"所属应用"} prop={"applicationId"}><ElSelect modelValue={form.applicationId} onUpdate={(v) => { form.applicationId = v }} placeholder={"请选择应用"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(applications.value)?.map((app) => (<ElOption key={app.id} label={app.name} value={app.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"密钥名称"} prop={"keyName"}><ElInput modelValue={form.keyName} onUpdate={(v) => { form.keyName = v }} placeholder={"请输入密钥名称"} maxLength={"50"} show-word-limit={true} /></ElFormItem>
<ElFormItem label={"密钥类型"} prop={"type"}><ElSelect modelValue={form.type} onUpdate={(v) => { form.type = v }} placeholder={"请选择密钥类型"}><ElOption label={"测试密钥"} value={"test"}><span >测试密钥</span>
<ElTag size={"small"} type={"warning"} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>测试环境使用</ElTag></ElOption>
<ElOption label={"生产密钥"} value={"production"}><span >生产密钥</span>
<ElTag size={"small"} type={"danger"} style={["margin-left: 8px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>生产环境使用</ElTag></ElOption></ElSelect></ElFormItem>
<ElFormItem label={"权限范围"} prop={"permissions"}><ElSelect modelValue={form.permissions} onUpdate={(v) => { form.permissions = v }} multiple={true} placeholder={"请选择权限范围"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"读取用户信息"} value={"user:read"} />
<ElOption label={"管理用户"} value={"user:write"} />
<ElOption label={"读取订单"} value={"order:read"} />
<ElOption label={"管理订单"} value={"order:write"} />
<ElOption label={"读取商品"} value={"product:read"} />
<ElOption label={"管理商品"} value={"product:write"} />
<ElOption label={"读取服务"} value={"service:read"} />
<ElOption label={"管理服务"} value={"service:write"} /></ElSelect></ElFormItem>
<ElFormItem label={"过期时间"}><ElDatePicker modelValue={form.expiresAt} onUpdate={(v) => { form.expiresAt = v }} type={"datetime"} placeholder={"选择过期时间（可选）"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}>创建密钥</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm>
<ElDialog modelValue={resultDialogVisible.value} onUpdate={(v) => { resultDialogVisible.value = v }} title={"密钥创建成功"} width={"600px"} closeOnClickModal={false} closeOnPressEscape={false} vSlotFooter={() => (<><ElButton type={"primary"} onClick={handleCloseResult}>我知道了</ElButton></>)}><ElAlert title={"请妥善保管密钥信息"} type={"warning"} description={"密钥只会显示一次，关闭后将无法再次查看，请复制保存。"} show-icon={true} style={["margin-bottom: 20px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})} />
<ElDescriptions column={1} border={true}><ElDescriptionsItem label={"密钥名称"}>{createdKey.value?.keyName}</ElDescriptionsItem>
<ElDescriptionsItem label={"API Key"}><div style={["display: flex; justify-content: space-between; align-items: center"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><span >{createdKey.value?.apiKey}</span>
<ElButton size={"small"} onClick={(e) => { copyToClipboard(createdKey.value?.apiKey) }}>复制</ElButton></div></ElDescriptionsItem>
{secretKey.value ? (<ElDescriptionsItem label={"Secret Key"}><div style={["display: flex; justify-content: space-between; align-items: center"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><span style={["font-family: monospace"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{secretKey.value}</span>
<ElButton size={"small"} onClick={(e) => { copyToClipboard(secretKey.value) }}>复制</ElButton></div></ElDescriptionsItem>) : null}
<ElDescriptionsItem label={"类型"}>{createdKey.value?.type === 'production' ? '生产密钥' : '测试密钥'}</ElDescriptionsItem>
<ElDescriptionsItem label={"创建时间"}>{createdKey.value?.createdAt}</ElDescriptionsItem></ElDescriptions></ElDialog></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
