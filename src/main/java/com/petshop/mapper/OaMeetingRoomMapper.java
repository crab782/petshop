package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.OaMeetingRoom;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 会议室 Mapper 接口
 */
@Mapper
public interface OaMeetingRoomMapper extends BaseMapper<OaMeetingRoom> {
    
    /**
     * 查询所有可用的会议室
     *
     * @return 会议室列表
     */
    @Select("SELECT * FROM oa_meeting_room WHERE status = 1 ORDER BY sort_order ASC")
    List<OaMeetingRoom> findAllAvailable();
    
    /**
     * 根据 ID 查询会议室
     *
     * @param id 会议室 ID
     * @return 会议室信息
     */
    @Select("SELECT * FROM oa_meeting_room WHERE id = #{id}")
    OaMeetingRoom getById(@Param("id") Integer id);
    
    /**
     * 查询指定时间段的可用会议室
     *
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 可用会议室列表
     */
    @Select("""
        SELECT * FROM oa_meeting_room 
        WHERE status = 1 
        AND id NOT IN (
            SELECT meeting_room_id FROM oa_meeting 
            WHERE (start_time BETWEEN #{startTime} AND #{endTime})
            OR (end_time BETWEEN #{startTime} AND #{endTime})
            OR (start_time <= #{startTime} AND end_time >= #{endTime})
        )
        ORDER BY sort_order ASC
        """)
    List<OaMeetingRoom> findAvailableByTime(
        @Param("startTime") java.time.LocalDateTime startTime,
        @Param("endTime") java.time.LocalDateTime endTime
    );
    
    /**
     * 统计会议室预订次数
     *
     * @param roomId 会议室 ID
     * @param startDate 开始日期
     * @param endDate 结束日期
     * @return 预订次数
     */
    @Select("""
        SELECT COUNT(*) FROM oa_meeting 
        WHERE meeting_room_id = #{roomId}
        AND DATE(start_time) BETWEEN #{startDate} AND #{endDate}
        """)
    int countBookings(
        @Param("roomId") Integer roomId,
        @Param("startDate") java.time.LocalDate startDate,
        @Param("endDate") java.time.LocalDate endDate
    );
}
