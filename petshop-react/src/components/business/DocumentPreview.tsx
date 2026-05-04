import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Button, Input, Badge, message } from 'antd';
import {
  CloseOutlined,
  DownloadOutlined,
  PrinterOutlined,
  LeftOutlined,
  RightOutlined,
  ZoomInOutlined,
  ZoomOutOutlined,
  FullscreenOutlined,
  SearchOutlined,
  AppstoreOutlined,
  LoadingOutlined,
  WarningOutlined,
} from '@ant-design/icons';
import type { InputRef } from 'antd';

export interface DocumentPreviewProps {
  previewId: number;
  previewToken: string;
  userId?: number;
  userType?: string;
  userName?: string;
  onClose?: () => void;
  onDownload?: () => void;
  onPrint?: () => void;
}

export interface DocumentPreviewData {
  id: number;
  originalFileName: string;
  previewUrl: string;
  totalPages: number;
  fileSize?: number;
  fileFormat?: string;
  allowDownload?: boolean;
  allowPrint?: boolean;
  expiredAt?: string;
  watermarkText?: string;
}

const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  previewId,
  previewToken,
  userId,
  userType,
  userName,
  onClose,
  onDownload,
  onPrint,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const searchInputRef = useRef<InputRef>(null);

  const [loading, setLoading] = useState(true);
  const [previewData, setPreviewData] = useState<DocumentPreviewData | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchResult, setSearchResult] = useState<{ totalMatches: number } | null>(null);

  const totalPages = previewData?.totalPages || 1;
  const previewUrl = previewData?.previewUrl || '';

  const loadPreview = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/document-preview/${previewId}/preview?token=${previewToken}`);
      if (response.ok) {
        const data = await response.json();
        setPreviewData(data);
        setCurrentPage(1);
      } else {
        message.error('加载预览失败');
      }
    } catch (error) {
      console.error('加载预览失败:', error);
      message.error('加载预览失败');
    } finally {
      setLoading(false);
    }
  }, [previewId, previewToken]);

  useEffect(() => {
    loadPreview();
  }, [loadPreview]);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  const handlePrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
      goToPage(currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
      goToPage(currentPage + 1);
    }
  };

  const goToPage = (page: number) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'goToPage', page }, '*');
    }
  };

  const handleZoomIn = () => {
    if (scale < 3) {
      const newScale = Math.min(3, scale + 0.25);
      setScale(newScale);
      applyScale(newScale);
    }
  };

  const handleZoomOut = () => {
    if (scale > 0.5) {
      const newScale = Math.max(0.5, scale - 0.25);
      setScale(newScale);
      applyScale(newScale);
    }
  };

  const handleScaleChange = (newScale: number) => {
    setScale(newScale);
    applyScale(newScale);
  };

  const applyScale = (scaleValue: number) => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.postMessage({ type: 'setScale', scale: scaleValue }, '*');
    }
  };

  const handleToggleFullscreen = async () => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      await containerRef.current.requestFullscreen();
      setIsFullscreen(true);
    } else {
      await document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const handleSearch = async () => {
    if (!searchKeyword.trim()) {
      setSearchResult(null);
      return;
    }

    try {
      const response = await fetch(`/api/document-preview/${previewId}/search`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ keyword: searchKeyword }),
      });

      if (response.ok) {
        const result = await response.json();
        setSearchResult(result);
        if (result.totalMatches > 0 && iframeRef.current?.contentWindow) {
          iframeRef.current.contentWindow.postMessage({
            type: 'search',
            keyword: searchKeyword,
          }, '*');
        }
      } else {
        message.error('搜索失败');
      }
    } catch (error) {
      console.error('搜索失败:', error);
      message.error('搜索失败');
    }
  };

  const handleDownload = () => {
    onDownload?.();
  };

  const handlePrint = () => {
    if (iframeRef.current?.contentWindow) {
      iframeRef.current.contentWindow.print();
    }
    onPrint?.();
  };

  const handleClose = () => {
    onClose?.();
  };

  const handleIframeLoad = () => {
    setLoading(false);
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '0 B';
    const units = ['B', 'KB', 'MB', 'GB'];
    let i = 0;
    let size = bytes;
    while (size >= 1024 && i < units.length - 1) {
      size /= 1024;
      i++;
    }
    return `${size.toFixed(1)} ${units[i]}`;
  };

  const formatDateTime = (dateStr?: string): string => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleString('zh-CN');
  };

  const handlePageInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    if (!isNaN(value) && value >= 1 && value <= totalPages) {
      setCurrentPage(value);
      goToPage(value);
    }
  };

  return (
    <div
      ref={containerRef}
      className="flex flex-col h-full bg-gray-50"
      style={{ position: 'relative' }}
    >
      {/* 顶部工具栏 */}
      <div className="flex items-center justify-between px-5 py-3 bg-white border-b">
        <div className="flex items-center gap-3">
          <span className="text-base font-medium">
            {previewData?.originalFileName || '文档预览'}
          </span>
          {previewData && (
            <span className="text-xs text-gray-500">
              {previewData.fileFormat?.toUpperCase()} · {formatFileSize(previewData.fileSize)}
            </span>
          )}
        </div>
        <div className="flex gap-2">
          {previewData?.allowDownload && (
            <Button icon={<DownloadOutlined />} size="small" onClick={handleDownload}>
              下载
            </Button>
          )}
          {previewData?.allowPrint && (
            <Button icon={<PrinterOutlined />} size="small" onClick={handlePrint}>
              打印
            </Button>
          )}
          <Button icon={<CloseOutlined />} size="small" onClick={handleClose} />
        </div>
      </div>

      {/* 控制栏 */}
      <div className="flex items-center justify-between px-5 py-2 bg-white border-b">
        <div className="flex items-center gap-2">
          <Button
            icon={<LeftOutlined />}
            size="small"
            disabled={currentPage <= 1}
            onClick={handlePrevPage}
          />
          <div className="flex items-center gap-2 text-sm">
            <Input
              type="number"
              value={currentPage}
              onChange={handlePageInputChange}
              min={1}
              max={totalPages}
              className="w-16 text-center"
              style={{ height: 32 }}
            />
            <span className="text-gray-500">/ {totalPages}</span>
          </div>
          <Button
            icon={<RightOutlined />}
            size="small"
            disabled={currentPage >= totalPages}
            onClick={handleNextPage}
          />
        </div>

        <div className="flex items-center gap-2">
          <Button
            icon={<ZoomOutOutlined />}
            size="small"
            disabled={scale <= 0.5}
            onClick={handleZoomOut}
          />
          <select
            value={scale}
            onChange={(e) => handleScaleChange(Number(e.target.value))}
            className="h-8 px-2 border border-gray-300 rounded text-sm"
          >
            <option value={0.5}>50%</option>
            <option value={0.75}>75%</option>
            <option value={1}>100%</option>
            <option value={1.25}>125%</option>
            <option value={1.5}>150%</option>
            <option value={2}>200%</option>
          </select>
          <Button
            icon={<ZoomInOutlined />}
            size="small"
            disabled={scale >= 3}
            onClick={handleZoomIn}
          />
          <Button icon={<FullscreenOutlined />} size="small" onClick={handleToggleFullscreen} />
        </div>

        <div className="flex items-center gap-2">
          <Input
            ref={searchInputRef}
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            onPressEnter={handleSearch}
            placeholder="搜索文档内容..."
            prefix={<SearchOutlined className="text-gray-400" />}
            style={{ width: 200, height: 32 }}
          />
          {searchResult && (
            <Badge
              count={searchResult.totalMatches}
              style={{ backgroundColor: '#52c41a' }}
              className="text-xs"
            />
          )}
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex flex-1 overflow-hidden">
        {/* 缩略图侧边栏 */}
        {showThumbnails && (
          <div className="w-44 bg-white border-r flex flex-col">
            <div className="flex items-center justify-between px-3 py-2 border-b">
              <span className="text-sm font-medium">缩略图</span>
              <Button
                type="text"
                size="small"
                icon={<AppstoreOutlined />}
                onClick={() => setShowThumbnails(false)}
              />
            </div>
            <div className="flex-1 overflow-y-auto p-2 space-y-2">
              {Array.from({ length: totalPages }).map((_, index) => (
                <div
                  key={index}
                  className={`flex flex-col items-center p-2 border-2 rounded cursor-pointer transition-all ${
                    currentPage === index + 1
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-transparent hover:bg-gray-50'
                  }`}
                  onClick={() => {
                    setCurrentPage(index + 1);
                    goToPage(index + 1);
                  }}
                >
                  <div className="w-full aspect-[3/4] bg-gray-100 rounded border flex items-center justify-center">
                    <span className="text-xs text-gray-400">{index + 1}</span>
                  </div>
                  <span className="mt-1 text-xs text-gray-500">{index + 1}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 文档预览区 */}
        <div className="flex-1 relative overflow-hidden">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <LoadingOutlined spin className="text-4xl mb-2" />
              <span>文档加载中...</span>
            </div>
          ) : previewUrl ? (
            <iframe
              ref={iframeRef}
              src={previewUrl}
              className="w-full h-full border-none"
              onLoad={handleIframeLoad}
              title="文档预览"
            />
          ) : (
            <div className="flex flex-col items-center justify-center h-full text-gray-500">
              <WarningOutlined className="text-4xl mb-2" />
              <span>文档预览不可用</span>
            </div>
          )}
        </div>
      </div>

      {/* 底部信息栏 */}
      {previewData && (
        <div className="flex items-center justify-between px-5 py-2 bg-white border-t text-xs text-gray-500">
          {previewData.expiredAt && (
            <span>预览有效期至：{formatDateTime(previewData.expiredAt)}</span>
          )}
          {previewData.watermarkText && <span>已添加水印保护</span>}
        </div>
      )}
    </div>
  );
};

export default DocumentPreview;
