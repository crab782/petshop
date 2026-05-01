package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.HisExaminationResult;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * HIS 检查检验结果 Mapper 接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Mapper
public interface HisExaminationResultMapper extends BaseMapper<HisExaminationResult> {

    @Select("SELECT * FROM his_examination_result WHERE application_id = #{applicationId} ORDER BY created_at DESC")
    List<HisExaminationResult> selectByApplicationId(Long applicationId);

    @Select("SELECT * FROM his_examination_result WHERE reviewer_id = #{merchantId} AND review_status = 'PENDING' ORDER BY created_at DESC")
    List<HisExaminationResult> selectPendingReview(@Param("merchantId") Long merchantId);

    @Select("<script>" +
            "SELECT COUNT(*) FROM his_examination_result " +
            "WHERE is_critical = 1 " +
            "<if test='startDate != null and startDate != \"\"'> AND DATE(created_at) &gt;= #{startDate}</if>" +
            "<if test='endDate != null and endDate != \"\"'> AND DATE(created_at) &lt;= #{endDate}</if>" +
            "</script>")
    Integer countCriticalValues(@Param("startDate") String startDate, @Param("endDate") String endDate);
}
