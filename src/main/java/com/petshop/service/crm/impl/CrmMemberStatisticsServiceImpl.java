package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.crm.CrmMemberStatistics;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.crm.CrmMemberStatisticsMapper;
import com.petshop.service.crm.CrmMemberStatisticsService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;

@Service
public class CrmMemberStatisticsServiceImpl implements CrmMemberStatisticsService {

    @Resource
    private CrmMemberStatisticsMapper crmMemberStatisticsMapper;

    @Override
    public CrmMemberStatistics getStatisticsByDate(LocalDate date) {
        return crmMemberStatisticsMapper.selectByDate(date);
    }

    @Override
    public List<CrmMemberStatistics> getStatisticsByDateRange(LocalDate startDate, LocalDate endDate) {
        return crmMemberStatisticsMapper.selectByDateRange(startDate, endDate);
    }

    @Override
    public CrmMemberStatistics createStatistics(CrmMemberStatistics statistics) {
        if (statistics.getStatDate() == null) {
            throw new BadRequestException("统计日期不能为空");
        }
        
        CrmMemberStatistics exists = crmMemberStatisticsMapper.selectByDate(statistics.getStatDate());
        if (exists != null) {
            throw new BadRequestException("该日期的统计数据已存在");
        }
        
        initDefaultValues(statistics);
        statistics.setCreatedAt(LocalDateTime.now());
        statistics.setUpdatedAt(LocalDateTime.now());
        
        crmMemberStatisticsMapper.insert(statistics);
        return statistics;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberStatistics updateStatistics(Integer id, CrmMemberStatistics statistics) {
        CrmMemberStatistics exists = crmMemberStatisticsMapper.selectById(id);
        if (exists == null) {
            throw new ResourceNotFoundException("统计数据不存在");
        }
        
        if (statistics.getTotalMembers() != null) {
            exists.setTotalMembers(statistics.getTotalMembers());
        }
        if (statistics.getActiveMembers() != null) {
            exists.setActiveMembers(statistics.getActiveMembers());
        }
        if (statistics.getNewMembers() != null) {
            exists.setNewMembers(statistics.getNewMembers());
        }
        if (statistics.getExpiredMembers() != null) {
            exists.setExpiredMembers(statistics.getExpiredMembers());
        }
        if (statistics.getRenewalMembers() != null) {
            exists.setRenewalMembers(statistics.getRenewalMembers());
        }
        if (statistics.getTotalConsumption() != null) {
            exists.setTotalConsumption(statistics.getTotalConsumption());
        }
        if (statistics.getAvgConsumption() != null) {
            exists.setAvgConsumption(statistics.getAvgConsumption());
        }
        if (statistics.getLevel1Count() != null) {
            exists.setLevel1Count(statistics.getLevel1Count());
        }
        if (statistics.getLevel2Count() != null) {
            exists.setLevel2Count(statistics.getLevel2Count());
        }
        if (statistics.getLevel3Count() != null) {
            exists.setLevel3Count(statistics.getLevel3Count());
        }
        if (statistics.getLevel4Count() != null) {
            exists.setLevel4Count(statistics.getLevel4Count());
        }
        if (statistics.getLevel5Count() != null) {
            exists.setLevel5Count(statistics.getLevel5Count());
        }
        if (statistics.getTotalPointsIssued() != null) {
            exists.setTotalPointsIssued(statistics.getTotalPointsIssued());
        }
        if (statistics.getTotalPointsUsed() != null) {
            exists.setTotalPointsUsed(statistics.getTotalPointsUsed());
        }
        if (statistics.getMemberRate() != null) {
            exists.setMemberRate(statistics.getMemberRate());
        }
        if (statistics.getRenewalRate() != null) {
            exists.setRenewalRate(statistics.getRenewalRate());
        }
        
        exists.setUpdatedAt(LocalDateTime.now());
        
        crmMemberStatisticsMapper.updateById(exists);
        return exists;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteStatistics(Integer id) {
        CrmMemberStatistics exists = crmMemberStatisticsMapper.selectById(id);
        if (exists == null) {
            throw new ResourceNotFoundException("统计数据不存在");
        }
        crmMemberStatisticsMapper.deleteById(id);
    }

    @Override
    public Map<String, Object> getOverview() {
        Map<String, Object> result = new HashMap<>();
        
        LocalDate today = LocalDate.now();
        LocalDate lastMonthStart = today.minusMonths(1).withDayOfMonth(1);
        LocalDate lastMonthEnd = today.minusMonths(1).withDayOfMonth(today.minusMonths(1).lengthOfMonth());
        
        List<CrmMemberStatistics> recentStats = crmMemberStatisticsMapper.selectRecent(30);
        
        if (!recentStats.isEmpty()) {
            CrmMemberStatistics latest = recentStats.get(0);
            result.put("totalMembers", latest.getTotalMembers() != null ? latest.getTotalMembers() : 0);
            result.put("activeMembers", latest.getActiveMembers() != null ? latest.getActiveMembers() : 0);
            result.put("newMembersToday", latest.getNewMembers() != null ? latest.getNewMembers() : 0);
            result.put("totalConsumption", latest.getTotalConsumption() != null ? latest.getTotalConsumption() : BigDecimal.ZERO);
            result.put("avgConsumption", latest.getAvgConsumption() != null ? latest.getAvgConsumption() : BigDecimal.ZERO);
            result.put("memberRate", latest.getMemberRate() != null ? latest.getMemberRate() : BigDecimal.ZERO);
        } else {
            result.put("totalMembers", 0);
            result.put("activeMembers", 0);
            result.put("newMembersToday", 0);
            result.put("totalConsumption", BigDecimal.ZERO);
            result.put("avgConsumption", BigDecimal.ZERO);
            result.put("memberRate", BigDecimal.ZERO);
        }
        
        long monthNewMembers = recentStats.stream()
                .filter(s -> s.getStatDate() != null && 
                        !s.getStatDate().isBefore(lastMonthStart) && 
                        !s.getStatDate().isAfter(lastMonthEnd))
                .mapToInt(s -> s.getNewMembers() != null ? s.getNewMembers() : 0)
                .sum();
        result.put("monthNewMembers", monthNewMembers);
        
        return result;
    }

    @Override
    public Map<String, Object> getRenewalAnalysis() {
        Map<String, Object> result = new HashMap<>();
        
        List<CrmMemberStatistics> recentStats = crmMemberStatisticsMapper.selectRecent(30);
        
        int totalRenewal = 0;
        int totalExpired = 0;
        
        for (CrmMemberStatistics stat : recentStats) {
            if (stat.getRenewalMembers() != null) {
                totalRenewal += stat.getRenewalMembers();
            }
            if (stat.getExpiredMembers() != null) {
                totalExpired += stat.getExpiredMembers();
            }
        }
        
        BigDecimal renewalRate = totalExpired > 0 ? 
                new BigDecimal(totalRenewal).divide(new BigDecimal(totalExpired), 4, BigDecimal.ROUND_HALF_UP)
                        .multiply(new BigDecimal("100")) : BigDecimal.ZERO;
        
        result.put("totalRenewal", totalRenewal);
        result.put("totalExpired", totalExpired);
        result.put("renewalRate", renewalRate.setScale(2, BigDecimal.ROUND_HALF_UP));
        
        List<Map<String, Object>> trend = new ArrayList<>();
        for (CrmMemberStatistics stat : recentStats) {
            Map<String, Object> item = new HashMap<>();
            item.put("date", stat.getStatDate());
            item.put("renewalMembers", stat.getRenewalMembers() != null ? stat.getRenewalMembers() : 0);
            item.put("expiredMembers", stat.getExpiredMembers() != null ? stat.getExpiredMembers() : 0);
            trend.add(item);
        }
        
        result.put("trend", trend);
        
        return result;
    }

    @Override
    public Map<String, Object> getLevelDistribution() {
        Map<String, Object> result = new HashMap<>();
        
        List<CrmMemberStatistics> recentStats = crmMemberStatisticsMapper.selectRecent(1);
        
        if (!recentStats.isEmpty()) {
            CrmMemberStatistics latest = recentStats.get(0);
            
            Map<String, Integer> distribution = new LinkedHashMap<>();
            distribution.put("Level 1", latest.getLevel1Count() != null ? latest.getLevel1Count() : 0);
            distribution.put("Level 2", latest.getLevel2Count() != null ? latest.getLevel2Count() : 0);
            distribution.put("Level 3", latest.getLevel3Count() != null ? latest.getLevel3Count() : 0);
            distribution.put("Level 4", latest.getLevel4Count() != null ? latest.getLevel4Count() : 0);
            distribution.put("Level 5", latest.getLevel5Count() != null ? latest.getLevel5Count() : 0);
            
            result.put("distribution", distribution);
            
            int total = distribution.values().stream().mapToInt(Integer::intValue).sum();
            
            Map<String, BigDecimal> percentages = new LinkedHashMap<>();
            for (Map.Entry<String, Integer> entry : distribution.entrySet()) {
                BigDecimal percentage = total > 0 ? 
                        new BigDecimal(entry.getValue()).divide(new BigDecimal(total), 4, BigDecimal.ROUND_HALF_UP)
                                .multiply(new BigDecimal("100")) : BigDecimal.ZERO;
                percentages.put(entry.getKey(), percentage.setScale(2, BigDecimal.ROUND_HALF_UP));
            }
            
            result.put("percentages", percentages);
        } else {
            result.put("distribution", new HashMap<>());
            result.put("percentages", new HashMap<>());
        }
        
        return result;
    }

    @Override
    public Map<String, Object> getTrendAnalysis(LocalDate startDate, LocalDate endDate) {
        List<CrmMemberStatistics> stats = crmMemberStatisticsMapper.selectByDateRange(startDate, endDate);
        
        Map<String, Object> result = new HashMap<>();
        
        List<Map<String, Object>> memberTrend = new ArrayList<>();
        List<Map<String, Object>> consumptionTrend = new ArrayList<>();
        
        for (CrmMemberStatistics stat : stats) {
            Map<String, Object> memberItem = new HashMap<>();
            memberItem.put("date", stat.getStatDate());
            memberItem.put("totalMembers", stat.getTotalMembers());
            memberItem.put("newMembers", stat.getNewMembers());
            memberItem.put("activeMembers", stat.getActiveMembers());
            memberTrend.add(memberItem);
            
            Map<String, Object> consumptionItem = new HashMap<>();
            consumptionItem.put("date", stat.getStatDate());
            consumptionItem.put("totalConsumption", stat.getTotalConsumption());
            consumptionItem.put("avgConsumption", stat.getAvgConsumption());
            consumptionTrend.add(consumptionItem);
        }
        
        result.put("memberTrend", memberTrend);
        result.put("consumptionTrend", consumptionTrend);
        
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberStatistics generateDailyStatistics(LocalDate date) {
        CrmMemberStatistics exists = crmMemberStatisticsMapper.selectByDate(date);
        if (exists != null) {
            throw new BadRequestException("该日期的统计数据已存在");
        }
        
        CrmMemberStatistics statistics = new CrmMemberStatistics();
        statistics.setStatDate(date);
        
        initDefaultValues(statistics);
        
        statistics.setCreatedAt(LocalDateTime.now());
        statistics.setUpdatedAt(LocalDateTime.now());
        
        crmMemberStatisticsMapper.insert(statistics);
        return statistics;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void generateAllStatistics() {
        LocalDate today = LocalDate.now();
        LocalDate startDate = today.minusDays(365);
        
        for (LocalDate date = startDate; !date.isAfter(today); date = date.plusDays(1)) {
            try {
                generateDailyStatistics(date);
            } catch (BadRequestException e) {
                continue;
            }
        }
    }

    @Override
    public Page<CrmMemberStatistics> getStatisticsPage(int page, int size, LocalDate startDate, LocalDate endDate) {
        Page<CrmMemberStatistics> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmMemberStatistics> wrapper = new LambdaQueryWrapper<>();
        
        if (startDate != null && endDate != null) {
            wrapper.between(CrmMemberStatistics::getStatDate, startDate, endDate);
        }
        
        wrapper.orderByDesc(CrmMemberStatistics::getStatDate);
        
        return crmMemberStatisticsMapper.selectPage(pageParam, wrapper);
    }

    private void initDefaultValues(CrmMemberStatistics statistics) {
        if (statistics.getTotalMembers() == null) {
            statistics.setTotalMembers(0);
        }
        if (statistics.getActiveMembers() == null) {
            statistics.setActiveMembers(0);
        }
        if (statistics.getNewMembers() == null) {
            statistics.setNewMembers(0);
        }
        if (statistics.getExpiredMembers() == null) {
            statistics.setExpiredMembers(0);
        }
        if (statistics.getRenewalMembers() == null) {
            statistics.setRenewalMembers(0);
        }
        if (statistics.getTotalConsumption() == null) {
            statistics.setTotalConsumption(BigDecimal.ZERO);
        }
        if (statistics.getAvgConsumption() == null) {
            statistics.setAvgConsumption(BigDecimal.ZERO);
        }
        if (statistics.getLevel1Count() == null) {
            statistics.setLevel1Count(0);
        }
        if (statistics.getLevel2Count() == null) {
            statistics.setLevel2Count(0);
        }
        if (statistics.getLevel3Count() == null) {
            statistics.setLevel3Count(0);
        }
        if (statistics.getLevel4Count() == null) {
            statistics.setLevel4Count(0);
        }
        if (statistics.getLevel5Count() == null) {
            statistics.setLevel5Count(0);
        }
        if (statistics.getTotalPointsIssued() == null) {
            statistics.setTotalPointsIssued(0);
        }
        if (statistics.getTotalPointsUsed() == null) {
            statistics.setTotalPointsUsed(0);
        }
        if (statistics.getMemberRate() == null) {
            statistics.setMemberRate(BigDecimal.ZERO);
        }
        if (statistics.getRenewalRate() == null) {
            statistics.setRenewalRate(BigDecimal.ZERO);
        }
    }
}
