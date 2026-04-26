package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantRole;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MerchantRoleMapper extends BaseMapper<MerchantRole> {
    
    @Select("SELECT * FROM `merchant_role` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<MerchantRole> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("SELECT * FROM `merchant_role` WHERE merchant_id = #{merchantId} AND status = #{status} ORDER BY created_at DESC")
    List<MerchantRole> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);

    @Select("SELECT * FROM `merchant_role` WHERE id = #{id}")
    MerchantRole selectByIdWithPermissions(@Param("id") Integer id);

    @Select("SELECT * FROM `merchant_role` WHERE merchant_id = #{merchantId} AND name = #{name}")
    MerchantRole selectByMerchantIdAndName(@Param("merchantId") Integer merchantId, @Param("name") String name);

    @Select("""
        SELECT mr.*, m.name as merchant_name, m.contact_person as merchant_contact_person,
               m.phone as merchant_phone, m.email as merchant_email
        FROM `merchant_role` mr
        LEFT JOIN `merchant` m ON mr.merchant_id = m.id
        WHERE mr.id = #{id}
    """)
    MerchantRole selectByIdWithMerchant(@Param("id") Integer id);
}
