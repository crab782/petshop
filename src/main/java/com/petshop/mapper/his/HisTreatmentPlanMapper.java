package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisTreatmentPlan;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 治疗方案 Mapper 接口
 */
@Mapper
public interface HisTreatmentPlanMapper extends BaseMapper<HisTreatmentPlan> {

    /**
     * 根据病历 ID 查询治疗方案列表
     *
     * @param medicalRecordId 病历 ID
     * @return 治疗方案列表
     */
    List<HisTreatmentPlan> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 根据执行状态查询治疗方案列表
     *
     * @param merchantId 商家 ID
     * @param executionStatus 执行状态
     * @return 治疗方案列表
     */
    List<HisTreatmentPlan> selectByExecutionStatus(@Param("merchantId") Long merchantId,
                                                    @Param("executionStatus") String executionStatus);

    /**
     * 更新治疗方案的执行状态
     *
     * @param planId 治疗方案 ID
     * @param executionStatus 执行状态
     * @return 影响行数
     */
    int updateExecutionStatus(@Param("planId") Long planId,
                              @Param("executionStatus") String executionStatus);

    /**
     * 统计治疗方案数量
     *
     * @param merchantId 商家 ID
     * @param executionStatus 执行状态
     * @return 数量
     */
    int countByExecutionStatus(@Param("merchantId") Long merchantId,
                               @Param("executionStatus") String executionStatus);
}
