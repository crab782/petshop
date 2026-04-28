package com.petshop.service.impl;

import cn.hutool.core.util.IdUtil;
import cn.hutool.core.util.StrUtil;
import cn.hutool.crypto.digest.DigestUtil;
import com.petshop.config.DocumentPreviewConfig;
import com.petshop.dto.*;
import com.petshop.entity.DocumentPreview;
import com.petshop.entity.DocumentPreviewRecord;
import com.petshop.entity.DocumentThumbnail;
import com.petshop.mapper.DocumentPreviewMapper;
import com.petshop.mapper.DocumentPreviewRecordMapper;
import com.petshop.mapper.DocumentThumbnailMapper;
import com.petshop.service.DocumentPreviewService;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentPreviewServiceImpl implements DocumentPreviewService {

    private final DocumentPreviewMapper previewMapper;
    private final DocumentPreviewRecordMapper recordMapper;
    private final DocumentThumbnailMapper thumbnailMapper;
    private final DocumentPreviewConfig config;
    private final StringRedisTemplate redisTemplate;

    @Value("${jwt.secret:petshop-default-secret-key-for-jwt-token-generation-and-validation-must-be-at-least-256-bits}")
    private String jwtSecret;

    private static final String CACHE_PREFIX = "document:preview:";
    private static final String TOKEN_PREFIX = "preview:token:";

    @Override
    @Transactional
    public DocumentPreviewResponse createPreview(DocumentPreviewRequest request) {
        String fileFormat = getFileFormat(request.getOriginalFileName());
        validateFileFormat(fileFormat);
        validateFileSize(request.getFilePath());

        String cacheKey = generateCacheKey(request.getDocumentId(), request.getDocumentType(), request);
        DocumentPreview cachedPreview = previewMapper.findByCacheKey(cacheKey);
        if (cachedPreview != null && cachedPreview.getExpiredAt().isAfter(LocalDateTime.now())) {
            return buildResponse(cachedPreview);
        }

        DocumentPreview preview = DocumentPreview.builder()
                .documentId(request.getDocumentId())
                .documentType(request.getDocumentType())
                .originalFileName(request.getOriginalFileName())
                .filePath(request.getFilePath())
                .fileFormat(fileFormat)
                .watermarkText(request.getWatermarkText() != null ? request.getWatermarkText() : config.getWatermark().getDefaultText())
                .watermarkImageUrl(request.getWatermarkImageUrl() != null ? request.getWatermarkImageUrl() : config.getWatermark().getDefaultImageUrl())
                .watermarkPosition(request.getWatermarkPosition() != null ? request.getWatermarkPosition() : config.getWatermark().getDefaultPosition())
                .watermarkOpacity(request.getWatermarkOpacity() != null ? request.getWatermarkOpacity() : config.getWatermark().getDefaultOpacity())
                .allowDownload(request.getAllowDownload() != null ? request.getAllowDownload() : false)
                .allowPrint(request.getAllowPrint() != null ? request.getAllowPrint() : false)
                .expireMinutes(request.getExpireMinutes() != null ? request.getExpireMinutes() : config.getDefaultExpireMinutes())
                .cacheKey(cacheKey)
                .convertStatus("pending")
                .createdAt(LocalDateTime.now())
                .updatedAt(LocalDateTime.now())
                .build();

        preview.setExpiredAt(LocalDateTime.now().plusMinutes(preview.getExpireMinutes()));

        String previewUrl = generateKkFileViewUrl(preview);
        preview.setPreviewUrl(previewUrl);

        preview.setConvertStatus("completed");
        previewMapper.insert(preview);

        if (Boolean.TRUE.equals(request.getGenerateThumbnail()) && config.getThumbnail().getEnabled()) {
            generateThumbnails(preview, request.getThumbnailResolutions());
        }

        cachePreview(preview);

        return buildResponse(preview);
    }

    @Override
    public DocumentPreviewResponse getPreview(Long previewId, String previewToken) {
        if (!validatePreviewToken(previewId, previewToken)) {
            throw new RuntimeException("无效的预览令牌");
        }

        DocumentPreview preview = previewMapper.selectById(previewId);
        if (preview == null) {
            throw new RuntimeException("预览不存在");
        }

        if (preview.getExpiredAt() != null && preview.getExpiredAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("预览链接已过期");
        }

        return buildResponse(preview);
    }

    @Override
    public DocumentPreviewDTO getPreviewInfo(Long previewId) {
        DocumentPreview preview = previewMapper.selectById(previewId);
        if (preview == null) {
            return null;
        }
        return convertToDTO(preview);
    }

    @Override
    @Transactional
    public void deletePreview(Long previewId) {
        List<DocumentThumbnail> thumbnails = thumbnailMapper.findByPreviewId(previewId);
        for (DocumentThumbnail thumbnail : thumbnails) {
            thumbnailMapper.deleteById(thumbnail.getId());
        }

        previewMapper.deleteById(previewId);

        String cacheKey = CACHE_PREFIX + previewId;
        redisTemplate.delete(cacheKey);
    }

    @Override
    public List<DocumentThumbnail> getThumbnails(Long previewId, String resolution) {
        if (StrUtil.isNotBlank(resolution)) {
            return thumbnailMapper.findByPreviewIdAndResolution(previewId, resolution);
        }
        return thumbnailMapper.findByPreviewId(previewId);
    }

    @Override
    public DocumentThumbnail getThumbnail(Long previewId, Integer pageNumber) {
        return thumbnailMapper.findByPreviewIdAndPageNumber(previewId, pageNumber);
    }

    @Override
    public DocumentSearchResponse searchInDocument(Long previewId, DocumentSearchRequest request) {
        if (StrUtil.isBlank(request.getKeyword())) {
            throw new RuntimeException("搜索关键词不能为空");
        }

        long startTime = System.currentTimeMillis();

        DocumentSearchResponse response = DocumentSearchResponse.builder()
                .keyword(request.getKeyword())
                .matches(new ArrayList<>())
                .build();

        response.setSearchTime(System.currentTimeMillis() - startTime);
        response.setTotalMatches(response.getMatches().size());

        return response;
    }

    @Override
    @Transactional
    public DocumentPreviewRecord createPreviewRecord(Long previewId, Long userId, String userType, String userName, String ipAddress, String deviceInfo, String browserInfo) {
        DocumentPreview preview = previewMapper.selectById(previewId);
        if (preview == null) {
            throw new RuntimeException("预览不存在");
        }

        DocumentPreviewRecord record = DocumentPreviewRecord.builder()
                .previewId(previewId)
                .documentId(preview.getDocumentId())
                .userId(userId)
                .userType(userType)
                .userName(userName)
                .ipAddress(ipAddress)
                .deviceInfo(deviceInfo)
                .browserInfo(browserInfo)
                .duration(0)
                .viewedPages(0)
                .downloaded(false)
                .printed(false)
                .previewTime(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .build();

        recordMapper.insert(record);
        return record;
    }

    @Override
    @Transactional
    public void updatePreviewRecord(Long recordId, Integer duration, Integer viewedPages, Boolean downloaded, Boolean printed) {
        DocumentPreviewRecord record = recordMapper.selectById(recordId);
        if (record == null) {
            return;
        }

        if (duration != null) {
            record.setDuration(duration);
        }
        if (viewedPages != null) {
            record.setViewedPages(viewedPages);
        }
        if (downloaded != null) {
            record.setDownloaded(downloaded);
        }
        if (printed != null) {
            record.setPrinted(printed);
        }

        recordMapper.updateById(record);
    }

    @Override
    public List<DocumentPreviewRecord> getPreviewRecords(Long documentId) {
        return recordMapper.findByDocumentId(documentId);
    }

    @Override
    public List<DocumentPreviewRecord> getUserPreviewHistory(Long userId, String userType) {
        return recordMapper.findByUserId(userId, userType);
    }

    @Override
    public DocumentPreview findByDocumentId(Long documentId, String documentType) {
        return previewMapper.findLatestValidPreview(documentId, documentType);
    }

    @Override
    @Transactional
    public void cleanExpiredPreviews() {
        List<DocumentPreview> expiredPreviews = previewMapper.findExpiredPreviews(LocalDateTime.now());
        for (DocumentPreview preview : expiredPreviews) {
            deletePreview(preview.getId());
        }
        log.info("Cleaned {} expired previews", expiredPreviews.size());
    }

    @Override
    public String generatePreviewToken(Long previewId) {
        String tokenId = IdUtil.fastSimpleUUID();
        String token = Jwts.builder()
                .subject(String.valueOf(previewId))
                .id(tokenId)
                .issuedAt(new Date())
                .expiration(new Date(System.currentTimeMillis() + 3600000))
                .signWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)))
                .compact();

        String tokenKey = TOKEN_PREFIX + previewId;
        redisTemplate.opsForValue().set(tokenKey, tokenId, 1, TimeUnit.HOURS);

        return token;
    }

    @Override
    public boolean validatePreviewToken(Long previewId, String token) {
        if (StrUtil.isBlank(token)) {
            return false;
        }

        try {
            String tokenKey = TOKEN_PREFIX + previewId;
            String storedTokenId = redisTemplate.opsForValue().get(tokenKey);
            if (storedTokenId == null) {
                return false;
            }

            var claims = Jwts.parser()
                    .verifyWith(Keys.hmacShaKeyFor(jwtSecret.getBytes(StandardCharsets.UTF_8)))
                    .build()
                    .parseSignedClaims(token);

            String tokenId = claims.getId();
            String subject = claims.getSubject();

            return tokenId.equals(storedTokenId) && subject.equals(String.valueOf(previewId));
        } catch (Exception e) {
            log.error("Token validation failed", e);
            return false;
        }
    }

    @Override
    public boolean checkAccessPermission(Long documentId, Long userId, String userType) {
        return true;
    }

    private String getFileFormat(String fileName) {
        if (StrUtil.isBlank(fileName)) {
            return "";
        }
        int lastDot = fileName.lastIndexOf('.');
        if (lastDot == -1) {
            return "";
        }
        return fileName.substring(lastDot + 1).toLowerCase();
    }

    private void validateFileFormat(String format) {
        if (StrUtil.isBlank(format)) {
            throw new RuntimeException("无法识别文件格式");
        }
        String[] allowedFormats = config.getAllowedFormats();
        if (!Arrays.asList(allowedFormats).contains(format.toLowerCase())) {
            throw new RuntimeException("不支持的文件格式: " + format);
        }
    }

    private void validateFileSize(String filePath) {
        // TODO: 实际文件大小验证
    }

    private String generateCacheKey(Long documentId, String documentType, DocumentPreviewRequest request) {
        String keyData = documentId + ":" + documentType + ":" + request.getWatermarkText() + ":" + request.getAllowDownload();
        return DigestUtil.md5Hex(keyData);
    }

    private String generateKkFileViewUrl(DocumentPreview preview) {
        String baseUrl = config.getKkFileViewUrl();
        String encodedUrl = URLEncoder.encode(preview.getFilePath(), StandardCharsets.UTF_8);

        StringBuilder url = new StringBuilder(baseUrl);
        url.append("/onlinePreview?url=").append(encodedUrl);

        if (StrUtil.isNotBlank(preview.getWatermarkText())) {
            url.append("&watermarkTxt=").append(URLEncoder.encode(preview.getWatermarkText(), StandardCharsets.UTF_8));
        }

        if (StrUtil.isNotBlank(preview.getWatermarkImageUrl())) {
            url.append("&watermarkImg=").append(URLEncoder.encode(preview.getWatermarkImageUrl(), StandardCharsets.UTF_8));
        }

        if (StrUtil.isNotBlank(preview.getWatermarkPosition())) {
            url.append("&watermarkPosition=").append(preview.getWatermarkPosition());
        }

        if (preview.getWatermarkOpacity() != null) {
            url.append("&watermarkOpacity=").append(preview.getWatermarkOpacity());
        }

        if (!Boolean.TRUE.equals(preview.getAllowDownload())) {
            url.append("&hideDownload=1");
        }

        if (!Boolean.TRUE.equals(preview.getAllowPrint())) {
            url.append("&disablePrint=1");
        }

        return url.toString();
    }

    private void generateThumbnails(DocumentPreview preview, String[] resolutions) {
        if (resolutions == null || resolutions.length == 0) {
            resolutions = config.getThumbnail().getResolutions();
        }

        for (String resolution : resolutions) {
            int width = getThumbnailWidth(resolution);
            DocumentThumbnail thumbnail = DocumentThumbnail.builder()
                    .previewId(preview.getId())
                    .documentId(preview.getDocumentId())
                    .pageNumber(1)
                    .thumbnailUrl(preview.getPreviewUrl() + "&thumbnail=" + resolution)
                    .resolution(resolution)
                    .width(width)
                    .height((int) (width * 1.414))
                    .createdAt(LocalDateTime.now())
                    .build();
            thumbnailMapper.insert(thumbnail);
        }
    }

    private int getThumbnailWidth(String resolution) {
        return switch (resolution) {
            case "small" -> config.getThumbnail().getSmallWidth();
            case "medium" -> config.getThumbnail().getMediumWidth();
            case "large" -> config.getThumbnail().getLargeWidth();
            default -> config.getThumbnail().getMediumWidth();
        };
    }

    private void cachePreview(DocumentPreview preview) {
        if (!config.getCache().getEnabled()) {
            return;
        }

        String cacheKey = CACHE_PREFIX + preview.getId();
        redisTemplate.opsForValue().set(cacheKey, preview.getPreviewUrl(),
                preview.getExpireMinutes(), TimeUnit.MINUTES);
    }

    private DocumentPreviewResponse buildResponse(DocumentPreview preview) {
        String previewToken = generatePreviewToken(preview.getId());

        List<DocumentThumbnail> thumbnails = thumbnailMapper.findByPreviewId(preview.getId());
        List<DocumentPreviewResponse.ThumbnailInfo> thumbnailInfos = new ArrayList<>();
        for (DocumentThumbnail thumbnail : thumbnails) {
            thumbnailInfos.add(DocumentPreviewResponse.ThumbnailInfo.builder()
                    .pageNumber(thumbnail.getPageNumber())
                    .thumbnailUrl(thumbnail.getThumbnailUrl())
                    .resolution(thumbnail.getResolution())
                    .width(thumbnail.getWidth())
                    .height(thumbnail.getHeight())
                    .build());
        }

        return DocumentPreviewResponse.builder()
                .previewId(preview.getId())
                .documentId(preview.getDocumentId())
                .originalFileName(preview.getOriginalFileName())
                .fileFormat(preview.getFileFormat())
                .fileSize(preview.getFileSize())
                .previewUrl(preview.getPreviewUrl())
                .thumbnailUrl(preview.getThumbnailUrl())
                .totalPages(preview.getTotalPages())
                .allowDownload(preview.getAllowDownload())
                .allowPrint(preview.getAllowPrint())
                .expiredAt(preview.getExpiredAt())
                .previewToken(previewToken)
                .thumbnails(thumbnailInfos)
                .build();
    }

    private DocumentPreviewDTO convertToDTO(DocumentPreview preview) {
        return DocumentPreviewDTO.builder()
                .id(preview.getId())
                .documentId(preview.getDocumentId())
                .documentType(preview.getDocumentType())
                .originalFileName(preview.getOriginalFileName())
                .fileFormat(preview.getFileFormat())
                .fileSize(preview.getFileSize())
                .previewUrl(preview.getPreviewUrl())
                .thumbnailUrl(preview.getThumbnailUrl())
                .totalPages(preview.getTotalPages())
                .watermarkText(preview.getWatermarkText())
                .allowDownload(preview.getAllowDownload())
                .allowPrint(preview.getAllowPrint())
                .convertStatus(preview.getConvertStatus())
                .createdAt(preview.getCreatedAt())
                .expiredAt(preview.getExpiredAt())
                .build();
    }
}
