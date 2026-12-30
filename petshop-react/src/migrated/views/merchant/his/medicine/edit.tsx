// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：views/merchant/his/medicine/edit.vue */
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
  name: '',
  type: '',
  specification: '',
  price: 0,
  stock: 0,
  manufacturer: ''
})

const handleSubmit = () => {
  console.log('提交药品', formData.value)
}

    return { __jsx: () => (
<div className={"vs-rel8t7 p-6"}><div className={"flex justify-between items-center mb-6"}><h2 className={"text-2xl font-bold text-gray-800"}>药品编辑</h2>
<Button variant={"outline"} onClick={(e) => { router.back() }}><ArrowLeft className={"h-4 w-4 mr-2"} />
 返回 </Button></div>
<Card ><CardContent className={"p-6"}><div className={"space-y-4 max-w-2xl"}><div className={"space-y-2"}><Label >药品名称</Label>
<Input value={formData.value?.name ?? ''} onChange={(e) => { formData.value.name = e.target?.value ?? e }} placeholder={"请输入药品名称"} /></div>
<div className={"space-y-2"}><Label >药品类型</Label>
<Select value={formData.value?.type} onValueChange={(v) => { formData.value.type = v }}><SelectTrigger ><SelectValue placeholder={"请选择药品类型"} /></SelectTrigger>
<SelectContent ><SelectItem value={"antibiotic"}>抗生素</SelectItem>
<SelectItem value={"painkiller"}>止痛药</SelectItem>
<SelectItem value={"antiinflammatory"}>消炎药</SelectItem></SelectContent></Select></div>
<div className={"space-y-2"}><Label >规格</Label>
<Input value={formData.value?.specification ?? ''} onChange={(e) => { formData.value.specification = e.target?.value ?? e }} placeholder={"请输入规格"} /></div>
<div className={"space-y-2"}><Label >价格</Label>
<Input value={formData.value?.price ?? ''} onChange={(e) => { formData.value.price = e.target?.value ?? e }} type={"number"} min={"0"} step={"0.01"} placeholder={"请输入价格"} /></div>
<div className={"space-y-2"}><Label >库存</Label>
<Input value={formData.value?.stock ?? ''} onChange={(e) => { formData.value.stock = e.target?.value ?? e }} type={"number"} min={"0"} placeholder={"请输入库存"} /></div>
<div className={"space-y-2"}><Label >生产厂家</Label>
<Input value={formData.value?.manufacturer ?? ''} onChange={(e) => { formData.value.manufacturer = e.target?.value ?? e }} placeholder={"请输入生产厂家"} /></div>
<div className={"flex justify-end gap-3 pt-4"}><Button variant={"outline"} onClick={(e) => { router.back() }}>取消</Button>
<Button onClick={handleSubmit}>保存</Button></div></div></CardContent></Card></div>
    ) }
  })
  return __vm.__jsx()
}
