import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Trash2, ShoppingCart, AlertTriangle, Plus, Minus } from 'lucide-react'
import { Card, CardHeader, CardContent } from '@/components/ui/Card'
import { Button } from '@/components/ui/Button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/Dialog'
import { ProductTypeTag } from '@/components/business/ProductTypeTag'
import { getCart, updateCartItem, removeFromCart, type CartItem } from '@/api/user'
import './cart.css'

type CartItemWithRegion = CartItem & { userRegion?: string }

interface GroupedCartItems {
  live_pet: CartItemWithRegion[]
  pet_supplies: CartItemWithRegion[]
}

const CheckboxButton = ({
  checked,
  onChange,
  className = '',
}: {
  checked: boolean
  onChange: () => void
  className?: string
}) => (
  <button
    type="button"
    role="checkbox"
    aria-checked={checked}
    className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${className} ${
      checked ? 'bg-primary border-primary' : 'border-gray-300 bg-white'
    }`}
    onClick={onChange}
  >
    {checked && (
      <svg className="w-3 h-3 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
      </svg>
    )}
  </button>
)

const ProductImage = ({ row }: { row: CartItemWithRegion }) => {
  const [failed, setFailed] = useState(false)
  return (
    <div className="relative w-20 h-20 rounded-lg overflow-hidden flex-shrink-0 bg-gray-100">
      {failed ? (
        <div className="absolute inset-0 flex items-center justify-center text-3xl"><span>🐾</span></div>
      ) : (
        <img
          src={row.productImage || 'https://placeholder.com/80x80'}
          alt={row.productName}
          className="w-full h-full object-cover"
          onError={() => setFailed(true)}
        />
      )}
    </div>
  )
}

const CartTable = ({
  items,
  selectedIds,
  onToggleItem,
  onToggleGroup,
  onQuantityChange,
  onRemove,
}: {
  items: CartItemWithRegion[]
  selectedIds: number[]
  onToggleItem: (id: number) => void
  onToggleGroup: (items: CartItemWithRegion[], select: boolean) => void
  onQuantityChange: (item: CartItemWithRegion, quantity: number) => void
  onRemove: (item: CartItemWithRegion) => void
}) => {
  const allChecked = items.length > 0 && items.every((item) => selectedIds.includes(item.id))
  return (
    <div className="border border-gray-200 rounded-lg overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 border-b border-gray-200">
          <tr>
            <th className="w-[60px] py-3 text-center">
              <CheckboxButton checked={allChecked} className="mx-auto" onChange={() => onToggleGroup(items, !allChecked)} />
            </th>
            <th className="text-left py-3 px-4 text-sm font-medium text-gray-600">商品</th>
            <th className="w-[120px] py-3 text-center text-sm font-medium text-gray-600">单价</th>
            <th className="w-[180px] py-3 text-center text-sm font-medium text-gray-600">数量</th>
            <th className="w-[120px] py-3 text-center text-sm font-medium text-gray-600">小计</th>
            <th className="w-[100px] py-3 text-center text-sm font-medium text-gray-600">操作</th>
          </tr>
        </thead>
        <tbody>
          {items.map((row) => {
            const isLivePet = row.productType === 'live_pet'
            return (
              <tr key={row.id} className="border-b border-gray-100 last:border-b-0 hover:bg-gray-50">
                <td className="py-4 text-center">
                  <CheckboxButton
                    checked={selectedIds.includes(row.id)}
                    className="mx-auto"
                    onChange={() => onToggleItem(row.id)}
                  />
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <ProductImage row={row} />
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className="text-sm font-medium text-gray-800 truncate">{row.productName}</span>
                        <ProductTypeTag type={row.productType || 'pet_supplies'} />
                      </div>
                      <span className="text-xs text-gray-400">{row.merchantName}</span>
                      {isLivePet && (
                        <div className="flex gap-3 text-xs text-gray-600">
                          {row.petBreed && (
                            <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">品种: {row.petBreed}</span>
                          )}
                          {row.petGender && (
                            <span className="inline-flex items-center px-2 py-0.5 bg-blue-50 rounded">
                              性别: {row.petGender === 'male' ? '公' : '母'}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </td>
                <td className="py-4 text-center text-gray-600 font-medium">¥{row.price.toFixed(2)}</td>
                <td className="py-4 text-center">
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      aria-label="减少数量"
                      className="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                      disabled={row.quantity <= 1}
                      onClick={() => onQuantityChange(row, row.quantity - 1)}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="w-10 text-center text-sm">{row.quantity}</span>
                    <button
                      type="button"
                      aria-label="增加数量"
                      className="w-7 h-7 rounded border border-gray-300 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                      disabled={isLivePet || row.quantity >= 99}
                      onClick={() => onQuantityChange(row, row.quantity + 1)}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                  {isLivePet && <span className="text-xs text-amber-500 mt-1 block">限购1件</span>}
                </td>
                <td className="py-4 text-center text-red-500 font-bold text-sm">
                  ¥{(row.price * row.quantity).toFixed(2)}
                </td>
                <td className="py-4 text-center">
                  <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600 hover:bg-red-50" onClick={() => onRemove(row)}>
                    <Trash2 className="w-4 h-4 mr-1" />
                    删除
                  </Button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

export default function UserCartPage() {
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [cartItems, setCartItems] = useState<CartItemWithRegion[]>([])
  const [selectedItems, setSelectedItems] = useState<number[]>([])
  const [confirmDialog, setConfirmDialog] = useState<{
    title: string
    message: string
    action: () => Promise<void>
  } | null>(null)

  const fetchCart = useCallback(async () => {
    setLoading(true)
    try {
      const res = await getCart()
      setCartItems((Array.isArray(res) ? res : []).map((item) => ({
        ...item,
        productName: item.productName || `商品 #${item.productId ?? item.id}`,
        merchantName: item.merchantName || '商家',
        price: Number(item.price) || 0,
        quantity: Number(item.quantity) || 0,
        category: item.category || '通用',
        isNearExpiry: item.isNearExpiry || false,
        prescriptionRequired: item.prescriptionRequired || false,
        prescriptionUploaded: item.prescriptionUploaded || false,
        customInfoFilled: item.customInfoFilled || false,
        coldChain: item.coldChain || false,
        largeSize: item.largeSize || false,
        userRegion: (item as CartItemWithRegion).userRegion || '',
      })))
      setSelectedItems([])
    } catch (error) {
      console.error('获取购物车失败:', error)
      toast.error('获取购物车失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void fetchCart()
  }, [fetchCart])

  const hasLivePets = useMemo(() => cartItems.some((item) => item.productType === 'live_pet'), [cartItems])
  const hasMixedCart = useMemo(
    () => cartItems.some((item) => item.productType === 'live_pet') &&
      cartItems.some((item) => item.productType === 'pet_supplies'),
    [cartItems]
  )

  const groupedItems = useMemo<GroupedCartItems>(() => {
    const groups: GroupedCartItems = { live_pet: [], pet_supplies: [] }
    cartItems.forEach((item) => {
      if (item.productType === 'live_pet') groups.live_pet.push(item)
      else groups.pet_supplies.push(item)
    })
    return groups
  }, [cartItems])

  const selectedCartItems = useMemo(
    () => cartItems.filter((item) => selectedItems.includes(item.id)),
    [cartItems, selectedItems]
  )

  const groupSubtotal = useCallback(
    (items: CartItemWithRegion[]) =>
      items.filter((item) => selectedItems.includes(item.id)).reduce((sum, item) => sum + item.price * item.quantity, 0),
    [selectedItems]
  )

  const livePetTotal = useMemo(() => groupSubtotal(groupedItems.live_pet), [groupSubtotal, groupedItems.live_pet])
  const petSuppliesTotal = useMemo(() => groupSubtotal(groupedItems.pet_supplies), [groupSubtotal, groupedItems.pet_supplies])
  const allSelected = cartItems.length > 0 && selectedItems.length === cartItems.length
  const isIndeterminate = selectedItems.length > 0 && selectedItems.length < cartItems.length
  const totalQuantity = selectedCartItems.reduce((sum, item) => sum + item.quantity, 0)
  const totalAmount = selectedCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0)

  const canCheckout = selectedCartItems.every(
    (item) => !(item.prescriptionRequired && !item.prescriptionUploaded) &&
      !(item.customFields && !item.customInfoFilled)
  )

  const handleQuantityChange = async (item: CartItemWithRegion, quantity: number) => {
    if (quantity < 1) return
    if (item.productType === 'live_pet' && quantity > 1) {
      toast.warning('活体宠物商品限购1件')
      return
    }
    try {
      await updateCartItem(item.id, quantity)
      setCartItems((prev) => prev.map((row) => (row.id === item.id ? { ...row, quantity } : row)))
    } catch (error) {
      console.error('更新数量失败:', error)
      toast.error('更新数量失败，请稍后重试')
      void fetchCart()
    }
  }

  const handleRemove = (item: CartItemWithRegion) => {
    setConfirmDialog({
      title: '确认移除',
      message: '确定要从购物车中移除该商品吗？',
      action: async () => {
        try {
          await removeFromCart(item.id)
          toast.success('已移除')
          await fetchCart()
        } catch (error) {
          console.error('移除商品失败:', error)
          toast.error('移除商品失败，请稍后重试')
        }
      },
    })
  }

  const handleBatchRemove = () => {
    if (selectedItems.length === 0) {
      toast.warning('请选择要删除的商品')
      return
    }
    setConfirmDialog({
      title: '确认删除',
      message: `确定要删除选中的 ${selectedItems.length} 件商品吗？`,
      action: async () => {
        try {
          for (const id of selectedItems) {
            const item = cartItems.find((i) => i.id === id)
            if (item) await removeFromCart(item.id)
          }
          toast.success('已删除选中商品')
          await fetchCart()
        } catch (error) {
          console.error('批量删除商品失败:', error)
          toast.error('批量删除商品失败，请稍后重试')
        }
      },
    })
  }

  const handleSelectAll = (val: boolean) => {
    setSelectedItems(val ? cartItems.map((item) => item.id) : [])
  }

  const toggleItemSelection = (itemId: number) => {
    setSelectedItems((prev) =>
      prev.includes(itemId) ? prev.filter((id) => id !== itemId) : [...prev, itemId]
    )
  }

  const toggleGroupSelection = (items: CartItemWithRegion[], select: boolean) => {
    const ids = new Set(items.map((item) => item.id))
    setSelectedItems((prev) =>
      select
        ? Array.from(new Set([...prev, ...ids]))
        : prev.filter((id) => !ids.has(id))
    )
  }

  const handleSettle = () => {
    if (selectedItems.length === 0) {
      toast.warning('请选择要结算的商品')
      return
    }
    for (const item of selectedCartItems) {
      if (item.prescriptionRequired && !item.prescriptionUploaded) {
        toast.warning(`商品"${item.productName}"需要上传处方才能结算`)
        return
      }
      if (item.customFields && !item.customInfoFilled) {
        toast.warning(`商品"${item.productName}"需要填写定制信息才能结算`)
        return
      }
    }
    navigate({
      pathname: '/user/checkout',
      search: `?items=${encodeURIComponent(JSON.stringify(selectedCartItems.map((item) => ({
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        price: item.price,
        quantity: item.quantity,
        merchantId: item.merchantId,
        merchantName: item.merchantName,
        productType: item.productType,
        petBreed: item.petBreed,
        petGender: item.petGender,
        category: item.category,
        expiryDate: item.expiryDate,
        isNearExpiry: item.isNearExpiry,
        prescriptionRequired: item.prescriptionRequired,
        prescriptionUploaded: item.prescriptionUploaded,
        purchaseLimit: item.purchaseLimit,
        restrictedRegions: item.restrictedRegions,
        customFields: item.customFields,
        customInfoFilled: item.customInfoFilled,
        coldChain: item.coldChain,
        largeSize: item.largeSize,
      }))))}`,
    })
  }

  const tableProps = {
    selectedIds: selectedItems,
    onToggleItem: toggleItemSelection,
    onToggleGroup: toggleGroupSelection,
    onQuantityChange: handleQuantityChange,
    onRemove: handleRemove,
  }

  return (
    <div className="max-w-[1200px] mx-auto cart-page">
      <Card>
        <CardHeader className="border-b">
          <div className="flex justify-between items-center">
            <h2 className="m-0 text-lg font-bold flex items-center gap-2">
              <ShoppingCart className="w-5 h-5" />
              购物车
              {cartItems.length > 0 && <span className="text-sm font-normal text-gray-400">({cartItems.length})</span>}
            </h2>
            {selectedItems.length > 0 && (
              <Button variant="destructive" onClick={handleBatchRemove}>
                删除选中 ({selectedItems.length})
              </Button>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <ShoppingCart className="w-16 h-16 mb-4 text-gray-300" />
              <p className="text-sm mb-4">购物车是空的</p>
              <Button onClick={() => navigate('/user/services/list')}>去逛逛</Button>
            </div>
          ) : (
            <div className="flex gap-5 cart-layout">
              <div className="flex-1 min-w-0">
                {hasLivePets && (
                  <div className="flex items-center gap-2 p-4 mb-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0" />
                    <span className="text-sm">注意：活体宠物商品仅支持专用物流配送或线下自提</span>
                  </div>
                )}

                {hasMixedCart ? (
                  <>
                    {groupedItems.live_pet.length > 0 && (
                      <div className="mb-6">
                        <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-t-lg border border-b-0 border-gray-200">
                          <ProductTypeTag type="live_pet" />
                          <span className="text-sm font-bold text-gray-800">活体宠物</span>
                          <span className="text-xs text-gray-400">({groupedItems.live_pet.length}件)</span>
                          <span className="ml-auto text-sm font-bold text-red-500">
                            小计: ¥{groupSubtotal(groupedItems.live_pet).toFixed(2)}
                          </span>
                        </div>
                        <CartTable items={groupedItems.live_pet} {...tableProps} />
                      </div>
                    )}
                    {groupedItems.pet_supplies.length > 0 && (
                      <div className="mb-6">
                        <div className="flex items-center gap-2 px-4 py-3 bg-gray-50 rounded-t-lg border border-b-0 border-gray-200">
                          <ProductTypeTag type="pet_supplies" />
                          <span className="text-sm font-bold text-gray-800">宠物周边</span>
                          <span className="text-xs text-gray-400">({groupedItems.pet_supplies.length}件)</span>
                          <span className="ml-auto text-sm font-bold text-red-500">
                            小计: ¥{groupSubtotal(groupedItems.pet_supplies).toFixed(2)}
                          </span>
                        </div>
                        <CartTable items={groupedItems.pet_supplies} {...tableProps} />
                      </div>
                    )}
                  </>
                ) : (
                  <CartTable items={cartItems} {...tableProps} />
                )}
              </div>

              <div className="w-[280px] flex-shrink-0 cart-summary">
                <Card className="sticky top-5">
                  <CardContent className="p-5">
                    <h3 className="m-0 mb-4 text-base font-bold text-gray-800">结算信息</h3>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-gray-600 text-sm">已选商品</span>
                      <span className="text-gray-800 text-sm">{selectedItems.length} 种</span>
                    </div>
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-gray-600 text-sm">商品总数</span>
                      <span className="text-gray-800 text-sm">{totalQuantity} 件</span>
                    </div>
                    {hasMixedCart && (
                      <>
                        <hr className="my-3 border-gray-200" />
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <ProductTypeTag type="live_pet" />
                            <span>活体宠物</span>
                          </div>
                          <span className="text-gray-800 text-sm">¥{livePetTotal.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between items-center mb-3">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <ProductTypeTag type="pet_supplies" />
                            <span>宠物周边</span>
                          </div>
                          <span className="text-gray-800 text-sm">¥{petSuppliesTotal.toFixed(2)}</span>
                        </div>
                      </>
                    )}
                    <hr className="my-4 border-gray-200" />
                    <div className="flex justify-between items-center">
                      <span className="text-gray-600 text-sm">应付金额</span>
                      <span className="text-red-500 text-2xl font-bold">¥{totalAmount.toFixed(2)}</span>
                    </div>
                    <Button
                      className="w-full mt-5 h-11 text-base"
                      disabled={selectedItems.length === 0 || !canCheckout}
                      onClick={handleSettle}
                    >
                      去结算 ({selectedItems.length})
                    </Button>
                    {selectedItems.length > 0 && !canCheckout && (
                      <div className="mt-3">
                        <div className="flex items-center gap-2 p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 text-xs">
                          <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                          <span>部分商品不满足结算条件</span>
                        </div>
                      </div>
                    )}
                    <div className="mt-4 pt-4 border-t border-gray-200 text-center">
                      <CheckboxButton
                        checked={allSelected || isIndeterminate}
                        className="inline-flex mr-2 align-middle"
                        onChange={() => handleSelectAll(!allSelected)}
                      />
                      <span className="text-sm text-gray-600 align-middle">全选</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!confirmDialog} onOpenChange={(open) => { if (!open) setConfirmDialog(null) }}>
        <DialogContent>
          <DialogHeader><DialogTitle>{confirmDialog?.title}</DialogTitle></DialogHeader>
          <DialogDescription>{confirmDialog?.message}</DialogDescription>
          <DialogFooter>
            <Button variant="outline" onClick={() => setConfirmDialog(null)}>取消</Button>
            <Button variant="destructive" onClick={async () => {
              const action = confirmDialog?.action
              setConfirmDialog(null)
              if (action) await action()
            }}>确定</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
