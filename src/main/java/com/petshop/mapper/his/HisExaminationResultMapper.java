package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisExaminationResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.time.LocalDateTime;
import java.util.List;

/**
 * HIS 检查结果 Mapper 接口
 */
@Mapper
public interface HisExaminationResultMapper extends BaseMapper<HisExaminationResult> {

    /**
     * 根据申请单 ID 查询检查结果
     */
    HisExaminationResult selectByApplicationId(@Param("applicationId") Long applicationId);

    /**
     * 根据宠物 ID 查询检查结果列表
     */
    List<HisExaminationResult> selectByPetId(@Param("petId") Long petId);

    /**
     * 根据商家 ID 和时间范围统计检查结果数量
     */
    int countByMerchantAndDateRange(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 根据检查项目类型统计结果数量
     */
    int countByItemType(
        @Param("merchantId") Long merchantId,
        @Param("itemType") String itemType,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 搜索检查结果（支持多条件）
     */
    List<HisExaminationResult> searchExaminationResults(
        @Param("merchantId") Long merchantId,
        @Param("petName") String petName,
        @Param("ownerName") String ownerName,
        @Param("itemName") String itemName,
        @Param("resultStatus") String resultStatus,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 获取待审核检查结果列表
     */
    List<HisExaminationResult> selectPendingReview(@Param("merchantId") Long merchantId);

    /**
     * 获取危急值检查结果列表
     */
    List<HisExaminationResult> selectCriticalResults(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );

    /**
     * 根据商家 ID 和宠物 ID 查询最新检查结果
     */
    HisExaminationResult selectLatestByPetId(
        @Param("petId") Long petId,
        @Param("merchantId") Long merchantId
    );

    /**
     * 批量更新审核状态
     */
    int batchUpdateReviewStatus(
        @Param("ids") List<Long> ids,
        @Param("reviewStatus") String reviewStatus,
        @Param("reviewTime") LocalDateTime reviewTime
    );

    /**
     * 统计异常结果数量
     */
    int countAbnormalResults(
        @Param("merchantId") Long merchantId,
        @Param("startTime") LocalDateTime startTime,
        @Param("endTime") LocalDateTime endTime
    );
}
