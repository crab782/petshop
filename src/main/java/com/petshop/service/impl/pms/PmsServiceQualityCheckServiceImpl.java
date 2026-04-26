package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.QualityCheckRequest;
import com.petshop.entity.pms.PmsServiceQualityCheck;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceQualityCheckMapper;
import com.petshop.service.pms.PmsServiceQualityService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Slf4j
@Service
public class PmsServiceQualityCheckServiceImpl implements PmsServiceQualityService {

    @Resource
    private PmsServiceQualityCheckMapper qualityCheckMapper;

    @Override
    @Transactional
    public PmsServiceQualityCheck create(Integer recordId, QualityCheckRequest request, Integer inspectorId, Integer merchantId) {
        PmsServiceQualityCheck check = new PmsServiceQualityCheck();
        check.setMerchantId(merchantId);
        check.setRecordId(recordId);
        check.setInspectorId(inspectorId);
        check.setCheckDate(LocalDate.now());
        check.setCheckType(request.getCheckType());
        check.setCheckItems(request.getCheckItems());
        check.setCheckResult(request.getCheckResult());
        
        BigDecimal totalScore = calculateTotalScore(request.getCheckResult());
        check.setTotalScore(totalScore);
        check.setPassStatus(totalScore.compareTo(BigDecimal.valueOf(60)) >= 0 ? 1 : 0);
        
        check.setIssuesFound(request.getIssuesFound());
        check.setImprovementSuggestions(request.getImprovementSuggestions());
        check.setFollowUpRequired(request.getFollowUpRequired());
        check.setStatus("completed");
        
        qualityCheckMapper.insert(check);
        return check;
    }

    @Override
    public PmsServiceQualityCheck getById(Integer id, Integer merchantId) {
        PmsServiceQualityCheck check = qualityCheckMapper.selectById(id);
        if (check == null || !check.getMerchantId().equals(merchantId)) {
            throw new ResourceNotFoundException("质量检查记录不存在");
        }
        return check;
    }

    @Override
    public Page<PmsServiceQualityCheck> list(Integer merchantId, String checkType, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceQualityCheck> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        
        LambdaQueryWrapper<PmsServiceQualityCheck> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityCheck::getMerchantId, merchantId);
        
        if (checkType != null) {
            wrapper.eq(PmsServiceQualityCheck::getCheckType, checkType);
        }
        
        if (status != null) {
            wrapper.eq(PmsServiceQualityCheck::getStatus, status);
        }
        
        wrapper.orderByDesc(PmsServiceQualityCheck::getCheckDate);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PmsServiceQualityCheck> result = 
            qualityCheckMapper.selectPage(page, wrapper);
        
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public List<PmsServiceQualityCheck> listByRecordId(Integer recordId, Integer merchantId) {
        LambdaQueryWrapper<PmsServiceQualityCheck> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityCheck::getRecordId, recordId)
               .eq(PmsServiceQualityCheck::getMerchantId, merchantId)
               .orderByDesc(PmsServiceQualityCheck::getCheckDate);
        return qualityCheckMapper.selectList(wrapper);
    }

    @Override
    @Transactional
    public PmsServiceQualityCheck update(Integer id, QualityCheckRequest request, Integer merchantId) {
        PmsServiceQualityCheck check = getById(id, merchantId);
        
        if (request.getCheckResult() != null) {
            check.setCheckResult(request.getCheckResult());
            BigDecimal totalScore = calculateTotalScore(request.getCheckResult());
            check.setTotalScore(totalScore);
            check.setPassStatus(totalScore.compareTo(BigDecimal.valueOf(60)) >= 0 ? 1 : 0);
        }
        
        if (request.getIssuesFound() != null) {
            check.setIssuesFound(request.getIssuesFound());
        }
        
        if (request.getImprovementSuggestions() != null) {
            check.setImprovementSuggestions(request.getImprovementSuggestions());
        }
        
        check.setUpdatedAt(LocalDateTime.now());
        qualityCheckMapper.updateById(check);
        return check;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        PmsServiceQualityCheck check = getById(id, merchantId);
        qualityCheckMapper.deleteById(id);
    }

    @Override
    public BigDecimal calculateServiceQualityScore(Integer recordId) {
        LambdaQueryWrapper<PmsServiceQualityCheck> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceQualityCheck::getRecordId, recordId);
        List<PmsServiceQualityCheck> checks = qualityCheckMapper.selectList(wrapper);
        
        if (checks.isEmpty()) {
            return BigDecimal.ZERO;
        }
        
        return checks.stream()
            .map(PmsServiceQualityCheck::getTotalScore)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(BigDecimal.valueOf(checks.size()), 2, java.math.RoundingMode.HALF_UP);
    }

    private BigDecimal calculateTotalScore(Map<String, Object> checkResult) {
        if (checkResult == null) {
            return BigDecimal.ZERO;
        }
        Object scoreObj = checkResult.get("totalScore");
        if (scoreObj instanceof Number) {
            return BigDecimal.valueOf(((Number) scoreObj).doubleValue());
        }
        return BigDecimal.valueOf(80);
    }
}
