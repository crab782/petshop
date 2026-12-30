// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/admin/admin-sdk-versions/edit.vue */
import * as React from 'react'
import { useCompatSetup, __bindRef } from '@/migration/compat'
import { ElButton, ElCard, ElForm, ElFormItem, ElInput, ElOption, ElSelect } from '@/migration/compat/element'
import { ref, reactive, onMounted, computed } from '@/migration/compat'
import { useRouter, useRoute } from '@/migration/compat/router'
import { toast } from 'sonner'
import { getSdkVersionById, createSdkVersion, updateSdkVersion, type SdkVersion } from '@/api/open-api/sdk'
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

const form = reactive<Partial<SdkVersion>>({
  language: '',
  version: '',
  description: '',
  downloadUrl: '',
  documentationUrl: '',
  changelog: '',
  status: 'published'
})

const rules = reactive<FormRules>({
  language: [{ required: true, message: '请选择编程语言', trigger: 'change' }],
  version: [{ required: true, message: '请输入版本号', trigger: 'blur' }],
  description: [{ required: true, message: '请输入描述', trigger: 'blur' }],
  downloadUrl: [{ required: true, message: '请输入下载地址', trigger: 'blur' }],
  documentationUrl: [{ required: true, message: '请输入文档地址', trigger: 'blur' }]
})

const submitting = ref(false)

const fetchData = async () => {
  const id = Number(route.query.id)
  if (isEdit.value && id) {
    try {
      const data = await getSdkVersionById(id)
      Object.assign(form, data)
    } catch (error) {
      ElMessage.error('获取 SDK 版本详情失败')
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
        await updateSdkVersion(form.id, form)
        ElMessage.success('更新成功')
      } else {
        await createSdkVersion(form)
        ElMessage.success('发布成功')
      }
      handleBack()
    } catch (error) {
      ElMessage.error(isEdit.value ? '更新失败' : '发布失败')
    } finally {
      submitting.value = false
    }
  })
}

const handleBack = () => {
  router.back()
}

onMounted(() => {
  fetchData()
})

    return { __jsx: () => (
<div className={"vs-tqspj7 app-container"}><ElCard vSlotHeader={() => (<><div className={"card-header"}><span >{isEdit.value ? '编辑 SDK 版本' : '发布 SDK 版本'}</span>
<ElButton onClick={handleBack}>返回</ElButton></div></>)}><ElForm ref={__bindRef(formRef)} model={form} rules={rules} label-width={"120px"} style={["max-width: 700px"].reduce((acc, item) => ({ ...acc, ...(typeof item === 'string' ? {} : item) }), {})}><ElFormItem label={"编程语言"} prop={"language"}><ElSelect modelValue={form.language} onUpdate={(v) => { form.language = v }} placeholder={"请选择编程语言"}><ElOption label={"JavaScript/TypeScript"} value={"javascript"} />
<ElOption label={"Python"} value={"python"} />
<ElOption label={"Java"} value={"java"} />
<ElOption label={"Go"} value={"go"} />
<ElOption label={"PHP"} value={"php"} />
<ElOption label={"C#"} value={"csharp"} /></ElSelect></ElFormItem>
<ElFormItem label={"版本号"} prop={"version"}><ElInput modelValue={form.version} onUpdate={(v) => { form.version = v }} placeholder={"请输入版本号，如：1.0.0"} /></ElFormItem>
<ElFormItem label={"描述"} prop={"description"}><ElInput modelValue={form.description} onUpdate={(v) => { form.description = v }} type={"textarea"} rows={3} placeholder={"请输入版本描述"} /></ElFormItem>
<ElFormItem label={"下载地址"} prop={"downloadUrl"}><ElInput modelValue={form.downloadUrl} onUpdate={(v) => { form.downloadUrl = v }} placeholder={"请输入下载地址"} /></ElFormItem>
<ElFormItem label={"文档地址"} prop={"documentationUrl"}><ElInput modelValue={form.documentationUrl} onUpdate={(v) => { form.documentationUrl = v }} placeholder={"请输入文档地址"} /></ElFormItem>
<ElFormItem label={"更新日志"} prop={"changelog"}><ElInput modelValue={form.changelog} onUpdate={(v) => { form.changelog = v }} type={"textarea"} rows={5} placeholder={"请输入更新日志"} /></ElFormItem>
<ElFormItem ><ElButton type={"primary"} onClick={handleSubmit} loading={submitting.value}>提交</ElButton>
<ElButton onClick={handleBack}>取消</ElButton></ElFormItem></ElForm></ElCard></div>
    ) }
  })
  return __vm.__jsx()
}
