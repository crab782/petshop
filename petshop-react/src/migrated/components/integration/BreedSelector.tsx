// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/integration/BreedSelector.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { cn } from '@/lib/utils'
import { ref, onMounted } from '@/migration/compat'
import { Search, Loader2, PawPrint } from '@/migration/compat/icons'
import { toast } from 'sonner'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { cn } from '@/lib/utils'
import axios from 'axios'
import { defineExpose } from '@/migration/compat'
const BreedSelectorPage: any = undefined



export const BreedSelector = BreedSelectorPage
export default React.forwardRef(function BreedSelectorPage(_props, __exposeRef) {
  const __vm = useCompatSetup(() => {
interface Breed {
  id: string
  name: string
  description: string
  image?: string
  size?: string
  temperament?: string
  lifeSpan?: string
  origin?: string
  weight?: string
  height?: string
  characteristics?: string[]
}

const searchKeyword = ref('')
const breeds = ref<Breed[]>([])
const loading = ref(false)
const selectedBreed = ref<Breed | null>(null)
const showDetail = ref(false)

const loadBreeds = async () => {
  loading.value = true
  try {
    const response = await axios.get('/api/integration/breeds')
    if (response.data.success) {
      breeds.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('加载品种数据失败')
    console.error('Failed to load breeds:', error)
  } finally {
    loading.value = false
  }
}

const handleSearch = async () => {
  if (!searchKeyword.value) {
    await loadBreeds()
    return
  }

  loading.value = true
  try {
    const response = await axios.get('/api/integration/breeds/search', {
      params: { keyword: searchKeyword.value }
    })
    if (response.data.success) {
      breeds.value = response.data.dataList || []
    }
  } catch (error) {
    toast.error('搜索失败')
    console.error('Search failed:', error)
  } finally {
    loading.value = false
  }
}

const selectBreed = (breed: Breed) => {
  selectedBreed.value = breed
  showDetail.value = true
}

onMounted(() => {
  loadBreeds()
})

defineExpose({ get selectedBreed() { return selectedBreed }, get breeds() { return breeds } })

    return { __jsx: () => (
<div className={"vs-53c9mm p-5"}><div className={"relative mb-5"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} value={searchKeyword.value ?? ''} onChange={(e) => { searchKeyword.value = e.target?.value ?? e }} placeholder={"搜索宠物品种"} onInput={handleSearch} /></div>
{loading.value ? (<div className={"flex items-center justify-center py-10 text-muted-foreground"}><Loader2 className={"h-5 w-5 mr-2 animate-spin"} />
<span >加载中...</span></div>) : ((breeds.value?.length > 0 ? (<div className={"grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4"}>{(breeds.value)?.map((breed) => (<div key={breed.id} onClick={(e) => { selectBreed(breed) }} className={cn("", cn(
          'flex gap-3 p-4 border rounded-lg cursor-pointer transition-all duration-300',
          'hover:border-primary hover:shadow-md',
          selectedBreed.value?.id === breed.id && 'border-primary bg-primary/5'
        ))}>{breed.image ? (<img className={"w-20 h-20 object-cover rounded"} src={breed.image} alt={breed.name} />) : null}
<div className={"flex-1 min-w-0"}><h4 className={"text-base font-medium text-foreground mb-2"}>{breed.name}</h4>
<p className={"text-sm text-muted-foreground line-clamp-2 mb-2"}>{breed.description}</p>
<div className={"flex gap-2"}>{breed.size ? (<Badge className={"text-xs"} variant={"secondary"}>{breed.size}</Badge>) : null}
{breed.temperament ? (<Badge className={"text-xs text-green-600 border-green-200"} variant={"outline"}>{breed.temperament}</Badge>) : null}</div></div></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-16 text-muted-foreground"}><PawPrint className={"h-12 w-12 mb-4 text-muted-foreground/50"} />
<p className={"text-sm"}>暂无品种数据</p></div>)))}
{breeds.value?.length > 0 ? (<div className={"grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-4"}>{(breeds.value)?.map((breed) => (<div key={breed.id} onClick={(e) => { selectBreed(breed) }} className={cn("", cn(
          'flex gap-3 p-4 border rounded-lg cursor-pointer transition-all duration-300',
          'hover:border-primary hover:shadow-md',
          selectedBreed.value?.id === breed.id && 'border-primary bg-primary/5'
        ))}>{breed.image ? (<img className={"w-20 h-20 object-cover rounded"} src={breed.image} alt={breed.name} />) : null}
<div className={"flex-1 min-w-0"}><h4 className={"text-base font-medium text-foreground mb-2"}>{breed.name}</h4>
<p className={"text-sm text-muted-foreground line-clamp-2 mb-2"}>{breed.description}</p>
<div className={"flex gap-2"}>{breed.size ? (<Badge className={"text-xs"} variant={"secondary"}>{breed.size}</Badge>) : null}
{breed.temperament ? (<Badge className={"text-xs text-green-600 border-green-200"} variant={"outline"}>{breed.temperament}</Badge>) : null}</div></div></div>))}</div>) : (<div className={"flex flex-col items-center justify-center py-16 text-muted-foreground"}><PawPrint className={"h-12 w-12 mb-4 text-muted-foreground/50"} />
<p className={"text-sm"}>暂无品种数据</p></div>)}
null
<Dialog open={showDetail.value} onOpenChange={(e) => { showDetail.value = e }}><DialogContent className={"max-w-2xl max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{selectedBreed.value?.name || '品种详情'}</DialogTitle></DialogHeader>
{selectedBreed.value ? (<div className={"space-y-4"}>{selectedBreed.value?.image ? (<img className={"w-full max-h-72 object-cover rounded-lg"} src={selectedBreed.value?.image} alt={selectedBreed.value?.name} />) : null}
<p className={"text-sm text-muted-foreground leading-relaxed"}>{selectedBreed.value?.description}</p>
<div className={"grid grid-cols-2 gap-3 text-sm"}><div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>体型</span>
<span className={"font-medium"}>{selectedBreed.value?.size || '-'}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>寿命</span>
<span className={"font-medium"}>{selectedBreed.value?.lifeSpan || '-'}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>性格</span>
<span className={"font-medium"}>{selectedBreed.value?.temperament || '-'}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>原产地</span>
<span className={"font-medium"}>{selectedBreed.value?.origin || '-'}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>体重</span>
<span className={"font-medium"}>{selectedBreed.value?.weight || '-'}</span></div>
<div className={"flex justify-between py-2 border-b"}><span className={"text-muted-foreground"}>身高</span>
<span className={"font-medium"}>{selectedBreed.value?.height || '-'}</span></div></div>
{selectedBreed.value?.characteristics?.length ? (<div className={"mt-4"}><h4 className={"text-sm font-medium mb-3"}>品种特点</h4>
<ul className={"space-y-2"}>{(selectedBreed.value?.characteristics)?.map((char, index) => (<li className={"py-2 border-b text-sm text-muted-foreground"} key={index}>{char}</li>))}</ul></div>) : null}</div>) : null}</DialogContent></Dialog></div>
    ) }
  })
  // defineExpose 暴露的对象通过 ref 提供给父组件（对应 Vue 组件实例 ref）
  React.useImperativeHandle(__exposeRef, () => __vm.__exposed || {}, [])
  return __vm.__jsx()
})
