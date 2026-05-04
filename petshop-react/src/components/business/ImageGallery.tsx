import React, { useState } from 'react';
import { Image, Empty } from 'antd';
import { PictureOutlined } from '@ant-design/icons';
import type { ImageProps } from 'antd';

export interface ImageGalleryProps {
  images?: string[];
  className?: string;
  style?: React.CSSProperties;
  imageWidth?: number;
  imageHeight?: number;
}

export const ImageGallery: React.FC<ImageGalleryProps> = ({
  images = [],
  className,
  style,
  imageWidth = 200,
  imageHeight = 200,
}) => {
  const [previewVisible, setPreviewVisible] = useState(false);
  const [previewCurrent, setPreviewCurrent] = useState(0);

  const handleImageClick = (index: number) => {
    setPreviewCurrent(index);
    setPreviewVisible(true);
  };

  if (!images || images.length === 0) {
    return (
      <div
        className={`${className || ''} flex flex-col items-center justify-center p-12 bg-gray-50 rounded-lg`}
        style={style}
      >
        <PictureOutlined style={{ fontSize: 64, color: '#c0c4cc' }} />
        <p className="mt-3 text-sm text-gray-500">暂无图片</p>
      </div>
    );
  }

  return (
    <>
      <div
        className={`${className || ''} grid grid-cols-auto-fill gap-3 w-full`}
        style={{
          gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
          ...style,
        }}
      >
        {images.map((image, index) => (
          <div
            key={index}
            className="cursor-pointer rounded-lg overflow-hidden transition-all duration-300 hover:scale-105 hover:shadow-lg"
            onClick={() => handleImageClick(index)}
          >
            <Image
              src={image}
              alt={`图片 ${index + 1}`}
              width="100%"
              height={imageHeight}
              className="rounded-lg"
              style={{ objectFit: 'cover' }}
              fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQImWNgYGBgAAAABQABh6FO1AAAAABJRU5ErkJggg=="
              placeholder={
                <div className="w-full h-full bg-gray-100 flex items-center justify-center">
                  <PictureOutlined spin style={{ fontSize: 24 }} />
                </div>
              }
              preview={false}
            />
          </div>
        ))}
      </div>

      <Image.PreviewGroup
        preview={{
          visible: previewVisible,
          current: previewCurrent,
          onVisibleChange: (visible) => setPreviewVisible(visible),
          onChange: (current) => setPreviewCurrent(current),
        }}
      >
        {images.map((image, index) => (
          <Image key={index} src={image} style={{ display: 'none' }} />
        ))}
      </Image.PreviewGroup>
    </>
  );
};

export default ImageGallery;
