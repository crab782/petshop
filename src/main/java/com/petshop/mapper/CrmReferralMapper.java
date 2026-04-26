package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.CrmReferral;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import java.util.List;

@Mapper
public interface CrmReferralMapper extends BaseMapper<CrmReferral> {
    
    @Select("SELECT * FROM `crm_referral` WHERE referrer_id = #{referrerId} ORDER BY created_at DESC")
    List<CrmReferral> selectByReferrerId(@Param("referrerId") Integer referrerId);
    
    @Select("SELECT * FROM `crm_referral` WHERE referred_user_id = #{referredUserId}")
    CrmReferral selectByReferredUserId(@Param("referredUserId") Integer referredUserId);
    
    @Select("SELECT * FROM `crm_referral` WHERE referral_code = #{referralCode}")
    CrmReferral selectByReferralCode(@Param("referralCode") String referralCode);
}
