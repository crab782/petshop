package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.MerchantPermission;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface MerchantPermissionMapper extends BaseMapper<MerchantPermission> {
    
    @Select("SELECT * FROM `merchant_permission` WHERE role_id = #{roleId} ORDER BY created_at DESC")
    List<MerchantPermission> selectByRoleId(@Param("roleId") Integer roleId);

    @Select("SELECT * FROM `merchant_permission` WHERE role_id = #{roleId} AND module = #{module} ORDER BY created_at DESC")
    List<MerchantPermission> selectByRoleIdAndModule(@Param("roleId") Integer roleId, @Param("module") String module);

    @Select("SELECT * FROM `merchant_permission` WHERE permission_code = #{permissionCode}")
    MerchantPermission selectByPermissionCode(@Param("permissionCode") String permissionCode);

    @Select("""
        SELECT mp.*, mr.name as role_name, mr.merchant_id
        FROM `merchant_permission` mp
        LEFT JOIN `merchant_role` mr ON mp.role_id = mr.id
        WHERE mp.id = #{id}
    """)
    MerchantPermission selectByIdWithRole(@Param("id") Integer id);

    @Select("""
        SELECT DISTINCT mp.permission_code
        FROM `merchant_permission` mp
        INNER JOIN `merchant_role` mr ON mp.role_id = mr.id
        WHERE mr.merchant_id = #{merchantId} AND mr.status = 'active'
    """)
    List<String> selectAllPermissionCodesByMerchantId(@Param("merchantId") Integer merchantId);
}
