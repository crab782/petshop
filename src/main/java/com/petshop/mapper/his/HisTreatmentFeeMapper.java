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
}
