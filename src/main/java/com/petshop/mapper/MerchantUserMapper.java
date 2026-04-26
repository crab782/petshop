package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantUser;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MerchantUserMapper extends BaseMapper<MerchantUser> {
    
    @Select("SELECT * FROM `merchant_user` WHERE phone = #{phone}")
    MerchantUser selectByPhone(@Param("phone") String phone);

    @Select("SELECT * FROM `merchant_user` WHERE email = #{email}")
    MerchantUser selectByEmail(@Param("email") String email);

    @Select("SELECT * FROM `merchant_user` WHERE merchant_id = #{merchantId} AND username = #{username}")
    MerchantUser selectByMerchantIdAndUsername(@Param("merchantId") Integer merchantId, @Param("username") String username);

    @Select("SELECT * FROM `merchant_user` WHERE merchant_id = #{merchantId} AND phone = #{phone}")
    MerchantUser selectByMerchantIdAndPhone(@Param("merchantId") Integer merchantId, @Param("phone") String phone);

    @Select("SELECT * FROM `merchant_user` WHERE merchant_id = #{merchantId} AND status = #{status} ORDER BY created_at DESC")
    List<MerchantUser> selectByMerchantIdAndStatus(@Param("merchantId") Integer merchantId, @Param("status") String status);

    @Select("SELECT * FROM `merchant_user` WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<MerchantUser> selectByMerchantId(@Param("merchantId") Integer merchantId);

    @Select("""
        SELECT mu.*, m.name as merchant_name, m.contact_person as merchant_contact_person, 
               m.phone as merchant_phone, m.email as merchant_email, m.address as merchant_address,
               m.logo as merchant_logo, m.status as merchant_status
        FROM `merchant_user` mu
        LEFT JOIN `merchant` m ON mu.merchant_id = m.id
        WHERE mu.id = #{id}
    """)
    MerchantUser selectByIdWithMerchant(@Param("id") Integer id);

    @Select("""
        SELECT mu.*, m.name as merchant_name, m.contact_person as merchant_contact_person,
               m.phone as merchant_phone, m.email as merchant_email
        FROM `merchant_user` mu
        LEFT JOIN `merchant` m ON mu.merchant_id = m.id
        WHERE mu.phone = #{phone}
    """)
    MerchantUser selectByPhoneWithMerchant(@Param("phone") String phone);
}
