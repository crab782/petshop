package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OperationUser;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

@Mapper
public interface OperationUserMapper extends BaseMapper<OperationUser> {
    
    @Select("SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END FROM operation_user WHERE id = #{id}")
    boolean existsById(@Param("id") Integer id);
    
    @Select("SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END FROM operation_user WHERE username = #{username}")
    boolean existsByUsername(@Param("username") String username);
    
    @Select("SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END FROM operation_user WHERE employee_id = #{employeeId}")
    boolean existsByEmployeeId(@Param("employeeId") String employeeId);
    
    @Select("SELECT CASE WHEN COUNT(*) > 0 THEN TRUE ELSE FALSE END FROM operation_user WHERE email = #{email}")
    boolean existsByEmail(@Param("email") String email);
}
