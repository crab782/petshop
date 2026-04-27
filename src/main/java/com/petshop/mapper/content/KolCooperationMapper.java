package com.petshop.mapper.content;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.content.KolCooperation;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * KOL合作 Mapper 接口
 * 用于管理KOL合作信息
 */
@Mapper
public interface KolCooperationMapper extends BaseMapper<KolCooperation> {

    /**
     * 根据 KOL ID 查询合作列表
     * @param kolId KOL ID
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE kol_id = #{kolId} ORDER BY created_at DESC")
    List<KolCooperation> selectByKolId(@Param("kolId") Integer kolId);

    /**
     * 根据合作方查询合作列表
     * @param partnerType 合作方类型
     * @param partnerId 合作方 ID
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE partner_type = #{partnerType} AND partner_id = #{partnerId} ORDER BY created_at DESC")
    List<KolCooperation> selectByPartner(@Param("partnerType") String partnerType, @Param("partnerId") Integer partnerId);

    /**
     * 根据合作类型查询
     * @param cooperationType 合作类型
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE cooperation_type = #{cooperationType} ORDER BY created_at DESC")
    List<KolCooperation> selectByCooperationType(@Param("cooperationType") String cooperationType);

    /**
     * 根据合作状态查询
     * @param status 状态
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE status = #{status} ORDER BY created_at DESC")
    List<KolCooperation> selectByStatus(@Param("status") String status);

    /**
     * 根据支付状态查询
     * @param paymentStatus 支付状态
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE payment_status = #{paymentStatus} ORDER BY created_at DESC")
    List<KolCooperation> selectByPaymentStatus(@Param("paymentStatus") String paymentStatus);

    /**
     * 查询进行中的合作
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE status = 'ongoing' AND end_time > NOW() ORDER BY start_time ASC")
    List<KolCooperation> selectOngoingCooperations();

    /**
     * 查询即将到期的合作
     * @param days 天数
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE status = 'ongoing' AND end_time BETWEEN NOW() AND DATE_ADD(NOW(), INTERVAL #{days} DAY) ORDER BY end_time ASC")
    List<KolCooperation> selectExpiringCooperations(@Param("days") Integer days);

    /**
     * 查询已完成的合作
     * @return 合作列表
     */
    @Select("SELECT * FROM kol_cooperation WHERE status = 'completed' ORDER BY end_time DESC")
    List<KolCooperation> selectCompletedCooperations();

    /**
     * 统计 KOL 的合作次数
     * @param kolId KOL ID
     * @return 合作次数
     */
    @Select("SELECT COUNT(*) FROM kol_cooperation WHERE kol_id = #{kolId} AND status = 'completed'")
    int countCompletedByKolId(@Param("kolId") Integer kolId);

    /**
     * 统计合作方的合作次数
     * @param partnerType 合作方类型
     * @param partnerId 合作方 ID
     * @return 合作次数
     */
    @Select("SELECT COUNT(*) FROM kol_cooperation WHERE partner_type = #{partnerType} AND partner_id = #{partnerId} AND status = 'completed'")
    int countCompletedByPartner(@Param("partnerType") String partnerType, @Param("partnerId") Integer partnerId);
}
