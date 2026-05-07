package com.petshop.merchant.lifecycle.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.merchant.lifecycle.entity.TierChangeLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 分层变更日志 Mapper 接口
 * 
 * 提供分层变更日志的数据库操作
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Mapper
public interface TierChangeLogMapper extends BaseMapper<TierChangeLog> {

    /**
     * 根据商户 ID 查询变更日志
     *
     * @param merchantId 商户 ID
     * @return 变更日志列表
     */
    @Select("SELECT * FROM tier_change_log WHERE merchant_id = #{merchantId} ORDER BY created_time DESC")
    List<TierChangeLog> selectByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 查询本月升级的商户数
     *
     * @return 升级商户数
     */
    @Select("SELECT COUNT(*) FROM tier_change_log WHERE change_type = 'UPGRADE' AND created_time >= DATE_FORMAT(NOW(), '%Y-%m-01')")
    int countUpgradeThisMonth();

    /**
     * 查询本月降级的商户数
     *
     * @return 降级商户数
     */
    @Select("SELECT COUNT(*) FROM tier_change_log WHERE change_type = 'DOWNGRADE' AND created_time >= DATE_FORMAT(NOW(), '%Y-%m-01')")
    int countDowngradeThisMonth();
}
