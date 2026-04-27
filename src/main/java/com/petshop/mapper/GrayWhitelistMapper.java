package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.GrayWhitelist;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface GrayWhitelistMapper extends BaseMapper<GrayWhitelist> {

    @Select("SELECT * FROM gray_whitelist WHERE gray_release_id = #{grayReleaseId} AND status = 'enabled'")
    List<GrayWhitelist> selectEnabledByGrayReleaseId(@Param("grayReleaseId") Integer grayReleaseId);

    @Select("SELECT * FROM gray_whitelist WHERE gray_release_id = #{grayReleaseId} AND user_id = #{userId} AND status = 'enabled'")
    GrayWhitelist selectByGrayReleaseIdAndUserId(@Param("grayReleaseId") Integer grayReleaseId, @Param("userId") Integer userId);
}
