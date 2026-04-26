package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisTreatmentRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 治疗记录 Mapper 接口
 */
@Mapper
public interface HisTreatmentRecordMapper extends BaseMapper<HisTreatmentRecord> {

    /**
     * 根据治疗方案 ID 查询治疗记录列表
     *
     * @param treatmentPlanId 治疗方案 ID
     * @return 治疗记录列表
     */
    List<HisTreatmentRecord> selectByTreatmentPlanId(@Param("treatmentPlanId") Long treatmentPlanId);

    /**
     * 根据病历 ID 查询治疗记录列表
     *
     * @param medicalRecordId 病历 ID
     * @return 治疗记录列表
     */
    List<HisTreatmentRecord> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 根据执行状态查询治疗记录列表
     *
     * @param merchantId 商家 ID
     * @param executionStatus 执行状态
     * @return 治疗记录列表
     */
    List<HisTreatmentRecord> selectByExecutionStatus(@Param("merchantId") Long merchantId,
                                                      @Param("executionStatus") String executionStatus);

    /**
     * 更新治疗记录的执行状态
     *
     * @param recordId 治疗记录 ID
     * @param executionStatus 执行状态
     * @param actualExecutionTime 实际执行时间
     * @return 影响行数
     */
    int updateExecutionStatus(@Param("recordId") Long recordId,
                              @Param("executionStatus") String executionStatus,
                              @Param("actualExecutionTime") LocalDateTime actualExecutionTime);

    /**
     * 统计治疗记录数量
     *
     * @param merchantId 商家 ID
     * @param executionStatus 执行状态
     * @return 数量
     */
    int countByExecutionStatus(@Param("merchantId") Long merchantId,
                               @Param("executionStatus") String executionStatus);

    /**
     * 查询待执行的治疗记录
     *
     * @param merchantId 商家 ID
     * @param plannedExecutionTime 计划执行时间
     * @return 治疗记录列表
     */
    List<HisTreatmentRecord> selectPendingRecords(@Param("merchantId") Long merchantId,
                                                   @Param("plannedExecutionTime") LocalDateTime plannedExecutionTime);
}
