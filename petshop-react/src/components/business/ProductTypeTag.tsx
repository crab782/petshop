import React from 'react';
import { Tag } from 'antd';
import { SmileOutlined, AppstoreOutlined } from '@ant-design/icons';
import type { TagProps } from 'antd';

export type ProductType = 'live_pet' | 'pet_supplies';

export interface ProductTypeTagProps {
  type: ProductType;
  className?: string;
  style?: React.CSSProperties;
}

const tagConfig: Record<ProductType, {
  text: string;
  icon: React.ReactNode;
  color: string;
}> = {
  live_pet: {
    text: '活体宠物',
    icon: <SmileOutlined />,
    color: '#f59e0b',
  },
  pet_supplies: {
    text: '宠物周边',
    icon: <AppstoreOutlined />,
    color: '#10b981',
  },
};

export const ProductTypeTag: React.FC<ProductTypeTagProps> = ({ type, className, style }) => {
  const config = tagConfig[type];

  return (
    <Tag
      color={config.color}
      className={`${className || ''} inline-flex items-center gap-1 px-3 py-1 font-medium border-0`}
      style={{
        ...style,
        color: '#fff',
      }}
      icon={config.icon}
    >
      <span className="text-xs">{config.text}</span>
    </Tag>
  );
};

export default ProductTypeTag;
