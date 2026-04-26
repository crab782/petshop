package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.NoShowRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface NoShowRecordMapper extends BaseMapper<NoShowRecord> {

    @Select("SELECT COUNT(*) FROM no_show_record WHERE user_id = #{userId} AND no_show_at >= #{startTime}")
    int countByUserIdSince(@Param("userId") Integer userId, @Param("startTime") LocalDateTime startTime);

    @Select("SELECT n.*, a.appointment_time FROM no_show_record n " +
            "LEFT JOIN appointment a ON n.appointment_id = a.id " +
            "WHERE n.user_id = #{userId} ORDER BY n.no_show_at DESC")
    List<NoShowRecord> selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT n.*, a.appointment_time, u.username, u.phone FROM no_show_record n " +
            "LEFT JOIN appointment a ON n.appointment_id = a.id " +
            "LEFT JOIN user u ON n.user_id = u.id " +
            "WHERE n.user_id = #{userId} ORDER BY n.no_show_at DESC LIMIT #{limit}")
    List<NoShowRecord> selectRecentByUserId(@Param("userId") Integer userId, @Param("limit") int limit);

    @Select("SELECT COUNT(*) FROM no_show_record WHERE user_id = #{userId} AND no_show_at >= DATE_SUB(NOW(), INTERVAL #{months} MONTH)")
    int countByUserIdInRecentMonths(@Param("userId") Integer userId, @Param("months") int months);
}
