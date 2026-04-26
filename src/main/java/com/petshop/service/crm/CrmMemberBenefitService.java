package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberBenefit;

import java.util.List;
import java.util.Map;

public interface CrmMemberBenefitService {
    
    Page<CrmMemberBenefit> getBenefits(int page, int size, Integer levelId, String benefitType, String status);
    
    CrmMemberBenefit getBenefitById(Integer id);
    
    CrmMemberBenefit createBenefit(CrmMemberBenefit benefit);
    
    CrmMemberBenefit updateBenefit(Integer id, CrmMemberBenefit benefit);
    
    void deleteBenefit(Integer id);
    
    List<CrmMemberBenefit> getBenefitsByLevelId(Integer levelId);
    
    List<CrmMemberBenefit> getBenefitsByType(String benefitType);
    
    List<CrmMemberBenefit> getAllActiveBenefits();
    
    void batchDeleteBenefits(List<Integer> ids);
    
    CrmMemberBenefit enableBenefit(Integer id);
    
    CrmMemberBenefit disableBenefit(Integer id);
    
    Map<String, Object> getBenefitStatistics();
}
