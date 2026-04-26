package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisExaminationResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 检查结果 Mapper 接口
 */
@Mapper
public interface HisExaminationResultMapper extends BaseMapper<HisExaminationResult> {

    /**
     * 根据申请 ID 查询检查结果
     */
    HisExaminationResult selectByApplicationId(@Param("applicationId") Long applicationId);

    /**
     * 根据病历 ID 查询检查结果列表
     */
    List<HisExaminationResult> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);
}
