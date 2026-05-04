import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Modal, Card, Image, Tag, message, Row, Col, Button, Divider, Empty } from 'antd';
import { ShoppingCartOutlined, InfoCircleOutlined } from '@ant-design/icons';
import { type Product, getProducts, getProductById, addToCart } from '@/api/user';

export type TriggerType = 'live_pet' | 'payment_success' | 'order_detail';

export interface RecommendProductsDialogProps {
  open: boolean;
  title?: string;
  products?: Product[];
  triggerType?: TriggerType;
  orderId?: number;
  onClose?: () => void;
  onAddToCart?: (productIds: number[]) => void;
}

interface StockStatus {
  text: string;
  type: 'default' | 'success' | 'warning' | 'danger';
  disabled: boolean;
}

const RecommendProductsDialog: React.FC<RecommendProductsDialogProps> = ({
  open,
  title,
  products: propProducts,
  triggerType = 'live_pet',
  orderId,
  onClose,
  onAddToCart,
}) => {
  const [selectedProductIds, setSelectedProductIds] = useState<number[]>([]);
  const [addingToCart, setAddingToCart] = useState(false);
  const [defaultRecommendProducts, setDefaultRecommendProducts] = useState<Product[]>([]);

  const displayProducts = useMemo(() => {
    if (propProducts && propProducts.length > 0) {
      return propProducts;
    }
    return defaultRecommendProducts;
  }, [propProducts, defaultRecommendProducts]);

  const getTitleText = useMemo(() => {
    if (title) {
      return title;
    }

    const titleMap: Record<TriggerType, string> = {
      'live_pet': '🐾 接猫必备包',
      'payment_success': '🎉 支付成功！为您推荐',
      'order_detail': '💝 搭配购买更优惠',
    };

    return titleMap[triggerType] || '为您推荐';
  }, [title, triggerType]);

  const getSubtitle = useMemo(() => {
    const subtitleMap: Record<TriggerType, string> = {
      'live_pet': '新手养宠必备，让爱宠健康成长',
      'payment_success': '感谢您的购买，这些商品可能对您有用',
      'order_detail': '根据您的订单，为您推荐相关商品',
    };

    return subtitleMap[triggerType] || '精心挑选，只为给您更好的体验';
  }, [triggerType]);

  const loadRecommendProducts = useCallback(async () => {
    if (propProducts && propProducts.length > 0) {
      return;
    }

    try {
      const params: any = {
        page: 1,
        pageSize: 6,
      };

      if (triggerType === 'live_pet') {
        params.pageSize = 8;
      }

      const result = await getProducts(params);
      if (result && Array.isArray(result)) {
        setDefaultRecommendProducts(result.slice(0, params.pageSize));
      }
    } catch (error) {
      console.error('加载推荐商品失败:', error);
    }
  }, [propProducts, triggerType]);

  useEffect(() => {
    if (open) {
      loadRecommendProducts();
    }
  }, [open, loadRecommendProducts]);

  const handleSelectProduct = (productId: number) => {
    setSelectedProductIds((prev) => {
      const index = prev.indexOf(productId);
      if (index > -1) {
        return prev.filter((id) => id !== productId);
      }
      return [...prev, productId];
    });
  };

  const handleAddToCart = async () => {
    if (selectedProductIds.length === 0) {
      message.warning('请选择要添加的商品');
      return;
    }

    setAddingToCart(true);

    try {
      for (const productId of selectedProductIds) {
        await addToCart({ productId, quantity: 1 });
      }

      message.success(`已成功添加 ${selectedProductIds.length} 件商品到购物车`);
      onAddToCart?.(selectedProductIds);
      handleClose();
    } catch (error) {
      console.error('添加到购物车失败:', error);
      message.error('添加到购物车失败，请重试');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleClose = () => {
    onClose?.();
    setSelectedProductIds([]);
  };

  const handleLater = () => {
    message.info('已为您保存推荐，可在购物车查看');
    handleClose();
  };

  const formatPrice = (price: number) => {
    return `¥${price.toFixed(2)}`;
  };

  const getStockStatus = (product: Product): StockStatus => {
    if (!product.stock) {
      return { text: '售罄', type: 'danger', disabled: true };
    }
    if (product.stock < 10) {
      return { text: '紧张', type: 'warning', disabled: false };
    }
    return { text: '有货', type: 'success', disabled: false };
  };

  const tagColorMap: Record<StockStatus['type'], string> = {
    'default': 'default',
    'success': 'green',
    'warning': 'orange',
    'danger': 'red',
  };

  return (
    <Modal
      open={open}
      title={
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-bold text-gray-900 m-0">{getTitleText}</h3>
            <p className="text-sm text-gray-500 m-0 mt-2">{getSubtitle}</p>
          </div>
          <Button type="default" size="small" onClick={handleLater}>
            稍后再说
          </Button>
        </div>
      }
      width={900}
      footer={null}
      onCancel={handleClose}
      closeOnIconClick={false}
    >
      <Divider style={{ margin: '16px 0' }} />

      <div style={{ minHeight: 400, padding: '16px 0' }}>
        {displayProducts.length === 0 ? (
          <Empty description="暂无推荐商品" />
        ) : (
          <Row gutter={16}>
            {displayProducts.map((product) => {
              const stockStatus = getStockStatus(product);
              const isSelected = selectedProductIds.includes(product.id);

              return (
                <Col xs={24} sm={12} md={8} lg={6} key={product.id}>
                  <Card
                    hoverable
                    className={`mb-4 cursor-pointer transition-all duration-300 ${
                      isSelected
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200'
                    } ${stockStatus.disabled ? 'opacity-60 cursor-not-allowed' : ''}`}
                    style={{
                      transform: isSelected ? 'translateY(-4px)' : undefined,
                      boxShadow: isSelected
                        ? '0 8px 16px rgba(0, 0, 0, 0.1)'
                        : undefined,
                    }}
                    onClick={() => !stockStatus.disabled && handleSelectProduct(product.id)}
                    cover={
                      <div className="relative w-full h-48 overflow-hidden bg-gray-100 rounded-t-lg">
                        <Image
                          src={product.image || 'https://via.placeholder.com/200x200'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQImWNgYGBgAAAABQABh6FO1AAAAABJRU5ErkJggg=="
                          placeholder={
                            <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                              <InfoCircleOutlined style={{ fontSize: 40, color: '#c0c4cc' }} />
                            </div>
                          }
                          preview={false}
                        />
                        {isSelected && (
                          <div className="absolute inset-0 bg-blue-500 bg-opacity-70 flex items-center justify-center">
                            <ShoppingCartOutlined style={{ fontSize: 32, color: '#fff' }} />
                          </div>
                        )}
                      </div>
                    }
                  >
                    <div className="flex flex-col gap-2">
                      <h4 className="text-sm font-bold text-gray-900 m-0 line-clamp-2" title={product.name}>
                        {product.name}
                      </h4>
                      <p className="text-xs text-gray-500 m-0 line-clamp-2" title={product.description}>
                        {product.description || '暂无描述'}
                      </p>
                      <div className="flex items-center justify-between mt-auto">
                        <span className="text-lg font-bold text-red-600">
                          {formatPrice(product.price)}
                        </span>
                        <Tag color={tagColorMap[stockStatus.type]}>
                          {stockStatus.text}
                        </Tag>
                      </div>
                    </div>
                  </Card>
                </Col>
              );
            })}
          </Row>
        )}
      </div>

      <Divider style={{ margin: '16px 0' }} />

      <div className="flex items-center justify-between">
        <span className="text-gray-600">已选择 {selectedProductIds.length} 件商品</span>
        <div className="flex gap-3">
          <Button onClick={handleClose}>取消</Button>
          <Button
            type="primary"
            loading={addingToCart}
            disabled={selectedProductIds.length === 0}
            icon={<ShoppingCartOutlined />}
            onClick={handleAddToCart}
          >
            一键加购
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default RecommendProductsDialog;
