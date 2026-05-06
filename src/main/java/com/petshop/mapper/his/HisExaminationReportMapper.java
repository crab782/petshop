package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.HisExaminationReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 检查检验报告 Mapper 接口
 */
public interface HisExaminationReportMapper extends BaseMapper<HisExaminationReport> {

    /**
     * 根据报告编号查询报告
     */
    HisExaminationReport selectByReportNo(@Param("reportNo") String reportNo);

    /**
     * 根据申请单 ID 查询报告
     */
    HisExaminationReport selectByApplicationId(@Param("applicationId") Long applicationId);

    /**
     * 根据宠物 ID 查询报告列表
     */
    List<HisExaminationReport> selectByPetId(@Param("petId") Long petId);

    /**
     * 根据商家 ID 和时间范围统计报告数量
     */
    int countByMerchantAndDateRange(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 根据检查项目类型统计报告数量
     */
    int countByItemType(
        @Param("merchantId") Long merchantId,
        @Param("itemType") String itemType,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 搜索检查报告（支持多条件）
     */
    List<HisExaminationReport> searchExaminationReports(
        @Param("merchantId") Long merchantId,
        @Param("petName") String petName,
        @Param("ownerName") String ownerName,
        @Param("itemName") String itemName,
        @Param("resultStatus") String resultStatus,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 获取待审核报告列表
     */
    List<HisExaminationReport> selectPendingReview(
        @Param("merchantId") Long merchantId
    );

    /**
     * 获取危急值报告列表
     */
    List<HisExaminationReport> selectCriticalReports(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 批量更新报告状态
     */
    int batchUpdateStatus(
        @Param("ids") List<Long> ids,
        @Param("reportStatus") String reportStatus,
        @Param("updateTime") LocalDateTime updateTime
    );

    /**
     * 根据商家 ID 和宠物 ID 查询最新报告
     */
    HisExaminationReport selectLatestByPetId(
        @Param("petId") Long petId,
        @Param("merchantId") Long merchantId
    );
}
