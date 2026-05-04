# UI 组件库

基于 Ant Design 5.x 封装的 TypeScript React 组件库。

## 组件列表

### 基础组件

- **Button** - 按钮组件
- **Card** - 卡片组件
- **Table** - 表格组件
- **Form** - 表单组件（包含 Form 和 Form.Item）
- **Input** - 输入框组件
- **Select** - 选择器组件
- **Modal** - 对话框组件
- **Tabs** - 标签页组件（包含 Tabs 和 Tabs.TabPane）
- **Menu** - 菜单组件（包含 Menu、Menu.Item、Menu.SubMenu、Menu.Divider）
- **Breadcrumb** - 面包屑组件（包含 Breadcrumb 和 Breadcrumb.Item）

## 使用方式

### 导入单个组件

```tsx
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
```

### 统一导入

```tsx
import { Button, Card, Table, Form, Input, Select, Modal, Tabs, Menu, Breadcrumb } from '@/components/ui';
```

### 使用示例

```tsx
import React from 'react';
import { Button, Card, Form, Input, Table } from '@/components/ui';
import type { ColumnsType } from 'antd';

interface DataType {
  key: string;
  name: string;
  age: number;
}

const columns: ColumnsType<DataType> = [
  { title: '姓名', dataIndex: 'name', key: 'name' },
  { title: '年龄', dataIndex: 'age', key: 'age' },
];

const App: React.FC = () => {
  return (
    <Card title="用户管理">
      <Form layout="inline">
        <Form.Item label="用户名">
          <Input placeholder="请输入用户名" />
        </Form.Item>
        <Form.Item>
          <Button type="primary">搜索</Button>
        </Form.Item>
      </Form>
      
      <Table columns={columns} dataSource={[]} />
    </Card>
  );
};

export default App;
```

## 主题配置

使用自定义主题配置：

```tsx
import { ConfigProvider } from 'antd';
import { theme } from '@/components/ui';

const App: React.FC = () => {
  return (
    <ConfigProvider theme={theme}>
      {/* 你的应用 */}
    </ConfigProvider>
  );
};
```

## TypeScript 类型

所有组件都支持 Ant Design 原生属性，并提供了完整的 TypeScript 类型定义：

```tsx
import { Button } from '@/components/ui';
import type { ButtonProps } from '@/components/ui';

const MyButton: React.FC<ButtonProps> = (props) => {
  return <Button {...props} />;
};
```

## 支持的 Ant Design 属性

所有封装组件都透传了 Ant Design 的所有属性，包括：

- **Button**: type, size, disabled, loading, onClick 等
- **Card**: title, extra, bordered, hoverable 等
- **Table**: columns, dataSource, pagination, rowKey 等
- **Form**: layout, onFinish, initialValues 等
- **Input**: placeholder, disabled, addonBefore 等
- **Select**: placeholder, options, onChange 等
- **Modal**: open, title, onOk, onCancel 等
- **Tabs**: activeKey, onChange, items 等
- **Menu**: mode, selectedKeys, onClick 等
- **Breadcrumb**: separator 等

## 注意事项

1. 所有组件都基于 Ant Design 5.x，请确保已安装 `antd@^5.12.0`
2. 组件支持完整的 TypeScript 类型提示
3. 建议使用统一导入方式简化代码
4. 主题配置是可选的，不配置会使用 Ant Design 默认主题
