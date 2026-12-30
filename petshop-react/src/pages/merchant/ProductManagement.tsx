import { useRef } from 'react'
import React, { useState, useEffect } from 'react'
import {
  Card,
  Table,
  Button,
  Space,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  message,
  Typography,
  Tag,
  Image,
  ConfigProvider,
  Popconfirm,
  Drawer,
  Row,
  Col,
  Upload,
  Checkbox,
} from 'antd'
import {
  ShoppingOutlined,
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  EyeOutlined,
  UploadOutlined,
} from '@ant-design/icons'
import {
  getMerchantProducts,
  addProduct,
  updateProduct,
  deleteProduct,
  getProductById,
  Product,
  getCategories,
  getPetTypes,
  Category,
  PetType,
} from '../../api/merchant'
import type { ColumnsType } from 'antd/es/table'
import type { UploadFile } from 'antd/es/upload/interface'

const { Title } = Typography
const { TextArea } = Input

const ProductManagement: React.FC = () => {
  const [form] = Form.useForm()
  const [modalVisible, setModalVisible] = useState(false)
  const [drawerVisible, setDrawerVisible] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [viewingProduct, setViewingProduct] = useState<Product | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(false)
  const [categories, setCategories] = useState<Category[]>([])
  const [petTypes, setPetTypes] = useState<PetType[]>([])
  const [categoryTree, setCategoryTree] = useState<{ label: string; value: number; children?: any[] }[]>([])
  const [imageFiles, setImageFiles] = useState<UploadFile[]>([])
  const [imagePreviews, setImagePreviews] = useState<string[]>([])

  const loadProductsRef = useRef<any>(undefined)
  useEffect(() => {
    loadProductsRef.current()
    loadCategoriesRef.current()
    loadPetTypesRef.current()
  }, [])

  const loadProducts = async () => {
    try {
      setLoading(true)
      const res = await getMerchantProducts()
      if ((res as any).code === 0 && (res as any).data) {
        setProducts((res as any).data)
      }
    } catch (error) {
      console.error('加载商品列表失败:', error)
      message.error('加载商品列表失败')
    } finally {
      setLoading(false)
    }
  }
  loadProductsRef.current = loadProducts

  const loadCategories = async () => {
    try {
      const res = await getCategories()
      if ((res as any).code === 0 && (res as any).data) {
        setCategories((res as any).data)
        const tree = buildCategoryTree((res as any).data)
        setCategoryTree(tree)
      }
    } catch (error) {
      console.error('加载分类失败:', error)
    }
  }
  const loadCategoriesRef = useRef(loadCategories)
  loadCategoriesRef.current = loadCategories

  const loadPetTypes = async () => {
    try {
      const res = await getPetTypes()
      if ((res as any).code === 0 && (res as any).data) {
        setPetTypes((res as any).data)
      }
    } catch (error) {
      console.error('加载宠物类型失败:', error)
    }
  }
  const loadPetTypesRef = useRef(loadPetTypes)
  loadPetTypesRef.current = loadPetTypes

  const buildCategoryTree = (categories: Category[]): any[] => {
    return categories.map((cat) => ({
      label: cat.name,
      value: cat.id,
      children: cat.children ? buildCategoryTree(cat.children) : undefined,
    }))
  }

  const handleAdd = () => {
    setEditingProduct(null)
    form.resetFields()
    form.setFieldsValue({
      status: 'enabled',
      type: 'pet_supplies',
      deliveryMethod: 'logistics',
    })
    setImageFiles([])
    setImagePreviews([])
    setModalVisible(true)
  }

  const handleEdit = async (id: number) => {
    try {
      const res = await getProductById(id)
      if ((res as any).code === 0 && (res as any).data) {
        setEditingProduct((res as any).data)
        form.setFieldsValue({
          ...(res as any).data,
          categoryId: (res as any).data.categoryId,
          petTypeId: (res as any).data.petTypeId,
        })
        if ((res as any).data.image) {
          const file: UploadFile = {
            uid: '-1',
            name: 'image.png',
            status: 'done',
            url: (res as any).data.image,
          }
          setImageFiles([file])
          setImagePreviews([(res as any).data.image])
        }
        setModalVisible(true)
      }
    } catch (error) {
      console.error('获取商品详情失败:', error)
      message.error('获取商品详情失败')
    }
  }

  const handleView = async (id: number) => {
    try {
      const res = await getProductById(id)
      if ((res as any).code === 0 && (res as any).data) {
        setViewingProduct((res as any).data)
        setDrawerVisible(true)
      }
    } catch (error) {
      console.error('获取商品详情失败:', error)
      message.error('获取商品详情失败')
    }
  }

  const handleDelete = async (id: number) => {
    try {
      const res = await deleteProduct(id)
      if (res.code === 0) {
        message.success('删除成功')
        loadProductsRef.current()
      }
    } catch (error) {
      console.error('删除失败:', error)
      message.error('删除失败')
    }
  }

  const handleSubmit = async (values: any) => {
    try {
      const submitData: any = {
        ...values,
        categoryId: values.categoryId,
        petTypeId: values.petTypeId,
        price: Number(values.price),
        stock: Number(values.stock),
        lowStockThreshold: values.lowStockThreshold ? Number(values.lowStockThreshold) : 10,
      }

      if (imagePreviews.length > 0) {
        submitData.image = imagePreviews[0]
      }

      let res
      if (editingProduct) {
        res = await updateProduct(editingProduct.id!, submitData)
      } else {
        res = await addProduct(submitData)
      }

      if (res.code === 0) {
        message.success(editingProduct ? '更新成功' : '添加成功')
        setModalVisible(false)
        loadProductsRef.current()
      }
    } catch (error) {
      console.error('保存失败:', error)
      message.error('保存失败')
    }
  }

  const handleImageChange = ({ fileList }: { fileList: UploadFile[] }) => {
    setImageFiles(fileList)
    if (fileList.length > 0 && fileList[0].originFileObj) {
      const reader = new FileReader()
      reader.onload = (e) => {
        setImagePreviews([e.target?.result as string])
      }
      reader.readAsDataURL(fileList[0].originFileObj!)
    } else if (fileList.length === 0) {
      setImagePreviews([])
    }
  }

  const columns: ColumnsType<Product> = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
      width: 60,
    },
    {
      title: '图片',
      dataIndex: 'image',
      key: 'image',
      width: 80,
      render: (image) =>
        image ? <Image src={image} width={50} height={50} style={{ objectFit: 'cover' }} /> : '-',
    },
    {
      title: '商品名称',
      dataIndex: 'name',
      key: 'name',
      width: 180,
      ellipsis: true,
    },
    {
      title: '分类',
      dataIndex: 'category',
      key: 'category',
      width: 100,
    },
    {
      title: '类型',
      dataIndex: 'type',
      key: 'type',
      width: 100,
      render: (type) => (
        <Tag color={type === 'live_pet' ? 'blue' : 'green'}>
          {type === 'live_pet' ? '活体宠物' : '宠物用品'}
        </Tag>
      ),
    },
    {
      title: '价格',
      dataIndex: 'price',
      key: 'price',
      width: 100,
      render: (price) => `¥${price?.toFixed(2) || '0.00'}`,
    },
    {
      title: '库存',
      dataIndex: 'stock',
      key: 'stock',
      width: 80,
      render: (stock, record) => (
        <span style={{ color: stock <= (record.lowStockThreshold || 10) ? 'red' : 'inherit' }}>
          {stock}
        </span>
      ),
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 80,
      render: (status) => (
        <Tag color={status === 'enabled' ? 'green' : 'red'}>
          {status === 'enabled' ? '上架' : '下架'}
        </Tag>
      ),
    },
    {
      title: '操作',
      key: 'action',
      width: 200,
      fixed: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="link"
            icon={<EyeOutlined />}
            onClick={() => handleView(record.id!)}
          >
            查看
          </Button>
          <Button
            type="link"
            icon={<EditOutlined />}
            onClick={() => handleEdit(record.id!)}
          >
            编辑
          </Button>
          <Popconfirm
            title="确定要删除此商品吗？"
            onConfirm={() => handleDelete(record.id!)}
            okText="确定"
            cancelText="取消"
          >
            <Button type="link" danger icon={<DeleteOutlined />}>
              删除
            </Button>
          </Popconfirm>
        </Space>
      ),
    },
  ]

  const productTypeOptions = [
    { label: '活体宠物', value: 'live_pet' },
    { label: '宠物用品', value: 'pet_supplies' },
  ]

  const deliveryMethodOptions = [
    { label: '物流', value: 'logistics' },
    { label: '自提', value: 'pickup' },
  ]

  return (
    <ConfigProvider
      theme={{
        components: {
          Table: {
            headerBg: '#fafafa',
          },
        },
      }}
    >
      <div style={{ padding: 24 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <Title level={2}>
            <ShoppingOutlined style={{ marginRight: 8 }} />
            商品管理
          </Title>
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            添加商品
          </Button>
        </div>

        <Table
          columns={columns}
          dataSource={products}
          rowKey="id"
          loading={loading}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          scroll={{ x: 1200 }}
        />

        <Modal
          title={editingProduct ? '编辑商品' : '添加商品'}
          open={modalVisible}
          onCancel={() => setModalVisible(false)}
          footer={null}
          width={900}
        >
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            initialValues={{
              status: 'enabled',
              type: 'pet_supplies',
              deliveryMethod: 'logistics',
            }}
          >
            <Row gutter={16}>
              <Col span={12}>
                <Form.Item
                  label="商品名称"
                  name="name"
                  rules={[{ required: true, message: '请输入商品名称' }]}
                >
                  <Input placeholder="请输入商品名称" />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="商品分类" name="categoryId">
                  <Select
                    placeholder="请选择商品分类"
                    options={categoryTree}
                    showSearch
                    allowClear
                  />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={8}>
                <Form.Item
                  label="商品类型"
                  name="type"
                  rules={[{ required: true, message: '请选择商品类型' }]}
                >
                  <Select options={productTypeOptions} />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="价格"
                  name="price"
                  rules={[{ required: true, message: '请输入价格' }]}
                >
                  <InputNumber
                    prefix="¥"
                    min={0}
                    precision={2}
                    style={{ width: '100%' }}
                    placeholder="请输入价格"
                  />
                </Form.Item>
              </Col>

              <Col span={8}>
                <Form.Item
                  label="库存"
                  name="stock"
                  rules={[{ required: true, message: '请输入库存' }]}
                >
                  <InputNumber min={0} style={{ width: '100%' }} placeholder="请输入库存" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="宠物类型" name="petTypeId">
                  <Select
                    placeholder="请选择宠物类型"
                    options={petTypes.map((t) => ({ label: t.name, value: t.id }))}
                    allowClear
                  />
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="配送方式" name="deliveryMethod">
                  <Select options={deliveryMethodOptions} />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={24}>
                <Form.Item label="商品描述" name="description">
                  <TextArea rows={4} placeholder="请输入商品描述" />
                </Form.Item>
              </Col>
            </Row>

            <Row gutter={16}>
              <Col span={12}>
                <Form.Item label="商品图片" name="image">
                  <Upload
                    listType="picture-card"
                    fileList={imageFiles}
                    onChange={handleImageChange}
                    maxCount={1}
                    accept="image/*"
                    beforeUpload={() => false}
                  >
                    {imageFiles.length > 0 ? null : (
                      <div>
                        <UploadOutlined />
                        <div style={{ marginTop: 8 }}>上传图片</div>
                      </div>
                    )}
                  </Upload>
                </Form.Item>
              </Col>

              <Col span={12}>
                <Form.Item label="状态" name="status" valuePropName="checked">
                  <Switch checkedChildren="上架" unCheckedChildren="下架" />
                </Form.Item>
              </Col>
            </Row>

            <Form.Item style={{ marginTop: 24, textAlign: 'right' }}>
              <Button onClick={() => setModalVisible(false)} style={{ marginRight: 8 }}>
                取消
              </Button>
              <Button type="primary" htmlType="submit">
                保存
              </Button>
            </Form.Item>
          </Form>
        </Modal>

        <Drawer
          title="商品详情"
          placement="right"
          width={600}
          open={drawerVisible}
          onClose={() => setDrawerVisible(false)}
        >
          {viewingProduct && (
            <div>
              {viewingProduct.image && (
                <Image
                  src={viewingProduct.image}
                  alt={viewingProduct.name}
                  style={{ width: '100%', maxHeight: 300, objectFit: 'cover', marginBottom: 16 }}
                />
              )}
              <Title level={4}>{viewingProduct.name}</Title>
              <Space direction="vertical" style={{ width: '100%' }} size="small">
                <div><strong>类型:</strong> {viewingProduct.type === 'live_pet' ? '活体宠物' : '宠物用品'}</div>
                <div><strong>分类:</strong> {viewingProduct.category || '-'}</div>
                <div><strong>价格:</strong> ¥{viewingProduct.price?.toFixed(2)}</div>
                <div><strong>库存:</strong> {viewingProduct.stock}</div>
                <div><strong>状态:</strong> {viewingProduct.status === 'enabled' ? '上架' : '下架'}</div>
                <div><strong>配送方式:</strong> {viewingProduct.deliveryMethod === 'logistics' ? '物流' : '自提'}</div>
                <div><strong>描述:</strong></div>
                <div style={{ background: '#f5f5f5', padding: 12, borderRadius: 4 }}>
                  {viewingProduct.description || '暂无描述'}
                </div>
              </Space>
            </div>
          )}
        </Drawer>
      </div>
    </ConfigProvider>
  )
}

export default ProductManagement
