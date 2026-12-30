// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/examination/edit.vue */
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
import { Select } from '@/components/ui/select'
import { SelectTrigger } from '@/components/ui/select'
import { SelectValue } from '@/components/ui/select'
import { SelectContent } from '@/components/ui/select'
import { SelectItem } from '@/components/ui/select'

export const Edit = EditPage
export default function EditPage() {
  const __vm = useCompatSetup(() => {
const router = useRouter()

const formData = ref({
  petName: '',
  examinationType: '',
  examinationItem: '',
  result: ''
})

const handleSubmit = () => {
  console.log('提交检查', formData.value)
}

    return { __jsx: () => (
<div className={"vs-38azr0 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>检查检验编辑</h2>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
<Card ><CardContent className={"p-6"}><div className={"space-y-4 max-w-2xl"}><div className={"space-y-2"}><Label >宠物名称</Label>
<Input value={formData.value?.petName ?? ''} onChange={(e) => { formData.value.petName = e.target?.value ?? e }} placeholder={"请输入宠物名称"} /></div>
<div className={"space-y-2"}><Label >检查类型</Label>
<Select value={formData.value?.examinationType} onValueChange={(v) => { formData.value.examinationType = v }}><SelectTrigger ><SelectValue placeholder={"请选择检查类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"blood"}>血液检查</SelectItem>
<SelectItem value={"xray"}>X 光</SelectItem>
<SelectItem value={"ultrasound"}>B 超</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >检查项目</Label>
<Input value={formData.value?.examinationItem ?? ''} onChange={(e) => { formData.value.examinationItem = e.target?.value ?? e }} placeholder={"请输入检查项目"} /></div>
<div className={"space-y-2"}><Label >检查结果</Label>
<textarea className={"flex h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none"} value={formData.value?.result ?? ''} onChange={(e) => { formData.value.result = e.target.value }} rows={"3"} placeholder={"请输入检查结果"} /></div>
<div className={"flex justify-end gap-3 pt-4"}><Button variant={"outline"} onClick={(e) => { router.back() }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
