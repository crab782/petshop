import React from 'react';
import { Card, Rate } from 'antd';
import { StarFilled } from '@ant-design/icons';
import type { CardProps } from 'antd';

export interface ReviewCardProps extends CardProps {
  name: string;
  avatar?: string;
  rating?: number;
  date: string;
  content: string;
  serviceType: string;
}

export const ReviewCard: React.FC<ReviewCardProps> = ({
  name,
  avatar,
  rating = 5,
  date,
  content,
  serviceType,
  className,
  style,
  ...restProps
}) => {
  return (
    <Card
      className={`${className || ''} transition-all duration-300 hover:shadow-lg`}
      style={{
        transform: 'translateY(0)',
        transition: 'all 0.3s ease',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.transform = 'translateY(-2px)';
        e.currentTarget.style.boxShadow = '0 8px 16px rgba(0, 0, 0, 0.1)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.transform = 'translateY(0)';
        e.currentTarget.style.boxShadow = '';
      }}
      {...restProps}
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {avatar ? (
            <img
              src={avatar}
              alt={`${name}的头像`}
              className="w-10 h-10 rounded-full object-cover"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center">
              <span className="text-sm font-medium text-gray-400">
                {name.charAt(0)}
              </span>
            </div>
          )}
          <div>
            <h4 className="font-semibold text-gray-900">{name}</h4>
            <div className="flex items-center gap-0.5">
              <Rate
                disabled
                value={rating}
                character={<StarFilled style={{ fontSize: 14 }} />}
              />
            </div>
          </div>
        </div>
        <span className="text-sm text-gray-500">{date}</span>
      </div>
      <p className="text-gray-600 mb-3">{content}</p>
      <div className="text-sm text-gray-500">服务类型：{serviceType}</div>
    </Card>
  );
};

export default ReviewCard;
