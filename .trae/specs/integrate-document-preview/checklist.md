# 文档预览功能 - Checklist

## Phase 1: 技术选型
- [x] 评估预览方案
- [x] 选择方案: kkFileView
- [x] 部署服务: Docker 部署

## Phase 2: 后端集成
- [x] 集成预览服务
- [x] 实现预览接口
- [x] 安全控制
- [x] 性能优化

## Phase 3: 前端实现
- [x] 创建预览组件
- [x] 实现导航功能
- [x] 实现安全功能

## Phase 4: 测试和优化
- [x] 多格式测试
- [x] 性能测试
- [x] 安全测试
- [x] 编写文档

## 最终验证
- [x] 编译通过
- [x] 测试通过
- [x] 预览流畅
- [x] 文档完整

## 创建的文件列表

### 后端文件
- `src/main/java/com/petshop/entity/DocumentPreview.java` - 文档预览实体
- `src/main/java/com/petshop/entity/DocumentPreviewRecord.java` - 预览记录实体
- `src/main/java/com/petshop/entity/DocumentThumbnail.java` - 缩略图实体
- `src/main/java/com/petshop/dto/DocumentPreviewRequest.java` - 预览请求DTO
- `src/main/java/com/petshop/dto/DocumentPreviewResponse.java` - 预览响应DTO
- `src/main/java/com/petshop/dto/DocumentPreviewDTO.java` - 预览信息DTO
- `src/main/java/com/petshop/dto/DocumentPreviewRecordDTO.java` - 预览记录DTO
- `src/main/java/com/petshop/dto/DocumentSearchRequest.java` - 搜索请求DTO
- `src/main/java/com/petshop/dto/DocumentSearchResponse.java` - 搜索响应DTO
- `src/main/java/com/petshop/mapper/DocumentPreviewMapper.java` - 预览Mapper
- `src/main/java/com/petshop/mapper/DocumentPreviewRecordMapper.java` - 预览记录Mapper
- `src/main/java/com/petshop/mapper/DocumentThumbnailMapper.java` - 缩略图Mapper
- `src/main/java/com/petshop/service/DocumentPreviewService.java` - 预览服务接口
- `src/main/java/com/petshop/service/impl/DocumentPreviewServiceImpl.java` - 预览服务实现
- `src/main/java/com/petshop/controller/DocumentPreviewController.java` - 预览控制器
- `src/main/java/com/petshop/config/DocumentPreviewConfig.java` - 预览配置类
- `migrations/V2024.01.01__create_document_preview_tables.sql` - 数据库迁移脚本

### 前端文件
- `petshop-vue/src/api/document-preview.ts` - API模块
- `petshop-vue/src/components/DocumentPreview.vue` - 预览组件
- `petshop-vue/src/components/DocumentPreviewDialog.vue` - 对话框组件

### 配置文件
- `src/main/resources/application.yml` - 添加文档预览配置

## 关键功能点

### 多格式支持
- PDF 文档
- Word 文档 (.doc, .docx)
- Excel 表格 (.xls, .xlsx)
- PowerPoint 演示文稿 (.ppt, .pptx)
- 图片格式 (.jpg, .png, .gif, .bmp)
- 文本文件 (.txt, .md)

### 预览功能
- 页面导航 (上一页/下一页/跳转)
- 缩放控制 (放大/缩小/适应页面)
- 全文搜索
- 缩略图导航
- 全屏预览

### 安全保护
- 水印功能 (文字水印、图片水印、位置、透明度)
- 防下载 (禁止下载原文档)
- 访问控制 (基于权限控制访问)
- 预览记录 (记录预览历史)
- 有效期控制 (设置预览链接有效期)
- 禁止右键和复制

### 性能优化
- Redis 缓存机制
- 分页加载
- 并发支持
- 过期预览自动清理

## 部署说明

1. 启动 kkFileView 服务:
```bash
docker run -p 8012:8012 keking/kkfileview
```

2. 配置环境变量:
```bash
KKFILEVIEW_URL=http://localhost:8012
```

3. 执行数据库迁移脚本

4. 启动后端服务

5. 启动前端服务
