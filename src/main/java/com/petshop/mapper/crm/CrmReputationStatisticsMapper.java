package com.petshop.mapper.crm;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.crm.CrmReputationStatistics;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Mapper
public interface CrmReputationStatisticsMapper extends BaseMapper<CrmReputationStatistics> {

    @Select("SELECT * FROM crm_reputation_statistics WHERE merchant_id = #{merchantId} AND stat_date = #{statDate}")
    CrmReputationStatistics selectByMerchantIdAndDate(@Param("merchantId") Integer merchantId,
                                                       @Param("statDate") LocalDate statDate);

    @Select("SELECT * FROM crm_reputation_statistics WHERE merchant_id = #{merchantId} ORDER BY stat_date DESC LIMIT #{days}")
    List<CrmReputationStatistics> selectRecentDays(@Param("merchantId") Integer merchantId,
                                                    @Param("days") int days);

    @Select("SELECT * FROM crm_reputation_statistics WHERE stat_date BETWEEN #{startDate} AND #{endDate} ORDER BY stat_date ASC")
    List<CrmReputationStatistics> selectDateRange(@Param("startDate") LocalDate startDate,
                                                   @Param("endDate") LocalDate endDate);

    List<CrmReputationStatistics> selectPageList(@Param("merchantId") Integer merchantId,
                                                  @Param("startDate") LocalDate startDate,
                                                  @Param("endDate") LocalDate endDate);

    @Select("SELECT COUNT(DISTINCT merchant_id) FROM crm_reputation_statistics")
    int countMerchants();

    @Select("SELECT SUM(total_reviews) FROM crm_reputation_statistics WHERE stat_date = #{date}")
    Integer sumTotalReviews(@Param("date") LocalDate date);

    @Select("SELECT AVG(average_rating) FROM crm_reputation_statistics WHERE stat_date = #{date}")
    Double avgRating(@Param("date") LocalDate date);

    @Select("SELECT AVG(positive_rate) FROM crm_reputation_statistics WHERE stat_date = #{date}")
    Double avgPositiveRate(@Param("date") LocalDate date);

    int insertOrUpdate(CrmReputationStatistics statistics);

    List<Map<String, Object>> getMerchantRanking(@Param("limit") int limit);

    List<Map<String, Object>> getTrendAnalysis(@Param("merchantId") Integer merchantId,
                                                @Param("startDate") LocalDate startDate,
                                                @Param("endDate") LocalDate endDate,
                                                @Param("dimension") String dimension);

    @Select("SELECT rating, COUNT(*) as count FROM product_review GROUP BY rating ORDER BY rating")
    List<Map<String, Object>> getRatingDistribution();
}
