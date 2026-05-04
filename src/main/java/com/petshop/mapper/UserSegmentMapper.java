package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.UserSegment;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;
import org.springframework.stereotype.Component;

import java.util.List;

@Mapper
@Component("baseUserSegmentMapper")
public interface UserSegmentMapper extends BaseMapper<UserSegment> {

    @Select("SELECT * FROM user_segment WHERE status = 'active' ORDER BY created_at DESC")
    List<UserSegment> selectActiveSegments();

    @Select("SELECT * FROM user_segment WHERE segment_code = #{segmentCode}")
    UserSegment selectBySegmentCode(@Param("segmentCode") String segmentCode);

    @Update("UPDATE user_segment SET user_count = #{userCount}, updated_at = NOW() WHERE id = #{id}")
    int updateUserCount(@Param("id") Long id, @Param("userCount") Long userCount);

    @Select("SELECT COUNT(*) FROM user_segment WHERE status = 'active'")
    Long countActiveSegments();
}
