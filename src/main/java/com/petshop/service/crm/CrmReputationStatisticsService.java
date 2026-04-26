package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.crm.ReputationOverviewDTO;
import com.petshop.entity.crm.CrmReputationStatistics;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

public interface CrmReputationStatisticsService {

    ReputationOverviewDTO getOverview();

    List<Map<String, Object>> getTrends(LocalDate startDate, LocalDate endDate, String dimension);

    Map<String, Object> getDistribution();

    List<Map<String, Object>> getSuggestions();

    Page<CrmReputationStatistics> getStatisticsPage(Integer page, Integer size, Integer merchantId,
                                                     LocalDate startDate, LocalDate endDate);

    CrmReputationStatistics getStatisticsById(Integer id);

    CrmReputationStatistics getStatisticsByMerchantIdAndDate(Integer merchantId, LocalDate date);

    void calculateDailyStatistics(Integer merchantId, LocalDate date);

    void calculateAllStatistics();

    List<CrmReputationStatistics> getRecentStatistics(Integer merchantId, int days);

    List<Map<String, Object>> getMerchantRanking(int limit);
}
