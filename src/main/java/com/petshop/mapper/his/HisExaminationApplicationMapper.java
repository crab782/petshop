package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisExaminationApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 检查申请 Mapper 接口
 */
@Mapper
public interface HisExaminationApplicationMapper extends BaseMapper<HisExaminationApplication> {

    /**
     * 根据病历 ID 查询检查申请列表
     */
    List<HisExaminationApplication> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);
}
