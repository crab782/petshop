package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.ApiRateLimit;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Update;

@Mapper
public interface ApiRateLimitMapper extends BaseMapper<ApiRateLimit> {

    @Update("UPDATE api_rate_limit SET request_count = request_count + 1, updated_at = NOW() " +
            "WHERE access_key = #{accessKey} AND api_path = #{apiPath} AND window_end > NOW()")
    int incrementCount(@Param("accessKey") String accessKey, @Param("apiPath") String apiPath);
}
