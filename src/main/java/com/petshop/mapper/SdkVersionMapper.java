package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.SdkVersion;
import org.apache.ibatis.annotations.Mapper;
import org.springframework.stereotype.Component;

@Mapper
@Component("baseSdkVersionMapper")
public interface SdkVersionMapper extends BaseMapper<SdkVersion> {
}
