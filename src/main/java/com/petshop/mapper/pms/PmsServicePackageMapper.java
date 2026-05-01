package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServicePackage;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PmsServicePackageMapper extends BaseMapper<PmsServicePackage> {
    
    @Select("SELECT * FROM pms_service_package WHERE merchant_id = #{merchantId}")
    List<PmsServicePackage> selectByMerchantId(@Param("merchantId") Integer merchantId);
    
    @Select("SELECT * FROM pms_service_package WHERE id = #{id}")
    PmsServicePackage selectByIdWithMerchant(@Param("id") Integer id);
}
