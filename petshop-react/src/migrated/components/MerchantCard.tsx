// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/MerchantCard.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import './MerchantCard.migrated.css'
import { defineProps, defineEmits } from '@/migration/compat'
const title: any = undefined
const iconColor: any = undefined
const icon: any = undefined
const value: any = undefined
const subtitle: any = undefined
const buttonText: any = undefined
const buttonLink: any = undefined



export const MerchantCard = MerchantCardPage
export default function MerchantCardPage() {
  const __vm = useCompatSetup(() => {
defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: String,
    default: ''
  },
  subtitle: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: ''
  },
  iconColor: {
    type: String,
    default: 'primary'
  },
  buttonText: {
    type: String,
    default: ''
  },
  buttonLink: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['button-click'])

const handleButtonClick = () => {
  emit('button-click')
}

    return { __jsx: () => (
<div className={"vs-m8a9jy merchant-card card-hover bg-white rounded-lg shadow-md p-6"}><div className={"flex items-center justify-between mb-4"}><h3 className={"text-lg font-semibold text-gray-700"}>{title}</h3>
<div className={cn("w-12 h-12", `bg-${iconColor}/20 rounded-full flex items-center justify-center`)}><i className={cn("", [icon, `text-${iconColor}`, 'text-2xl'])} /></div></div>
{value ? (<p className={"text-3xl font-bold text-dark"}>{value}</p>) : null}
{subtitle ? (<p className={"text-gray-600 mt-2"}>{subtitle}</p>) : null}
{buttonText ? (<button className={"mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 transition"} href={buttonLink} onClick={handleButtonClick}>{buttonText}</button>) : null}</div>
    ) }
  })
  return __vm.__jsx()
}
