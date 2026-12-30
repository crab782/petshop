import * as React from 'react'
import { toast } from 'sonner'
import { ShoppingCart, X, PawPrint, Package } from 'lucide-react'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '../ui/Dialog'
import { Button } from '../ui/Button'

export type TriggerType = 'live_pet' | 'payment_success' | 'order_detail'

export interface RecommendProduct {
  id: number
  name: string
  price: number
  image?: string
  productType?: 'live_pet' | 'pet_supplies'
  category?: string
  sales?: number
}

export interface RecommendProductsDialogProps {
  open?: boolean
  /** Vue v-model 兼容别名 */
  modelValue?: boolean
  onOpenChange?: (open: boolean) => void
  recommendProducts?: RecommendProduct[]
  /** 旧版 products 属性别名 */
  products?: RecommendProduct[]
  title?: string
  triggerType?: TriggerType
  orderId?: number
  autoClose?: boolean
  /** 对应 Vue add-to-cart 事件，按商品逐个回调 */
  onAddToCart?: (productId: number) => void
  /** 批量回调，便于一次性提交购物车 */
  onBatchAddToCart?: (productIds: number[]) => void
  onClose?: () => void
}

const DEFAULT_TITLES: Record<TriggerType, string> = {
  live_pet: '为您推荐',
  payment_success: '支付成功！为您推荐',
  order_detail: '搭配购买更优惠',
}

/** 对应 Vue RecommendProductsDialog.vue：modelValue/open 受控、选择态重置、逐个商品加购回调 */
const RecommendProductsDialog = ({
  open,
  modelValue,
  onOpenChange,
  recommendProducts,
  products,
  title,
  triggerType = 'live_pet',
  autoClose = false,
  onAddToCart,
  onBatchAddToCart,
  onClose,
}: RecommendProductsDialogProps) => {
  const visible = open ?? modelValue ?? false
  const items = recommendProducts ?? products ?? []
  const [selectedProducts, setSelectedProducts] = React.useState<number[]>([])

  const setVisible = React.useCallback(
    (next: boolean) => onOpenChange?.(next),
    [onOpenChange]
  )

  const [prevVisible, setPrevVisible] = React.useState(visible)
  if (visible !== prevVisible) {
    setPrevVisible(visible)
    if (visible) setSelectedProducts([])
  }

  const toggleSelection = (productId: number) => {
    setSelectedProducts((prev) =>
      prev.includes(productId) ? prev.filter((id) => id !== productId) : [...prev, productId]
    )
  }

  const handleAddToCart = () => {
    if (selectedProducts.length === 0) {
      toast.warning('请选择要添加的商品')
      return
    }
    selectedProducts.forEach((productId) => onAddToCart?.(productId))
    onBatchAddToCart?.([...selectedProducts])
    toast.success(`已添加 ${selectedProducts.length} 件商品到购物车`)
    setVisible(false)
    setSelectedProducts([])
  }

  const handleClose = () => {
    onClose?.()
    if (!autoClose) setVisible(false)
  }

  const remindLater = () => {
    toast.info('稍后提醒')
    setVisible(false)
  }

  const handleImageError = (event: React.SyntheticEvent<HTMLImageElement>) => {
    const target = event.currentTarget
    target.style.display = 'none'
    const placeholder = target.nextElementSibling as HTMLElement | null
    if (placeholder) placeholder.style.display = 'flex'
  }

  return (
    <Dialog open={visible} onOpenChange={setVisible}>
      <DialogContent
        className="sm:max-w-[600px]"
        onInteractOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <div className="flex items-center justify-between w-full">
            <DialogTitle className="flex items-center gap-2 text-base font-bold text-gray-800">
              <ShoppingCart className="w-5 h-5" />
              {title || DEFAULT_TITLES[triggerType] || '为您推荐'}
            </DialogTitle>
            <button
              type="button"
              className="rounded-sm opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
              onClick={handleClose}
            >
              <X className="w-4 h-4" />
              <span className="sr-only">Close</span>
            </button>
          </div>
          <DialogDescription className="sr-only">推荐商品列表</DialogDescription>
        </DialogHeader>

        <div className="min-h-[200px]">
          {items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12 text-gray-400">
              <PawPrint className="w-16 h-16 mb-4 text-gray-300" />
              <p className="text-sm">暂无推荐商品</p>
            </div>
          ) : (
            <div className="flex flex-col gap-3 max-h-[400px] overflow-y-auto pr-1">
              {items.map((product) => {
                const selected = selectedProducts.includes(product.id)
                return (
                  <div
                    key={product.id}
                    className={`flex items-center p-3 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                      selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-400 hover:bg-gray-50'
                    }`}
                    onClick={() => toggleSelection(product.id)}
                  >
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={selected}
                      className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-colors shrink-0 ${
                        selected ? 'bg-blue-500 border-blue-500' : 'border-gray-300 bg-white'
                      }`}
                      onClick={(event) => {
                        event.stopPropagation()
                        toggleSelection(product.id)
                      }}
                    >
                      {selected && (
                        <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                        </svg>
                      )}
                    </button>

                    <div className="relative w-20 h-20 rounded-lg overflow-hidden mx-3 shrink-0 bg-gray-100">
                      <img
                        src={product.image || 'https://placeholder.com/80x80'}
                        alt={product.name}
                        className="w-full h-full object-cover"
                        onError={handleImageError}
                      />
                      <div className="absolute inset-0 hidden items-center justify-center bg-gray-100 text-3xl">
                        <span>🐾</span>
                      </div>
                    </div>

                    <div className="flex-1 flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-medium text-gray-800 truncate flex-1">
                          {product.name}
                        </span>
                        {product.productType && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-100 text-amber-700">
                            {product.productType === 'live_pet' ? (
                              <PawPrint className="w-3 h-3" />
                            ) : (
                              <Package className="w-3 h-3" />
                            )}
                            {product.productType === 'live_pet' ? '活体宠物' : '宠物周边'}
                          </span>
                        )}
                      </div>
                      <div className="flex gap-3 text-xs text-gray-500">
                        {product.category && (
                          <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">
                            {product.category}
                          </span>
                        )}
                        {product.sales ? (
                          <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">
                            销量：{product.sales}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="text-right shrink-0 ml-2">
                      <span className="text-lg font-bold text-red-500">¥{product.price.toFixed(2)}</span>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <DialogFooter className="flex-row justify-between gap-3 sm:justify-between">
          <Button variant="outline" onClick={remindLater}>
            稍后提醒
          </Button>
          <Button disabled={selectedProducts.length === 0} onClick={handleAddToCart}>
            一键加购 ({selectedProducts.length})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}

export { RecommendProductsDialog }
export default RecommendProductsDialog
