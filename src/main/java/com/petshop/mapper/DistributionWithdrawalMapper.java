package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DistributionWithdrawal;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface DistributionWithdrawalMapper extends BaseMapper<DistributionWithdrawal> {
    
    @Select("SELECT * FROM `platform_distribution_withdrawal` WHERE distributor_id = #{distributorId}")
    List<DistributionWithdrawal> selectByDistributorId(@Param("distributorId") Integer distributorId);

    @Select("SELECT * FROM `platform_distribution_withdrawal` WHERE status = #{status}")
    List<DistributionWithdrawal> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM `platform_distribution_withdrawal` WHERE withdrawal_method = #{withdrawalMethod}")
    List<DistributionWithdrawal> selectByWithdrawalMethod(@Param("withdrawalMethod") String withdrawalMethod);

    @Select("SELECT * FROM `platform_distribution_withdrawal` WHERE distributor_id = #{distributorId} AND status = 'pending'")
    List<DistributionWithdrawal> selectPendingWithdrawals(@Param("distributorId") Integer distributorId);

    @Select("SELECT SUM(withdrawal_amount) FROM `platform_distribution_withdrawal` WHERE distributor_id = #{distributorId} AND status = 'paid'")
    java.math.BigDecimal calculateTotalWithdrawn(@Param("distributorId") Integer distributorId);
}
