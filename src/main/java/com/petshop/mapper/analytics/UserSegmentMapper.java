package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.UserSegment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.springframework.stereotype.Component;

import java.util.List;

@Mapper
@Component("analyticsUserSegmentMapper")
public interface UserSegmentMapper extends BaseMapper<UserSegment> {

    @Select("SELECT * FROM user_segment WHERE status = 'active' ORDER BY sort_order ASC")
    List<UserSegment> selectActiveSegments();

    @Select("SELECT * FROM user_segment WHERE segment_code = #{segmentCode}")
    UserSegment selectBySegmentCode(@Param("segmentCode") String segmentCode);

    @Select("SELECT * FROM user_segment WHERE is_dynamic = true AND status = 'active'")
    List<UserSegment> selectDynamicSegments();

    @Update("UPDATE user_segment SET user_count = #{userCount}, last_refresh_time = NOW() WHERE id = #{id}")
    int updateUserCount(@Param("id") Integer id, @Param("userCount") Integer userCount);

    @Select("SELECT * FROM user_segment WHERE segment_type = #{segmentType} AND status = 'active'")
    List<UserSegment> selectBySegmentType(@Param("segmentType") String segmentType);

    @Select("SELECT COUNT(*) FROM user_segment WHERE status = 'active'")
    Long countActiveSegments();
}
