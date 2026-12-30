// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/Card.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from '@/components/ui/card'
import { withDefaults, defineProps } from '@/migration/compat'
const icon: any = undefined
const image: any = undefined



export default function CardPage() {
  const __vm = useCompatSetup(() => {
interface Props {
  title: string
  description?: string
  icon?: string
  image?: string
  buttonText?: string
  buttonLink?: string
}

const props = withDefaults(defineProps<Props>(), {
  description: '',
  icon: '',
  image: '',
  buttonText: '了解详情',
  buttonLink: '#'
})

    return { __jsx: () => (
<Card className={"vs-nfow6 group transition-all duration-300 hover:-translate-y-1 hover:shadow-lg cursor-pointer"}>{icon || image ? (<CardHeader className={"p-0"}>{icon ? (<div className={"w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4 mx-6 mt-6"}><i className={cn("text-primary text-2xl", icon)} /></div>) : ((image ? (<img className={"w-full h-48 object-cover rounded-t-lg"} src={image} alt={true} />) : null))}
{image ? (<img className={"w-full h-48 object-cover rounded-t-lg"} src={image} alt={true} />) : null}</CardHeader>) : null}
<CardContent className={cn("", { 'pt-0': icon || image })}><CardTitle className={"text-xl mb-3"}>{props.title}</CardTitle>
{props.description ? (<CardDescription className={"text-base"}>{props.description}</CardDescription>) : null}</CardContent>
{props.buttonLink ? (<CardFooter className={"pt-0"}><a className={"inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-white ring-offset-background transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"} href={props.buttonLink}>{props.buttonText}</a></CardFooter>) : null}</Card>
    ) }
  })
  return __vm.__jsx()
}
