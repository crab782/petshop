package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmUserBehavior;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface CrmUserBehaviorMapper extends BaseMapper<CrmUserBehavior> {

    @Select("SELECT * FROM crm_user_behavior WHERE user_id = #{userId} ORDER BY created_at DESC LIMIT #{limit}")
    List<CrmUserBehavior> selectByUserId(@Param("userId") Integer userId, @Param("limit") Integer limit);

    @Select("SELECT * FROM crm_user_behavior WHERE user_id = #{userId} AND behavior_type = #{behaviorType}")
    List<CrmUserBehavior> selectByUserIdAndType(@Param("userId") Integer userId, @Param("behaviorType") String behaviorType);

    @Select("SELECT * FROM crm_user_behavior WHERE user_id = #{userId} AND created_at >= #{startTime} AND created_at <= #{endTime}")
    List<CrmUserBehavior> selectByUserIdAndTimeRange(@Param("userId") Integer userId, @Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    @Select("SELECT COUNT(*) FROM crm_user_behavior WHERE user_id = #{userId} AND behavior_type = #{behaviorType}")
    int countByUserIdAndType(@Param("userId") Integer userId, @Param("behaviorType") String behaviorType);
}
