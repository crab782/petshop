package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.UserBehaviorLog;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Mapper
public interface UserBehaviorLogMapper extends BaseMapper<UserBehaviorLog> {

    @Select("SELECT behavior_type, COUNT(*) as count FROM user_behavior_log " +
            "WHERE user_id = #{userId} AND created_at BETWEEN #{startTime} AND #{endTime} " +
            "GROUP BY behavior_type")
    List<Map<String, Object>> countByBehaviorType(
            @Param("userId") Long userId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Select("SELECT behavior_type, COUNT(*) as count FROM user_behavior_log " +
            "WHERE user_id = #{userId} AND behavior_type = #{behaviorType} " +
            "AND created_at BETWEEN #{startTime} AND #{endTime}")
    Long countByUserIdAndType(
            @Param("userId") Long userId,
            @Param("behaviorType") String behaviorType,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);
}
