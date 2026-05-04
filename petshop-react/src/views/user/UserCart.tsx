import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Table,
  Card,
  Button,
  Space,
  InputNumber,
  Image,
  Checkbox,
  Divider,
  Empty,
  Modal,
  message,
  Row,
  Col
} from 'antd'
import type { ColumnsType } from 'antd/es/table'
import {
  ShoppingCartOutlined,
  DeleteOutlined,
  PlusOutlined,
  MinusOutlined
} from '@ant-design/icons'
import {
  getCart,
  updateCartItem,
  removeFromCart,
  batchRemoveFromCart,
  type CartItem
} from '../../api/user'

const UserCart: React.FC = () => {
  const navigate = useNavigate()
  const [cartItems, setCartItems] = useState<CartItem[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [updating, setUpdating] = useState<number | null>(null)

  useEffect(() => {
    loadCart()
  }, [])

  const loadCart = async () => {
    try {
      setLoading(true)
      const response = await getCart()
      if (response.code === 200) {
        setCartItems(response.data || [])
      }
    } catch (error) {
      console.error('Failed to load cart:', error)
      message.error('加载购物车失败')
    } finally {
      setLoading(false)
    }
  }

  const handleQuantityChange = async (cartId: number, quantity: number) => {
    if (quantity < 1) return
    setUpdating(cartId)
    try {
      const response = await updateCartItem(cartId, quantity)
      if (response.code === 200) {
        loadCart()
      }
    } catch (error) {
      console.error('Failed to update quantity:', error)
      message.error('更新数量失败')
      loadCart()
    } finally {
      setUpdating(null)
    }
  }

  const handleRemove = async (id: number) => {
    Modal.confirm({
      title: '删除商品',
      content: '确定要从购物车删除此商品吗？',
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await removeFromCart(id)
          if (response.code === 200) {
            message.success('删除成功')
            loadCart()
          }
        } catch (error) {
          console.error('Failed to remove item:', error)
          message.error('删除失败')
        }
      }
    })
  }

  const handleBatchRemove = async () => {
    if (selectedRowKeys.length === 0) return
    
    Modal.confirm({
      title: '批量删除',
      content: `确定要删除选中的 ${selectedRowKeys.length} 件商品吗？`,
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          const response = await batchRemoveFromCart(selectedRowKeys as number[])
          if (response.code === 200) {
            message.success('删除成功')
            setSelectedRowKeys([])
            loadCart()
          }
        } catch (error) {
          console.error('Failed to batch remove:', error)
          message.error('删除失败')
        }
      }
    })
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedRowKeys(cartItems.map(item => item.id))
    } else {
      setSelectedRowKeys([])
    }
  }

  const handleSelectOne = (id: React.Key) => {
    setSelectedRowKeys(prev => {
      if (prev.includes(id)) {
        return prev.filter(key => key !== id)
      } else {
        return [...prev, id]
      }
    })
  }

  const calculateTotal = () => {
    return cartItems
      .filter(item => selectedRowKeys.includes(item.id))
      .reduce((total, item) => total + item.price * item.quantity, 0)
  }

  const handleCheckout = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('请选择要结算的商品')
      return
    }
    navigate('/user/checkout', { 
      state: { 
        selectedItems: cartItems.filter(item => selectedRowKeys.includes(item.id))
      } 
    })
  }

  const columns: ColumnsType<CartItem> = [
    {
      title: '选择',
      key: 'select',
      width: 60,
      render: (_, record) => (
        <Checkbox
          checked={selectedRowKeys.includes(record.id)}
          onChange={() => handleSelectOne(record.id)}
        />
      )
    },
    {
      title: '商品信息',
      dataIndex: 'productName',
      key: 'productName',
      width: 400,
      render: (_, record) => (
        <Space>
          <Image
            src={record.productImage || 'https://via.placeholder.com/80x80'}
            width={80}
            height={80}
            style={{ borderRadius: 4 }}
            fallback="https://via.placeholder.com/80x80"
          />
          <div>
            <div style={{ fontWeight: 500, marginBottom: 4 }}>{record.productName}</div>
            <div style={{ fontSize: 12, color: '#999' }}>
              {record.productType === 'live_pet' ? '活体宠物' : '宠物用品'}
              {record.petBreed && ` | ${record.petBreed}`}
              {record.petGender && ` | ${record.petGender === 'male' ? '公' : '母'}`}
            </div>
            <div style={{ fontSize: 12, color: '#999' }}>
              商家：{record.merchantName}
            </div>
            {record.prescriptionRequired && (
              <div style={{ fontSize: 12, color: '#ff4d4f' }}>
                需要处方
              </div>
            )}
          </div>
        </Space>
      )
    },
    {
      title: '单价',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price: number) => `¥${price.toFixed(2)}`
    },
    {
      title: '数量',
      key: 'quantity',
      width: 150,
      render: (_, record) => (
        <Space>
          <Button
            size="small"
            icon={<MinusOutlined />}
            onClick={() => handleQuantityChange(record.id, record.quantity - 1)}
            loading={updating === record.id && record.quantity - 1 < record.quantity}
            disabled={record.quantity <= 1}
          />
          <InputNumber
            min={1}
            max={record.purchaseLimit || 999}
            value={record.quantity}
            onChange={(value) => {
              if (value) handleQuantityChange(record.id, value)
            }}
            style={{ width: 60 }}
          />
          <Button
            size="small"
            icon={<PlusOutlined />}
            onClick={() => handleQuantityChange(record.id, record.quantity + 1)}
            loading={updating === record.id && record.quantity + 1 > record.quantity}
            disabled={record.purchaseLimit && record.quantity >= record.purchaseLimit}
          />
        </Space>
      )
    },
    {
      title: '小计',
      key: 'subtotal',
      width: 100,
      render: (_, record) => (
        <span style={{ fontWeight: 600, color: '#ff4d4f' }}>
          ¥{(record.price * record.quantity).toFixed(2)}
        </span>
      )
    },
    {
      title: '操作',
      key: 'action',
      width: 80,
      render: (_, record) => (
        <Button
          type="link"
          danger
          icon={<DeleteOutlined />}
          onClick={() => handleRemove(record.id)}
        >
          删除
        </Button>
      )
    }
  ]

  return (
    <div>
      <Card
        title={
          <Space>
            <ShoppingCartOutlined />
            购物车
          </Space>
        }
        extra={
          selectedRowKeys.length > 0 && (
            <Button danger onClick={handleBatchRemove}>
              批量删除 ({selectedRowKeys.length})
            </Button>
          )
        }
      >
        {cartItems.length === 0 ? (
          <Empty
            description="购物车是空的"
            image={Empty.PRESENTED_IMAGE_SIMPLE}
          >
            <Button type="primary" onClick={() => navigate('/user/services')}>
              去逛逛
            </Button>
          </Empty>
        ) : (
          <>
            <Table
              columns={columns}
              dataSource={cartItems}
              rowKey="id"
              loading={loading}
              pagination={false}
              rowSelection={{
                selectedRowKeys,
                onChange: (keys) => setSelectedRowKeys(keys),
                hideSelectAll: true
              }}
              footer={() => (
                <div>
                  <Checkbox
                    checked={selectedRowKeys.length === cartItems.length && cartItems.length > 0}
                    indeterminate={selectedRowKeys.length > 0 && selectedRowKeys.length < cartItems.length}
                    onChange={(e) => handleSelectAll(e.target.checked)}
                  >
                    全选
                  </Checkbox>
                </div>
              )}
            />

            <Card style={{ marginTop: 16, textAlign: 'right' }}>
              <Row justify="end" align="middle" gutter={24}>
                <Col>
                  <span style={{ fontSize: 14 }}>
                    已选 {selectedRowKeys.length} 件商品
                  </span>
                </Col>
                <Col>
                  <Divider type="vertical" />
                </Col>
                <Col>
                  <span style={{ fontSize: 14 }}>
                    合计：
                  </span>
                  <span style={{ fontSize: 20, fontWeight: 600, color: '#ff4d4f' }}>
                    ¥{calculateTotal().toFixed(2)}
                  </span>
                </Col>
                <Col>
                  <Button
                    type="primary"
                    size="large"
                    onClick={handleCheckout}
                    disabled={selectedRowKeys.length === 0}
                  >
                    去结算
                  </Button>
                </Col>
              </Row>
            </Card>
          </>
        )}
      </Card>
    </div>
  )
}

export default UserCart
