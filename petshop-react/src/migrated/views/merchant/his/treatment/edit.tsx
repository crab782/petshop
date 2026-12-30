// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/treatment/edit.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ref } from '@/migration/compat'
import { useRouter } from '@/migration/compat/router'
import { ArrowLeft } from '@/migration/compat/icons'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { CardContent } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const formData = ref({
  petName: '',
  doctorName: '',
  diagnosis: '',
  treatmentPlan: '',
  prescription: ''
})

const handleSubmit = () => {
  console.log('提交诊疗', formData.value)
}

    return { __jsx: () => (
<div className={"vs-5ekbmd p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>诊疗编辑</h2>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
<Card ><CardContent className={"p-6"}><div className={"space-y-4 max-w-2xl"}><div className={"space-y-2"}><Label >宠物名称</Label>
<Input value={formData.value?.petName ?? ''} onChange={(e) => { formData.value.petName = e.target?.value ?? e }} placeholder={"请输入宠物名称"} /></div>
<div className={"space-y-2"}><Label >诊疗医生</Label>
<Input value={formData.value?.doctorName ?? ''} onChange={(e) => { formData.value.doctorName = e.target?.value ?? e }} placeholder={"请输入诊疗医生"} /></div>
<div className={"space-y-2"}><Label >诊断</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.value?.diagnosis ?? ''} onChange={(e) => { formData.value.diagnosis = e.target.value }} rows={"3"} placeholder={"请输入诊断"} /></div>
<div className={"space-y-2"}><Label >治疗方案</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.value?.treatmentPlan ?? ''} onChange={(e) => { formData.value.treatmentPlan = e.target.value }} rows={"3"} placeholder={"请输入治疗方案"} /></div>
<div className={"space-y-2"}><Label >处方</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.value?.prescription ?? ''} onChange={(e) => { formData.value.prescription = e.target.value }} rows={"3"} placeholder={"请输入处方"} /></div>
<div className={"flex justify-end gap-3 pt-4"}><Button variant={"outline"} onClick={(e) => { router.back() }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
