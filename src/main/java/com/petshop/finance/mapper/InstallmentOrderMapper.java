package com.petshop.finance.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.finance.entity.InstallmentOrder;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 分期订单 Mapper 接口
 */
@Mapper
public interface InstallmentOrderMapper extends BaseMapper<InstallmentOrder> {

    /**
     * 根据用户ID查询分期订单列表
     *
     * @param userId 用户ID
     * @return 分期订单列表
     */
    @Select("SELECT * FROM installment_order WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<InstallmentOrder> selectByUserId(@Param("userId") Integer userId);

    /**
     * 根据用户ID和状态查询分期订单列表
     *
     * @param userId 用户ID
     * @param status 状态
     * @return 分期订单列表
     */
    @Select("SELECT * FROM installment_order WHERE user_id = #{userId} AND status = #{status} ORDER BY created_at DESC")
    List<InstallmentOrder> selectByUserIdAndStatus(@Param("userId") Integer userId, @Param("status") String status);

    /**
     * 根据订单编号查询分期订单
     *
     * @param orderNo 订单编号
     * @return 分期订单
     */
    @Select("SELECT * FROM installment_order WHERE order_no = #{orderNo}")
    InstallmentOrder selectByOrderNo(@Param("orderNo") String orderNo);

    /**
     * 根据商品订单ID查询分期订单
     *
     * @param productOrderId 商品订单ID
     * @return 分期订单
     */
    @Select("SELECT * FROM installment_order WHERE product_order_id = #{productOrderId}")
    InstallmentOrder selectByProductOrderId(@Param("productOrderId") Integer productOrderId);

    /**
     * 根据预约ID查询分期订单
     *
     * @param appointmentId 预约ID
     * @return 分期订单
     */
    @Select("SELECT * FROM installment_order WHERE appointment_id = #{appointmentId}")
    InstallmentOrder selectByAppointmentId(@Param("appointmentId") Integer appointmentId);

    /**
     * 统计用户的分期订单数量
     *
     * @param userId 用户ID
     * @return 订单数量
     */
    @Select("SELECT COUNT(*) FROM installment_order WHERE user_id = #{userId}")
    int countByUserId(@Param("userId") Integer userId);

    /**
     * 统计用户指定状态的分期订单数量
     *
     * @param userId 用户ID
     * @param status 状态
     * @return 订单数量
     */
    @Select("SELECT COUNT(*) FROM installment_order WHERE user_id = #{userId} AND status = #{status}")
    int countByUserIdAndStatus(@Param("userId") Integer userId, @Param("status") String status);
}
