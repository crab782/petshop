package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.ApiApplication;
import org.apache.ibatis.annotations.Mapper;

/**
 * API应用 Mapper 接口
 */
@Mapper
public interface ApiApplicationMapper extends BaseMapper<ApiApplication> {
}
