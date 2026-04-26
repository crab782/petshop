package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsServiceTraining;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务培训 Mapper 接口
 * 用于管理服务培训项目
 */
@Mapper
public interface PmsServiceTrainingMapper extends BaseMapper<PmsServiceTraining> {

    /**
     * 根据培训类型查询
     * @param trainingType 培训类型
     * @return 培训列表
     */
    @Select("SELECT * FROM pms_service_training WHERE training_type = #{trainingType} ORDER BY created_at DESC")
    List<PmsServiceTraining> selectByTrainingType(@Param("trainingType") String trainingType);

    /**
     * 根据培训方式查询
     * @param trainingMethod 培训方式
     * @return 培训列表
     */
    @Select("SELECT * FROM pms_service_training WHERE training_method = #{trainingMethod} ORDER BY created_at DESC")
    List<PmsServiceTraining> selectByTrainingMethod(@Param("trainingMethod") String trainingMethod);

    /**
     * 根据培训状态查询
     * @param status 状态
     * @return 培训列表
     */
    @Select("SELECT * FROM pms_service_training WHERE status = #{status} ORDER BY created_at DESC")
    List<PmsServiceTraining> selectByStatus(@Param("status") String status);

    /**
     * 根据培训讲师查询
     * @param trainerId 培训讲师 ID
     * @return 培训列表
     */
    @Select("SELECT * FROM pms_service_training WHERE trainer_id = #{trainerId} ORDER BY created_at DESC")
    List<PmsServiceTraining> selectByTrainerId(@Param("trainerId") Integer trainerId);

    /**
     * 查询进行中的培训
     * @return 培训列表
     */
    @Select("SELECT * FROM pms_service_training WHERE status = 'ongoing' ORDER BY start_time ASC")
    List<PmsServiceTraining> selectOngoingTrainings();

    /**
     * 查询即将开始的培训
     * @param currentTime 当前时间
     * @return 培训列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_service_training " +
            "WHERE status = 'planning' " +
            "AND start_time &gt; #{currentTime} " +
            "ORDER BY start_time ASC " +
            "LIMIT 10" +
            "</script>")
    List<PmsServiceTraining> selectUpcomingTrainings(@Param("currentTime") LocalDateTime currentTime);

    /**
     * 查询指定时间范围内的培训
     * @param startTime 开始时间
     * @param endTime 结束时间
     * @return 培训列表
     */
    @Select("<script>" +
            "SELECT * FROM pms_service_training " +
            "WHERE start_time BETWEEN #{startTime} AND #{endTime} " +
            "ORDER BY start_time DESC" +
            "</script>")
    List<PmsServiceTraining> selectByTimeRange(
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    /**
     * 统计培训数量
     * @param status 状态
     * @return 培训数量
     */
    @Select("SELECT COUNT(*) FROM pms_service_training WHERE status = #{status}")
    Integer countByStatus(@Param("status") String status);

    /**
     * 统计培训费用
     * @param trainingType 培训类型
     * @return 培训费用总额
     */
    @Select("SELECT COALESCE(SUM(training_cost), 0) FROM pms_service_training WHERE training_type = #{trainingType}")
    BigDecimal totalTrainingCost(@Param("trainingType") String trainingType);

    /**
     * 统计平均培训时长
     * @param trainingType 培训类型
     * @return 平均时长
     */
    @Select("SELECT AVG(actual_hours) FROM pms_service_training WHERE training_type = #{trainingType}")
    Double avgTrainingHours(@Param("trainingType") String trainingType);
}
