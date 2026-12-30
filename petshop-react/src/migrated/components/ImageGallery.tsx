// @ts-nocheck
/* 由 petshop-vue 自动迁移生成：components/ImageGallery.vue */
import * as React from 'react'
import { useCompatSetup } from '@/migration/compat'
import { ElCompat, ElIcon, ElImage, ElImageViewer } from '@/migration/compat/element'
import { ref } from '@/migration/compat'
import { Image } from '@/migration/compat/icons'
import './ImageGallery.migrated.css'
import { defineProps } from '@/migration/compat'
const images: any = undefined



export const ImageGallery = ImageGalleryPage
export default function ImageGalleryPage() {
  const __vm = useCompatSetup(() => {
// 定义 props 类型
defineProps({
  images: {
    type: Array as () => string[],
    default: () => []
  }
})

// 控制图片预览显示
const showViewer = ref(false)
const initialIndex = ref(0)

// 打开图片预览
const handleImageClick = (index: number) => {
  initialIndex.value = index
  showViewer.value = true
}

// 关闭预览
const handleClose = () => {
  showViewer.value = false
}

    return { __jsx: () => (
<><div className={"vs-5zkycf image-gallery"}>{!images || images.length === 0 ? (<div className={"empty-gallery"}><ElIcon size={64} color={"#c0c4cc"}><ElCompat __tag="Picture"></ElCompat></ElIcon>
<p className={"empty-text"}>暂无图片</p></div>) : (<>{(images)?.map((image, index) => (<div className={"gallery-item"} key={index} onClick={(e) => { handleImageClick(index) }}><ElImage className={"gallery-image"} src={image} alt={`图片 ${index + 1}`} fit={"cover"} lazy={true} vSlotPlaceholder={({ images }) => (<><div className={"image-placeholder"}><ElIcon className={"is-loading"} size={24}><ElCompat __tag="Picture"></ElCompat></ElIcon></div></>)} vSlotError={({ images }) => (<><div className={"image-error"}><ElIcon size={32} color={"#c0c4cc"}><ElCompat __tag="Picture"></ElCompat></ElIcon>
<p className={"error-text"}>加载失败</p></div></>)} /></div>))}</>)}
<>{(images)?.map((image, index) => (<div className={"gallery-item"} key={index} onClick={(e) => { handleImageClick(index) }}><ElImage className={"gallery-image"} src={image} alt={`图片 ${index + 1}`} fit={"cover"} lazy={true} vSlotPlaceholder={({ images }) => (<><div className={"image-placeholder"}><ElIcon className={"is-loading"} size={24}><ElCompat __tag="Picture"></ElCompat></ElIcon></div></>)} vSlotError={({ images }) => (<><div className={"image-error"}><ElIcon size={32} color={"#c0c4cc"}><ElCompat __tag="Picture"></ElCompat></ElIcon>
<p className={"error-text"}>加载失败</p></div></>)} /></div>))}</></div>
{showViewer.value && images && images.length > 0 ? (<ElImageViewer className={"vs-5zkycf"} initialIndex={initialIndex.value} urlList={images} hide-on-click-modal={true} onClose={handleClose} />) : null}</>
    ) }
  })
  return __vm.__jsx()
}
