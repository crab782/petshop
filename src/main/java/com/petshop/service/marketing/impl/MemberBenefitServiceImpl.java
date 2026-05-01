package com.petshop.service.marketing.impl;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.marketing.MemberBenefit;
import com.petshop.mapper.marketing.MemberBenefitMapper;
import com.petshop.service.marketing.MemberBenefitService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;

@Service
public class MemberBenefitServiceImpl extends ServiceImpl<MemberBenefitMapper, MemberBenefit> implements MemberBenefitService {
    
    @Override
    public List<MemberBenefit> findByStatus(String status) {
        return lambdaQuery()
                .eq(MemberBenefit::getStatus, status)
                .orderByAsc(MemberBenefit::getSortOrder)
                .list();
    }
    
    @Override
    public List<MemberBenefit> findByBenefitType(String benefitType) {
        return lambdaQuery()
                .eq(MemberBenefit::getBenefitType, benefitType)
                .orderByAsc(MemberBenefit::getSortOrder)
                .list();
    }
    
    @Override
    public List<MemberBenefit> findAllOrderBySort() {
        return lambdaQuery()
                .orderByAsc(MemberBenefit::getSortOrder)
                .list();
    }
    
    @Override
    public MemberBenefit findByBenefitCode(String benefitCode) {
        return lambdaQuery()
                .eq(MemberBenefit::getBenefitCode, benefitCode)
                .one();
    }
    
    @Override
    public List<MemberBenefit> findByLevelId(Integer levelId) {
        return lambdaQuery()
                .eq(MemberBenefit::getStatus, "enabled")
                .like(MemberBenefit::getApplicableLevels, "[" + levelId + "]")
                .or()
                .like(MemberBenefit::getApplicableLevels, "[" + levelId + ",")
                .or()
                .like(MemberBenefit::getApplicableLevels, "," + levelId + "]")
                .or()
                .like(MemberBenefit::getApplicableLevels, "," + levelId + ",")
                .orderByAsc(MemberBenefit::getSortOrder)
                .list();
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean createBenefit(MemberBenefit benefit) {
        if (checkBenefitCodeExists(benefit.getBenefitCode())) {
            return false;
        }
        benefit.setStatus("enabled");
        return save(benefit);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean updateBenefit(MemberBenefit benefit) {
        MemberBenefit existing = getById(benefit.getId());
        if (existing == null) {
            return false;
        }
        
        if (!existing.getBenefitCode().equals(benefit.getBenefitCode()) && 
            checkBenefitCodeExists(benefit.getBenefitCode())) {
            return false;
        }
        
        return updateById(benefit);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean enableBenefit(Integer benefitId) {
        MemberBenefit benefit = getById(benefitId);
        if (benefit == null) {
            return false;
        }
        
        benefit.setStatus("enabled");
        return updateById(benefit);
    }
    
    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean disableBenefit(Integer benefitId) {
        MemberBenefit benefit = getById(benefitId);
        if (benefit == null) {
            return false;
        }
        
        benefit.setStatus("disabled");
        return updateById(benefit);
    }
    
    @Override
    public boolean checkBenefitCodeExists(String benefitCode) {
        return lambdaQuery()
                .eq(MemberBenefit::getBenefitCode, benefitCode)
                .exists();
    }
}
