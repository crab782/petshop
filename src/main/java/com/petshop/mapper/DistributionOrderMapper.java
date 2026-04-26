package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.DistributionOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface DistributionOrderMapper extends BaseMapper<DistributionOrder> {
    
    @Select("SELECT * FROM `platform_distribution_order` WHERE distributor_id = #{distributorId}")
    List<DistributionOrder> selectByDistributorId(@Param("distributorId") Integer distributorId);

    @Select("SELECT * FROM `platform_distribution_order` WHERE user_id = #{userId}")
    List<DistributionOrder> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM `platform_distribution_order` WHERE order_id = #{orderId} AND order_type = #{orderType}")
    List<DistributionOrder> selectByOrderIdAndType(@Param("orderId") Integer orderId, @Param("orderType") String orderType);

    @Select("SELECT * FROM `platform_distribution_order` WHERE commission_status = #{commissionStatus}")
    List<DistributionOrder> selectByCommissionStatus(@Param("commissionStatus") String commissionStatus);

    @Select("SELECT SUM(commission_amount) FROM `platform_distribution_order` WHERE distributor_id = #{distributorId} AND commission_status = 'confirmed'")
    java.math.BigDecimal calculateTotalCommission(@Param("distributorId") Integer distributorId);
}
