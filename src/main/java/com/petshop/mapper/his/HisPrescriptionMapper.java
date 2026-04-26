package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisPrescription;
import com.petshop.entity.his.HisPrescriptionItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 处方 Mapper 接口
 */
@Mapper
public interface HisPrescriptionMapper extends BaseMapper<HisPrescription> {

    /**
     * 根据病历 ID 查询处方列表
     */
    List<HisPrescription> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 根据处方编号查询处方
     */
    HisPrescription selectByPrescriptionNumber(@Param("prescriptionNumber") String prescriptionNumber);

    /**
     * 获取待审核处方列表
     */
    List<HisPrescription> selectPendingReview(@Param("merchantId") Long merchantId);
}
