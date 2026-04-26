package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantExit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 商户退出 Mapper 接口
 */
@Mapper
public interface MerchantExitMapper extends BaseMapper<MerchantExit> {

    /**
     * 根据商户 ID 查询退出信息
     *
     * @param merchantId 商户 ID
     * @return 退出信息
     */
    @Select("SELECT * FROM `merchant_exit` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC LIMIT 1")
    MerchantExit selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据审核状态查询退出申请列表
     *
     * @param reviewStatus 审核状态
     * @return 退出申请列表
     */
    @Select("SELECT * FROM `merchant_exit` WHERE review_status = #{reviewStatus} ORDER BY apply_time DESC")
    List<MerchantExit> selectByReviewStatus(@Param("reviewStatus") String reviewStatus);

    /**
     * 根据退出类型查询
     *
     * @param exitType 退出类型
     * @return 退出申请列表
     */
    @Select("SELECT * FROM `merchant_exit` WHERE exit_type = #{exitType} ORDER BY apply_time DESC")
    List<MerchantExit> selectByExitType(@Param("exitType") String exitType);

    /**
     * 查询待结算的退出申请
     *
     * @return 待结算的退出申请列表
     */
    @Select("SELECT * FROM `merchant_exit` WHERE review_status = 'approved' AND settlement_completed_at IS NULL")
    List<MerchantExit> selectPendingSettlement();
}
