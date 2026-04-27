package com.petshop.service.marketing;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.entity.marketing.MemberBenefit;
import java.util.List;

public interface MemberBenefitService extends IService<MemberBenefit> {
    
    List<MemberBenefit> findByStatus(String status);
    
    List<MemberBenefit> findByBenefitType(String benefitType);
    
    List<MemberBenefit> findAllOrderBySort();
    
    MemberBenefit findByBenefitCode(String benefitCode);
    
    List<MemberBenefit> findByLevelId(Integer levelId);
    
    boolean createBenefit(MemberBenefit benefit);
    
    boolean updateBenefit(MemberBenefit benefit);
    
    boolean enableBenefit(Integer benefitId);
    
    boolean disableBenefit(Integer benefitId);
    
    boolean checkBenefitCodeExists(String benefitCode);
}
