package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisExaminationApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 检查申请 Mapper 接口
 */
@Mapper
public interface HisExaminationApplicationMapper extends BaseMapper<HisExaminationApplication> {

    /**
     * 根据申请单号查询申请
     */
    HisExaminationApplication selectByApplicationNo(@Param("applicationNo") String applicationNo);

    /**
     * 根据病历 ID 查询申请列表
     */
    List<HisExaminationApplication> selectByMedicalRecordId(@Param("medicalRecordId") Long medicalRecordId);

    /**
     * 根据宠物 ID 查询申请列表
     */
    List<HisExaminationApplication> selectByPetId(@Param("petId") Long petId);

    /**
     * 根据商家 ID 和时间范围统计申请数量
     */
    int countByMerchantAndDateRange(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 根据状态查询申请列表
     */
    List<HisExaminationApplication> selectByStatus(
        @Param("merchantId") Long merchantId,
        @Param("status") String status
    );

    /**
     * 搜索检查申请（支持多条件）
     */
    List<HisExaminationApplication> searchExaminationApplications(
        @Param("merchantId") Long merchantId,
        @Param("petName") String petName,
        @Param("ownerName") String ownerName,
        @Param("itemName") String itemName,
        @Param("status") String status,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 获取待检查申请列表
     */
    List<HisExaminationApplication> selectPendingExamination(@Param("merchantId") Long merchantId);

    /**
     * 获取危急值申请列表
     */
    List<HisExaminationApplication> selectCriticalApplications(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 根据商家 ID 和宠物 ID 查询最新申请
     */
    HisExaminationApplication selectLatestByPetId(
        @Param("petId") Long petId,
        @Param("merchantId") Long merchantId
    );

    /**
     * 批量更新申请状态
     */
    int batchUpdateStatus(
        @Param("ids") List<Long> ids,
        @Param("status") String status,
        @Param("updateTime") LocalDateTime updateTime
    );
}
