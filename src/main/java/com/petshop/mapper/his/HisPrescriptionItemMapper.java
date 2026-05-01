package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisPrescriptionItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 处方明细 Mapper 接口
 */
@Mapper
public interface HisPrescriptionItemMapper extends BaseMapper<HisPrescriptionItem> {

    /**
     * 根据处方 ID 查询明细列表
     */
    List<HisPrescriptionItem> selectByPrescriptionId(@Param("prescriptionId") Long prescriptionId);

    /**
     * 根据病历 ID 查询处方明细列表
     */
    List<HisPrescriptionItem> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 批量插入处方明细
     */
    int batchInsert(@Param("list") List<HisPrescriptionItem> items);
}
