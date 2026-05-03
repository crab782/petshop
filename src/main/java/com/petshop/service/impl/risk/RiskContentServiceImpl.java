package com.petshop.service.impl.risk;

import cn.hutool.core.util.StrUtil;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.request.ContentAuditRequest;
import com.petshop.dto.response.PageResult;
import com.petshop.dto.risk.ContentAuditDTO;
import com.petshop.dto.risk.ContentReportDTO;
import com.petshop.dto.risk.ContentStatisticsDTO;
import com.petshop.entity.risk.RiskContent;
import com.petshop.entity.risk.RiskContentAudit;
import com.petshop.entity.risk.RiskSensitiveWord;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskContentAuditMapper;
import com.petshop.mapper.risk.RiskContentMapper;
import com.petshop.mapper.risk.RiskSensitiveWordMapper;
import com.petshop.service.risk.RiskContentService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.stream.Collectors;

/**
 * 内容风控 Service 实现类
 * 负责内容审核、敏感词检测、举报处理等功能的实现
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Slf4j
@Service
public class RiskContentServiceImpl extends ServiceImpl<RiskContentAuditMapper, RiskContentAudit>
        implements RiskContentService {

    @Autowired
    private RiskContentAuditMapper riskContentAuditMapper;

    @Autowired
    private RiskContentMapper riskContentMapper;

    @Autowired
    private RiskSensitiveWordMapper riskSensitiveWordMapper;

    // 敏感词缓存（实际生产环境应该使用 Redis）
    private static final Map<String, RiskSensitiveWord> SENSITIVE_WORD_CACHE = new ConcurrentHashMap<>();

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ContentAuditDTO auditContent(String contentType, Integer contentId, String contentText, String contentImages) {
        log.info("开始内容审核，contentType: {}, contentId: {}", contentType, contentId);
        
        try {
            // 1. 创建审核记录
            RiskContentAudit audit = new RiskContentAudit();
            audit.setContentType(contentType);
            audit.setContentId(contentId);
            audit.setContentText(contentText);
            audit.setContentImages(contentImages);
            audit.setAuditStatus("pending");
            save(audit);
            
            // 2. 文本审核
            if (StrUtil.isNotBlank(contentText)) {
                ContentAuditDTO textResult = auditText(contentText);
                
                if ("rejected".equals(textResult.getAuditStatus())) {
                    // 文本审核不通过
                    audit.setAuditStatus("rejected");
                    audit.setRejectReason(textResult.getRejectReason());
                    audit.setSensitiveWords(textResult.getSensitiveWords());
                    updateById(audit);
                    
                    return textResult;
                }
            }
            
            // 3. 图片审核（如果有）
            if (StrUtil.isNotBlank(contentImages)) {
                // TODO: 实现图片审核逻辑
                log.debug("图片审核暂未实现，contentId: {}", contentId);
            }
            
            // 4. 审核通过
            audit.setAuditStatus("approved");
            audit.setAuditedAt(LocalDateTime.now());
            updateById(audit);
            
            log.info("内容审核通过，contentId: {}", contentId);
            
            return ContentAuditDTO.builder()
                    .contentId(contentId.longValue())
                    .auditStatus("approved")
                    .auditTime(LocalDateTime.now())
                    .build();
                    
        } catch (Exception e) {
            log.error("内容审核失败，contentType: {}, contentId: {}", contentType, contentId, e);
            throw new BusinessException("内容审核失败：" + e.getMessage());
        }
    }

    @Override
    public ContentAuditDTO auditText(String text) {
        log.debug("审核文本内容");
        
        // 1. 敏感词检测
        List<String> sensitiveWords = detectSensitiveWords(text);
        
        // 2. 判断是否包含敏感词
        if (!sensitiveWords.isEmpty()) {
            String rejectReason = "包含敏感词：" + String.join(", ", sensitiveWords);
            log.warn("文本包含敏感词，已拒绝，words: {}", sensitiveWords);
            
            return ContentAuditDTO.builder()
                    .auditStatus("rejected")
                    .rejectReason(rejectReason)
                    .sensitiveWords(com.alibaba.fastjson.JSON.toJSONString(sensitiveWords))
                    .build();
        }
        
        // 3. 文本长度检查
        if (text.length() > 10000) {
            log.warn("文本长度超过限制");
            return ContentAuditDTO.builder()
                    .auditStatus("rejected")
                    .rejectReason("文本长度超过限制")
                    .build();
        }
        
        // 4. 审核通过
        return ContentAuditDTO.builder()
                .auditStatus("approved")
                .build();
    }

    @Override
    public ContentAuditDTO auditImage(String imageUrl) {
        log.debug("审核图片内容，url: {}", imageUrl);
        
        // TODO: 实现图片审核逻辑（调用第三方图片审核 API）
        // 1. 下载图片
        // 2. 调用图片识别 API
        // 3. 检测违规内容（色情、暴力、政治敏感等）
        // 4. 返回审核结果
        
        return ContentAuditDTO.builder()
                .auditStatus("approved")
                .build();
    }

    @Override
    public List<String> detectSensitiveWords(String text) {
        log.debug("检测敏感词");
        
        if (StrUtil.isBlank(text)) {
            return Collections.emptyList();
        }
        
        List<String> detectedWords = new ArrayList<>();
        
        // 1. 从缓存加载敏感词（如果缓存为空）
        if (SENSITIVE_WORD_CACHE.isEmpty()) {
            loadSensitiveWordsToCache();
        }
        
        // 2. 检测敏感词
        for (String word : SENSITIVE_WORD_CACHE.keySet()) {
            if (text.contains(word)) {
                detectedWords.add(word);
                
                // 3. 更新敏感词命中次数
                RiskSensitiveWord sensitiveWord = SENSITIVE_WORD_CACHE.get(word);
                sensitiveWord.setHitCount(sensitiveWord.getHitCount() + 1);
                riskSensitiveWordMapper.updateById(sensitiveWord);
            }
        }
        
        if (!detectedWords.isEmpty()) {
            log.info("检测到敏感词：{}", detectedWords);
        }
        
        return detectedWords;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean addSensitiveWord(String word, String category, Integer severity) {
        try {
            log.info("添加敏感词，word: {}, category: {}, severity: {}", word, category, severity);
            
            // 1. 检查是否已存在
            LambdaQueryWrapper<RiskSensitiveWord> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(RiskSensitiveWord::getWord, word);
            
            if (riskSensitiveWordMapper.selectCount(wrapper) > 0) {
                log.warn("敏感词已存在，word: {}", word);
                throw new BusinessException("敏感词已存在");
            }
            
            // 2. 创建敏感词记录
            RiskSensitiveWord sensitiveWord = new RiskSensitiveWord();
            sensitiveWord.setWord(word);
            sensitiveWord.setCategory(category);
            sensitiveWord.setSeverity(severity);
            sensitiveWord.setHitCount(0);
            sensitiveWord.setStatus("enabled");
            
            boolean success = riskSensitiveWordMapper.insert(sensitiveWord) > 0;
            if (success) {
                // 3. 更新缓存
                SENSITIVE_WORD_CACHE.put(word, sensitiveWord);
                log.info("敏感词添加成功，id: {}", sensitiveWord.getId());
            }
            return success;
            
        } catch (Exception e) {
            log.error("添加敏感词失败", e);
            throw new BusinessException("添加敏感词失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchAddSensitiveWords(List<String> words) {
        try {
            log.info("批量添加敏感词，count: {}", words.size());
            
            int count = 0;
            for (String word : words) {
                try {
                    addSensitiveWord(word, "general", 1);
                    count++;
                } catch (Exception e) {
                    log.warn("添加敏感词失败，word: {}", word);
                }
            }
            
            log.info("批量添加敏感词完成，成功：{} 个", count);
            return count;
            
        } catch (Exception e) {
            log.error("批量添加敏感词失败", e);
            throw new BusinessException("批量添加敏感词失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean deleteSensitiveWord(Integer id) {
        try {
            log.info("删除敏感词，id: {}", id);
            
            RiskSensitiveWord sensitiveWord = riskSensitiveWordMapper.selectById(id);
            if (sensitiveWord == null) {
                log.error("敏感词不存在，id: {}", id);
                throw new BusinessException("敏感词不存在");
            }
            
            boolean success = removeById(id);
            if (success) {
                // 从缓存移除
                SENSITIVE_WORD_CACHE.remove(sensitiveWord.getWord());
                log.info("敏感词删除成功，id: {}", id);
            }
            return success;
            
        } catch (Exception e) {
            log.error("删除敏感词失败，id: {}", id, e);
            throw new BusinessException("删除敏感词失败：" + e.getMessage());
        }
    }

    @Override
    public Page<?> getSensitiveWords(Page<?> page, String keyword, String category) {
        log.debug("查询敏感词列表，keyword: {}, category: {}", keyword, category);
        
        LambdaQueryWrapper<RiskSensitiveWord> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(keyword)) {
            wrapper.like(RiskSensitiveWord::getWord, keyword);
        }
        
        if (StrUtil.isNotBlank(category)) {
            wrapper.eq(RiskSensitiveWord::getCategory, category);
        }
        
        wrapper.orderByDesc(RiskSensitiveWord::getHitCount);
        
        return riskSensitiveWordMapper.selectPage((Page<RiskSensitiveWord>) page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean handleContentReport(ContentReportDTO reportDTO) {
        try {
            log.info("处理内容举报，reportType: {}, targetId: {}, reason: {}", 
                    reportDTO.getReportType(), reportDTO.getTargetId(), reportDTO.getReportReason());
            
            // 1. 创建举报记录
            // TODO: 创建 RiskContentReport 记录
            
            // 2. 将对应内容标记为待审核
            LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
            wrapper.eq(RiskContentAudit::getContentType, reportDTO.getReportType())
                    .eq(RiskContentAudit::getContentId, reportDTO.getTargetId().intValue());
            
            RiskContentAudit audit = getOne(wrapper);
            if (audit != null) {
                audit.setAuditStatus("reviewing");
                updateById(audit);
            }
            
            log.info("内容举报处理完成");
            return true;
            
        } catch (Exception e) {
            log.error("处理内容举报失败", e);
            throw new BusinessException("处理内容举报失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean auditContentManual(Integer contentId, Integer auditorId, String status, String rejectReason) {
        try {
            log.info("人工审核内容，contentId: {}, auditorId: {}, status: {}", contentId, auditorId, status);
            
            RiskContentAudit audit = getById(contentId);
            if (audit == null) {
                log.error("审核记录不存在，contentId: {}", contentId);
                throw new BusinessException("审核记录不存在");
            }
            
            audit.setAuditorId(auditorId);
            audit.setAuditStatus(status);
            audit.setAuditedAt(LocalDateTime.now());
            
            if ("rejected".equals(status) && StrUtil.isNotBlank(rejectReason)) {
                audit.setRejectReason(rejectReason);
            }
            
            boolean success = updateById(audit);
            if (success) {
                log.info("人工审核完成，contentId: {}, status: {}", contentId, status);
            }
            return success;
            
        } catch (Exception e) {
            log.error("人工审核失败，contentId: {}", contentId, e);
            throw new BusinessException("人工审核失败：" + e.getMessage());
        }
    }

    @Override
    public Page<RiskContentAudit> getPendingAudits(Page<RiskContentAudit> page, String contentType) {
        log.debug("查询待审核内容列表，contentType: {}", contentType);
        
        LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskContentAudit::getAuditStatus, "pending");
        
        if (StrUtil.isNotBlank(contentType)) {
            wrapper.eq(RiskContentAudit::getContentType, contentType);
        }
        
        wrapper.orderByAsc(RiskContentAudit::getCreatedAt);
        
        return page(page, wrapper);
    }

    @Override
    public ContentStatisticsDTO getAuditStatistics(LocalDateTime startTime, LocalDateTime endTime) {
        log.info("统计内容审核数据，timeRange: {} - {}", startTime, endTime);
        
        try {
            LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
            wrapper.between(RiskContentAudit::getCreatedAt, startTime, endTime);
            
            List<RiskContentAudit> records = list(wrapper);
            
            long pendingCount = records.stream()
                    .filter(r -> "pending".equals(r.getAuditStatus()))
                    .count();
            
            long approvedCount = records.stream()
                    .filter(r -> "approved".equals(r.getAuditStatus()))
                    .count();
            
            long rejectedCount = records.stream()
                    .filter(r -> "rejected".equals(r.getAuditStatus()))
                    .count();
            
            long reviewingCount = records.stream()
                    .filter(r -> "reviewing".equals(r.getAuditStatus()))
                    .count();
            
            long reviewAudits = records.stream()
                    .filter(r -> "review".equals(r.getContentType()))
                    .count();
            
            long commentAudits = records.stream()
                    .filter(r -> "comment".equals(r.getContentType()))
                    .count();
            
            long productDescAudits = records.stream()
                    .filter(r -> "product_desc".equals(r.getContentType()))
                    .count();
            
            long serviceDescAudits = records.stream()
                    .filter(r -> "service_desc".equals(r.getContentType()))
                    .count();
            
            BigDecimal approvalRate = records.isEmpty() ? BigDecimal.ZERO :
                    new BigDecimal(approvedCount).divide(new BigDecimal(records.size()), 4, BigDecimal.ROUND_HALF_UP)
                            .multiply(new BigDecimal("100"));
            
            return ContentStatisticsDTO.builder()
                    .totalAudits((long) records.size())
                    .pendingCount(pendingCount)
                    .approvedCount(approvedCount)
                    .rejectedCount(rejectedCount)
                    .reviewingCount(reviewingCount)
                    .reviewAudits(reviewAudits)
                    .commentAudits(commentAudits)
                    .productDescAudits(productDescAudits)
                    .serviceDescAudits(serviceDescAudits)
                    .approvalRate(approvalRate)
                    .build();
                    
        } catch (Exception e) {
            log.error("统计内容审核数据失败", e);
            throw new BusinessException("统计内容审核数据失败：" + e.getMessage());
        }
    }

    @Override
    public Map<String, Long> countByContentType(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按内容类型统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskContentAudit::getCreatedAt, startTime, endTime);
        
        List<RiskContentAudit> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskContentAudit::getContentType,
                        Collectors.counting()
                ));
    }

    @Override
    public Map<String, Long> countByAuditStatus(LocalDateTime startTime, LocalDateTime endTime) {
        log.debug("按审核状态统计，timeRange: {} - {}", startTime, endTime);
        
        LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskContentAudit::getCreatedAt, startTime, endTime);
        
        List<RiskContentAudit> records = list(wrapper);
        
        return records.stream()
                .collect(Collectors.groupingBy(
                        RiskContentAudit::getAuditStatus,
                        Collectors.counting()
                ));
    }

    @Override
    public Page<RiskContentAudit> getAuditLogs(Page<RiskContentAudit> page, Integer contentId) {
        log.debug("查询内容审核日志，contentId: {}", contentId);
        
        LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskContentAudit::getContentId, contentId)
                .orderByDesc(RiskContentAudit::getCreatedAt);
        
        return page(page, wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchAuditContents(List<Integer> ids, Integer auditorId, String status, String rejectReason) {
        try {
            log.info("批量审核内容，ids: {}, auditorId: {}, status: {}", ids, auditorId, status);
            
            if (ids == null || ids.isEmpty()) {
                throw new BusinessException("内容 ID 列表不能为空");
            }
            
            int count = 0;
            for (Integer id : ids) {
                try {
                    auditContentManual(id, auditorId, status, rejectReason);
                    count++;
                } catch (Exception e) {
                    log.error("批量审核失败，id: {}", id, e);
                }
            }
            
            log.info("批量审核完成，成功：{} 条", count);
            return count;
            
        } catch (Exception e) {
            log.error("批量审核内容失败", e);
            throw new BusinessException("批量审核内容失败：" + e.getMessage());
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean resetSensitiveWordCounts() {
        try {
            log.info("重置敏感词计数");
            
            LambdaQueryWrapper<RiskSensitiveWord> wrapper = new LambdaQueryWrapper<>();
            wrapper.gt(RiskSensitiveWord::getHitCount, 0);
            
            List<RiskSensitiveWord> words = riskSensitiveWordMapper.selectList(wrapper);
            for (RiskSensitiveWord word : words) {
                word.setHitCount(0);
            }
            
            boolean success = false;
            for (RiskSensitiveWord word : words) {
                success = riskSensitiveWordMapper.updateById(word) > 0 || success;
            }
            if (success) {
                log.info("敏感词计数重置完成");
            }
            return success;
            
        } catch (Exception e) {
            log.error("重置敏感词计数失败", e);
            throw new BusinessException("重置敏感词计数失败：" + e.getMessage());
        }
    }

    @Override
    public String exportSensitiveWords() {
        log.info("导出敏感词列表");
        
        List<RiskSensitiveWord> words = riskSensitiveWordMapper.selectList(new LambdaQueryWrapper<>());
        StringBuilder csv = new StringBuilder();
        
        // CSV 表头
        csv.append("ID，敏感词，分类，严重程度，命中次数，状态\n");
        
        // CSV 数据
        for (RiskSensitiveWord word : words) {
            csv.append(word.getId()).append(",")
                    .append(word.getWord()).append(",")
                    .append(word.getCategory()).append(",")
                    .append(word.getSeverity()).append(",")
                    .append(word.getHitCount()).append(",")
                    .append(word.getStatus()).append("\n");
        }
        
        return csv.toString();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int importSensitiveWords(String csvContent) {
        try {
            log.info("导入敏感词");
            
            if (StrUtil.isBlank(csvContent)) {
                throw new BusinessException("CSV 内容为空");
            }
            
            String[] lines = csvContent.split("\n");
            int count = 0;
            
            // 跳过表头
            for (int i = 1; i < lines.length; i++) {
                String[] fields = lines[i].split(",");
                if (fields.length >= 2) {
                    try {
                        String word = fields[1].trim();
                        String category = fields.length > 2 ? fields[2].trim() : "general";
                        Integer severity = fields.length > 3 ? Integer.parseInt(fields[3].trim()) : 1;
                        
                        addSensitiveWord(word, category, severity);
                        count++;
                    } catch (Exception e) {
                        log.warn("导入敏感词失败，line: {}", i);
                    }
                }
            }
            
            log.info("敏感词导入完成，成功：{} 个", count);
            return count;
            
        } catch (Exception e) {
            log.error("导入敏感词失败", e);
            throw new BusinessException("导入敏感词失败：" + e.getMessage());
        }
    }

    // ==================== 私有辅助方法 ====================

    /**
     * 加载敏感词到缓存
     */
    private void loadSensitiveWordsToCache() {
        log.debug("加载敏感词到缓存");
        
        LambdaQueryWrapper<RiskSensitiveWord> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(RiskSensitiveWord::getStatus, "enabled");
        
        List<RiskSensitiveWord> words = riskSensitiveWordMapper.selectList(wrapper);
        for (RiskSensitiveWord word : words) {
            SENSITIVE_WORD_CACHE.put(word.getWord(), word);
        }
        
        log.info("敏感词加载完成，count: {}", SENSITIVE_WORD_CACHE.size());
    }

    @Override
    public PageResult<RiskContent> getAuditList(Integer page, Integer size, String contentType, String auditStatus, String startTime, String endTime, String keyword) {
        log.debug("查询内容审核列表，page: {}, size: {}", page, size);
        
        LambdaQueryWrapper<RiskContent> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(contentType)) {
            wrapper.eq(RiskContent::getContentType, contentType);
        }
        
        if (StrUtil.isNotBlank(auditStatus)) {
            wrapper.eq(RiskContent::getAuditStatus, auditStatus);
        }
        
        if (StrUtil.isNotBlank(startTime) && StrUtil.isNotBlank(endTime)) {
            wrapper.between(RiskContent::getCreateTime, LocalDateTime.parse(startTime), LocalDateTime.parse(endTime));
        }
        
        if (StrUtil.isNotBlank(keyword)) {
            wrapper.and(w -> w.like(RiskContent::getContentText, keyword)
                    .or().like(RiskContent::getContentUrl, keyword));
        }
        
        wrapper.orderByDesc(RiskContent::getCreateTime);
        
        Page<RiskContent> mpPage = new Page<>(page, size);
        Page<RiskContent> result = riskContentMapper.selectPage(mpPage, wrapper);
        
        return PageResult.<RiskContent>builder()
                .list(result.getRecords())
                .total(result.getTotal())
                .current(result.getCurrent())
                .size(result.getSize())
                .build();
    }

    @Override
    public RiskContent getAuditDetail(Long id) {
        log.debug("查询内容审核详情，id: {}", id);
        return riskContentMapper.selectById(id);
    }

    @Override
    public void auditContent(Object request) {
        if (!(request instanceof ContentAuditRequest)) {
            throw new BusinessException("无效的审核请求类型");
        }
        
        ContentAuditRequest auditRequest = (ContentAuditRequest) request;
        log.info("审核内容，contentId: {}, auditResult: {}", auditRequest.getContentId(), auditRequest.getAuditResult());
        
        RiskContent content = riskContentMapper.selectById(auditRequest.getContentId());
        if (content == null) {
            throw new BusinessException("内容不存在");
        }
        
        content.setAuditStatus(auditRequest.getAuditResult());
        content.setAuditorId(auditRequest.getAuditorId());
        content.setAuditTime(LocalDateTime.now());
        
        if ("rejected".equals(auditRequest.getAuditResult()) && StrUtil.isNotBlank(auditRequest.getRejectReason())) {
            content.setRejectReason(auditRequest.getRejectReason());
        }
        
        riskContentMapper.updateById(content);
        log.info("内容审核完成，contentId: {}", auditRequest.getContentId());
    }

    @Override
    public PageResult<RiskContent> getReportList(Integer page, Integer size, String reportType, String handleStatus, String startTime, String endTime) {
        log.debug("查询内容举报列表，page: {}, size: {}", page, size);
        
        LambdaQueryWrapper<RiskContent> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(reportType)) {
            wrapper.eq(RiskContent::getContentType, reportType);
        }
        
        if (StrUtil.isNotBlank(handleStatus)) {
            wrapper.eq(RiskContent::getAuditStatus, handleStatus);
        }
        
        if (StrUtil.isNotBlank(startTime) && StrUtil.isNotBlank(endTime)) {
            wrapper.between(RiskContent::getCreateTime, LocalDateTime.parse(startTime), LocalDateTime.parse(endTime));
        }
        
        wrapper.orderByDesc(RiskContent::getCreateTime);
        
        Page<RiskContent> mpPage = new Page<>(page, size);
        Page<RiskContent> result = riskContentMapper.selectPage(mpPage, wrapper);
        
        return PageResult.<RiskContent>builder()
                .list(result.getRecords())
                .total(result.getTotal())
                .current(result.getCurrent())
                .size(result.getSize())
                .build();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void handleReport(Long reportId, String handleType, String handleRemark) {
        log.info("处理内容举报，reportId: {}, handleType: {}", reportId, handleType);
        
        RiskContent content = riskContentMapper.selectById(reportId);
        if (content == null) {
            throw new BusinessException("举报内容不存在");
        }
        
        if ("delete".equals(handleType)) {
            riskContentMapper.deleteById(reportId);
            log.info("已删除举报内容，id: {}", reportId);
        } else if ("ignore".equals(handleType)) {
            log.info("已忽略举报，id: {}", reportId);
        } else if ("review".equals(handleType)) {
            content.setAuditStatus("pending");
            riskContentMapper.updateById(content);
            log.info("已标记为待审核，id: {}", reportId);
        } else {
            throw new BusinessException("无效的处理类型：" + handleType);
        }
    }

    @Override
    public PageResult<Map<String, Object>> getAuditLogList(Integer page, Integer size, String operator, String operationType, String startTime, String endTime) {
        log.debug("查询审核日志列表，page: {}, size: {}", page, size);
        
        LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
        
        if (StrUtil.isNotBlank(operator)) {
            wrapper.eq(RiskContentAudit::getAuditorId, Long.valueOf(operator));
        }
        
        if (StrUtil.isNotBlank(operationType)) {
            wrapper.eq(RiskContentAudit::getAuditStatus, operationType);
        }
        
        if (StrUtil.isNotBlank(startTime) && StrUtil.isNotBlank(endTime)) {
            wrapper.between(RiskContentAudit::getCreatedAt, LocalDateTime.parse(startTime), LocalDateTime.parse(endTime));
        }
        
        wrapper.orderByDesc(RiskContentAudit::getCreatedAt);
        
        Page<RiskContentAudit> mpPage = new Page<>(page, size);
        Page<RiskContentAudit> result = page(mpPage, wrapper);
        
        List<Map<String, Object>> logList = result.getRecords().stream()
                .map(audit -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", audit.getId());
                    map.put("contentType", audit.getContentType());
                    map.put("contentId", audit.getContentId());
                    map.put("auditStatus", audit.getAuditStatus());
                    map.put("auditorId", audit.getAuditorId());
                    map.put("createdAt", audit.getCreatedAt());
                    return map;
                })
                .collect(Collectors.toList());
        
        return PageResult.<Map<String, Object>>builder()
                .list(logList)
                .total(result.getTotal())
                .current(result.getCurrent())
                .size(result.getSize())
                .build();
    }

    @Override
    public Map<String, Object> getStatistics(String startTime, String endTime) {
        log.info("获取内容审核统计，startTime: {}, endTime: {}", startTime, endTime);
        
        Map<String, Object> statistics = new HashMap<>();
        
        LocalDateTime start = StrUtil.isNotBlank(startTime) ? LocalDateTime.parse(startTime) : LocalDateTime.now().minusDays(30);
        LocalDateTime end = StrUtil.isNotBlank(endTime) ? LocalDateTime.parse(endTime) : LocalDateTime.now();
        
        LambdaQueryWrapper<RiskContentAudit> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(RiskContentAudit::getCreatedAt, start, end);
        
        List<RiskContentAudit> records = list(wrapper);
        
        long total = records.size();
        long pending = records.stream().filter(r -> "pending".equals(r.getAuditStatus())).count();
        long approved = records.stream().filter(r -> "approved".equals(r.getAuditStatus())).count();
        long rejected = records.stream().filter(r -> "rejected".equals(r.getAuditStatus())).count();
        
        statistics.put("total", total);
        statistics.put("pending", pending);
        statistics.put("approved", approved);
        statistics.put("rejected", rejected);
        statistics.put("approvalRate", total > 0 ? (double) approved / total * 100 : 0);
        
        Map<String, Long> byType = records.stream()
                .collect(Collectors.groupingBy(RiskContentAudit::getContentType, Collectors.counting()));
        statistics.put("byContentType", byType);
        
        return statistics;
    }
}
