package com.petshop.mapper.marketing;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.marketing.MemberLevel;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;
import java.util.Map;

@Mapper
@Tag(name = "会员等级 Mapper", description = "用于会员等级的管理和查询")
public interface MemberLevelMapper extends BaseMapper<MemberLevel> {

    @Select("SELECT COUNT(*) FROM marketing_member_level WHERE status = #{status} AND deleted = 0")
    Long countByStatus(@Param("status") String status);

    @Select("SELECT * FROM marketing_member_level WHERE status = 'active' AND deleted = 0 ORDER BY level_rank ASC")
    List<MemberLevel> selectActiveLevels();

    @Select("SELECT * FROM marketing_member_level WHERE level_code = #{levelCode} AND deleted = 0")
    MemberLevel selectByLevelCode(@Param("levelCode") String levelCode);

    @Select("SELECT * FROM marketing_member_level WHERE status = 'active' AND deleted = 0 AND level_rank > #{currentRank} ORDER BY level_rank ASC LIMIT 1")
    MemberLevel selectNextLevel(@Param("currentRank") Integer currentRank);

    @Select("SELECT * FROM marketing_member_level WHERE status = 'active' AND deleted = 0 AND level_rank < #{currentRank} ORDER BY level_rank DESC LIMIT 1")
    MemberLevel selectPrevLevel(@Param("currentRank") Integer currentRank);

    @Select("SELECT status, COUNT(*) as count FROM marketing_member_level WHERE deleted = 0 GROUP BY status")
    List<Map<String, Object>> countGroupByStatus();

    @Select("SELECT upgrade_type, COUNT(*) as count FROM marketing_member_level WHERE deleted = 0 GROUP BY upgrade_type")
    List<Map<String, Object>> countGroupByUpgradeType();
}
