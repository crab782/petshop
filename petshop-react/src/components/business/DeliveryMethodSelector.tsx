import React, { useMemo } from 'react';
import { Alert, Radio } from 'antd';
import { WarningOutlined, CarOutlined, ShopOutlined } from '@ant-design/icons';
import type { RadioChangeEvent } from 'antd';

export type ProductType = 'live_pet' | 'pet_supplies';
export type DeliveryMethod = 'pet_specific_logistics' | 'pickup' | 'logistics';

export interface DeliveryMethodSelectorProps {
  productType: ProductType;
  value?: DeliveryMethod;
  onChange?: (value: DeliveryMethod) => void;
  className?: string;
  style?: React.CSSProperties;
}

interface DeliveryOption {
  value: DeliveryMethod;
  label: string;
  icon: React.ReactNode;
}

export const DeliveryMethodSelector: React.FC<DeliveryMethodSelectorProps> = ({
  productType,
  value,
  onChange,
  className,
  style,
}) => {
  const deliveryOptions: DeliveryOption[] = useMemo(() => {
    if (productType === 'live_pet') {
      return [
        {
          value: 'pet_specific_logistics',
          label: '专用物流配送',
          icon: <CarOutlined />,
        },
        {
          value: 'pickup',
          label: '线下自提',
          icon: <ShopOutlined />,
        },
      ];
    }
    return [
      {
        value: 'logistics',
        label: '标准快递配送',
        icon: <CarOutlined />,
      },
      {
        value: 'pickup',
        label: '线下自提',
        icon: <ShopOutlined />,
      },
    ];
  }, [productType]);

  const showWarning = productType === 'live_pet';

  const handleChange = (e: RadioChangeEvent) => {
    onChange?.(e.target.value);
  };

  return (
    <div className={`${className || ''} w-full`} style={style}>
      {showWarning && (
        <Alert
          className="mb-4"
          type="warning"
          showIcon
          icon={<WarningOutlined />}
          message="活体宠物仅支持专用物流配送或线下自提"
          description="为保障宠物健康和安全，活体宠物不支持普通快递配送"
        />
      )}

      <Radio.Group value={value} onChange={handleChange} className="flex flex-col gap-3 w-full">
        {deliveryOptions.map((option) => (
          <Radio
            key={option.value}
            value={option.value}
            className={`flex items-center w-full p-4 border-2 rounded-lg transition-all duration-200 ${
              value === option.value
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-blue-300 hover:bg-gray-50'
            }`}
            style={{
              height: 'auto',
              margin: 0,
              lineHeight: '1.5',
            }}
          >
            <span className="flex items-center gap-3">
              <span className="text-lg">{option.icon}</span>
              <span className={`text-sm font-medium ${
                value === option.value ? 'text-blue-600' : 'text-gray-700'
              }`}>
                {option.label}
              </span>
            </span>
          </Radio>
        ))}
      </Radio.Group>
    </div>
  );
};

export default DeliveryMethodSelector;
