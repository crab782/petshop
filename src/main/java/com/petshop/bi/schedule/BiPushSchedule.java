package com.petshop.bi.schedule;

import com.petshop.bi.entity.BiAlert;
import com.petshop.bi.service.BiPushService;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.MerchantStatsService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Component
public class BiPushSchedule {

    @Autowired
    private BiPushService biPushService;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private ReviewMapper reviewMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private PetServiceMapper petServiceMapper;

    @Autowired
    private MerchantStatsService merchantStatsService;

    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd");
    private static final DateTimeFormatter TIME_FORMATTER = DateTimeFormatter.ofPattern("HH:mm:ss");

    @Scheduled(fixedRate = 5000)
    public void pushMetrics() {
        try {
            log.debug("开始推送核心指标数据");

            Map<String, Object> metrics = new HashMap<>();

            LocalDateTime now = LocalDateTime.now();
            LocalDateTime startOfDay = now.toLocalDate().atStartOfDay();

            long totalUsers = Optional.ofNullable(userMapper.selectCount(null)).orElse(0L);
            long totalMerchants = Optional.ofNullable(merchantMapper.selectCount(null)).orElse(0L);

            long todayAppointments = appointmentMapper.selectCount(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Appointment>()
                    .ge(Appointment::getCreatedAt, startOfDay)
            );

            long todayOrders = productOrderMapper.selectCount(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                    .ge(ProductOrder::getCreatedAt, startOfDay)
            );

            BigDecimal todayRevenue = Optional.ofNullable(
                appointmentMapper.selectMaps(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Appointment>()
                        .ge(Appointment::getCreatedAt, startOfDay)
                        .select(Appointment::getTotalPrice)
                ).stream()
                    .map(m -> (BigDecimal) m.get("total_price"))
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
            ).orElse(BigDecimal.ZERO);

            BigDecimal productRevenue = Optional.ofNullable(
                productOrderMapper.selectMaps(
                    new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<ProductOrder>()
                        .ge(ProductOrder::getCreatedAt, startOfDay)
                        .select(ProductOrder::getTotalPrice)
                ).stream()
                    .map(m -> (BigDecimal) m.get("total_price"))
                    .filter(Objects::nonNull)
                    .reduce(BigDecimal.ZERO, BigDecimal::add)
            ).orElse(BigDecimal.ZERO);

            metrics.put("timestamp", now.format(TIME_FORMATTER));
            metrics.put("totalUsers", totalUsers);
            metrics.put("totalMerchants", totalMerchants);
            metrics.put("todayAppointments", todayAppointments);
            metrics.put("todayOrders", todayOrders);
            metrics.put("todayRevenue", todayRevenue.add(productRevenue));
            metrics.put("appointmentRevenue", todayRevenue);
            metrics.put("productRevenue", productRevenue);

            pushCriticalAlerts(metrics);

            biPushService.pushMetrics(metrics);

            log.debug("核心指标数据推送完成");
        } catch (Exception e) {
            log.error("推送核心指标失败", e);
        }
    }

    @Scheduled(fixedRate = 10000)
    public void pushRegionData() {
        try {
            log.debug("开始推送区域数据");

            Map<String, Object> regionData = new HashMap<>();

            List<Map<String, Object>> merchantRegions = merchantMapper.selectMaps(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Merchant>()
                    .select(Merchant::getAddress)
            );

            Map<String, Integer> regionDistribution = merchantRegions.stream()
                .map(m -> (String) m.get("address"))
                .filter(Objects::nonNull)
                .collect(Collectors.groupingBy(
                    addr -> addr.split("[省市]")[0],
                    Collectors.summingInt(addr -> 1)
                ));

            regionData.put("timestamp", LocalDateTime.now().format(TIME_FORMATTER));
            regionData.put("regionDistribution", regionDistribution);
            regionData.put("totalRegions", regionDistribution.size());

            List<Map<String, Object>> topRegions = regionDistribution.entrySet().stream()
                .sorted(Map.Entry.<String, Integer>comparingByValue().reversed())
                .limit(10)
                .map(entry -> {
                    Map<String, Object> region = new HashMap<>();
                    region.put("name", entry.getKey());
                    region.put("count", entry.getValue());
                    return region;
                })
                .collect(Collectors.toList());

            regionData.put("topRegions", topRegions);

            biPushService.pushRegionData(regionData);

            log.debug("区域数据推送完成");
        } catch (Exception e) {
            log.error("推送区域数据失败", e);
        }
    }

