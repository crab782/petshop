package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.crm.ReputationOverviewDTO;
import com.petshop.dto.crm.SuggestionDTO;
import com.petshop.entity.crm.CrmReputationStatistics;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmReputationStatisticsMapper;
import com.petshop.service.crm.CrmReputationStatisticsService;
import jakarta.annotation.Resource;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Slf4j
@Service
public class CrmReputationStatisticsServiceImpl implements CrmReputationStatisticsService {

    @Resource
    private CrmReputationStatisticsMapper crmReputationStatisticsMapper;

    @Override
    public ReputationOverviewDTO getOverview() {
        ReputationOverviewDTO overview = new ReputationOverviewDTO();
        
        LocalDate today = LocalDate.now();
        Integer totalReviews = crmReputationStatisticsMapper.sumTotalReviews(today);
        Double avgRating = crmReputationStatisticsMapper.avgRating(today);
        Double avgPositiveRate = crmReputationStatisticsMapper.avgPositiveRate(today);

        overview.setTotalReviews(totalReviews != null ? totalReviews : 0);
        overview.setAverageRating(avgRating != null ? avgRating : 0.0);
        overview.setPositiveRate(avgPositiveRate != null ? BigDecimal.valueOf(avgPositiveRate) : BigDecimal.ZERO);
        
        Map<String, Integer> distribution = new HashMap<>();
        overview.setRatingDistribution(distribution);
        
        List<SuggestionDTO> suggestions = new ArrayList<>();
        overview.setSuggestions(suggestions);

        return overview;
    }

    @Override
    public List<Map<String, Object>> getTrends(LocalDate startDate, LocalDate endDate, String dimension) {
        if (startDate == null) {
            startDate = LocalDate.now().minusMonths(1);
        }
        if (endDate == null) {
            endDate = LocalDate.now();
        }

        List<CrmReputationStatistics> statisticsList = crmReputationStatisticsMapper.selectDateRange(startDate, endDate);
        
        List<Map<String, Object>> trends = new ArrayList<>();
        for (CrmReputationStatistics stat : statisticsList) {
            Map<String, Object> data = new HashMap<>();
            data.put("date", stat.getStatDate());
            data.put("totalReviews", stat.getTotalReviews());
            data.put("averageRating", stat.getAverageRating());
            data.put("positiveRate", stat.getPositiveRate());
            data.put("positiveReviews", stat.getPositiveReviews());
            data.put("negativeReviews", stat.getNegativeReviews());
            trends.add(data);
        }

        return trends;
    }

    @Override
    public Map<String, Object> getDistribution() {
        Map<String, Object> distribution = new HashMap<>();
        
        List<Map<String, Object>> ratingDist = crmReputationStatisticsMapper.getRatingDistribution();
        distribution.put("ratingDistribution", ratingDist);
        
        List<Map<String, Object>> merchantRanking = crmReputationStatisticsMapper.getMerchantRanking(10);
        distribution.put("merchantRanking", merchantRanking);

        return distribution;
    }

    @Override
    public List<Map<String, Object>> getSuggestions() {
        List<Map<String, Object>> suggestions = new ArrayList<>();
        
        Map<String, Object> suggestion1 = new HashMap<>();
        suggestion1.put("type", "service");
        suggestion1.put("title", "提升服务质量");
        suggestion1.put("description", "部分商家评分较低，建议加强服务培训");
        suggestion1.put("priority", "high");
        suggestion1.put("impactScore", 85);
        suggestions.add(suggestion1);

        Map<String, Object> suggestion2 = new HashMap<>();
        suggestion2.put("type", "response");
        suggestion2.put("title", "提高回复率");
        suggestion2.put("description", "部分评价未及时回复，建议提高商家回复率");
        suggestion2.put("priority", "medium");
        suggestion2.put("impactScore", 70);
        suggestions.add(suggestion2);

        return suggestions;
    }

    @Override
    public Page<CrmReputationStatistics> getStatisticsPage(Integer page, Integer size, Integer merchantId,
                                                            LocalDate startDate, LocalDate endDate) {
        Page<CrmReputationStatistics> pageParam = new Page<>(page, size);
        List<CrmReputationStatistics> list = crmReputationStatisticsMapper.selectPageList(merchantId, startDate, endDate);
        
        Page<CrmReputationStatistics> resultPage = new Page<>(page, size);
        resultPage.setRecords(list);
        if (!list.isEmpty()) {
            resultPage.setTotal(list.size());
        }
        return resultPage;
    }

    @Override
    public CrmReputationStatistics getStatisticsById(Integer id) {
        CrmReputationStatistics statistics = crmReputationStatisticsMapper.selectById(id);
        if (statistics == null) {
            throw new ResourceNotFoundException("统计数据不存在");
        }
        return statistics;
    }

    @Override
    public CrmReputationStatistics getStatisticsByMerchantIdAndDate(Integer merchantId, LocalDate date) {
        return crmReputationStatisticsMapper.selectByMerchantIdAndDate(merchantId, date);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void calculateDailyStatistics(Integer merchantId, LocalDate date) {
        CrmReputationStatistics statistics = crmReputationStatisticsMapper.selectByMerchantIdAndDate(merchantId, date);
        
        if (statistics == null) {
            statistics = new CrmReputationStatistics();
            statistics.setMerchantId(merchantId);
            statistics.setStatDate(date);
        }

        crmReputationStatisticsMapper.insertOrUpdate(statistics);
        log.info("计算每日口碑统计成功，商家 ID: {}, 日期：{}", merchantId, date);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void calculateAllStatistics() {
        log.info("开始计算所有口碑统计数据");
    }

    @Override
    public List<CrmReputationStatistics> getRecentStatistics(Integer merchantId, int days) {
        return crmReputationStatisticsMapper.selectRecentDays(merchantId, days);
    }

    @Override
    public List<Map<String, Object>> getMerchantRanking(int limit) {
        return crmReputationStatisticsMapper.getMerchantRanking(limit);
    }
}
