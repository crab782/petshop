package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.HisExaminationReport;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * HIS 检查检验报告 Mapper 接口
 *
 * @author Petshop
 * @since 2026-04-26
 */
@Mapper
public interface HisExaminationReportMapper extends BaseMapper<HisExaminationReport> {

    @Select("SELECT * FROM his_examination_report WHERE pet_id = #{petId} ORDER BY created_at DESC")
    List<HisExaminationReport> selectByPetId(Long petId);
}
