package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Distribution;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.util.List;

@Mapper
public interface DistributionMapper extends BaseMapper<Distribution> {
    
    @Select("SELECT * FROM `platform_distribution` WHERE user_id = #{userId}")
    Distribution selectByUserId(@Param("userId") Integer userId);

    @Select("SELECT * FROM `platform_distribution` WHERE distributor_code = #{distributorCode}")
    Distribution selectByDistributorCode(@Param("distributorCode") String distributorCode);

    @Select("SELECT * FROM `platform_distribution` WHERE parent_distributor_id = #{parentDistributorId}")
    List<Distribution> selectByParentDistributorId(@Param("parentDistributorId") Integer parentDistributorId);

    @Select("SELECT * FROM `platform_distribution` WHERE status = #{status}")
    List<Distribution> selectByStatus(@Param("status") String status);

    @Select("SELECT * FROM `platform_distribution` WHERE audit_status = #{auditStatus}")
    List<Distribution> selectByAuditStatus(@Param("auditStatus") String auditStatus);

    @Select("SELECT * FROM `platform_distribution` WHERE distributor_level = #{level}")
    List<Distribution> selectByLevel(@Param("level") Integer level);

    @Select("SELECT COUNT(*) FROM `platform_distribution` WHERE parent_distributor_id = #{parentDistributorId}")
    Integer countTeamMembers(@Param("parentDistributorId") Integer parentDistributorId);
}
