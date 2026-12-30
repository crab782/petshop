import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'sonner'
import { Eye, PawPrint, Store, Trash2 } from 'lucide-react'
import {
  getFavorites,
  getServiceFavorites,
  removeFavorite,
  removeServiceFavorite,
  type FavoriteMerchant,
  type FavoriteService,
} from '@/api/user'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/Dialog'
import { cn } from '@/lib/utils'

type FavoriteTab = 'merchant' | 'service'

interface PendingRemoval {
  type: FavoriteTab
  id: number
  name: string
}

const UserFavoritesPage = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<FavoriteTab>('merchant')
  const [merchantFavorites, setMerchantFavorites] = useState<FavoriteMerchant[]>([])
  const [serviceFavorites, setServiceFavorites] = useState<FavoriteService[]>([])
  const [loading, setLoading] = useState(false)
  const [removing, setRemoving] = useState(false)
  const [pendingRemoval, setPendingRemoval] = useState<PendingRemoval | null>(null)

  const fetchMerchantFavorites = useCallback(async () => {
    try {
      const res = await getFavorites()
      setMerchantFavorites(Array.isArray(res) ? res : [])
    } catch (error) {
      console.error('获取商家收藏列表失败:', error)
      toast.error('获取商家收藏列表失败，请稍后重试')
      setMerchantFavorites([])
    }
  }, [])

  const fetchServiceFavorites = useCallback(async () => {
    try {
      const res = await getServiceFavorites()
      setServiceFavorites(Array.isArray(res) ? res : [])
    } catch (error) {
      console.error('获取服务收藏列表失败:', error)
      toast.error('获取服务收藏列表失败，请稍后重试')
      setServiceFavorites([])
    }
  }, [])

  const fetchAllFavorites = useCallback(async () => {
    setLoading(true)
    try {
      await Promise.all([fetchMerchantFavorites(), fetchServiceFavorites()])
    } finally {
      setLoading(false)
    }
  }, [fetchMerchantFavorites, fetchServiceFavorites])

  useEffect(() => {
    void fetchAllFavorites()
  }, [fetchAllFavorites])

  const handleConfirmRemove = async () => {
    if (!pendingRemoval) return
    setRemoving(true)
    try {
      if (pendingRemoval.type === 'merchant') {
        await removeFavorite(pendingRemoval.id)
        toast.success('已取消收藏')
        await fetchMerchantFavorites()
      } else {
        await removeServiceFavorite(pendingRemoval.id)
        toast.success('已取消收藏')
        await fetchServiceFavorites()
      }
      setPendingRemoval(null)
    } catch (error) {
      console.error('取消收藏失败:', error)
      toast.error('取消收藏失败，请稍后重试')
    } finally {
      setRemoving(false)
    }
  }

  const renderEmpty = (icon: React.ReactNode, text: string) => (
    <div className="flex min-h-[400px] flex-col items-center justify-center gap-4">
      {icon}
      <p className="text-gray-500">{text}</p>
    </div>
  )

  return (
    <div className="favorites-page mx-auto max-w-[1200px] p-5">
      <h1 className="mb-6 text-2xl font-bold text-gray-800">我的收藏</h1>
      <div className="mb-5 flex border-b border-gray-200">
        {(
          [
            { key: 'merchant', label: '商家收藏' },
            { key: 'service', label: '服务收藏' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveTab(tab.key)}
            className={cn(
              'relative px-6 py-3 text-sm font-medium transition-colors',
              activeTab === tab.key
                ? 'border-b-2 border-primary text-primary'
                : 'text-gray-500 hover:text-gray-700'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex min-h-[400px] items-center justify-center">
          <div className="flex items-center gap-2 text-gray-500">
            <div className="h-5 w-5 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            加载中...
          </div>
        </div>
      ) : activeTab === 'merchant' ? (
        merchantFavorites.length === 0 ? (
          renderEmpty(<Store className="h-16 w-16 text-gray-300" />, '暂无收藏商家')
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {merchantFavorites.map((item) => (
              <Card key={item.id} className="overflow-hidden transition-all hover:-translate-y-1 hover:shadow-lg">
                <CardContent className="p-4">
                  <div className="mb-4 flex items-center gap-4">
                    <div className="flex h-[60px] w-[60px] flex-shrink-0 items-center justify-center overflow-hidden rounded-full bg-gray-100 text-2xl">
                      {item.merchantLogo ? (
                        <img
                          src={item.merchantLogo}
                          alt={item.merchantName}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span>🏪</span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 truncate text-base font-medium text-gray-800">
                        {item.merchantName}
                      </h3>
                      <p className="m-0 mt-1 text-xs text-gray-400">
                        收藏于 {item.createTime || item.createdAt || '-'}
                      </p>
                    </div>
                  </div>
                  <div className="mb-4 rounded-lg bg-gray-50 p-3">
                    <div className="mb-2 flex items-start last:mb-0">
                      <span className="flex-shrink-0 text-xs text-gray-400">地址：</span>
                      <span className="break-all text-xs text-gray-600">{item.merchantAddress || '暂无'}</span>
                    </div>
                    <div className="flex items-start">
                      <span className="flex-shrink-0 text-xs text-gray-400">电话：</span>
                      <span className="text-xs text-gray-600">{item.merchantPhone || '暂无'}</span>
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Button
                      className="flex-1"
                      onClick={() => navigate(`/user/merchant/${item.merchantId}`)}
                    >
                      <Eye className="mr-1 h-4 w-4" />
                      查看详情
                    </Button>
                    <Button
                      variant="outline"
                      className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                      onClick={() =>
                        setPendingRemoval({
                          type: 'merchant',
                          id: item.merchantId,
                          name: item.merchantName,
                        })
                      }
                    >
                      <Trash2 className="mr-1 h-4 w-4" />
                      取消收藏
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )
      ) : serviceFavorites.length === 0 ? (
        renderEmpty(<PawPrint className="h-16 w-16 text-gray-300" />, '暂无收藏服务')
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
          {serviceFavorites.map((item) => (
            <Card key={item.id} className="overflow-hidden p-0 transition-all hover:-translate-y-1 hover:shadow-lg">
              <div className="h-[150px] w-full overflow-hidden bg-gray-100">
                {item.serviceImage ? (
                  <img src={item.serviceImage} alt={item.serviceName} className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-5xl">🐾</div>
                )}
              </div>
              <div className="p-4">
                <h3 className="m-0 mb-2 truncate text-base font-medium text-gray-800">{item.serviceName}</h3>
                <p className="m-0 mb-3 text-xs text-gray-400">{item.merchantName}</p>
                <div className="mb-2 flex items-center justify-between">
                  <span className="text-lg font-bold text-red-500">¥{item.servicePrice}</span>
                  <span className="text-xs text-gray-400">{item.serviceDuration || 60} 分钟</span>
                </div>
                <p className="m-0 text-xs text-gray-300">收藏于 {item.createdAt || '-'}</p>
              </div>
              <div className="flex gap-3 px-4 pb-4">
                <Button className="flex-1" onClick={() => navigate(`/user/services/detail/${item.serviceId}`)}>
                  <Eye className="mr-1 h-4 w-4" />
                  查看详情
                </Button>
                <Button
                  variant="outline"
                  className="flex-1 border-red-300 text-red-600 hover:bg-red-50"
                  onClick={() =>
                    setPendingRemoval({
                      type: 'service',
                      id: item.serviceId,
                      name: item.serviceName,
                    })
                  }
                >
                  <Trash2 className="mr-1 h-4 w-4" />
                  取消收藏
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={Boolean(pendingRemoval)} onOpenChange={(open) => !open && setPendingRemoval(null)}>
        <DialogContent className="max-w-[400px]">
          <DialogHeader>
            <DialogTitle>取消收藏</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-gray-600">
            确定要取消收藏「{pendingRemoval?.name}」吗？
          </p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setPendingRemoval(null)}>
              取消
            </Button>
            <Button loading={removing} onClick={handleConfirmRemove}>
              确定
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default UserFavoritesPage