    @Scheduled(fixedRate = 30000)
    public void pushRanking() {
        try {
            log.debug("开始推送排行榜数据");

            List<Map<String, Object>> ranking = new ArrayList<>();

            LocalDateTime startOfMonth = LocalDate.now().withDayOfMonth(1).atStartOfDay();

            List<Map<String, Object>> merchantRanking = appointmentMapper.selectMaps(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Appointment>()
                    .ge(Appointment::getCreatedAt, startOfMonth)
                    .groupBy(Appointment::getMerchantId)
                    .orderByDesc(Appointment::getMerchantId)
            );

            Map<Long, Long> merchantOrderCount = new HashMap<>();
            Map<Long, BigDecimal> merchantRevenue = new HashMap<>();

            merchantOrderCount = appointmentMapper.selectMaps(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Appointment>()
                    .ge(Appointment::getCreatedAt, startOfMonth)
                    .select(Appointment::getMerchantId, Appointment::getId)
            ).stream()
                .collect(Collectors.groupingBy(
                    m -> (Long) m.get("merchant_id"),
                    Collectors.counting()
                ));

            merchantRevenue = appointmentMapper.selectMaps(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<Appointment>()
                    .ge(Appointment::getCreatedAt, startOfMonth)
                    .select(Appointment::getMerchantId, Appointment::getTotalPrice)
            ).stream()
                .collect(Collectors.groupingBy(
                    m -> (Long) m.get("merchant_id"),
                    Collectors.summingDouble(m -> ((BigDecimal) m.get("total_price")).doubleValue())
                ));

            List<Map<String, Object>> topMerchants = merchantOrderCount.entrySet().stream()
                .sorted(Map.Entry.<Long, Long>comparingByValue().reversed())
                .limit(10)
                .map(entry -> {
                    Map<String, Object> merchant = new HashMap<>();
                    Merchant m = merchantMapper.selectById(entry.getKey());
                    merchant.put("merchantId", entry.getKey());
                    merchant.put("merchantName", m != null ? m.getName() : "未知商家");
                    merchant.put("orderCount", entry.getValue());
                    merchant.put("revenue", merchantRevenue.getOrDefault(entry.getKey(), 0.0));
                    return merchant;
                })
                .collect(Collectors.toList());

            ranking.add(topMerchants);

            List<Map<String, Object>> topServices = petServiceMapper.selectMaps(
                new com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper<PetService>()
                    .select(PetService::getId, PetService::getName, PetService::getPrice)
            ).stream()
                .limit(10)
                .map(m -> {
                    Map<String, Object> service = new HashMap<>();
                    service.put("serviceId", m.get("id"));
                    service.put("serviceName", m.get("name"));
                    service.put("price", m.get("price"));
                    return service;
                })
                .collect(Collectors.toList());

            ranking.add(topServices);

            Map<String, Object> rankingData = new HashMap<>();
            rankingData.put("timestamp", LocalDateTime.now().format(TIME_FORMATTER));
            rankingData.put("merchantRanking", topMerchants);
            rankingData.put("serviceRanking", topServices);

            biPushService.pushRanking((List<Map<String, Object>>) rankingData.get("merchantRanking"));

            log.debug("排行榜数据推送完成");
        } catch (Exception e) {
            log.error("推送排行榜数据失败", e);
        }
    }

    private void pushCriticalAlerts(Map<String, Object> metrics) {
        Long todayAppointments = (Long) metrics.get("todayAppointments");
        Long todayOrders = (Long) metrics.get("todayOrders");

        if (todayAppointments != null && todayAppointments > 100) {
            BiAlert alert = BiAlert.builder()
                .alertType("APPOINTMENT_SURGE")
                .alertLevel("WARNING")
                .title("预约量激增警告")
                .message("今日预约量达到 " + todayAppointments + " 单，可能超出服务能力")
                .metricName("todayAppointments")
                .currentValue(todayAppointments)
                .thresholdValue(100)
                .triggerTime(LocalDateTime.now())
                .isHandled(false)
                .build();

            biPushService.pushAlert(alert);
        }

        if (todayOrders != null && todayOrders > 200) {
            BiAlert alert = BiAlert.builder()
                .alertType("ORDER_SURGE")
                .alertLevel("WARNING")
                .title("订单量激增警告")
                .message("今日订单量达到 " + todayOrders + " 单，请注意库存管理")
                .metricName("todayOrders")
                .currentValue(todayOrders)
                .thresholdValue(200)
                .triggerTime(LocalDateTime.now())
                .isHandled(false)
                .build();

            biPushService.pushAlert(alert);
        }
    }
}
