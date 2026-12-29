// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/WelcomeItem.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import './WelcomeItem.migrated.css'
import { SlotCompat } from '@/migration/compat/jsx'



export const WelcomeItem = WelcomeItemPage
export default function WelcomeItemPage() {
  const __vm = useCompatSetup(() => {


    return { __jsx: () => (
<div className={"vs-cr82jf item"}><i ><SlotCompat name={"icon"} /></i>
<div className={"details"}><h3 ><SlotCompat name={"heading"} /></h3>
<SlotCompat  /></div></div>
    ) }
  })
  return __vm.__jsx()
}
