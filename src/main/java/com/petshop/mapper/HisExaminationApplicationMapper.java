package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.HisExaminationApplication;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * HIS 检查检验申请单 Mapper 接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Mapper
public interface HisExaminationApplicationMapper extends BaseMapper<HisExaminationApplication> {

    @Select("SELECT * FROM his_examination_application WHERE status = 'pending' ORDER BY created_at DESC")
    List<HisExaminationApplication> selectPendingApplications();

    @Select("SELECT * FROM his_examination_application WHERE id = #{applicationId}")
    HisExaminationApplication selectByApplicationId(Long applicationId);

    @Select("SELECT * FROM his_examination_application WHERE merchant_id = #{merchantId} AND application_status = 'PENDING' ORDER BY created_at DESC")
    List<HisExaminationApplication> selectPendingApplications(@Param("merchantId") Long merchantId);

    @Select("<script>" +
            "SELECT COUNT(*) FROM his_examination_application " +
            "WHERE 1=1 " +
            "<if test='merchantId != null'> AND merchant_id = #{merchantId}</if>" +
            "<if test='status != null and status != \"\"'> AND application_status = #{status}</if>" +
            "<if test='startDate != null and startDate != \"\"'> AND DATE(created_at) &gt;= #{startDate}</if>" +
            "<if test='endDate != null and endDate != \"\"'> AND DATE(created_at) &lt;= #{endDate}</if>" +
            "</script>")
    Integer countByStatus(@Param("merchantId") Long merchantId, @Param("status") String status, 
                          @Param("startDate") String startDate, @Param("endDate") String endDate);
}
