package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmMemberStatistics;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;

@Mapper
public interface CrmMemberStatisticsMapper extends BaseMapper<CrmMemberStatistics> {
    
    @Select("SELECT * FROM `crm_member_statistics` WHERE stat_date = #{statDate} LIMIT 1")
    CrmMemberStatistics selectByDate(@Param("statDate") LocalDate statDate);
    
    @Select("SELECT * FROM `crm_member_statistics` WHERE stat_date BETWEEN #{startDate} AND #{endDate} ORDER BY stat_date DESC")
    List<CrmMemberStatistics> selectByDateRange(@Param("startDate") LocalDate startDate, 
                                                 @Param("endDate") LocalDate endDate);
    
    @Select("SELECT * FROM `crm_member_statistics` ORDER BY stat_date DESC LIMIT #{limit}")
    List<CrmMemberStatistics> selectRecent(@Param("limit") Integer limit);
}
