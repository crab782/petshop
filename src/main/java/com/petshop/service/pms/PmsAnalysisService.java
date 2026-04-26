package com.petshop.service.pms;

import com.petshop.dto.pms.*;
import com.petshop.entity.Appointment;
import com.petshop.entity.PetService;
import com.petshop.entity.Review;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.PetServiceMapper;
import com.petshop.mapper.ReviewMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.stream.Collectors;

@Service
public class PmsAnalysisService {
    @Autowired
    private AppointmentMapper appointmentMapper;
    
    @Autowired
    private PetServiceMapper petServiceMapper;
    
    @Autowired
    private ReviewMapper reviewMapper;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter WEEK_FORMATTER = DateTimeFormatter.ofPattern("yyyy-'W'ww");
    private static final DateTimeFormatter MONTH_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM");

    @Cacheable(value = "pms:analysis:overview", key = "#merchantId + ':' + #startDate + ':' + #endDate")
    public PmsAnalysisOverviewDTO getOverview(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        PmsAnalysisOverviewDTO dto = new PmsAnalysisOverviewDTO();
        
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        dto.setTotalServices(services.size());
        
        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        dto.setTotalAppointments(appointments.size());
        
        long pendingCount = appointments.stream().filter(a -> "pending".equals(a.getStatus())).count();
        long completedCount = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        
        dto.setPendingAppointments((int) pendingCount);
        dto.setCompletedAppointments((int) completedCount);
        
        BigDecimal totalRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTotalRevenue(totalRevenue);
        
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        List<Appointment> todayAppointments = getAppointmentsInDateRange(merchantId, todayStart, todayEnd);
        BigDecimal todayRev = todayAppointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        dto.setTodayRevenue(todayRev);
        
        Double avgRating = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        ).stream()
            .mapToInt(Review::getRating)
            .average()
            .orElse(0.0);
        dto.setAverageRating(Math.round(avgRating * 10) / 10.0);
        
