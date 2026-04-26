package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.VerificationCode;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface VerificationCodeMapper extends BaseMapper<VerificationCode> {

    @Select("SELECT * FROM verification_code WHERE order_id = #{orderId}")
    VerificationCode selectByOrderId(@Param("orderId") Integer orderId);

    @Select("SELECT * FROM verification_code WHERE code = #{code}")
    VerificationCode selectByCode(@Param("code") String code);

    @Select("SELECT * FROM verification_code WHERE user_id = #{userId} AND status = #{status}")
    List<VerificationCode> selectByUserIdAndStatus(@Param("userId") Integer userId, @Param("status") String status);

    @Select("SELECT * FROM verification_code WHERE merchant_id = #{merchantId} AND status = #{status}")
    List<VerificationCode> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);

    @Select("SELECT COUNT(*) FROM verification_code WHERE order_id = #{orderId} AND status = 'verified'")
    int countVerifiedByOrderId(@Param("orderId") Integer orderId);
}
