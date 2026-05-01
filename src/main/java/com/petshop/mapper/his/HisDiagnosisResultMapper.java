package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisDiagnosisResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 诊断结果 Mapper 接口
 */
@Mapper
public interface HisDiagnosisResultMapper extends BaseMapper<HisDiagnosisResult> {

    /**
     * 根据病历 ID 查询诊断结果列表
     */
    List<HisDiagnosisResult> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);
}