        List<Review> reviews = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        );
        dto.setTotalReviews(reviews.size());
        
        dto.setActiveTechnicians(0);
        
        if (appointments.size() > 0) {
            dto.setAppointmentCompletionRate(Math.round((double) completedCount / appointments.size() * 100 * 10) / 10.0);
        } else {
            dto.setAppointmentCompletionRate(0.0);
        }
        
        return dto;
    }

    @Cacheable(value = "pms:analysis:service-volume", key = "#merchantId + ':' + #startDate + ':' + #endDate + ':' + #groupBy")
    public ServiceVolumeStatsDTO getServiceVolumeStats(Integer merchantId, LocalDate startDate, 
                                                       LocalDate endDate, String groupBy) {
        ServiceVolumeStatsDTO dto = new ServiceVolumeStatsDTO();
        
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        
        int totalVolume = appointments.size();
        int completedVolume = (int) appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        int cancelledVolume = (int) appointments.stream().filter(a -> "cancelled".equals(a.getStatus())).count();
        
        dto.setTotalVolume(totalVolume);
        dto.setCompletedVolume(completedVolume);
        dto.setCancelledVolume(cancelledVolume);
        dto.setCompletionRate(totalVolume > 0 ? Math.round((double) completedVolume / totalVolume * 100 * 10) / 10.0 : 0.0);
        
        if ("service".equals(groupBy) || groupBy == null) {
            dto.setServiceBreakdown(calculateServiceBreakdown(appointments));
        }
        
        if ("technician".equals(groupBy) || groupBy == null) {
            dto.setTechnicianBreakdown(calculateTechnicianBreakdown(appointments));
        }
        
        dto.setDailyVolume(calculateDailyVolume(appointments, "day"));
        dto.setWeeklyVolume(calculateDailyVolume(appointments, "week"));
        dto.setMonthlyVolume(calculateDailyVolume(appointments, "month"));
        
        return dto;
    }

    @Cacheable(value = "pms:analysis:revenue", key = "#merchantId + ':' + #startDate + ':' + #endDate")
    public RevenueAnalysisDTO getRevenueAnalysis(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        RevenueAnalysisDTO dto = new RevenueAnalysisDTO();
        
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        
        BigDecimal serviceRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        dto.setServiceRevenue(serviceRevenue);
        dto.setProductRevenue(BigDecimal.ZERO);
        dto.setTotalRevenue(serviceRevenue);
        
        long completedOrders = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        dto.setTotalOrders((int) completedOrders);
        dto.setAverageOrderValue(completedOrders > 0 ? 
            serviceRevenue.divide(BigDecimal.valueOf(completedOrders), 2, RoundingMode.HALF_UP) : BigDecimal.ZERO);
        
        dto.setServiceBreakdown(calculateServiceRevenueBreakdown(appointments));
        dto.setTechnicianBreakdown(calculateTechnicianRevenueBreakdown(appointments));
        dto.setDailyRevenue(calculateDailyRevenue(appointments, "day"));
        dto.setWeeklyRevenue(calculateDailyRevenue(appointments, "week"));
        dto.setMonthlyRevenue(calculateDailyRevenue(appointments, "month"));
        
        return dto;
    }

    @Cacheable(value = "pms:analysis:satisfaction", key = "#merchantId")
    public SatisfactionAnalysisDTO getSatisfactionAnalysis(Integer merchantId) {
        SatisfactionAnalysisDTO dto = new SatisfactionAnalysisDTO();
        
        List<Review> reviews = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        );
        
        dto.setTotalReviews(reviews.size());
        
        Double avgRating = reviews.stream()
            .mapToInt(Review::getRating)
            .average()
            .orElse(0.0);
        dto.setAverageRating(Math.round(avgRating * 10) / 10.0);
        
        Map<Integer, Integer> ratingDist = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            int finalI = i;
            ratingDist.put(i, (int) reviews.stream().filter(r -> r.getRating() == finalI).count());
        }
        dto.setRatingDistribution(ratingDist);
        
        dto.setTagDistribution(new ArrayList<>());
        dto.setServiceRatings(calculateServiceRatings(merchantId));
        dto.setTechnicianRatings(calculateTechnicianRatings(merchantId));
        
        return dto;
    }

    @Cacheable(value = "pms:analysis:performance", key = "#merchantId + ':' + #startDate + ':' + #endDate")
    public TechnicianPerformanceDTO getTechnicianPerformance(Integer merchantId, 
                                                             LocalDate startDate, 
                                                             LocalDate endDate) {
        TechnicianPerformanceDTO dto = new TechnicianPerformanceDTO();
        
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        
        Map<Integer, List<Appointment>> technicianGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getScheduleId));
        
        List<TechnicianPerformanceDTO.TechnicianStatsDTO> technicianStats = new ArrayList<>();
        
        for (Map.Entry<Integer, List<Appointment>> entry : technicianGroups.entrySet()) {
            TechnicianPerformanceDTO.TechnicianStatsDTO stats = new TechnicianPerformanceDTO.TechnicianStatsDTO();
            stats.setTechnicianId(entry.getKey());
            stats.setTechnicianName("技师-" + entry.getKey());
            
            List<Appointment> techAppointments = entry.getValue();
            stats.setServiceCount(techAppointments.size());
            
            BigDecimal revenue = techAppointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            stats.setRevenueContribution(revenue);
            
            List<Integer> scheduleIds = techAppointments.stream()
                .map(Appointment::getScheduleId)
                .distinct()
                .toList();
            
            List<Review> techReviews = reviewMapper.selectList(
                new LambdaQueryWrapper<Review>()
                    .eq(Review::getMerchantId, merchantId)
                    .in(Review::getAppointmentId, 
                        techAppointments.stream().map(Appointment::getId).toList())
            );
            
            stats.setReviewCount(techReviews.size());
            stats.setAverageRating(techReviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0));
            
            stats.setCommissionAmount(revenue.multiply(BigDecimal.valueOf(0.1)));
            
            int completed = (int) techAppointments.stream()
                .filter(a -> "completed".equals(a.getStatus())).count();
            stats.setCompletionRate(techAppointments.size() > 0 ? 
                Math.round((double) completed / techAppointments.size() * 100 * 10) / 10.0 : 0.0);
            
            stats.setRepeatCustomers(0);
            
            technicianStats.add(stats);
        }
        
        dto.setTechnicians(technicianStats);
        
        return dto;
    }

    @Cacheable(value = "pms:analysis:popularity", key = "#merchantId + ':' + #startDate + ':' + #endDate")
    public PopularityAnalysisDTO getPopularityAnalysis(Integer merchantId, 
                                                       LocalDate startDate, 
                                                       LocalDate endDate) {
        PopularityAnalysisDTO dto = new PopularityAnalysisDTO();
        
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        List<Appointment> appointments = getAppointmentsInDateRange(merchantId, start, end);
        
        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        
        Map<Integer, PetService> serviceMap = services.stream()
            .collect(Collectors.toMap(PetService::getId, s -> s));
        
        Map<Integer, List<Appointment>> serviceGroups = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getServiceId));
        
        List<PopularityAnalysisDTO.ServicePopularityDTO> popularityList = new ArrayList<>();
        
        for (PetService service : services) {
            PopularityAnalysisDTO.ServicePopularityDTO popDto = new PopularityAnalysisDTO.ServicePopularityDTO();
            popDto.setServiceId(service.getId());
            popDto.setServiceName(service.getName());
            
            List<Appointment> serviceAppointments = serviceGroups.getOrDefault(service.getId(), new ArrayList<>());
            popDto.setAppointmentCount(serviceAppointments.size());
            
            BigDecimal revenue = serviceAppointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            popDto.setRevenue(revenue);
            
            popDto.setRepeatRate(0.0);
            
            double popularityScore = serviceAppointments.size() * 0.5 + revenue.doubleValue() * 0.3;
            popDto.setPopularityScore(Math.round(popularityScore * 10) / 10.0);
            
            popularityList.add(popDto);
        }
        
        popularityList.sort((a, b) -> b.getPopularityScore().compareTo(a.getPopularityScore()));
        
        for (int i = 0; i < popularityList.size(); i++) {
            popularityList.get(i).setRanking(i + 1);
        }
        
        dto.setServices(popularityList);
        
        return dto;
    }

    @Cacheable(value = "pms:analysis:trends", key = "#merchantId + ':' + #period")
    public TrendAnalysisDTO getTrendAnalysis(Integer merchantId, String period) {
        TrendAnalysisDTO dto = new TrendAnalysisDTO();
        
        LocalDate endDate = LocalDate.now();
        LocalDate startDate;
        
        if ("month".equals(period)) {
            startDate = endDate.minusMonths(12);
        } else if ("week".equals(period)) {
            startDate = endDate.minusWeeks(12);
        } else {
            startDate = endDate.minusDays(30);
        }
        
        List<TrendAnalysisDTO.TrendDataDTO> appointmentTrends = new ArrayList<>();
        List<TrendAnalysisDTO.TrendDataDTO> revenueTrends = new ArrayList<>();
        
        LocalDate current = startDate;
        BigDecimal prevRevenue = null;
        Integer prevCount = null;
        
        while (!current.isAfter(endDate)) {
            LocalDate periodEnd;
            if ("month".equals(period)) {
                periodEnd = current.plusMonths(1).minusDays(1);
            } else if ("week".equals(period)) {
                periodEnd = current.plusWeeks(1).minusDays(1);
            } else {
                periodEnd = current.plusDays(1);
            }
            
            if (periodEnd.isAfter(endDate)) {
                periodEnd = endDate;
            }
            
            List<Appointment> appointments = getAppointmentsInDateRange(
                merchantId, 
                current.atStartOfDay(), 
                periodEnd.atTime(LocalTime.MAX)
            );
            
            TrendAnalysisDTO.TrendDataDTO apptTrend = new TrendAnalysisDTO.TrendDataDTO();
            apptTrend.setPeriod(current.format(MONTH_FORMATTER));
            apptTrend.setAppointmentCount(appointments.size());
            
            if (prevCount != null && prevCount > 0) {
                apptTrend.setGrowthRate(Math.round((double)(appointments.size() - prevCount) / prevCount * 100 * 10) / 10.0);
            } else {
                apptTrend.setGrowthRate(0.0);
            }
            
            appointmentTrends.add(apptTrend);
            
            TrendAnalysisDTO.TrendDataDTO revTrend = new TrendAnalysisDTO.TrendDataDTO();
            revTrend.setPeriod(current.format(MONTH_FORMATTER));
            
            BigDecimal revenue = appointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
            revTrend.setRevenue(revenue);
            
            if (prevRevenue != null && prevRevenue.compareTo(BigDecimal.ZERO) > 0) {
                revTrend.setGrowthRate(Math.round(revenue.subtract(prevRevenue).doubleValue() / prevRevenue.doubleValue() * 100 * 10) / 10.0);
            } else {
                revTrend.setGrowthRate(0.0);
            }
            
            revenueTrends.add(revTrend);
            
            prevRevenue = revenue;
            prevCount = appointments.size();
            
            if ("month".equals(period)) {
                current = current.plusMonths(1);
            } else if ("week".equals(period)) {
                current = current.plusWeeks(1);
            } else {
                current = current.plusDays(1);
            }
        }
        
        dto.setAppointmentTrends(appointmentTrends);
        dto.setRevenueTrends(revenueTrends);
        
        Map<String, TrendAnalysisDTO.ComparisonDTO> comparison = new HashMap<>();
        
        if (appointmentTrends.size() >= 2) {
            TrendAnalysisDTO.ComparisonDTO comp = new TrendAnalysisDTO.ComparisonDTO();
            comp.setAppointmentGrowth(appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate());
            comp.setRevenueGrowth(revenueTrends.get(revenueTrends.size() - 1).getGrowthRate());
            comp.setTrend(comp.getAppointmentGrowth() > 0 ? "increasing" : "decreasing");
            comparison.put("current", comp);
        }
        
        dto.setPeriodComparison(comparison);
        
        if (appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() > 10) {
            dto.setTrendPrediction("预计未来业务将持续增长，建议增加服务人员和设备投入");
        } else if (appointmentTrends.size() > 0 && appointmentTrends.get(appointmentTrends.size() - 1).getGrowthRate() < -10) {
            dto.setTrendPrediction("业务呈现下滑趋势，建议加强营销活动和客户维护");
        } else {
            dto.setTrendPrediction("业务保持稳定，建议继续优化服务质量");
        }
        
        return dto;
    }

    public byte[] exportAnalysisReport(Integer merchantId, AnalysisExportDTO exportParams) {
        StringBuilder sb = new StringBuilder();
        sb.append("PMS 项目数据分析报告\n");
        sb.append("报告期间：").append(exportParams.getStartDate())
          .append(" 至 ").append(exportParams.getEndDate()).append("\n\n");
        
        PmsAnalysisOverviewDTO overview = getOverview(merchantId, 
            exportParams.getStartDate(), exportParams.getEndDate());
        
        sb.append("=== 概览数据 ===\n");
        sb.append("总服务项目：").append(overview.getTotalServices()).append("\n");
        sb.append("总预约数：").append(overview.getTotalAppointments()).append("\n");
        sb.append("总收入：").append(overview.getTotalRevenue()).append("\n");
        sb.append("平均评分：").append(overview.getAverageRating()).append("\n\n");
        
        if (exportParams.getIncludeServiceBreakdown()) {
            ServiceVolumeStatsDTO volumeStats = getServiceVolumeStats(merchantId,
                exportParams.getStartDate(), exportParams.getEndDate(), "service");
            
            sb.append("=== 服务量分析 ===\n");
            sb.append("总服务量：").append(volumeStats.getTotalVolume()).append("\n");
            sb.append("完成率：").append(volumeStats.getCompletionRate()).append("%\n\n");
        }
        
        if (exportParams.getIncludeTechnicianBreakdown()) {
            TechnicianPerformanceDTO performance = getTechnicianPerformance(merchantId,
                exportParams.getStartDate(), exportParams.getEndDate());
            
            sb.append("=== 技师绩效 ===\n");
            for (TechnicianPerformanceDTO.TechnicianStatsDTO tech : performance.getTechnicians()) {
                sb.append(tech.getTechnicianName()).append(": ")
                  .append(tech.getServiceCount()).append(" 单，收入：")
                  .append(tech.getRevenueContribution()).append("\n");
            }
            sb.append("\n");
        }
        
        if (exportParams.getIncludeTrendAnalysis()) {
            TrendAnalysisDTO trends = getTrendAnalysis(merchantId, "month");
            
            sb.append("=== 趋势分析 ===\n");
            sb.append("趋势预测：").append(trends.getTrendPrediction()).append("\n");
        }
        
        return sb.toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
    }

    @Async
    public CompletableFuture<OptimizationSuggestionDTO> generateSuggestions(Integer merchantId,
                                                                            LocalDate startDate,
                                                                            LocalDate endDate) {
        OptimizationSuggestionDTO dto = new OptimizationSuggestionDTO();
        List<OptimizationSuggestionDTO.SuggestionItemDTO> suggestions = new ArrayList<>();
        
        PmsAnalysisOverviewDTO overview = getOverview(merchantId, startDate, endDate);
        
        if (overview.getAppointmentCompletionRate() < 80) {
            OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO();
            suggestion.setCategory("预约管理");
            suggestion.setTitle("提高预约完成率");
            suggestion.setDescription("当前预约完成率较低，建议加强预约确认和提醒机制，减少客户爽约");
            suggestion.setPriority("high");
            suggestion.setExpectedImpact("预计可提升完成率 10-15%");
            suggestions.add(suggestion);
        }
        
        if (overview.getAverageRating() < 4.0) {
            OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO();
            suggestion.setCategory("服务质量");
            suggestion.setTitle("提升客户满意度");
            suggestion.setDescription("平均评分低于 4.0 分，建议加强服务培训，提升服务质量");
            suggestion.setPriority("high");
            suggestion.setExpectedImpact("预计可提升评分 0.5-1 分");
            suggestions.add(suggestion);
        }
        
        if (overview.getTotalRevenue().compareTo(BigDecimal.valueOf(10000)) < 0) {
            OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO();
            suggestion.setCategory("营收增长");
            suggestion.setTitle("增加营销推广");
            suggestion.setDescription("当前营收水平较低，建议开展促销活动和会员营销");
            suggestion.setPriority("medium");
            suggestion.setExpectedImpact("预计可提升营收 20-30%");
            suggestions.add(suggestion);
        }
        
        OptimizationSuggestionDTO.SuggestionItemDTO suggestion = new OptimizationSuggestionDTO.SuggestionItemDTO();
        suggestion.setCategory("客户维护");
        suggestion.setTitle("建立客户回访机制");
        suggestion.setDescription("定期对老客户进行回访，了解服务体验，增强客户粘性");
        suggestion.setPriority("medium");
        suggestion.setExpectedImpact("预计可提升复购率 15-20%");
        suggestions.add(suggestion);
        
        dto.setSuggestions(suggestions);
        
        return CompletableFuture.completedFuture(dto);
    }

    private List<Appointment> getAppointmentsInDateRange(Integer merchantId, LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        return appointmentMapper.selectList(wrapper).stream()
            .filter(a -> a.getAppointmentTime() != null)
            .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
            .collect(Collectors.toList());
    }

    private List<ServiceVolumeStatsDTO.ServiceVolumeItemDTO> calculateServiceBreakdown(List<Appointment> appointments) {
        Map<Integer, Long> serviceCounts = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getServiceId, Collectors.counting()));
        
        int total = appointments.size();
        
        return serviceCounts.entrySet().stream().map(entry -> {
            ServiceVolumeStatsDTO.ServiceVolumeItemDTO item = new ServiceVolumeStatsDTO.ServiceVolumeItemDTO();
            item.setServiceId(entry.getKey());
            
            PetService service = petServiceMapper.selectById(entry.getKey());
            item.setServiceName(service != null ? service.getName() : "未知服务");
            item.setVolume(entry.getValue().intValue());
            item.setPercentage(total > 0 ? Math.round((double) entry.getValue() / total * 100 * 10) / 10.0 : 0.0);
            
            return item;
        }).sorted((a, b) -> b.getVolume() - a.getVolume()).collect(Collectors.toList());
    }

    private List<ServiceVolumeStatsDTO.TechnicianVolumeItemDTO> calculateTechnicianBreakdown(List<Appointment> appointments) {
        Map<Integer, Long> technicianCounts = appointments.stream()
            .collect(Collectors.groupingBy(Appointment::getScheduleId, Collectors.counting()));
        
        int total = appointments.size();
        
        return technicianCounts.entrySet().stream().map(entry -> {
            ServiceVolumeStatsDTO.TechnicianVolumeItemDTO item = new ServiceVolumeStatsDTO.TechnicianVolumeItemDTO();
            item.setTechnicianId(entry.getKey());
            item.setTechnicianName("技师-" + entry.getKey());
            item.setVolume(entry.getValue().intValue());
            item.setPercentage(total > 0 ? Math.round((double) entry.getValue() / total * 100 * 10) / 10.0 : 0.0);
            
            return item;
        }).sorted((a, b) -> b.getVolume() - a.getVolume()).collect(Collectors.toList());
    }

    private Map<String, Integer> calculateDailyVolume(List<Appointment> appointments, String periodType) {
        Map<String, Integer> volumeMap = new TreeMap<>();
        
        for (Appointment appt : appointments) {
            String key;
            if ("week".equals(periodType)) {
                key = appt.getAppointmentTime().format(WEEK_FORMATTER);
            } else if ("month".equals(periodType)) {
                key = appt.getAppointmentTime().format(MONTH_FORMATTER);
            } else {
                key = appt.getAppointmentTime().format(DATE_FORMATTER);
            }
            
            volumeMap.put(key, volumeMap.getOrDefault(key, 0) + 1);
        }
        
        return volumeMap;
    }

    private List<RevenueAnalysisDTO.RevenueBreakdownDTO> calculateServiceRevenueBreakdown(List<Appointment> appointments) {
        Map<Integer, BigDecimal> serviceRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .collect(Collectors.groupingBy(
                Appointment::getServiceId,
                Collectors.mapping(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO,
                    Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));
        
        BigDecimal total = serviceRevenue.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        
        return serviceRevenue.entrySet().stream().map(entry -> {
            RevenueAnalysisDTO.RevenueBreakdownDTO dto = new RevenueAnalysisDTO.RevenueBreakdownDTO();
            dto.setId(entry.getKey());
            
            PetService service = petServiceMapper.selectById(entry.getKey());
            dto.setName(service != null ? service.getName() : "未知服务");
            dto.setRevenue(entry.getValue());
            dto.setPercentage(total.compareTo(BigDecimal.ZERO) > 0 ? 
                Math.round(entry.getValue().doubleValue() / total.doubleValue() * 100 * 10) / 10.0 : 0.0);
            
            long count = appointments.stream()
                .filter(a -> a.getServiceId().equals(entry.getKey()))
                .filter(a -> "completed".equals(a.getStatus()))
                .count();
            dto.setOrderCount((int) count);
            
            return dto;
        }).sorted((a, b) -> b.getRevenue().compareTo(a.getRevenue())).collect(Collectors.toList());
    }

    private List<RevenueAnalysisDTO.RevenueBreakdownDTO> calculateTechnicianRevenueBreakdown(List<Appointment> appointments) {
        Map<Integer, BigDecimal> technicianRevenue = appointments.stream()
            .filter(a -> "completed".equals(a.getStatus()))
            .collect(Collectors.groupingBy(
                Appointment::getScheduleId,
                Collectors.mapping(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO,
                    Collectors.reducing(BigDecimal.ZERO, BigDecimal::add))
            ));
        
        BigDecimal total = technicianRevenue.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add);
        
        return technicianRevenue.entrySet().stream().map(entry -> {
            RevenueAnalysisDTO.RevenueBreakdownDTO dto = new RevenueAnalysisDTO.RevenueBreakdownDTO();
            dto.setId(entry.getKey());
            dto.setName("技师-" + entry.getKey());
            dto.setRevenue(entry.getValue());
            dto.setPercentage(total.compareTo(BigDecimal.ZERO) > 0 ? 
                Math.round(entry.getValue().doubleValue() / total.doubleValue() * 100 * 10) / 10.0 : 0.0);
            
            long count = appointments.stream()
                .filter(a -> a.getScheduleId().equals(entry.getKey()))
                .filter(a -> "completed".equals(a.getStatus()))
                .count();
            dto.setOrderCount((int) count);
            
            return dto;
        }).sorted((a, b) -> b.getRevenue().compareTo(a.getRevenue())).collect(Collectors.toList());
    }

    private Map<String, BigDecimal> calculateDailyRevenue(List<Appointment> appointments, String periodType) {
        Map<String, BigDecimal> revenueMap = new TreeMap<>();
        
        for (Appointment appt : appointments) {
            if (!"completed".equals(appt.getStatus()) || appt.getTotalPrice() == null) {
                continue;
            }
            
            String key;
            if ("week".equals(periodType)) {
                key = appt.getAppointmentTime().format(WEEK_FORMATTER);
            } else if ("month".equals(periodType)) {
                key = appt.getAppointmentTime().format(MONTH_FORMATTER);
            } else {
                key = appt.getAppointmentTime().format(DATE_FORMATTER);
            }
            
            revenueMap.put(key, revenueMap.getOrDefault(key, BigDecimal.ZERO).add(appt.getTotalPrice()));
        }
        
        return revenueMap;
    }

    private List<SatisfactionAnalysisDTO.ServiceRatingDTO> calculateServiceRatings(Integer merchantId) {
        List<PetService> services = petServiceMapper.selectList(
            new LambdaQueryWrapper<PetService>().eq(PetService::getMerchantId, merchantId)
        );
        
        return services.stream().map(service -> {
            SatisfactionAnalysisDTO.ServiceRatingDTO dto = new SatisfactionAnalysisDTO.ServiceRatingDTO();
            dto.setServiceId(service.getId());
            dto.setServiceName(service.getName());
            
            List<Review> serviceReviews = reviewMapper.selectList(
                new LambdaQueryWrapper<Review>()
                    .eq(Review::getMerchantId, merchantId)
                    .eq(Review::getServiceId, service.getId())
            );
            
            dto.setReviewCount(serviceReviews.size());
            dto.setAverageRating(serviceReviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0));
            
            return dto;
        }).filter(dto -> dto.getReviewCount() > 0)
          .sorted((a, b) -> b.getAverageRating().compareTo(a.getAverageRating()))
          .collect(Collectors.toList());
    }

    private List<SatisfactionAnalysisDTO.TechnicianRatingDTO> calculateTechnicianRatings(Integer merchantId) {
        List<Review> reviews = reviewMapper.selectList(
            new LambdaQueryWrapper<Review>().eq(Review::getMerchantId, merchantId)
        );
        
        Map<Integer, List<Review>> technicianReviews = reviews.stream()
            .collect(Collectors.groupingBy(r -> r.getAppointmentId()));
        
        return technicianReviews.entrySet().stream().map(entry -> {
            SatisfactionAnalysisDTO.TechnicianRatingDTO dto = new SatisfactionAnalysisDTO.TechnicianRatingDTO();
            dto.setTechnicianId(entry.getKey());
            dto.setTechnicianName("技师-" + entry.getKey());
            dto.setReviewCount(entry.getValue().size());
            dto.setAverageRating(entry.getValue().stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0));
            
            return dto;
        }).collect(Collectors.toList());
    }
}
