package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantQualification;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MerchantQualificationMapper extends BaseMapper<MerchantQualification> {
    
    @Select("SELECT * FROM `merchant_qualification` WHERE merchant_id = #{merchantId}")
    List<MerchantQualification> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM `merchant_qualification` WHERE merchant_id = #{merchantId} AND qualification_type = #{type}")
    MerchantQualification selectByMerchantIdAndType(@Param("merchantId") Integer merchantId, @Param("type") String type);

    @Select("SELECT * FROM `merchant_qualification` WHERE status = #{status}")
    List<MerchantQualification> selectByStatus(@Param("status") String status);
}
