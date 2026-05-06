package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisExaminationApplicationItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 检查申请项目明细 Mapper 接口
 */
@Mapper
public interface HisExaminationApplicationItemMapper extends BaseMapper<HisExaminationApplicationItem> {

    /**
     * 根据申请单 ID 查询项目明细列表
     */
    List<HisExaminationApplicationItem> selectByApplicationId(@Param("applicationId") Long applicationId);

    /**
     * 根据申请单 ID 批量更新执行状态
     */
    int batchUpdateExecutionStatus(
        @Param("applicationId") Long applicationId,
        @Param("executionStatus") String executionStatus
    );

    /**
     * 根据申请单 ID 和状态查询项目明细
     */
    List<HisExaminationApplicationItem> selectByApplicationIdAndStatus(
        @Param("applicationId") Long applicationId,
        @Param("executionStatus") String executionStatus
    );

    /**
     * 统计申请单中的项目数量
     */
    int countByApplicationId(@Param("applicationId") Long applicationId);

    /**
     * 根据执行科室 ID 查询待执行项目
     */
    List<HisExaminationApplicationItem> selectPendingByDepartmentId(@Param("departmentId") Long departmentId);

    /**
     * 批量删除申请单项目
     */
    int deleteByApplicationId(@Param("applicationId") Long applicationId);
}
