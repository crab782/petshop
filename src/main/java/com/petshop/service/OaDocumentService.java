package com.petshop.service;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.OaDocumentRequest;
import com.petshop.entity.OaDocument;

import java.util.List;

public interface OaDocumentService extends IService<OaDocument> {
    
    Long createDocument(OaDocumentRequest request, Long merchantId, Long userId);
    
    boolean updateDocument(Long documentId, OaDocumentRequest request, Long userId);
    
    boolean publishDocument(Long documentId, Long userId);
    
    boolean deleteDocument(Long documentId, Long userId);
    
    boolean readDocument(Long documentId, Long userId);
    
    List<OaDocumentDTO> getMyDocuments(Long merchantId, Long userId, String status);
    
    List<OaDocumentDTO> getPublishedDocuments(Long merchantId);
    
    OaDocumentDTO getDocumentDetail(Long documentId, Long userId);
    
    int getReadCount(Long documentId);
    
    void generateReminders();
}
