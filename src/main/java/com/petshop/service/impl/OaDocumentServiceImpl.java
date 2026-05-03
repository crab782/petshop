package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.OaDocumentDTO;
import com.petshop.dto.OaDocumentRequest;
import com.petshop.dto.oa.DocumentReadDTO;
import com.petshop.dto.oa.DocumentStatsDTO;
import com.petshop.entity.OaDocument;
import com.petshop.entity.OaDocumentRead;
import com.petshop.entity.OaReminder;
import com.petshop.enums.DocumentStatus;
import com.petshop.enums.DocumentType;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.OaDocumentMapper;
import com.petshop.mapper.OaDocumentReadMapper;
import com.petshop.mapper.OaReminderMapper;
import com.petshop.service.OaDocumentService;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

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
        document.setStatus(DocumentStatus.DRAFT);
        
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
        if (!"draft".equals(document.getStatus().name())) {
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
        if (!"draft".equals(document.getStatus().name())) {
            throw new BusinessException("公文已发布");
        }
        
        document.setStatus(DocumentStatus.PUBLISHED);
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
        
        OaDocumentRead existingRead = documentReadMapper.findByDocumentAndUser(documentId.intValue(), userId.intValue());
        if (existingRead != null) {
            existingRead.setReadAt(LocalDateTime.now());
            documentReadMapper.updateById(existingRead);
        } else {
            OaDocumentRead read = OaDocumentRead.builder()
                    .documentId(documentId.intValue())
                    .readerId(userId.intValue())
                    .readAt(LocalDateTime.now())
                    .build();
            documentReadMapper.insert(read);
        }
        
        return true;
    }

    @Override
    public List<OaDocumentDTO> getMyDocuments(Long merchantId, Long userId, String status) {
        List<OaDocument> documents = baseMapper.findByCreator(merchantId, userId);
        List<OaDocumentDTO> result = new ArrayList<>();
        
        for (OaDocument document : documents) {
            if (status == null || status.isEmpty() || status.equals(document.getStatus().name())) {
                OaDocumentDTO dto = new OaDocumentDTO();
                BeanUtils.copyProperties(document, dto);
                
                int readCount = documentReadMapper.countUniqueReaders(document.getId().intValue());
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
            
            int readCount = documentReadMapper.countUniqueReaders(document.getId().intValue());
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
        
        int readCount = documentReadMapper.countUniqueReaders(documentId.intValue());
        dto.setReadCount(readCount);
        
        List<OaDocumentRead> readers = documentReadMapper.findByDocumentId(documentId.intValue());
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
        return documentReadMapper.countUniqueReaders(documentId.intValue());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateReminders() {
        List<OaDocument> publishedDocs = list(new LambdaQueryWrapper<OaDocument>()
            .eq(OaDocument::getStatus, DocumentStatus.PUBLISHED)
            .orderByDesc(OaDocument::getPublishedAt));
        
        for (OaDocument document : publishedDocs) {
            List<OaDocumentRead> readRecords = documentReadMapper.findByDocumentId(document.getId().intValue());
        }
    }
    
    @Override
    public int getConfirmationCount(Long documentId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        
        if (Boolean.TRUE.equals(document.getNeedConfirm())) {
            return documentReadMapper.countConfirmed(document.getId().intValue());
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
        
        if (!"published".equals(document.getStatus().name())) {
            throw new BusinessException("公文未发布，无法确认");
        }
        
        OaDocumentRead existingRead = documentReadMapper.findByDocumentAndUser(documentId.intValue(), userId.intValue());
        if (existingRead != null) {
            if (Boolean.TRUE.equals(existingRead.getIsConfirmed())) {
                throw new BusinessException("您已确认过该公文");
            }
            existingRead.setIsConfirmed(true);
            existingRead.setConfirmedAt(LocalDateTime.now());
            documentReadMapper.updateById(existingRead);
        } else {
            OaDocumentRead read = OaDocumentRead.builder()
                    .documentId(documentId.intValue())
                    .readerId(userId.intValue())
                    .isConfirmed(true)
                    .confirmedAt(LocalDateTime.now())
                    .readAt(LocalDateTime.now())
                    .build();
            documentReadMapper.insert(read);
        }
        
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
    
    @Override
    public List<OaDocumentDTO> getDocumentList(String status, String type, String keyword,
                                                LocalDate startDate, LocalDate endDate) {
        LambdaQueryWrapper<OaDocument> wrapper = new LambdaQueryWrapper<>();
        
        if (StringUtils.hasText(status)) {
            try {
                wrapper.eq(OaDocument::getStatus, DocumentStatus.valueOf(status));
            } catch (IllegalArgumentException e) {
                // ignore invalid status
            }
        }
        
        if (StringUtils.hasText(type)) {
            try {
                wrapper.eq(OaDocument::getType, DocumentType.valueOf(type));
            } catch (IllegalArgumentException e) {
                // ignore invalid type
            }
        }
        
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(OaDocument::getTitle, keyword)
                              .or()
                              .like(OaDocument::getContent, keyword));
        }
        
        if (startDate != null) {
            wrapper.ge(OaDocument::getCreatedAt, startDate.atStartOfDay());
        }
        
        if (endDate != null) {
            wrapper.le(OaDocument::getCreatedAt, endDate.plusDays(1).atStartOfDay());
        }
        
        wrapper.orderByDesc(OaDocument::getCreatedAt);
        
        List<OaDocument> documents = list(wrapper);
        List<OaDocumentDTO> result = new ArrayList<>();
        
        for (OaDocument document : documents) {
            OaDocumentDTO dto = new OaDocumentDTO();
            BeanUtils.copyProperties(document, dto);
            
            int readCount = documentReadMapper.countUniqueReaders(document.getId().intValue());
            dto.setReadCount(readCount);
            
            result.add(dto);
        }
        
        return result;
    }
    
    @Override
    public List<DocumentReadDTO> getDocumentReads(Long documentId, Boolean confirmed) {
        List<OaDocumentRead> reads;
        
        if (confirmed != null) {
            LambdaQueryWrapper<OaDocumentRead> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(OaDocumentRead::getDocumentId, documentId)
                   .eq(OaDocumentRead::getIsConfirmed, confirmed)
                   .orderByDesc(OaDocumentRead::getReadAt);
            reads = documentReadMapper.selectList(wrapper);
        } else {
            reads = documentReadMapper.findByDocumentId(documentId.intValue());
        }
        
        return reads.stream().map(read -> {
            DocumentReadDTO dto = new DocumentReadDTO();
            BeanUtils.copyProperties(read, dto);
            return dto;
        }).collect(Collectors.toList());
    }
    
    @Override
    public int getUnconfirmedCount(Long documentId) {
        OaDocument document = getById(documentId);
        if (document == null) {
            throw new BusinessException("公文不存在");
        }
        
        if (!Boolean.TRUE.equals(document.getNeedConfirm())) {
            return 0;
        }
        
        List<OaDocumentRead> reads = documentReadMapper.findByDocumentId(documentId.intValue());
        long unconfirmedCount = reads.stream()
                .filter(read -> !Boolean.TRUE.equals(read.getIsConfirmed()))
                .count();
        
        return (int) unconfirmedCount;
    }
    
    @Override
    public DocumentStatsDTO getOverviewStats() {
        List<OaDocument> allDocuments = list();
        
        DocumentStatsDTO stats = DocumentStatsDTO.builder().build();
        
        stats.setTotal(allDocuments.size());
        
        long publishedCount = allDocuments.stream()
                .filter(d -> DocumentStatus.PUBLISHED.equals(d.getStatus()))
                .count();
        stats.setPublished((int) publishedCount);
        
        long draftCount = allDocuments.stream()
                .filter(d -> DocumentStatus.DRAFT.equals(d.getStatus()))
                .count();
        stats.setDraft((int) draftCount);
        
        long archivedCount = allDocuments.stream()
                .filter(d -> DocumentStatus.ARCHIVED.equals(d.getStatus()))
                .count();
        stats.setArchived((int) archivedCount);
        
        LocalDateTime now = LocalDateTime.now();
        long todayCount = allDocuments.stream()
                .filter(d -> d.getPublishedAt() != null)
                .filter(d -> d.getPublishedAt().toLocalDate().equals(now.toLocalDate()))
                .count();
        stats.setTodayPublished((int) todayCount);
        
        long weekCount = allDocuments.stream()
                .filter(d -> d.getPublishedAt() != null)
                .filter(d -> {
                    LocalDate publishDate = d.getPublishedAt().toLocalDate();
                    return publishDate.isAfter(now.minusWeeks(1).toLocalDate()) && 
                           publishDate.isBefore(now.toLocalDate().plusDays(1));
                })
                .count();
        stats.setWeekPublished((int) weekCount);
        
        long monthCount = allDocuments.stream()
                .filter(d -> d.getPublishedAt() != null)
                .filter(d -> {
                    LocalDate publishDate = d.getPublishedAt().toLocalDate();
                    return publishDate.getMonthValue() == now.getMonthValue() &&
                           publishDate.getYear() == now.getYear();
                })
                .count();
        stats.setMonthPublished((int) monthCount);
        
        int totalReaders = 0;
        int totalReadCount = 0;
        int totalConfirmed = 0;
        
        for (OaDocument document : allDocuments) {
            int readers = documentReadMapper.countUniqueReaders(document.getId().intValue());
            totalReaders += readers;
            totalReadCount += readers;
            
            if (Boolean.TRUE.equals(document.getNeedConfirm())) {
                totalConfirmed += documentReadMapper.countConfirmed(document.getId().intValue());
            }
        }
        
        stats.setTotalReaders(totalReaders);
        stats.setTotalReadCount(totalReadCount);
        stats.setTotalConfirmed(totalConfirmed);
        
        if (publishedCount > 0) {
            stats.setAvgReadRate((double) totalReaders / publishedCount * 100);
            stats.setAvgConfirmRate((double) totalConfirmed / publishedCount * 100);
        }
        
        Map<DocumentType, Long> typeCountMap = allDocuments.stream()
                .filter(d -> d.getType() != null)
                .collect(Collectors.groupingBy(OaDocument::getType, Collectors.counting()));
        
        stats.setNoticeCount(typeCountMap.getOrDefault(DocumentType.NOTICE, 0L).intValue());
        stats.setAnnouncementCount(typeCountMap.getOrDefault(DocumentType.ANNOUNCEMENT, 0L).intValue());
        stats.setDecisionCount(typeCountMap.getOrDefault(DocumentType.DECISION, 0L).intValue());
        stats.setBulletinCount(typeCountMap.getOrDefault(DocumentType.BULLETIN, 0L).intValue());
        stats.setReportCount(typeCountMap.getOrDefault(DocumentType.REPORT, 0L).intValue());
        stats.setRequestCount(typeCountMap.getOrDefault(DocumentType.REQUEST, 0L).intValue());
        stats.setReplyCount(typeCountMap.getOrDefault(DocumentType.REPLY, 0L).intValue());
        stats.setLetterCount(typeCountMap.getOrDefault(DocumentType.LETTER, 0L).intValue());
        stats.setMinutesCount(typeCountMap.getOrDefault(DocumentType.MINUTES, 0L).intValue());
        
        return stats;
    }
    
    @Override
    public Map<String, Object> getTrendStats(LocalDate startDate, LocalDate endDate, String type) {
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> trendData = new ArrayList<>();
        LocalDate currentDate = startDate;
        
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd");
        
        while (!currentDate.isAfter(endDate)) {
            Map<String, Object> dayData = new HashMap<>();
            String dateStr = currentDate.format(formatter);
            dayData.put("date", dateStr);
            
            LocalDateTime startOfDay = currentDate.atStartOfDay();
            LocalDateTime endOfDay = currentDate.plusDays(1).atStartOfDay();
            
            LambdaQueryWrapper<OaDocument> publishedWrapper = new LambdaQueryWrapper<>();
            publishedWrapper.eq(OaDocument::getStatus, DocumentStatus.PUBLISHED)
                           .ge(OaDocument::getPublishedAt, startOfDay)
                           .lt(OaDocument::getPublishedAt, endOfDay);
            long publishedCount = count(publishedWrapper);
            dayData.put("publishedCount", publishedCount);
            
            List<OaDocument> documents = list(publishedWrapper);
            int totalReadCount = 0;
            for (OaDocument document : documents) {
                totalReadCount += documentReadMapper.countUniqueReaders(document.getId().intValue());
            }
            dayData.put("readCount", totalReadCount);
            
            trendData.add(dayData);
            
            if ("week".equals(type)) {
                currentDate = currentDate.plusWeeks(1);
            } else if ("month".equals(type)) {
                currentDate = currentDate.plusMonths(1);
            } else {
                currentDate = currentDate.plusDays(1);
            }
        }
        
        result.put("trend", trendData);
        result.put("totalPublished", trendData.stream()
                .mapToLong(d -> (Long) d.get("publishedCount"))
                .sum());
        result.put("totalReadCount", trendData.stream()
                .mapToLong(d -> ((Integer) d.get("readCount")).longValue())
                .sum());
        
        return result;
    }
}