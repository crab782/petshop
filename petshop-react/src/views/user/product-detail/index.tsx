import { useCallback, useEffect, useMemo, useState, type ChangeEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'
import {
  AlertTriangle,
  ChevronRight,
  Clock,
  MapPin,
  Minus,
  Phone,
  Plus,
  ShoppingCart,
  Star,
  Upload,
  User,
} from 'lucide-react'
import {
  addProductFavorite,
  addToCart,
  checkProductFavorite,
  createOrder,
  getAddresses,
  getMerchantInfoById,
  getProductById,
  getProductReviews,
  removeProductFavorite,
  type Product,
  type Review,
} from '@/api/user'
import { uploadFile } from '@/api/upload'
import { ImageGallery, ProductTypeTag, VideoPlayer } from '@/components/business'
import { Avatar } from '@/components/ui/Avatar'
import { Badge } from '@/components/ui/Badge'
import { Button } from '@/components/ui/Button'
import { Card, CardContent } from '@/components/ui/Card'
import { Input } from '@/components/ui/Input'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/Dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/Select'
import { cn } from '@/lib/utils'

interface Address {
  id: number
  contactName: string
  phone: string
  province: string
  city: string
  district: string
  detailAddress: string
}

const safeParseArray = <T,>(value?: string): T[] => {
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? (parsed as T[]) : []
  } catch {
    return []
  }
}

