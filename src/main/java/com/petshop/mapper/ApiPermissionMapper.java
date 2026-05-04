package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ApiPermission;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("baseApiPermissionMapper")
public interface ApiPermissionMapper extends BaseMapper<ApiPermission> {
}
