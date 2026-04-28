package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisTreatmentFee;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 费用明细 Mapper 接口
 */
@Mapper
public interface HisTreatmentFeeMapper extends BaseMapper<HisTreatmentFee> {

    /**
     * 根据病历 ID 查询费用列表
     */
    List<HisTreatmentFee> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 统计某段时间内的总收入
     */
    BigDecimal sumTotalAmountByDateRange(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 按费用类型统计收入
     */
    List<HisTreatmentFee> groupByFeeType(@Param("merchantId") Long merchantId);

    /**
     * 根据治疗方案 ID 查询费用明细列表
     */
    List<HisTreatmentFee> selectByTreatmentPlanId(@Param("treatmentPlanId") Long treatmentPlanId);

    /**
     * 根据处方 ID 查询费用明细列表
     */
    List<HisTreatmentFee> selectByPrescriptionId(@Param("prescriptionId") Long prescriptionId);

    /**
     * 查询未支付的费用明细
     */
    List<HisTreatmentFee> selectUnpaidFees(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 更新支付状态
     */
    int updatePaymentStatus(
        @Param("feeId") Long feeId,
        @Param("paymentStatus") String paymentStatus,
        @Param("paymentTime") LocalDateTime paymentTime,
        @Param("paymentMethod") String paymentMethod
    );

    /**
     * 统计总费用
     */
    BigDecimal sumTotalAmount(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 统计已支付金额
     */
    BigDecimal sumPaidAmount(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 按费用类型统计
     */
    List<java.util.Map<String, Object>> groupByFeeTypeByMedicalRecord(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 查询费用汇总信息
     */
    java.util.Map<String, Object> selectFeeSummary(@Param("medicalRecordId") Long medicalRecordId);
}
