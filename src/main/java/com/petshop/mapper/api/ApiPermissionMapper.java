package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.ApiPermission;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

/**
 * API权限 Mapper 接口
 */
@Mapper
@Component("apiPermissionApiMapper")
public interface ApiPermissionMapper extends BaseMapper<ApiPermission> {
}
