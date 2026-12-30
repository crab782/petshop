// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/developer/developer-webhook-subscriptions/create.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElInput, ElOption, ElSelect } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getWebhookSubscriptionById, createWebhookSubscription, updateWebhookSubscription } from '@/api/open-api/webhook'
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

const isEdit = computed(() => !!route.query.id)

const form = reactive({
  applicationId: 0,
  eventTypes: [] as string[],
  callbackUrl: '',
  secretKey: ''
})

const applications = ref<Application[]>([])
const submitting = ref(false)

const rules = reactive<FormRules>({
  applicationId: [{ required: true, message: '请选择应用', trigger: 'change' }],
  eventTypes: [{ required: true, message: '请选择事件类型', trigger: 'change', type: 'array' }],
  callbackUrl: [
    { required: true, message: '请输入回调 URL', trigger: 'blur' },
    { type: 'url', message: '请输入有效的 URL', trigger: 'blur' }
  ]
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

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getWebhookSubscriptionById(id)
      form.applicationId = data.applicationId
      form.eventTypes = data.eventTypes
      form.callbackUrl = data.callbackUrl
      form.secretKey = data.secretKey
    } catch (error) {
      ElMessage.error('获取订阅详情失败')
    }
  }
}

const handleSubmit = async () => {
  if (!formRef.value) return
  
  await formRef.value.validate(async (valid) => {
    if (!valid) return

    submitting.value = true
    try {
      if (isEdit.value && form.applicationId) {
        const id = Number(route.query.id)
        await updateWebhookSubscription(id, form)
        ElMessage.success('更新成功')
      } else {
        await createWebhookSubscription(form)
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
  fetchApplications()
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-l9qaer app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >{isEdit.value ? '编辑订阅' : '创建订阅'}</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={form} rules={rules} label-width={"120px"} style={["max-width: 700px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"所属应用"} prop={"applicationId"}><ElSelect modelValue={form.applicationId} onUpdate={(v) => { form.applicationId = v }} placeholder={"请选择应用"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}>{(applications.value)?.map((app) => (<ElOption key={app.id} label={app.name} value={app.id} />))}</ElSelect></ElFormItem>
<ElFormItem label={"事件类型"} prop={"eventTypes"}><ElSelect modelValue={form.eventTypes} onUpdate={(v) => { form.eventTypes = v }} multiple={true} placeholder={"请选择要订阅的事件类型"} style={["width: 100%"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElOption label={"订单创建"} value={"order.created"} />
<ElOption label={"订单支付"} value={"order.paid"} />
<ElOption label={"订单完成"} value={"order.completed"} />
<ElOption label={"订单取消"} value={"order.cancelled"} />
<ElOption label={"订单退款"} value={"order.refunded"} />
<ElOption label={"商品上架"} value={"product.listed"} />
<ElOption label={"商品下架"} value={"product.unlisted"} />
<ElOption label={"商品库存变更"} value={"product.stock_changed"} />
<ElOption label={"服务预约"} value={"service.appointed"} />
<ElOption label={"服务完成"} value={"service.completed"} />
<ElOption label={"用户注册"} value={"user.registered"} />
<ElOption label={"用户登录"} value={"user.logged_in"} /></ElSelect>
<div style={["margin-top: 5px; color: #999; font-size: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 可多选，选择要订阅的事件类型 </div></ElFormItem>
<ElFormItem label={"回调 URL"} prop={"callbackUrl"}><ElInput modelValue={form.callbackUrl} onUpdate={(v) => { form.callbackUrl = v }} placeholder={"请输入接收 Webhook 的回调 URL"} />
<div style={["margin-top: 5px; color: #999; font-size: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 确保该 URL 可以接收 POST 请求 </div></ElFormItem>
<ElFormItem label={"签名密钥"} prop={"secretKey"}><ElInput modelValue={form.secretKey} onUpdate={(v) => { form.secretKey = v }} placeholder={"请输入签名密钥（可选，用于验证 Webhook 来源）"} />
<div style={["margin-top: 5px; color: #999; font-size: 12px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}> 建议使用随机字符串，用于验证 Webhook 请求的签名 </div></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}>{isEdit.value ? '更新' : '创建'}</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
