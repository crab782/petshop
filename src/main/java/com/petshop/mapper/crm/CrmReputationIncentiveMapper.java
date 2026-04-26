package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmReputationIncentive;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDateTime;
import java.util.List;

@Mapper
public interface CrmReputationIncentiveMapper extends BaseMapper<CrmReputationIncentive> {

    @Select("SELECT * FROM crm_reputation_incentive WHERE status = 'active' AND start_date <= NOW() AND end_date >= NOW()")
    List<CrmReputationIncentive> selectActiveIncentives();

    @Select("SELECT * FROM crm_reputation_incentive WHERE id = #{id}")
    CrmReputationIncentive selectByIdWithDetails(@Param("id") Integer id);

    List<CrmReputationIncentive> selectPageList(@Param("type") String type,
                                                 @Param("status") String status,
                                                 @Param("keyword") String keyword);

    @Select("SELECT * FROM crm_reputation_incentive WHERE type = #{type} AND status = 'active'")
    List<CrmReputationIncentive> selectByType(@Param("type") String type);

    @Select("SELECT COUNT(*) FROM crm_reputation_incentive WHERE status = 'active'")
    int countActiveIncentives();

    @Select("SELECT COUNT(*) FROM crm_reputation_incentive WHERE status = 'inactive'")
    int countInactiveIncentives();

    int updateUsedCount(@Param("id") Integer id,
                        @Param("usedDailyCount") Integer usedDailyCount,
                        @Param("usedTotalCount") Integer usedTotalCount);

    int resetDailyCount(@Param("date") String date);

    @Select("SELECT * FROM crm_reputation_incentive WHERE applicable_merchants LIKE CONCAT('%', #{merchantId}, '%') AND status = 'active'")
    List<CrmReputationIncentive> selectByMerchantId(@Param("merchantId") Integer merchantId);
}
