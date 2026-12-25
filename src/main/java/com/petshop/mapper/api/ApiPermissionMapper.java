package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.ApiPermission;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("apiApiPermissionMapper")
public interface ApiPermissionMapper extends BaseMapper<ApiPermission> {
}
