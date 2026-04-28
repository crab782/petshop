package com.petshop.service;

import com.petshop.dto.*;
import com.petshop.entity.DocumentPreview;
import com.petshop.entity.DocumentPreviewRecord;
import com.petshop.entity.DocumentThumbnail;

import java.util.List;

public interface DocumentPreviewService {

    DocumentPreviewResponse createPreview(DocumentPreviewRequest request);

    DocumentPreviewResponse getPreview(Long previewId, String previewToken);

    DocumentPreviewDTO getPreviewInfo(Long previewId);

    void deletePreview(Long previewId);

    List<DocumentThumbnail> getThumbnails(Long previewId, String resolution);

    DocumentThumbnail getThumbnail(Long previewId, Integer pageNumber);

    DocumentSearchResponse searchInDocument(Long previewId, DocumentSearchRequest request);

    DocumentPreviewRecord createPreviewRecord(Long previewId, Long userId, String userType, String userName, String ipAddress, String deviceInfo, String browserInfo);

    void updatePreviewRecord(Long recordId, Integer duration, Integer viewedPages, Boolean downloaded, Boolean printed);

    List<DocumentPreviewRecord> getPreviewRecords(Long documentId);

    List<DocumentPreviewRecord> getUserPreviewHistory(Long userId, String userType);

    DocumentPreview findByDocumentId(Long documentId, String documentType);

    void cleanExpiredPreviews();

    String generatePreviewToken(Long previewId);

    boolean validatePreviewToken(Long previewId, String token);

    boolean checkAccessPermission(Long documentId, Long userId, String userType);
}
