package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisMedicalRecordDetail;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 病历明细 Mapper 接口
 */
@Mapper
public interface HisMedicalRecordDetailMapper extends BaseMapper<HisMedicalRecordDetail> {

    /**
     * 根据病历 ID 查询明细列表
     *
     * @param medicalRecordId 病历 ID
     * @return 病历明细列表
     */
    List<HisMedicalRecordDetail> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 根据病历 ID 和明细类型查询明细列表
     *
     * @param medicalRecordId 病历 ID
     * @param detailType 明细类型
     * @return 病历明细列表
     */
    List<HisMedicalRecordDetail> selectByMedicalRecordIdAndType(
            @Param("medicalRecordId") Long medicalRecordId,
            @Param("detailType") String detailType);

    /**
     * 批量插入病历明细
     *
     * @param details 病历明细列表
     * @return 插入的行数
     */
    int batchInsert(@Param("details") List<HisMedicalRecordDetail> details);

    /**
     * 根据病历 ID 删除明细
     *
     * @param medicalRecordId 病历 ID
     * @return 删除的行数
     */
    int deleteByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);
}
