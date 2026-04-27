package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.MemberBenefit;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "会员权益 Mapper", description = "用于会员权益的管理和查询")
public interface MemberBenefitMapper extends BaseMapper<MemberBenefit> {

    @Select("SELECT COUNT(*) FROM marketing_member_benefit WHERE status = #{status} AND deleted = 0")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT * FROM marketing_member_benefit WHERE status = 'active' AND deleted = 0 ORDER BY sort_order ASC")
    List<MemberBenefit> selectActiveBenefits();

    @Select("SELECT * FROM marketing_member_benefit WHERE benefit_code = #{benefitCode} AND deleted = 0")
    MemberBenefit selectByBenefitCode(@Param("benefitCode") String benefitCode);

    @Select("SELECT * FROM marketing_member_benefit WHERE status = 'active' AND deleted = 0 AND FIND_IN_SET(#{levelId}, applicable_levels) > 0 ORDER BY sort_order ASC")
    List<MemberBenefit> selectByLevelId(@Param("levelId") Long levelId);

    @Select("SELECT * FROM marketing_member_benefit WHERE status = 'active' AND deleted = 0 AND auto_grant = 1 ORDER BY sort_order ASC")
    List<MemberBenefit> selectAutoGrantBenefits();

    @Select("SELECT benefit_type, COUNT(*) as count FROM marketing_member_benefit WHERE deleted = 0 GROUP BY benefit_type")
    List<Map<String, Object>> countGroupByType();

    @Select("SELECT status, COUNT(*) as count FROM marketing_member_benefit WHERE deleted = 0 GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();
}
