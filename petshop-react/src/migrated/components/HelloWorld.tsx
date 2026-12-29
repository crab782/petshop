// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/HelloWorld.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import './HelloWorld.migrated.css'
import { defineProps } from '@/migration/compat'
const msg: any = undefined



export const HelloWorld = HelloWorldPage
export default function HelloWorldPage() {
  const __vm = useCompatSetup(() => {
defineProps<{
  msg: string
}>()

    return { __jsx: () => (
<div className={"vs-dml8y2 greetings"}><h1 className={"green"}>{msg}</h1>
<h3 > You’ve successfully created a project with 
<a href={"https://vite.dev/"} target={"_blank"} rel={"noopener"}>Vite</a>
 + 
<a href={"https://vuejs.org/"} target={"_blank"} rel={"noopener"}>Vue 3</a>
. What's next? </h3></div>
    ) }
  })
  return __vm.__jsx()
}
