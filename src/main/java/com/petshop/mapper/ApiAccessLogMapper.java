package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ApiAccessLog;
import org.apache.ibatis.annotations.Mapper;

@Mapper
public interface ApiAccessLogMapper extends BaseMapper<ApiAccessLog> {
}
