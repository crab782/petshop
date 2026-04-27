package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.SdkVersion;
import org.apache.ibatis.annotations.Mapper;

/**
 * SDK版本 Mapper 接口
 */
@Mapper
public interface SdkVersionMapper extends BaseMapper<SdkVersion> {
}
