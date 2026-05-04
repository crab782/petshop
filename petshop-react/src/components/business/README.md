# 业务组件库 (Business Components)

本目录包含宠物服务平台的业务组件，这些组件基于 Ant Design 构建，使用 TypeScript + TSX 开发。

## 组件列表

### 1. ProductTypeTag - 商品类型标签组件

用于显示商品类型（活体宠物/宠物周边）的标签组件。

```tsx
import { ProductTypeTag } from '@/components/business';

<ProductTypeTag type="live_pet" />
<ProductTypeTag type="pet_supplies" />
```

### 2. ReviewCard - 评价卡片组件

显示用户评价信息的卡片组件。

```tsx
import { ReviewCard } from '@/components/business';

<ReviewCard
  name="张三"
  avatar="https://example.com/avatar.jpg"
  rating={5}
  date="2024-01-01"
  content="非常好的服务！"
  serviceType="宠物美容"
/>
```

### 3. ImageGallery - 图片画廊组件

图片展示和预览组件，支持点击放大查看。

```tsx
import { ImageGallery } from '@/components/business';

<ImageGallery
  images={['url1.jpg', 'url2.jpg', 'url3.jpg']}
  imageHeight={200}
/>
```

### 4. VideoPlayer - 视频播放器组件

视频播放组件，支持 16:9 自适应布局。

```tsx
import { VideoPlayer } from '@/components/business';

<VideoPlayer
  videoUrl="https://example.com/video.mp4"
  poster="https://example.com/poster.jpg"
/>
```

### 5. DocumentPreview - 文档预览组件

文档在线预览组件，支持分页、缩放、搜索等功能。

```tsx
import { DocumentPreview } from '@/components/business';

<DocumentPreview
  previewId={1}
  previewToken="token123"
  userId={1}
  userType="user"
  userName="张三"
  onClose={() => console.log('关闭')}
  onDownload={() => console.log('下载')}
  onPrint={() => console.log('打印')}
/>
```

### 6. DeliveryMethodSelector - 配送方式选择器

配送方式选择组件，根据商品类型显示不同的配送选项。

```tsx
import { DeliveryMethodSelector } from '@/components/business';

<DeliveryMethodSelector
  productType="live_pet"
  value="pet_specific_logistics"
  onChange={(value) => console.log(value)}
/>
```

### 7. RecommendProductsDialog - 推荐商品对话框

商品推荐对话框，支持批量添加到购物车。

```tsx
import { RecommendProductsDialog } from '@/components/business';

<RecommendProductsDialog
  open={visible}
  title="为您推荐"
  products={products}
  triggerType="live_pet"
  onClose={() => setVisible(false)}
  onAddToCart={(ids) => console.log('添加到购物车', ids)}
/>
```

### 8. SkuGenerator - SKU 生成器组件

SKU 批量生成和管理组件，支持规格选择和批量设置价格/库存。

```tsx
import { SkuGenerator } from '@/components/business';

<SkuGenerator
  productId={1}
  merchantId={1}
  onSkusSaved={(skus) => console.log('保存的 SKU', skus)}
/>
```

## 技术栈

- **框架**: React 18
- **语言**: TypeScript
- **UI 库**: Ant Design 5.x
- **图标**: @ant-design/icons

## 组件设计规范

### 命名规范
- 组件文件名使用 PascalCase
- 组件导出使用命名导出和默认导出
- Props 接口命名为 `ComponentNameProps`

### Props 设计
- 使用 TypeScript 接口定义 Props 类型
- 所有 Props 可选，除非是必需的标识符
- 事件回调使用 `on` 前缀，如 `onChange`, `onSubmit`

### 样式规范
- 优先使用 Tailwind CSS 类名
- 支持 `className` 和 `style` Props 用于自定义样式
- 保持响应式设计

### 状态管理
- 使用 React Hooks 管理组件状态
- 复杂状态使用 `useReducer`
- 副作用使用 `useEffect`

## 注意事项

1. **Ant Design 版本**: 确保项目使用 Ant Design 5.x 版本
2. **图标导入**: 所有图标从 `@ant-design/icons` 导入
3. **类型安全**: 所有组件都必须有完整的 TypeScript 类型定义
4. **响应式**: 组件需要支持响应式布局
5. **可访问性**: 遵循 WAI-ARIA 规范

## 更新日志

### v1.0.0 (2026-05-04)
- 初始版本
- 从 Vue 项目迁移 8 个业务组件
- 完整的 TypeScript 类型支持
- 基于 Ant Design 重构
