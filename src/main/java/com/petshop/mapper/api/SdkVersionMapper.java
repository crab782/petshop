package com.petshop.mapper.api;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.api.SdkVersion;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

/**
 * SDK版本 Mapper 接口
 */
@Mapper
@Component("apiSdkVersionMapper")
public interface SdkVersionMapper extends BaseMapper<SdkVersion> {
}
