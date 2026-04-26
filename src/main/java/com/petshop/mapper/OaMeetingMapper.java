package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaMeeting;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface OaMeetingMapper extends BaseMapper<OaMeeting> {
    
    @Select("SELECT COUNT(*) FROM oa_meeting WHERE merchant_id = #{merchantId} AND status = 'scheduled'")
    int countScheduledMeetings(@Param("merchantId") Long merchantId);
    
    @Select("SELECT COUNT(*) FROM oa_meeting WHERE merchant_id = #{merchantId} AND creator_id = #{userId}")
    int countByCreator(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("SELECT * FROM oa_meeting WHERE merchant_id = #{merchantId} AND creator_id = #{userId} ORDER BY created_at DESC")
    List<OaMeeting> findByCreator(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
    
    @Select("""
        SELECT * FROM oa_meeting 
        WHERE merchant_id = #{merchantId} 
        AND (participants LIKE CONCAT('%', #{userId}, '%') OR creator_id = #{userId})
        AND start_time >= #{startTime} AND start_time <= #{endTime}
        ORDER BY start_time ASC
        """)
    List<OaMeeting> findInTimeRange(
        @Param("merchantId") Long merchantId, 
        @Param("userId") Long userId,
        @Param("startTime") LocalDateTime startTime, 
        @Param("endTime") LocalDateTime endTime
    );
    
    @Select("""
        SELECT * FROM oa_meeting 
        WHERE merchant_id = #{merchantId} 
        AND (participants LIKE CONCAT('%', #{userId}, '%') OR creator_id = #{userId})
        AND status = 'scheduled'
        ORDER BY start_time ASC
        """)
    List<OaMeeting> findUpcomingMeetings(@Param("merchantId") Long merchantId, @Param("userId") Long userId);
}
