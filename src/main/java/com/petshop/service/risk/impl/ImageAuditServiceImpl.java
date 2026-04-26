package com.petshop.service.risk.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.petshop.dto.risk.ImageAuditDTO;
import com.petshop.dto.risk.ImageAuditRequest;
import com.petshop.entity.risk.RiskImageAudit;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.risk.RiskImageAuditMapper;
import com.petshop.service.risk.ImageAuditService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

/**
 * 图片 AI 审核服务实现类
 * 负责图片 AI 审核记录管理、AI 审核、人工复审等功能
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class ImageAuditServiceImpl implements ImageAuditService {

    private final RiskImageAuditMapper imageAuditMapper;
    private final ObjectMapper objectMapper;

    @Override
    @Transactional
    public RiskImageAudit create(ImageAuditRequest.CreateRequest request) {
        RiskImageAudit imageAudit = new RiskImageAudit();
        imageAudit.setImageUrl(request.getImageUrl())
                .setImageType(request.getImageType())
                .setEntityId(request.getEntityId())
                .setUploadUserId(request.getUploadUserId())
                .setAuditSource("ai")
                .setAuditResult("reviewing")
                .setStatus("pending")
                .setBlacklisted(false)
                .setAiConfidenceScore(BigDecimal.ZERO);

        imageAuditMapper.insert(imageAudit);
        log.info("创建图片审核记录，id={}, imageUrl={}", imageAudit.getId(), request.getImageUrl());
        return imageAudit;
    }

    @Override
    @Transactional
    public RiskImageAudit update(ImageAuditRequest.UpdateRequest request) {
        RiskImageAudit imageAudit = getById(request.getId());
        
        if (request.getAuditResult() != null) {
            imageAudit.setAuditResult(request.getAuditResult());
        }
        if (request.getViolationTypes() != null) {
            try {
                imageAudit.setViolationTypes(objectMapper.writeValueAsString(request.getViolationTypes()));
            } catch (JsonProcessingException e) {
                log.error("违规类型 JSON 序列化失败", e);
            }
        }
        if (request.getAiConfidenceScore() != null) {
            imageAudit.setAiConfidenceScore(request.getAiConfidenceScore());
        }
        if (request.getAiLabels() != null) {
            try {
                imageAudit.setAiLabels(objectMapper.writeValueAsString(request.getAiLabels()));
            } catch (JsonProcessingException e) {
                log.error("AI 标签 JSON 序列化失败", e);
            }
        }
        if (request.getStatus() != null) {
            imageAudit.setStatus(request.getStatus());
        }

        imageAuditMapper.updateById(imageAudit);
        log.info("更新图片审核记录，id={}", request.getId());
        return imageAudit;
    }

    @Override
    @Transactional
    public void delete(Long id) {
        RiskImageAudit imageAudit = getById(id);
        imageAuditMapper.deleteById(id);
        log.info("删除图片审核记录，id={}", id);
    }

    @Override
    @Transactional
    public void batchOperation(ImageAuditRequest.BatchOperationRequest request) {
        for (Long id : request.getIds()) {
            RiskImageAudit imageAudit = getById(id);
            
            switch (request.getOperation()) {
                case "pass":
                    imageAudit.setAuditResult("pass");
                    imageAudit.setStatus("passed");
                    break;
                case "fail":
                    imageAudit.setAuditResult("fail");
                    imageAudit.setStatus("rejected");
                    break;
                case "delete":
                    imageAuditMapper.deleteById(id);
                    continue;
                case "blacklist":
                    imageAudit.setBlacklisted(true);
                    imageAudit.setBlacklistReason(request.getReason());
                    break;
            }
            
            if (!"delete".equals(request.getOperation())) {
                imageAuditMapper.updateById(imageAudit);
            }
        }
        log.info("批量操作图片审核记录，operation={}, count={}", request.getOperation(), request.getIds().size());
    }

    @Override
    public RiskImageAudit getById(Long id) {
        RiskImageAudit imageAudit = imageAuditMapper.selectById(id);
        if (imageAudit == null) {
            throw new BusinessException("图片审核记录不存在");
        }
        return imageAudit;
    }

    @Override
    public Page<RiskImageAudit> getPage(ImageAuditRequest request) {
        Page<RiskImageAudit> page = new Page<>(request.getPageNum(), request.getPageSize());
        
        LambdaQueryWrapper<RiskImageAudit> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(request.getImageUrl())) {
            wrapper.like(RiskImageAudit::getImageUrl, request.getImageUrl());
        }
        if (StringUtils.hasText(request.getImageType())) {
            wrapper.eq(RiskImageAudit::getImageType, request.getImageType());
        }
        if (request.getEntityId() != null) {
            wrapper.eq(RiskImageAudit::getEntityId, request.getEntityId());
        }
        if (StringUtils.hasText(request.getAuditResult())) {
            wrapper.eq(RiskImageAudit::getAuditResult, request.getAuditResult());
        }
        if (StringUtils.hasText(request.getStatus())) {
            wrapper.eq(RiskImageAudit::getStatus, request.getStatus());
        }
        
        wrapper.orderByDesc(RiskImageAudit::getCreatedAt);
        return imageAuditMapper.selectPage(page, wrapper);
    }

    @Override
    public List<RiskImageAudit> getAll() {
        return imageAuditMapper.selectList(new LambdaQueryWrapper<RiskImageAudit>().orderByDesc(RiskImageAudit::getCreatedAt));
    }

    @Override
    public List<RiskImageAudit> getByAuditResult(String auditResult) {
        return imageAuditMapper.selectList(new LambdaQueryWrapper<RiskImageAudit>()
                .eq(RiskImageAudit::getAuditResult, auditResult)
                .orderByDesc(RiskImageAudit::getCreatedAt));
    }

    @Override
    public List<RiskImageAudit> getByStatus(String status) {
        return imageAuditMapper.selectList(new LambdaQueryWrapper<RiskImageAudit>()
                .eq(RiskImageAudit::getStatus, status)
                .orderByDesc(RiskImageAudit::getCreatedAt));
    }

    @Override
    public List<RiskImageAudit> getByImageType(String imageType) {
        return imageAuditMapper.selectList(new LambdaQueryWrapper<RiskImageAudit>()
                .eq(RiskImageAudit::getImageType, imageType)
                .orderByDesc(RiskImageAudit::getCreatedAt));
    }

    @Override
    public List<RiskImageAudit> getByEntity(String imageType, Integer entityId) {
        return imageAuditMapper.selectByEntity(imageType, entityId);
    }

    @Override
    public RiskImageAudit getByImageUrl(String imageUrl) {
        return imageAuditMapper.selectByImageUrl(imageUrl);
    }

    @Override
    public List<RiskImageAudit> getPending() {
        return imageAuditMapper.selectPending();
    }

    @Override
    public List<RiskImageAudit> getNeedsManualReview() {
        return imageAuditMapper.selectNeedsManualReview();
    }

    @Override
    @Transactional
    public RiskImageAudit manualReview(ImageAuditRequest.ManualReviewRequest request) {
        RiskImageAudit imageAudit = getById(request.getId());
        
        Integer reviewerId = getCurrentUserId();
        imageAudit.setManualReviewerId(reviewerId)
                .setManualReviewOpinion(request.getReviewOpinion())
                .setManualReviewAt(LocalDateTime.now())
                .setAuditResult(request.getReviewResult())
                .setAuditSource("ai_then_manual")
                .setStatus("passed".equals(request.getReviewResult()) ? "passed" : "rejected");

        imageAuditMapper.updateById(imageAudit);
        log.info("人工复审图片审核记录，id={}, reviewerId={}, result={}", request.getId(), reviewerId, request.getReviewResult());
        return imageAudit;
    }

    @Override
    @Transactional
    public void addToBlacklist(ImageAuditRequest.AddToBlacklistRequest request) {
        RiskImageAudit imageAudit = getById(request.getId());
        imageAudit.setBlacklisted(true);
        imageAudit.setBlacklistReason(request.getReason());
        imageAuditMapper.updateById(imageAudit);
        log.info("图片加入黑名单，id={}, reason={}", request.getId(), request.getReason());
    }

    @Override
    @Transactional
    public void removeFromBlacklist(Long id) {
        RiskImageAudit imageAudit = getById(id);
        imageAudit.setBlacklisted(false);
        imageAudit.setBlacklistReason(null);
        imageAuditMapper.updateById(imageAudit);
        log.info("图片移出黑名单，id={}", id);
    }

    @Override
    public boolean isBlacklisted(String imageUrl) {
        RiskImageAudit imageAudit = imageAuditMapper.selectByImageUrl(imageUrl);
        return imageAudit != null && Boolean.TRUE.equals(imageAudit.getBlacklisted());
    }

    @Override
    public List<Map<String, Object>> countByAuditResult() {
        return imageAuditMapper.groupByAuditResult();
    }

    @Override
    public List<Map<String, Object>> countByStatus() {
        return imageAuditMapper.groupByStatus();
    }

    @Override
    public List<Map<String, Object>> countByImageType() {
        return imageAuditMapper.groupByImageType();
    }

    @Override
    public Long countBlacklisted() {
        return imageAuditMapper.countBlacklisted();
    }

    @Override
    public Long countTotal() {
        return imageAuditMapper.selectCount(null);
    }

    @Override
    @Transactional
    public RiskImageAudit simulateAiAudit(Long id) {
        RiskImageAudit imageAudit = getById(id);
        
        Random random = new Random();
        String[] results = {"pass", "fail", "reviewing"};
        String[] services = {"aliyun", "baidu", "tencent"};
        
        String result = results[random.nextInt(results.length)];
        String service = services[random.nextInt(services.length)];
        BigDecimal confidence = new BigDecimal(random.nextInt(100) + 1);
        
        imageAudit.setAiService(service);
        imageAudit.setAuditResult(result);
        imageAudit.setAiConfidenceScore(confidence);
        imageAudit.setStatus("pending");
        
        if ("fail".equals(result)) {
            List<String> violationTypes = Arrays.asList("abuse", "dirty_environment", "illegal");
            List<String> selectedViolations = new ArrayList<>();
            for (int i = 0; i < random.nextInt(3) + 1; i++) {
                selectedViolations.add(violationTypes.get(random.nextInt(violationTypes.size())));
            }
            try {
                imageAudit.setViolationTypes(objectMapper.writeValueAsString(selectedViolations));
            } catch (JsonProcessingException e) {
                log.error("违规类型 JSON 序列化失败", e);
            }
        }
        
        imageAuditMapper.updateById(imageAudit);
        log.info("模拟 AI 审核，id={}, result={}, service={}, confidence={}", id, result, service, confidence);
        return imageAudit;
    }

    private Integer getCurrentUserId() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication().getPrincipal();
            if (principal instanceof org.springframework.security.core.userdetails.User) {
                return Integer.valueOf(((org.springframework.security.core.userdetails.User) principal).getUsername());
            }
        } catch (Exception e) {
            log.warn("获取当前用户 ID 失败", e);
        }
        return null;
    }
}
