package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisMedicalRecord;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 病历 Mapper 接口
 */
@Mapper
public interface HisMedicalRecordMapper extends BaseMapper<HisMedicalRecord> {

    /**
     * 根据病历编号查询病历
     */
    HisMedicalRecord selectByRecordNumber(@Param("recordNumber") String recordNumber);

    /**
     * 根据宠物 ID 查询病历列表
     */
    List<HisMedicalRecord> selectByPetId(@Param("petId") Long petId);

    /**
     * 根据商家 ID 和时间范围统计病历数量
     */
    int countByMerchantAndDateRange(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 根据诊断编码查询病历列表（用于疾病统计）
     */
    List<HisMedicalRecord> selectByDiagnosisCode(
        @Param("merchantId") Long merchantId,
        @Param("diagnosisCode") String diagnosisCode
    );

    /**
     * 搜索病历（支持多条件）
     */
    List<HisMedicalRecord> searchMedicalRecords(
        @Param("merchantId") Long merchantId,
        @Param("keyword") String keyword,
        @Param("petName") String petName,
        @Param("ownerName") String ownerName,
        @Param("diagnosis") String diagnosis,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime,
        @Param("status") String status
    );

    /**
     * 批量归档病历
     */
    int batchArchive(@Param("ids") List<Long> ids, @Param("archivedAt") LocalDateTime archivedAt);

    /**
     * 获取待归档病历列表
     */
    List<HisMedicalRecord> selectPendingArchive(
        @Param("merchantId") Long merchantId,
        @Param("daysThreshold") Integer daysThreshold
    );
}
