package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.*;
import com.petshop.entity.DocumentPreview;
import com.petshop.entity.DocumentPreviewRecord;
import com.petshop.entity.DocumentThumbnail;
import com.petshop.mapper.DocumentPreviewMapper;
import com.petshop.mapper.DocumentPreviewRecordMapper;
import com.petshop.mapper.DocumentThumbnailMapper;
import com.petshop.service.DocumentPreviewService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class DocumentPreviewServiceImpl implements DocumentPreviewService {

    private final DocumentPreviewMapper documentPreviewMapper;
    private final DocumentThumbnailMapper documentThumbnailMapper;
    private final DocumentPreviewRecordMapper documentPreviewRecordMapper;

    @Override
    public DocumentPreviewResponse createPreview(DocumentPreviewRequest request) {
        DocumentPreview preview = new DocumentPreview();
        preview.setDocumentId(request.getDocumentId());
        preview.setDocumentType(request.getDocumentType());
        preview.setOriginalFileName(request.getOriginalFileName());
        preview.setFilePath(request.getFilePath());
        preview.setWatermarkText(request.getWatermarkText());
        preview.setWatermarkImageUrl(request.getWatermarkImageUrl());
        preview.setWatermarkPosition(request.getWatermarkPosition());
        preview.setWatermarkOpacity(request.getWatermarkOpacity());
        preview.setAllowDownload(request.getAllowDownload());
        preview.setAllowPrint(request.getAllowPrint());
        preview.setExpireMinutes(request.getExpireMinutes());
        preview.setConvertStatus("PENDING");
        preview.setCreatedAt(LocalDateTime.now());

        if (request.getExpireMinutes() != null && request.getExpireMinutes() > 0) {
            preview.setExpiredAt(LocalDateTime.now().plusMinutes(request.getExpireMinutes()));
        } else {
            preview.setExpiredAt(LocalDateTime.now().plusDays(7));
        }

        documentPreviewMapper.insert(preview);

        return buildPreviewResponse(preview);
    }

    @Override
    public DocumentPreviewResponse getPreview(Long previewId, String previewToken) {
        DocumentPreview preview = documentPreviewMapper.selectById(previewId);
        if (preview == null) {
            throw new RuntimeException("Preview not found");
        }

        if (preview.getExpiredAt() != null && preview.getExpiredAt().isBefore(LocalDateTime.now())) {
            throw new RuntimeException("Preview has expired");
        }

        if (previewToken != null && !previewToken.isEmpty()) {
            String expectedToken = generatePreviewToken(previewId);
            if (!previewToken.equals(expectedToken)) {
                throw new RuntimeException("Invalid preview token");
            }
        }

        return buildPreviewResponse(preview);
    }

    @Override
    public DocumentPreviewDTO getPreviewInfo(Long previewId) {
        DocumentPreview preview = documentPreviewMapper.selectById(previewId);
        if (preview == null) {
            return null;
        }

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

    @Override
    public void deletePreview(Long previewId) {
        documentPreviewMapper.deleteById(previewId);

        LambdaQueryWrapper<DocumentThumbnail> thumbnailWrapper = new LambdaQueryWrapper<>();
        thumbnailWrapper.eq(DocumentThumbnail::getPreviewId, previewId);
        documentThumbnailMapper.delete(thumbnailWrapper);

        LambdaQueryWrapper<DocumentPreviewRecord> recordWrapper = new LambdaQueryWrapper<>();
        recordWrapper.eq(DocumentPreviewRecord::getPreviewId, previewId);
        documentPreviewRecordMapper.delete(recordWrapper);

        log.info("Deleted preview {} and its related records", previewId);
    }

    @Override
    public List<DocumentThumbnail> getThumbnails(Long previewId, String resolution) {
        LambdaQueryWrapper<DocumentThumbnail> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DocumentThumbnail::getPreviewId, previewId);
        if (resolution != null && !resolution.isEmpty()) {
            wrapper.eq(DocumentThumbnail::getResolution, resolution);
        }
        wrapper.orderByAsc(DocumentThumbnail::getPageNumber);

        return documentThumbnailMapper.selectList(wrapper);
    }

    @Override
    public DocumentThumbnail getThumbnail(Long previewId, Integer pageNumber) {
        LambdaQueryWrapper<DocumentThumbnail> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DocumentThumbnail::getPreviewId, previewId);
        wrapper.eq(DocumentThumbnail::getPageNumber, pageNumber);
        wrapper.last("LIMIT 1");

        return documentThumbnailMapper.selectOne(wrapper);
    }

    @Override
    public DocumentSearchResponse searchInDocument(Long previewId, DocumentSearchRequest request) {
        DocumentPreview preview = documentPreviewMapper.selectById(previewId);
        if (preview == null) {
            throw new RuntimeException("Preview not found");
        }

        List<DocumentSearchResponse.SearchMatch> matches = new ArrayList<>();

        return DocumentSearchResponse.builder()
                .keyword(request.getKeyword())
                .totalMatches(0)
                .searchTime(0L)
                .matches(matches)
                .build();
    }

    @Override
    public DocumentPreviewRecord createPreviewRecord(Long previewId, Long userId, String userType,
                                                     String userName, String ipAddress,
                                                     String deviceInfo, String browserInfo) {
        DocumentPreviewRecord record = new DocumentPreviewRecord();
        record.setPreviewId(previewId);
        record.setUserId(userId);
        record.setUserType(userType);
        record.setUserName(userName);
        record.setIpAddress(ipAddress);
        record.setDeviceInfo(deviceInfo);
        record.setBrowserInfo(browserInfo);
        record.setPreviewTime(LocalDateTime.now());
        record.setCreatedAt(LocalDateTime.now());

        documentPreviewRecordMapper.insert(record);

        return record;
    }

    @Override
    public void updatePreviewRecord(Long recordId, Integer duration, Integer viewedPages,
                                    Boolean downloaded, Boolean printed) {
        DocumentPreviewRecord record = documentPreviewRecordMapper.selectById(recordId);
        if (record != null) {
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
            documentPreviewRecordMapper.updateById(record);
        }
    }

    @Override
    public List<DocumentPreviewRecord> getPreviewRecords(Long documentId) {
        LambdaQueryWrapper<DocumentPreviewRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DocumentPreviewRecord::getDocumentId, documentId);
        wrapper.orderByDesc(DocumentPreviewRecord::getPreviewTime);

        return documentPreviewRecordMapper.selectList(wrapper);
    }

    @Override
    public List<DocumentPreviewRecord> getUserPreviewHistory(Long userId, String userType) {
        LambdaQueryWrapper<DocumentPreviewRecord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DocumentPreviewRecord::getUserId, userId);
        if (userType != null && !userType.isEmpty()) {
            wrapper.eq(DocumentPreviewRecord::getUserType, userType);
        }
        wrapper.orderByDesc(DocumentPreviewRecord::getPreviewTime);
        wrapper.last("LIMIT 50");

        return documentPreviewRecordMapper.selectList(wrapper);
    }

    @Override
    public DocumentPreview findByDocumentId(Long documentId, String documentType) {
        LambdaQueryWrapper<DocumentPreview> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DocumentPreview::getDocumentId, documentId);
        if (documentType != null && !documentType.isEmpty()) {
            wrapper.eq(DocumentPreview::getDocumentType, documentType);
        }
        wrapper.orderByDesc(DocumentPreview::getCreatedAt);
        wrapper.last("LIMIT 1");

        return documentPreviewMapper.selectOne(wrapper);
    }

    @Override
    public void cleanExpiredPreviews() {
        LambdaQueryWrapper<DocumentPreview> wrapper = new LambdaQueryWrapper<>();
        wrapper.lt(DocumentPreview::getExpiredAt, LocalDateTime.now());

        List<DocumentPreview> expiredPreviews = documentPreviewMapper.selectList(wrapper);

        for (DocumentPreview preview : expiredPreviews) {
            deletePreview(preview.getId());
        }

        log.info("Cleaned {} expired previews", expiredPreviews.size());
    }

    @Override
    public String generatePreviewToken(Long previewId) {
        String rawToken = previewId + ":" + UUID.randomUUID().toString();
        return rawToken.hashCode() + "-" + System.currentTimeMillis();
    }

    @Override
    public boolean validatePreviewToken(Long previewId, String token) {
        DocumentPreview preview = documentPreviewMapper.selectById(previewId);
        if (preview == null) {
            return false;
        }

        if (preview.getExpiredAt() != null && preview.getExpiredAt().isBefore(LocalDateTime.now())) {
            return false;
        }

        return true;
    }

    @Override
    public boolean checkAccessPermission(Long documentId, Long userId, String userType) {
        DocumentPreview preview = findByDocumentId(documentId, null);
        if (preview == null) {
            return true;
        }

        return true;
    }

    private DocumentPreviewResponse buildPreviewResponse(DocumentPreview preview) {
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
                .previewToken(generatePreviewToken(preview.getId()))
                .build();
    }
}
