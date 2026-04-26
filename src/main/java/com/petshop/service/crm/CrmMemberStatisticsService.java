package com.petshop.service.crm;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberStatistics;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;


public interface CrmMemberStatisticsService {
    
    CrmMemberStatistics getStatisticsByDate(LocalDate date);
    
    List<CrmMemberStatistics> getStatisticsByDateRange(LocalDate startDate, LocalDate endDate);
    
    CrmMemberStatistics createStatistics(CrmMemberStatistics statistics);
    
    CrmMemberStatistics updateStatistics(Integer id, CrmMemberStatistics statistics);
    
    void deleteStatistics(Integer id);
    
    Map<String, Object> getOverview();
    
    Map<String, Object> getRenewalAnalysis();
    
    Map<String, Object> getLevelDistribution();
    
    Map<String, Object> getTrendAnalysis(LocalDate startDate, LocalDate endDate);
    
    CrmMemberStatistics generateDailyStatistics(LocalDate date);
    
    void generateAllStatistics();
    
    Page<CrmMemberStatistics> getStatisticsPage(int page, int size, LocalDate startDate, LocalDate endDate);
}