const getStarArray = (rating: number) => Array.from({ length: 5 }, (_, i) => i < rating)

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [product, setProduct] = useState<Product | null>(null)
  const [merchant, setMerchant] = useState<{ name?: string; rating?: number; address?: string; phone?: string } | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [activeTab, setActiveTab] = useState('description')
  const [addresses, setAddresses] = useState<Address[]>([])
  const [selectedAddressId, setSelectedAddressId] = useState<number | null>(null)
  const [buyDialogVisible, setBuyDialogVisible] = useState(false)
  const [reviews, setReviews] = useState<Review[]>([])
  const [isFavorited, setIsFavorited] = useState(false)
  const [favoriteLoading, setFavoriteLoading] = useState(false)

  const [selectedSize, setSelectedSize] = useState('')
  const [customFieldValue, setCustomFieldValue] = useState('')
  const [prescriptionImage, setPrescriptionImage] = useState('')
  const [prescriptionUploading, setPrescriptionUploading] = useState(false)

  const isLivePet = product?.type === 'live_pet'
  const isNearExpiry = product?.isNearExpiry
  const isPrescriptionRequired = product?.prescriptionRequired
  const sizeOptions = useMemo(() => safeParseArray<string>(product?.sizeOptions), [product?.sizeOptions])
  const customFields = useMemo(
    () => safeParseArray<{ label?: string }>(product?.customFields),
    [product?.customFields]
  )
  const hasSizeOptions = sizeOptions.length > 0
  const hasCustomFields = customFields.length > 0
  const filteredActualPhotos = useMemo(() => {
    if (!product?.actualPhotos) return []
    const parsed = safeParseArray<string>(product.actualPhotos)
    return parsed.filter((p) => p && p.trim() !== '')
  }, [product?.actualPhotos])

  const averageRating = useMemo(() => {
    if (reviews.length === 0) return '0'
    const sum = reviews.reduce((acc, r) => acc + (r.rating || 0), 0)
    return (sum / reviews.length).toFixed(1)
  }, [reviews])

  const canPurchase = Boolean(
    product &&
      product.stock > 0 &&
      (!isPrescriptionRequired || prescriptionImage) &&
      (!hasCustomFields || customFieldValue)
  )

  const purchaseButtonText = !product || product.stock <= 0
    ? '缺货'
    : isPrescriptionRequired && !prescriptionImage
    ? '请上传处方'
    : hasCustomFields && !customFieldValue
    ? '请填写定制信息'
    : '立即购买'

  const fetchMerchantInfo = async (merchantId: number) => {
    try {
      setMerchant(await getMerchantInfoById(merchantId))
    } catch {
      setMerchant(null)
    }
  }

  const fetchProductReviews = async (productId: number) => {
    try {
      setReviews((await getProductReviews(productId)) || [])
    } catch {
      setReviews([])
    }
  }

  const checkFavoriteStatus = async (productId: number) => {
    try {
      const res = await checkProductFavorite(productId)
      setIsFavorited((res as { isFavorited?: boolean })?.isFavorited || false)
    } catch {
      setIsFavorited(false)
    }
  }

  const fetchProduct = useCallback(async () => {
    const productId = Number(id)
    if (!Number.isFinite(productId) || productId <= 0) {
      toast.error('无效的商品 ID')
      setProduct(null)
      setMerchant(null)
      setReviews([])
      return
    }
    setLoading(true)
    setProduct(null)
    try {
      const res = await getProductById(productId)
      setProduct(res)
      if (res.stock > 0) setQuantity(1)
      if (res.merchantId) fetchMerchantInfo(res.merchantId)
      fetchProductReviews(productId)
      checkFavoriteStatus(productId)
    } catch {
      toast.error('获取商品详情失败')
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    fetchProduct()
  }, [fetchProduct])

  const fetchAddresses = async () => {
    try {
      const res = (await getAddresses()) || []
      setAddresses(res as Address[])
      if (res.length > 0) setSelectedAddressId(res[0].id)
    } catch {
      setAddresses([])
    }
  }

  const handleAddToCart = async () => {
    if (!product) return
    if (!canPurchase) {
      toast.warning(purchaseButtonText)
      return
    }
    try {
      await addToCart({ productId: product.id, quantity })
      toast.success('已加入购物车')
    } catch {
      toast.error('加入购物车失败')
    }
  }

  const handleBuyNow = () => {
    if (!canPurchase) {
      toast.warning(purchaseButtonText)
      return
    }
    fetchAddresses()
    setBuyDialogVisible(true)
  }

  const handleCreateOrder = async () => {
    if (!product) return
    if (!selectedAddressId) {
      toast.warning('请选择收货地址')
      return
    }
    try {
      const result = await createOrder({
        items: [{ productId: product.id, quantity }],
        addressId: selectedAddressId,
        deliveryMethod: product.deliveryMethod || 'logistics',
        prescriptionUrl: prescriptionImage || undefined,
        customInfo: customFieldValue || undefined,
        specialAttributes: selectedSize || undefined,
      })
      const orderId = Number(result?.orderId ?? result?.id ?? 0)
      toast.success('订单创建成功')
      setBuyDialogVisible(false)
      if (orderId) {
        navigate(`/user/pay?orderId=${orderId}`)
      } else {
        navigate('/user/orders')
      }
    } catch {
      toast.error('创建订单失败')
    }
  }

  const handleToggleFavorite = async () => {
    if (!product) return
    setFavoriteLoading(true)
    try {
      if (isFavorited) {
        await removeProductFavorite(product.id)
        setIsFavorited(false)
        toast.success('已取消收藏')
      } else {
        await addProductFavorite(product.id)
        setIsFavorited(true)
        toast.success('收藏成功')
      }
    } catch {
      toast.error('操作失败')
    } finally {
      setFavoriteLoading(false)
    }
  }

  const handlePrescriptionUpload = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!file.type.startsWith('image/')) {
      toast.error('请选择图片文件')
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error('图片大小不能超过 5MB')
      return
    }
    setPrescriptionUploading(true)
    try {
      const res = await uploadFile(file, 'prescriptions')
      if (!res?.url) {
        toast.error('处方上传失败，未返回图片地址')
        return
      }
      setPrescriptionImage(res.url)
      toast.success('处方上传成功')
    } catch {
      toast.error('处方上传失败')
    } finally {
      setPrescriptionUploading(false)
      event.target.value = ''
    }
  }

  const getCategoryPath = () =>
    product?.category ? product.category.split('>') : []

  return (
    <div className="max-w-[1200px] mx-auto">
      <nav className="flex items-center gap-2 text-sm text-gray-500 mb-5">
        <Link to="/user/services/list" className="hover:text-primary">宠物商店</Link>
        <ChevronRight className="w-4 h-4" />
        {getCategoryPath().map((category, index) => (
          <span key={index} className="flex items-center gap-2">
            <span>{category}</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        ))}
        <span className="text-gray-800">商品详情</span>
      </nav>

      <Card className="overflow-hidden">
        <CardContent className="p-5">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
            </div>
          ) : product ? (
            <div className="product-content">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
                <div className="md:col-span-5">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-[400px] object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-[400px] rounded-lg bg-gray-100 flex items-center justify-center text-7xl">
                      🐾
                    </div>
                  )}
                </div>
                <div className="md:col-span-7">
                  <div className="product-info">
                    <div className="flex justify-between items-start gap-4 mb-4">
                      <h2 className="text-2xl font-bold text-gray-800 m-0">{product.name}</h2>
                      <div className="flex items-center gap-3">
                        {product.type && <ProductTypeTag type={product.type} />}
                        <Button
                          variant={isFavorited ? 'destructive' : 'outline'}
                          loading={favoriteLoading}
                          onClick={handleToggleFavorite}
                          className="flex items-center gap-2"
                        >
                          <Star className={cn('w-4 h-4', isFavorited && 'fill-current')} />
                          {isFavorited ? '已收藏' : '收藏'}
                        </Button>
                      </div>
                    </div>

                    {(isNearExpiry || isPrescriptionRequired || product.secondHandCondition) && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {isNearExpiry && (
                          <Badge className="bg-amber-100 text-amber-700 border-amber-200 flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            临期商品
                          </Badge>
                        )}
                        {isPrescriptionRequired && (
                          <Badge className="bg-red-100 text-red-700 border-red-200">
                            处方商品
                          </Badge>
                        )}
                        {product.secondHandCondition && (
                          <Badge className="bg-blue-100 text-blue-700 border-blue-200">
                            二手商品 - {product.secondHandCondition}
                          </Badge>
                        )}
                      </div>
                    )}

                    <div className="flex items-center gap-5 mb-4">
                      <span className="text-red-500 text-3xl font-bold">¥{product.price}</span>
                      <span className={cn('text-sm', product.stock < 10 ? 'text-amber-500 font-bold' : 'text-gray-400')}>
                        库存：{product.stock}
                      </span>
                    </div>

                    {reviews.length > 0 && (
                      <div className="flex items-center gap-2 mb-4">
                        <div className="flex items-center gap-1">
                          {getStarArray(Math.round(Number(averageRating))).map((isFilled, index) => (
                            <Star
                              key={index}
                              className={cn('w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300')}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-400">({reviews.length}条评价)</span>
                      </div>
                    )}

                    {merchant && (
                      <div className="bg-gray-50 rounded-lg p-4 mb-4">
                        <div className="flex items-center gap-2 mb-3">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-bold text-gray-800">{merchant.name || '未知商家'}</span>
                        </div>
                        <div className="flex flex-col gap-2">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Star className="w-4 h-4 text-gray-400" />
                            <span>评分：{merchant.rating || '暂无'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <MapPin className="w-4 h-4 text-gray-400" />
                            <span>{merchant.address || '暂无地址'}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone className="w-4 h-4 text-gray-400" />
                            <span>{merchant.phone || '暂无联系方式'}</span>
                          </div>
                        </div>
                      </div>
                    )}

                    <p className="text-gray-600 text-sm leading-relaxed mb-6">
                      {product.description || '暂无描述'}
                    </p>

                    {hasSizeOptions && (
                      <div className="flex items-center gap-3 mb-5">
                        <span className="text-gray-600 text-sm min-w-[60px]">尺码:</span>
                        <div className="flex gap-2">
                          {sizeOptions.map((size) => (
                            <Button
                              key={size}
                              variant={selectedSize === size ? 'default' : 'outline'}
                              size="sm"
                              onClick={() => setSelectedSize(size)}
                            >
                              {size}
                            </Button>
                          ))}
                        </div>
                      </div>
                    )}

                    {hasCustomFields && (
                      <div className="flex items-center gap-3 mb-5">
                        <span className="text-gray-600 text-sm min-w-[60px]">
                          {customFields[0]?.label || '定制信息'}:
                        </span>
                        <Input
                          value={customFieldValue}
                          placeholder="请输入定制内容"
                          maxLength={50}
                          className="flex-1"
                          onChange={(e) => setCustomFieldValue(e.target.value)}
                        />
                      </div>
                    )}

                    {isPrescriptionRequired && (
                      <div className="mb-5">
                        <div className="flex items-start gap-2 p-4 bg-amber-50 border border-amber-200 rounded-lg text-amber-700 mb-3">
                          <AlertTriangle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                          <div>
                            <p className="font-medium mb-1">处方药提示</p>
                            <p className="text-sm">
                              根据相关规定，购买处方药需要上传兽医处方。请上传清晰的处方照片或扫描件。
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-3">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handlePrescriptionUpload}
                            className="hidden"
                            id="prescription-upload"
                          />
                          <label htmlFor="prescription-upload">
                            <Button loading={prescriptionUploading} variant="outline" className="flex items-center gap-2">
                              <Upload className="w-4 h-4" />
                              {prescriptionImage ? '重新上传处方' : '上传处方'}
                            </Button>
                          </label>
                          {prescriptionImage && (
                            <div className="ml-3">
                              <img src={prescriptionImage} className="w-[150px] h-[150px] object-cover rounded-lg" alt="处方" />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex items-center gap-3 mb-6">
                      <span className="text-gray-600 text-sm">数量:</span>
                      <div className="flex items-center border rounded-lg">
                        <button
                          type="button"
                          aria-label="减少数量"
                          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                          disabled={product.stock === 0 || quantity <= 1}
                          onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-16 text-center border-x">{quantity}</span>
                        <button
                          type="button"
                          aria-label="增加数量"
                          className="w-10 h-10 flex items-center justify-center hover:bg-gray-100 disabled:opacity-50"
                          disabled={product.stock === 0 || quantity >= product.stock}
                          onClick={() => setQuantity((prev) => Math.min(product.stock, prev + 1))}
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex gap-4">
                      <Button size="lg" disabled={!canPurchase} onClick={handleBuyNow} className="flex-1">
                        {purchaseButtonText}
                      </Button>
                      <Button
                        variant="outline"
                        size="lg"
                        disabled={!canPurchase}
                        onClick={handleAddToCart}
                        className="flex items-center gap-2"
                      >
                        <ShoppingCart className="w-4 h-4" />
                        加入购物车
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <p>商品不存在</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card className="mt-5">
        <CardContent className="p-0">
          <div className="border-b">
            <div className="flex">
              <button
                type="button"
                className={cn(
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                  activeTab === 'description' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                )}
                onClick={() => setActiveTab('description')}
              >
                商品介绍
              </button>
              <button
                type="button"
                className={cn(
                  'px-6 py-4 text-sm font-medium border-b-2 transition-colors',
                  activeTab === 'reviews' ? 'text-primary border-primary' : 'text-gray-500 border-transparent hover:text-gray-700'
                )}
                onClick={() => setActiveTab('reviews')}
              >
                评价列表
              </button>
            </div>
          </div>

          {activeTab === 'description' ? (
            <div className="p-5">
              {isLivePet && product ? (
                <div className="live-pet-detail">
                  <div className="border-l-4 border-primary pl-4 mb-6">
                    <h3 className="text-base font-medium text-gray-800 mb-2">基本信息</h3>
                  </div>
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    {product.petBreed && (
                      <div className="flex gap-2"><span className="text-gray-400 font-bold whitespace-nowrap">品种:</span><span>{product.petBreed}</span></div>
                    )}
                    {product.petGender && (
                      <div className="flex gap-2"><span className="text-gray-400 font-bold whitespace-nowrap">性别:</span><span>{product.petGender === 'male' ? '公' : '母'}</span></div>
                    )}
                    {product.birthDate && (
                      <div className="flex gap-2"><span className="text-gray-400 font-bold whitespace-nowrap">出生日期:</span><span>{product.birthDate}</span></div>
                    )}
                    {product.weight !== undefined && product.weight !== null && (
                      <div className="flex gap-2"><span className="text-gray-400 font-bold whitespace-nowrap">体重:</span><span>{product.weight} kg</span></div>
                    )}
                    {product.coatColor && (
                      <div className="flex gap-2"><span className="text-gray-400 font-bold whitespace-nowrap">毛色:</span><span>{product.coatColor}</span></div>
                    )}
                    {product.coatPattern && (
                      <div className="flex gap-2"><span className="text-gray-400 font-bold whitespace-nowrap">花纹:</span><span>{product.coatPattern}</span></div>
                    )}
                  </div>

                  {product.appearanceDescription && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">品相描述</h3></div>
                      <p className="text-gray-600 leading-relaxed">{product.appearanceDescription}</p>
                    </div>
                  )}
                  {product.bloodlineGrade && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">血统等级</h3></div>
                      <p className="text-gray-600 leading-relaxed">{product.bloodlineGrade}</p>
                    </div>
                  )}
                  {product.parentInfo && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">父母信息</h3></div>
                      <p className="text-gray-600 leading-relaxed">{product.parentInfo}</p>
                    </div>
                  )}

                  <div className="mb-6">
                    <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">健康记录</h3></div>
                    {[
                      { label: '疫苗记录', value: product.vaccinationRecords },
                      { label: '驱虫记录', value: product.dewormingRecords },
                      { label: '检疫证明', value: product.quarantineCertificate },
                      { label: '芯片编号', value: product.chipNumber },
                      { label: '是否绝育', value: product.neutered !== undefined ? (product.neutered ? '已绝育' : '未绝育') : undefined },
                    ].map((record) =>
                      record.value ? (
                        <div key={record.label} className="mb-4">
                          <h4 className="text-sm font-bold text-gray-800 mb-2">{record.label}</h4>
                          <p className="text-gray-600 leading-relaxed pl-3 border-l-2 border-blue-400">{record.value}</p>
                        </div>
                      ) : null
                    )}
                  </div>

                  {filteredActualPhotos.length > 0 && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">实拍图片</h3></div>
                      <ImageGallery images={filteredActualPhotos} />
                    </div>
                  )}
                  {product.shortVideoUrl && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">短视频</h3></div>
                      <VideoPlayer videoUrl={product.shortVideoUrl} />
                    </div>
                  )}
                  {product.detailedDescription && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">详细介绍</h3></div>
                      <div className="text-gray-600 leading-relaxed whitespace-pre-wrap break-words">{product.detailedDescription}</div>
                    </div>
                  )}
                  {product.deliveryMethod && (
                    <div className="mb-6">
                      <div className="border-l-4 border-primary pl-4 mb-3"><h3 className="text-base font-medium">交付方式</h3></div>
                      <p className="text-gray-600 leading-relaxed">{product.deliveryMethod === 'logistics' ? '物流配送' : '到店自提'}</p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-gray-600 leading-relaxed">
                  <p>{product?.description || '暂无商品介绍'}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-5">
              {reviews.length > 0 ? (
                <>
                  <div className="flex items-center gap-4 mb-4">
                    <div className="text-5xl font-bold text-red-500">{averageRating}</div>
                    <div className="flex flex-col gap-1">
                      <div className="flex items-center gap-1">
                        {getStarArray(Math.round(Number(averageRating))).map((isFilled, index) => (
                          <Star
                            key={index}
                            className={cn('w-4 h-4', isFilled ? 'text-amber-400 fill-amber-400' : 'text-gray-300')}
                          />
                        ))}
                      </div>
                      <span className="text-sm text-gray-400">{reviews.length}条评价</span>
                    </div>
                  </div>
                  <hr className="border-gray-200 mb-4" />
                  {reviews.map((review, index) => (
                    <div key={review.id ?? index} className="py-4 border-b border-gray-100 last:border-b-0">
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="bg-blue-500 text-white">
                            {(review.userName || 'U').charAt(0)}
                          </Avatar>
                          <div className="flex flex-col gap-1">
                            <span className="font-medium text-gray-800">{review.userName || '匿名用户'}</span>
                            <div className="flex gap-0.5">
                              {getStarArray(review.rating || 0).map((isFilled, idx) => (
                                <Star
                                  key={idx}
                                  className={cn('w-4 h-4', isFilled ? 'text-red-400 fill-red-400' : 'text-gray-300')}
                                />
                              ))}
                            </div>
                          </div>
                        </div>
                        <span className="text-xs text-gray-400">{review.createTime || ''}</span>
                      </div>
                      <p className="text-gray-600 text-sm leading-relaxed m-0">{review.comment || '暂无评价内容'}</p>
                    </div>
                  ))}
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-10 text-gray-400">
                  <p>暂无评价</p>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={buyDialogVisible} onOpenChange={setBuyDialogVisible}>
        <DialogContent className="max-w-[500px]">
          <DialogHeader>
            <DialogTitle>确认订单</DialogTitle>
          </DialogHeader>
        <div className="py-4">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex justify-between py-2"><span className="text-gray-400">商品</span><span className="font-medium">{product?.name}</span></div>
            {selectedSize && <div className="flex justify-between py-2"><span className="text-gray-400">规格</span><span className="font-medium">{selectedSize}</span></div>}
            {customFieldValue && <div className="flex justify-between py-2"><span className="text-gray-400">定制信息</span><span className="font-medium">{customFieldValue}</span></div>}
            <div className="flex justify-between py-2"><span className="text-gray-400">购买数量</span><span className="font-medium">{quantity}</span></div>
            <div className="flex justify-between py-2"><span className="text-gray-400">单价</span><span className="font-medium">¥{product?.price}</span></div>
            <div className="flex justify-between py-2">
              <span className="text-gray-400">总价</span>
              <span className="text-red-500 text-lg font-bold">¥{((product?.price || 0) * quantity).toFixed(2)}</span>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">收货地址 <span className="text-red-500">*</span></label>
            <Select
              value={selectedAddressId ? String(selectedAddressId) : undefined}
              onValueChange={(value) => setSelectedAddressId(Number(value))}
            >
              <SelectTrigger className="w-full">
                <SelectValue placeholder="请选择收货地址" />
              </SelectTrigger>
              <SelectContent>
                {addresses.map((addr) => (
                  <SelectItem key={addr.id} value={String(addr.id)}>
                    {addr.contactName} {addr.phone} {addr.province}{addr.city}{addr.district}{addr.detailAddress}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setBuyDialogVisible(false)}>取消</Button>
            <Button onClick={handleCreateOrder}>确认下单</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

export default ProductDetailPage
