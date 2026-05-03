package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OperationRole;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface OperationRoleMapper extends BaseMapper<OperationRole> {
    
    @Select("SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END FROM operation_role WHERE id = #{id}")
    boolean existsById(@Param("id") Integer id);
    
    @Select("SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END FROM operation_role WHERE role_code = #{roleCode}")
    boolean existsByRoleCode(@Param("roleCode") String roleCode);
}
