package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 商户入驻申请 Mapper 接口
 */
@Mapper
public interface MerchantApplicationMapper extends BaseMapper<MerchantApplication> {

    /**
     * 根据申请编号查询
     *
     * @param applicationNo 申请编号
     * @return 商户入驻申请
     */
    @Select("SELECT * FROM `merchant_application` WHERE application_no = #{applicationNo}")
    MerchantApplication selectByApplicationNo(@Param("applicationNo") String applicationNo);

    /**
     * 根据用户 ID 查询申请列表
     *
     * @param userId 用户 ID
     * @return 申请列表
     */
    @Select("SELECT * FROM `merchant_application` WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<MerchantApplication> selectByUserId(@Param("userId") Integer userId);

    /**
     * 根据状态查询申请列表
     *
     * @param status 状态
     * @return 申请列表
     */
    @Select("SELECT * FROM `merchant_application` WHERE status = #{status} ORDER BY created_at DESC")
    List<MerchantApplication> selectByStatus(@Param("status") String status);
}
