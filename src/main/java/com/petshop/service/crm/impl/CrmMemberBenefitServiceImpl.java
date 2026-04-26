package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberBenefit;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmMemberBenefitMapper;
import com.petshop.service.crm.CrmMemberBenefitService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class CrmMemberBenefitServiceImpl implements CrmMemberBenefitService {

    @Resource
    private CrmMemberBenefitMapper crmMemberBenefitMapper;

    @Override
    public Page<CrmMemberBenefit> getBenefits(int page, int size, Integer levelId, String benefitType, String status) {
        Page<CrmMemberBenefit> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmMemberBenefit> wrapper = new LambdaQueryWrapper<>();
        
        if (levelId != null) {
            wrapper.eq(CrmMemberBenefit::getLevelId, levelId);
        }
        
        if (StringUtils.hasText(benefitType)) {
            wrapper.eq(CrmMemberBenefit::getBenefitType, benefitType);
        }
        
        if (StringUtils.hasText(status)) {
            wrapper.eq(CrmMemberBenefit::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmMemberBenefit::getSortOrder);
        
        return crmMemberBenefitMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public CrmMemberBenefit getBenefitById(Integer id) {
        CrmMemberBenefit benefit = crmMemberBenefitMapper.selectById(id);
        if (benefit == null) {
            throw new ResourceNotFoundException("会员权益不存在");
        }
        return benefit;
    }

    @Override
    public CrmMemberBenefit createBenefit(CrmMemberBenefit benefit) {
        if (benefit.getLevelId() == null) {
            throw new BadRequestException("会员等级 ID 不能为空");
        }
        
        if (benefit.getBenefitType() == null || benefit.getBenefitType().trim().isEmpty()) {
            throw new BadRequestException("权益类型不能为空");
        }
        
        if (benefit.getBenefitName() == null || benefit.getBenefitName().trim().isEmpty()) {
            throw new BadRequestException("权益名称不能为空");
        }
        
        benefit.setStatus("active");
        benefit.setCreatedAt(LocalDateTime.now());
        benefit.setUpdatedAt(LocalDateTime.now());
        
        crmMemberBenefitMapper.insert(benefit);
        return benefit;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberBenefit updateBenefit(Integer id, CrmMemberBenefit benefit) {
        CrmMemberBenefit exists = getBenefitById(id);
        
        if (benefit.getBenefitType() != null) {
            exists.setBenefitType(benefit.getBenefitType());
        }
        
        if (benefit.getBenefitName() != null) {
            exists.setBenefitName(benefit.getBenefitName());
        }
        
        if (benefit.getBenefitValue() != null) {
            exists.setBenefitValue(benefit.getBenefitValue());
        }
        
        if (benefit.getDescription() != null) {
            exists.setDescription(benefit.getDescription());
        }
        
        if (benefit.getIcon() != null) {
            exists.setIcon(benefit.getIcon());
        }
        
        if (benefit.getSortOrder() != null) {
            exists.setSortOrder(benefit.getSortOrder());
        }
        
        if (benefit.getStatus() != null) {
            exists.setStatus(benefit.getStatus());
        }
        
        exists.setUpdatedAt(LocalDateTime.now());
        
        crmMemberBenefitMapper.updateById(exists);
        return exists;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteBenefit(Integer id) {
        getBenefitById(id);
        crmMemberBenefitMapper.deleteById(id);
    }

    @Override
    public List<CrmMemberBenefit> getBenefitsByLevelId(Integer levelId) {
        return crmMemberBenefitMapper.selectByLevelId(levelId);
    }

    @Override
    public List<CrmMemberBenefit> getBenefitsByType(String benefitType) {
        return crmMemberBenefitMapper.selectByBenefitType(benefitType);
    }

    @Override
    public List<CrmMemberBenefit> getAllActiveBenefits() {
        return crmMemberBenefitMapper.selectAllEnabled();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDeleteBenefits(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new BadRequestException("删除的 ID 列表不能为空");
        }
        for (Integer id : ids) {
            deleteBenefit(id);
        }
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberBenefit enableBenefit(Integer id) {
        CrmMemberBenefit benefit = getBenefitById(id);
        benefit.setStatus("active");
        benefit.setUpdatedAt(LocalDateTime.now());
        crmMemberBenefitMapper.updateById(benefit);
        return benefit;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberBenefit disableBenefit(Integer id) {
        CrmMemberBenefit benefit = getBenefitById(id);
        benefit.setStatus("disabled");
        benefit.setUpdatedAt(LocalDateTime.now());
        crmMemberBenefitMapper.updateById(benefit);
        return benefit;
    }

    @Override
    public Map<String, Object> getBenefitStatistics() {
        Map<String, Object> result = new HashMap<>();
        
        List<CrmMemberBenefit> allBenefits = crmMemberBenefitMapper.selectList(null);
        
        long activeCount = allBenefits.stream()
                .filter(benefit -> "active".equals(benefit.getStatus()))
                .count();
        
        long disabledCount = allBenefits.stream()
                .filter(benefit -> "disabled".equals(benefit.getStatus()))
                .count();
        
        Map<String, Long> typeDistribution = allBenefits.stream()
                .collect(java.util.stream.Collectors.groupingBy(
                        CrmMemberBenefit::getBenefitType,
                        java.util.stream.Collectors.counting()));
        
        result.put("totalBenefits", allBenefits.size());
        result.put("activeBenefits", activeCount);
        result.put("disabledBenefits", disabledCount);
        result.put("typeDistribution", typeDistribution);
        result.put("benefits", allBenefits);
        
        return result;
    }
}
