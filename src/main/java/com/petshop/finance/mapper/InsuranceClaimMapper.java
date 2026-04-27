package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.InsuranceClaim;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 保险理赔 Mapper 接口
 */
@Mapper
public interface InsuranceClaimMapper extends BaseMapper<InsuranceClaim> {

    List<InsuranceClaim> selectByUserId(@Param("userId") Integer userId);

    List<InsuranceClaim> selectByPolicyId(@Param("policyId") Integer policyId);

    InsuranceClaim selectByClaimNumber(@Param("claimNumber") String claimNumber);

    List<InsuranceClaim> selectByStatus(@Param("status") String status);

    List<InsuranceClaim> selectByUserIdAndStatus(
            @Param("userId") Integer userId,
            @Param("status") String status);

    InsuranceClaim selectByInsuranceCompanyClaimNo(@Param("insuranceCompanyClaimNo") String insuranceCompanyClaimNo);
}
