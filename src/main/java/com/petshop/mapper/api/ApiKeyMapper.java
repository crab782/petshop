package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.ApiKey;
import org.apache.ibatis.annotations.Mapper;

/**
 * API密钥 Mapper 接口
 */
@Mapper
public interface ApiKeyMapper extends BaseMapper<ApiKey> {
}
