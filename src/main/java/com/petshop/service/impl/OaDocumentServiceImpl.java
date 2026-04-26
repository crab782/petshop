package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.OaDocumentRequest;
import com.petshop.entity.OaDocument;
import com.petshop.entity.OaDocumentRead;
import com.petshop.entity.OaReminder;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaDocumentMapper;
import com.petshop.mapper.OaDocumentReadMapper;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.service.OaDocumentService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
public class OaDocumentServiceImpl extends ServiceImpl<OaDocumentMapper, OaDocument> implements OaDocumentService {

    private final OaDocumentReadMapper documentReadMapper;
    private final OaReminderMapper reminderMapper;

    public OaDocumentServiceImpl(OaDocumentReadMapper documentReadMapper,
                                  OaReminderMapper reminderMapper) {
        this.documentReadMapper = documentReadMapper;
        this.reminderMapper = reminderMapper;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Long createDocument(OaDocumentRequest request, Long merchantId, Long userId) {
        OaDocument document = new OaDocument();
        BeanUtils.copyProperties(request, document);
        document.setMerchantId(merchantId);
        document.setCreatorId(userId);
        document.setStatus("draft");
        
        save(document);
        return document.getId();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateDocument(Long documentId, OaDocumentRequest request, Long userId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        if (!userId.equals(document.getCreatorId())) {
            throw new BusinessException("只有创建人可以修改公文");
        }
        if (!"draft".equals(document.getStatus())) {
            throw new BusinessException("已发布的公文不能修改");
        }
        
        BeanUtils.copyProperties(request, document);
        updateById(document);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean publishDocument(Long documentId, Long userId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        if (!userId.equals(document.getCreatorId())) {
            throw new BusinessException("只有创建人可以发布公文");
        }
        if (!"draft".equals(document.getStatus())) {
            throw new BusinessException("公文已发布");
        }
        
        document.setStatus("published");
        document.setPublishedAt(LocalDateTime.now());
        updateById(document);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteDocument(Long documentId, Long userId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        if (!userId.equals(document.getCreatorId())) {
            throw new BusinessException("只有创建人可以删除公文");
        }
        
        removeById(documentId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean readDocument(Long documentId, Long userId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        
        OaDocumentRead existingRead = documentReadMapper.findByDocumentAndUser(documentId, userId);
        if (existingRead != null) {
            existingRead.setReadAt(LocalDateTime.now());
            documentReadMapper.updateById(existingRead);
        } else {
            OaDocumentRead read = new OaDocumentRead();
            read.setDocumentId(documentId);
            read.setUserId(userId);
            read.setReadAt(LocalDateTime.now());
            documentReadMapper.insert(read);
        }
        
        return true;
    }

    @Override
    public List<OaDocumentDTO> getMyDocuments(Long merchantId, Long userId, String status) {
        List<OaDocument> documents = baseMapper.findByCreator(merchantId, userId);
        List<OaDocumentDTO> result = new ArrayList<>();
        
        for (OaDocument document : documents) {
            if (status == null || status.isEmpty() || status.equals(document.getStatus())) {
                OaDocumentDTO dto = new OaDocumentDTO();
                BeanUtils.copyProperties(document, dto);
                
                int readCount = documentReadMapper.countUniqueReaders(document.getId());
                dto.setReadCount(readCount);
                
                result.add(dto);
            }
        }
        
        return result;
    }

    @Override
    public List<OaDocumentDTO> getPublishedDocuments(Long merchantId) {
        List<OaDocument> documents = baseMapper.findPublished(merchantId);
        List<OaDocumentDTO> result = new ArrayList<>();
        
        for (OaDocument document : documents) {
            OaDocumentDTO dto = new OaDocumentDTO();
            BeanUtils.copyProperties(document, dto);
            
            int readCount = documentReadMapper.countUniqueReaders(document.getId());
            dto.setReadCount(readCount);
            
            result.add(dto);
        }
        
        return result;
    }

    @Override
    public OaDocumentDTO getDocumentDetail(Long documentId, Long userId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        
        OaDocumentDTO dto = new OaDocumentDTO();
        BeanUtils.copyProperties(document, dto);
        
        int readCount = documentReadMapper.countUniqueReaders(documentId);
        dto.setReadCount(readCount);
        
        List<OaDocumentRead> readers = documentReadMapper.findByDocumentId(documentId);
        List<com.petshop.dto.OaDocumentReadDTO> readerDTOs = new ArrayList<>();
        for (OaDocumentRead read : readers) {
            com.petshop.dto.OaDocumentReadDTO readerDTO = new com.petshop.dto.OaDocumentReadDTO();
            BeanUtils.copyProperties(read, readerDTO);
            readerDTOs.add(readerDTO);
        }
        dto.setReaders(readerDTOs);
        
        return dto;
    }

    @Override
    public int getReadCount(Long documentId) {
        return documentReadMapper.countUniqueReaders(documentId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReminders() {
        List<OaDocument> publishedDocs = list(new LambdaQueryWrapper<OaDocument>()
            .eq(OaDocument::getStatus, "published")
            .orderByDesc(OaDocument::getPublishedAt));
        
        for (OaDocument document : publishedDocs) {
            // 获取所有已读记录
            List<OaDocumentRead> readRecords = documentReadMapper.findByDocumentId(document.getId());
            
            // 这里可以添加逻辑来判断哪些人还未读，然后发送提醒
            // 由于需要获取所有用户列表，这里暂时留空，具体实现需要根据实际的用户表结构来完善
        }
    }
    
    @Override
    public int getConfirmationCount(Long documentId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        
        if (Boolean.TRUE.equals(document.getNeedConfirm())) {
            return documentReadMapper.countConfirmed(document.getId());
        }
        return 0;
    }
    
    @Override
    public boolean confirmDocument(Long documentId, Long userId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        
        if (!Boolean.TRUE.equals(document.getNeedConfirm())) {
            throw new BusinessException("该公文不需要确认");
        }
        
        if (!"published".equals(document.getStatus())) {
            throw new BusinessException("公文未发布，无法确认");
        }
        
        OaDocumentRead existingRead = documentReadMapper.findByDocumentAndUser(documentId, userId);
        if (existingRead != null) {
            if (Boolean.TRUE.equals(existingRead.getIsConfirmed())) {
                throw new BusinessException("您已确认过该公文");
            }
            existingRead.setIsConfirmed(true);
            existingRead.setConfirmedAt(LocalDateTime.now());
            documentReadMapper.updateById(existingRead);
        } else {
            OaDocumentRead read = OaDocumentRead.builder()
                    .documentId(Math.toIntExact(documentId))
                    .readerId(Math.toIntExact(userId))
                    .isConfirmed(true)
                    .confirmedAt(LocalDateTime.now())
                    .readAt(LocalDateTime.now())
                    .build();
            documentReadMapper.insert(read);
        }
        
        // 更新公文的确认人数
        int confirmCount = getConfirmationCount(documentId);
        document.setConfirmCount(confirmCount);
        updateById(document);
        
        return true;
    }
    
    @Override
    public int getUnreadCount(Long merchantId, Long userId) {
        List<OaDocument> unreadDocs = baseMapper.findUnreadDocuments(merchantId, userId);
        return unreadDocs.size();
    }
}
