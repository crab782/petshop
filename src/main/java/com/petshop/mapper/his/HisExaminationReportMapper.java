package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.HisExaminationReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 检查检验报告 Mapper 接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Mapper
public interface HisExaminationReportMapper extends BaseMapper<HisExaminationReport> {

    /**
     * 根据宠物 ID 查询报告列表
     */
    List<HisExaminationReport> selectByPetId(@Param("petId") Long petId);

    /**
     * 根据申请单 ID 查询报告列表
     */
    List<HisExaminationReport> selectByApplicationId(@Param("applicationId") Long applicationId);
}
