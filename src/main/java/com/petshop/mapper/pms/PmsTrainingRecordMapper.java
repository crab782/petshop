package com.petshop.mapper.pms;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.pms.PmsTrainingRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 培训记录 Mapper 接口
 * 用于记录员工培训情况
 */
@Mapper
public interface PmsTrainingRecordMapper extends BaseMapper<PmsTrainingRecord> {

    /**
     * 根据培训 ID 查询记录
     * @param trainingId 培训 ID
     * @return 培训记录列表
     */
    @Select("SELECT * FROM pms_training_record WHERE training_id = #{trainingId} ORDER BY created_at DESC")
    List<PmsTrainingRecord> selectByTrainingId(@Param("trainingId") Integer trainingId);

    /**
     * 根据学员 ID 查询记录
     * @param traineeId 学员 ID
     * @return 培训记录列表
     */
    @Select("SELECT * FROM pms_training_record WHERE trainee_id = #{traineeId} ORDER BY training_hours DESC")
    List<PmsTrainingRecord> selectByTraineeId(@Param("traineeId") Integer traineeId);

    /**
     * 根据商家 ID 查询记录
     * @param merchantId 商家 ID
     * @return 培训记录列表
     */
    @Select("SELECT * FROM pms_training_record WHERE merchant_id = #{merchantId} ORDER BY created_at DESC")
    List<PmsTrainingRecord> selectByMerchantId(@Param("merchantId") Integer merchantId);

    /**
     * 根据出勤状态查询
     * @param attendanceStatus 出勤状态
     * @return 培训记录列表
     */
    @Select("SELECT * FROM pms_training_record WHERE attendance_status = #{attendanceStatus} ORDER BY created_at DESC")
    List<PmsTrainingRecord> selectByAttendanceStatus(@Param("attendanceStatus") String attendanceStatus);

    /**
     * 根据评价结果查询
     * @param evaluation 评价
     * @return 培训记录列表
     */
    @Select("SELECT * FROM pms_training_record WHERE evaluation = #{evaluation} ORDER BY created_at DESC")
    List<PmsTrainingRecord> selectByEvaluation(@Param("evaluation") String evaluation);

    /**
     * 查询获得证书的记录
     * @return 培训记录列表
     */
    @Select("SELECT * FROM pms_training_record WHERE certificate_obtained = 1 ORDER BY created_at DESC")
    List<PmsTrainingRecord> selectWithCertificate();

    /**
     * 统计培训人次
     * @param trainingId 培训 ID
     * @param attendanceStatus 出勤状态
     * @return 培训人次
     */
    @Select("SELECT COUNT(*) FROM pms_training_record WHERE training_id = #{trainingId} AND attendance_status = #{attendanceStatus}")
    Integer countByTrainingAndAttendance(@Param("trainingId") Integer trainingId, @Param("attendanceStatus") String attendanceStatus);

    /**
     * 统计平均成绩
     * @param trainingId 培训 ID
     * @return 平均成绩
     */
    @Select("SELECT AVG(exam_score) FROM pms_training_record WHERE training_id = #{trainingId}")
    Double avgExamScore(@Param("trainingId") Integer trainingId);

    /**
     * 统计培训时长
     * @param traineeId 学员 ID
     * @return 总培训时长
     */
    @Select("SELECT COALESCE(SUM(training_hours), 0) FROM pms_training_record WHERE trainee_id = #{traineeId}")
    Integer totalTrainingHours(@Param("traineeId") Integer traineeId);

    /**
     * 统计通过率
     * @param trainingId 培训 ID
     * @return 通过率
     */
    @Select("<script>" +
            "SELECT COUNT(CASE WHEN exam_score &gt;= 60 THEN 1 END) * 1.0 / COUNT(*) " +
            "FROM pms_training_record WHERE training_id = #{trainingId}" +
            "</script>")
    Double calculatePassRate(@Param("trainingId") Integer trainingId);
}
