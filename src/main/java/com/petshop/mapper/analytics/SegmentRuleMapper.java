package com.petshop.mapper.analytics;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.analytics.SegmentRule;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface SegmentRuleMapper extends BaseMapper<SegmentRule> {

    @Select("SELECT * FROM segment_rule WHERE segment_id = #{segmentId} AND status = 'active' ORDER BY priority ASC")
    List<SegmentRule> selectBySegmentId(@Param("segmentId") Integer segmentId);

    @Select("SELECT * FROM segment_rule WHERE segment_id = #{segmentId} AND parent_rule_id IS NULL AND status = 'active' ORDER BY priority ASC")
    List<SegmentRule> selectRootRulesBySegmentId(@Param("segmentId") Integer segmentId);

    @Select("SELECT * FROM segment_rule WHERE parent_rule_id = #{parentRuleId} ORDER BY priority ASC")
    List<SegmentRule> selectByParentRuleId(@Param("parentRuleId") Integer parentRuleId);

    @Select("SELECT COUNT(*) FROM segment_rule WHERE segment_id = #{segmentId} AND status = 'active'")
    Long countBySegmentId(@Param("segmentId") Integer segmentId);

    @Select("SELECT DISTINCT rule_type FROM segment_rule WHERE segment_id = #{segmentId} AND status = 'active'")
    List<String> selectDistinctRuleTypes(@Param("segmentId") Integer segmentId);
}
