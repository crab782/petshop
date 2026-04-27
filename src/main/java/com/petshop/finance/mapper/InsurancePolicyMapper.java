package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.InsurancePolicy;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 保险保单 Mapper 接口
 */
@Mapper
public interface InsurancePolicyMapper extends BaseMapper<InsurancePolicy> {

    List<InsurancePolicy> selectByUserId(@Param("userId") Integer userId);

    List<InsurancePolicy> selectByPetId(@Param("petId") Integer petId);

    InsurancePolicy selectByPolicyNumber(@Param("policyNumber") String policyNumber);

    List<InsurancePolicy> selectByStatus(@Param("status") String status);

    List<InsurancePolicy> selectByUserIdAndStatus(
            @Param("userId") Integer userId,
            @Param("status") String status);

    List<InsurancePolicy> selectExpiringSoon(@Param("days") Integer days);

    InsurancePolicy selectByInsuranceCompanyOrderNo(@Param("insuranceCompanyOrderNo") String insuranceCompanyOrderNo);
}
