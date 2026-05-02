package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServiceProcess;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface PmsServiceProcessMapper extends BaseMapper<PmsServiceProcess> {

    @Select("SELECT * FROM pms_service_process WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsServiceProcess> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM pms_service_process WHERE service_item_id = #{serviceItemId} ORDER BY created_at DESC")
    List<PmsServiceProcess> selectByServiceItemId(@Param("serviceItemId") Integer serviceItemId);

    @Select("SELECT p.*, m.name as merchant_name FROM pms_service_process p " +
            "LEFT JOIN merchant m ON p.merchant_id = m.id WHERE p.id = #{id}")
    PmsServiceProcess selectByIdWithMerchant(@Param("id") Integer id);
}
