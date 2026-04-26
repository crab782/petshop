package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.InstallmentPlan;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.util.List;

/**
 * 分期方案 Mapper 接口
 */
@Mapper
public interface InstallmentPlanMapper extends BaseMapper<InstallmentPlan> {

    /**
     * 根据状态查询分期方案列表
     *
     * @param status 状态
     * @return 分期方案列表
     */
    @Select("SELECT * FROM installment_plan WHERE status = #{status} ORDER BY created_at DESC")
    List<InstallmentPlan> selectByStatus(@Param("status") String status);

    /**
     * 根据金额范围查询可用的分期方案
     *
     * @param amount 订单金额
     * @return 可用的分期方案列表
     */
    @Select("SELECT * FROM installment_plan WHERE status = 'enabled' AND min_amount <= #{amount} AND max_amount >= #{amount} ORDER BY created_at DESC")
    List<InstallmentPlan> selectAvailableByAmount(@Param("amount") BigDecimal amount);

    /**
     * 根据供应商查询分期方案
     *
     * @param provider 供应商
     * @return 分期方案列表
     */
    @Select("SELECT * FROM installment_plan WHERE provider = #{provider} AND status = 'enabled' ORDER BY created_at DESC")
    List<InstallmentPlan> selectByProvider(@Param("provider") String provider);
}
