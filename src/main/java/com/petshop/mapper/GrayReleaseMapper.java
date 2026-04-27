package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.GrayRelease;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 灰度发布 Mapper 接口
 */
@Mapper
public interface GrayReleaseMapper extends BaseMapper<GrayRelease> {

    @Select("SELECT * FROM gray_release WHERE service_name = #{serviceName} AND status = 'running'")
    GrayRelease selectRunningByServiceName(@Param("serviceName") String serviceName);

    @Select("SELECT * FROM gray_release WHERE status = #{status}")
    List<GrayRelease> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM gray_release WHERE creator_id = #{creatorId}")
    List<GrayRelease> selectByCreatorId(@Param("creatorId") Integer creatorId);
}
