package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.ApiPermission;
import org.apache.ibatis.annotations.Mapper;

/**
 * API权限 Mapper 接口
 */
@Mapper
public interface ApiPermissionMapper extends BaseMapper<ApiPermission> {
}
