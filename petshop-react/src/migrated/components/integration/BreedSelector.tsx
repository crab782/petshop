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


export const BreedSelector = BreedSelectorPage
export default function BreedSelectorPage() {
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

defineExpose({
  selectedBreed,
  breeds
})

    return { __jsx: () => (
<div className={"vs-53c9mm p-5"}><div className={"relative mb-5"}><Search className={"absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground"} />
<Input className={"pl-9"} placeholder={"搜索宠物品种"} onInput={handleSearch} /></div>
<div className={"flex items-center justify-center py-10 text-muted-foreground"}><Loader2 className={"h-5 w-5 mr-2 animate-spin"} />
<span >加载中...</span></div>
null
null
<Dialog open={showDetail.value} onOpenChange={(e) => { showDetail.value = e }}><DialogContent className={"max-w-2xl max-h-[80vh] overflow-y-auto"}><DialogHeader ><DialogTitle >{selectedBreed.value?.name || '品种详情'}</DialogTitle></DialogHeader>
<div className={"space-y-4"}><img className={"w-full max-h-72 object-cover rounded-lg"} src={selectedBreed.value?.image} alt={selectedBreed.value?.name} />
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
<div className={"mt-4"}><h4 className={"text-sm font-medium mb-3"}>品种特点</h4>
<ul className={"space-y-2"}>{(selectedBreed.value?.characteristics)?.map((char, index) => (<li className={"py-2 border-b text-sm text-muted-foreground"} key={index}>{char}</li>))}</ul></div></div></DialogContent></Dialog></div>
    ) }
  })
  return __vm.__jsx()
}
