package com.petshop.service.platform.impl;

import com.petshop.dto.platform.DataWarningDTO;
import com.petshop.dto.platform.WarningRuleDTO;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.platform.DataWarningService;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicLong;

/**
 * 数据预警服务实现类
 */
@Slf4j
@Service
public class DataWarningServiceImpl implements DataWarningService {

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ReviewMapper reviewMapper;

    private final Map<Long, DataWarningDTO> warnings = new ConcurrentHashMap<>();
    private final Map<Long, WarningRuleDTO> warningRules = new ConcurrentHashMap<>();
    private final AtomicLong warningIdGenerator = new AtomicLong(1);
    private final AtomicLong ruleIdGenerator = new AtomicLong(1);

    public DataWarningServiceImpl() {
        initializeWarningRules();
    }

    private void initializeWarningRules() {
        WarningRuleDTO revenueDropRule = createRule(
            "revenue", "营收骤降预警", "检测单日营收是否低于阈值",
            "daily_revenue", "lt", "1000", "high", true,
            "daily", Arrays.asList("system", "email")
        );

        WarningRuleDTO orderSpikeRule = createRule(
            "order", "订单激增预警", "检测订单数量是否异常激增",
            "daily_orders", "gt", "1000", "medium", true,
            "hourly", Arrays.asList("system")
        );

        WarningRuleDTO userChurnRule = createRule(
            "user", "用户流失预警", "检测用户留存率是否过低",
            "retention_rate", "lt", "30", "high", true,
            "daily", Arrays.asList("system", "email")
        );

        WarningRuleDTO shopAuditRule = createRule(
            "shop", "店铺审核积压预警", "检测待审核店铺数量是否过多",
            "pending_shops", "gt", "50", "medium", true,
            "hourly", Arrays.asList("system")
        );

        WarningRuleDTO lowStockRule = createRule(
            "product", "商品库存预警", "检测商品库存是否低于安全值",
            "low_stock_count", "gt", "100", "low", true,
            "daily", Arrays.asList("system")
        );

        warningRules.put(revenueDropRule.getId(), revenueDropRule);
        warningRules.put(orderSpikeRule.getId(), orderSpikeRule);
        warningRules.put(userChurnRule.getId(), userChurnRule);
        warningRules.put(shopAuditRule.getId(), shopAuditRule);
        warningRules.put(lowStockRule.getId(), lowStockRule);

        log.info("初始化预警规则完成，共{}条规则", warningRules.size());
    }

    private WarningRuleDTO createRule(String type, String name, String description,
                                     String metric, String operator, String threshold,
                                     String level, Boolean enabled, String frequency,
                                     List<String> notificationMethods) {
        WarningRuleDTO rule = new WarningRuleDTO();
        rule.setId(ruleIdGenerator.getAndIncrement());
        rule.setRuleType(type);
        rule.setRuleName(name);
        rule.setDescription(description);
        rule.setMetric(metric);
        rule.setOperator(operator);
        rule.setThreshold(threshold);
        rule.setLevel(level);
        rule.setEnabled(enabled);
        rule.setCheckFrequency(frequency);
        rule.setNotificationMethods(notificationMethods);
        rule.setUpdatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));
        return rule;
    }

    @Override
    public List<DataWarningDTO> getWarnings(String status, String level) {
        log.info("获取预警列表，status={}, level={}", status, level);
        
        return warnings.values().stream()
                .filter(w -> status == null || status.equals(w.getStatus()))
                .filter(w -> level == null || level.equals(w.getLevel()))
                .sorted(Comparator.comparing(DataWarningDTO::getTriggeredAt).reversed())
                .toList();
    }

    @Override
    public DataWarningDTO getWarningById(Long id) {
        return warnings.get(id);
    }

    @Override
    public boolean handleWarning(Long id, String handler, String remark) {
        DataWarningDTO warning = warnings.get(id);
        if (warning == null) {
            log.warn("预警不存在：{}", id);
            return false;
        }

        warning.setStatus("resolved");
        warning.setHandler(handler);
        warning.setHandledAt(LocalDateTime.now());
        warning.setHandleRemark(remark);

        log.info("处理预警：{}, 处理人：{}, 备注：{}", id, handler, remark);
        return true;
    }

    @Override
    public List<WarningRuleDTO> getWarningRules() {
        return new ArrayList<>(warningRules.values());
    }

    @Override
    public WarningRuleDTO getWarningRuleById(Long id) {
        return warningRules.get(id);
    }

    @Override
    public boolean updateWarningRule(WarningRuleDTO rule) {
        if (!warningRules.containsKey(rule.getId())) {
            log.warn("预警规则不存在：{}", rule.getId());
            return false;
        }

        WarningRuleDTO existingRule = warningRules.get(rule.getId());
        existingRule.setRuleName(rule.getRuleName());
        existingRule.setDescription(rule.getDescription());
        existingRule.setThreshold(rule.getThreshold());
        existingRule.setLevel(rule.getLevel());
        existingRule.setEnabled(rule.getEnabled());
        existingRule.setNotificationMethods(rule.getNotificationMethods());
        existingRule.setUpdatedAt(LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss")));

        log.info("更新预警规则：{}", rule.getId());
        return true;
    }

    @Override
    public Long createWarning(String warningType, String level, String title, String content,
                             String dataValue, String threshold) {
        DataWarningDTO warning = new DataWarningDTO();
        warning.setId(warningIdGenerator.getAndIncrement());
        warning.setWarningType(warningType);
        warning.setLevel(level);
        warning.setTitle(title);
        warning.setContent(content);
        warning.setDataValue(dataValue);
        warning.setThreshold(threshold);
        warning.setTriggeredAt(LocalDateTime.now());
        warning.setStatus("pending");
        warning.setCreatedAt(LocalDateTime.now());

        warnings.put(warning.getId(), warning);

        log.info("创建预警：{} - {}", warningType, title);
        return warning.getId();
    }

    @Override
    public void checkRevenueAnomaly() {
        log.info("检查营收异常");

        LocalDate today = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);

        BigDecimal todayRevenue = calculateRevenue(yesterday.atStartOfDay(), yesterday.atTime(LocalTime.MAX));
        WarningRuleDTO rule = warningRules.values().stream()
                .filter(r -> "revenue".equals(r.getRuleType()))
                .filter(WarningRuleDTO::getEnabled)
                .findFirst()
                .orElse(null);

        if (rule != null) {
            BigDecimal threshold = new BigDecimal(rule.getThreshold());
            if (todayRevenue.compareTo(threshold) < 0) {
                createWarning(
                    "revenue",
                    rule.getLevel(),
                    "营收低于阈值",
                    "昨日营收为" + todayRevenue + "元，低于阈值" + threshold + "元",
                    todayRevenue.toString(),
                    threshold.toString()
                );
            }
        }
    }

    @Override
    public void checkOrderAnomaly() {
        log.info("检查订单异常");

        LocalDateTime now = LocalDateTime.now();
        LocalDateTime oneHourAgo = now.minusHours(1);

        Long orderCount = countOrders(oneHourAgo, now);
        WarningRuleDTO rule = warningRules.values().stream()
                .filter(r -> "order".equals(r.getRuleType()))
                .filter(WarningRuleDTO::getEnabled)
                .findFirst()
                .orElse(null);

        if (rule != null) {
            Long threshold = Long.parseLong(rule.getThreshold());
            if (orderCount > threshold) {
                createWarning(
                    "order",
                    rule.getLevel(),
                    "订单数量异常",
                    "过去 1 小时订单数量为" + orderCount + "，超过阈值" + threshold,
                    orderCount.toString(),
                    threshold.toString()
                );
            }
        }
    }

    @Override
    public void checkUserAnomaly() {
        log.info("检查用户异常");

        Double retentionRate = calculateRetentionRate();
        WarningRuleDTO rule = warningRules.values().stream()
                .filter(r -> "user".equals(r.getRuleType()))
                .filter(WarningRuleDTO::getEnabled)
                .findFirst()
                .orElse(null);

        if (rule != null) {
            Double threshold = Double.parseDouble(rule.getThreshold());
            if (retentionRate < threshold) {
                createWarning(
                    "user",
                    rule.getLevel(),
                    "用户留存率过低",
                    "当前用户留存率为" + retentionRate + "%，低于阈值" + threshold + "%",
                    retentionRate.toString(),
                    threshold.toString()
                );
            }
        }
    }

    @Override
    public void checkShopAnomaly() {
        log.info("检查店铺异常");

        LambdaQueryWrapper<Merchant> pendingWrapper = new LambdaQueryWrapper<>();
        pendingWrapper.eq(Merchant::getStatus, "pending");
        Long pendingCount = merchantMapper.selectCount(pendingWrapper);

        WarningRuleDTO rule = warningRules.values().stream()
                .filter(r -> "shop".equals(r.getRuleType()))
                .filter(WarningRuleDTO::getEnabled)
                .findFirst()
                .orElse(null);

        if (rule != null) {
            Long threshold = Long.parseLong(rule.getThreshold());
            if (pendingCount > threshold) {
                createWarning(
                    "shop",
                    rule.getLevel(),
                    "店铺审核积压",
                    "当前待审核店铺数量为" + pendingCount + "，超过阈值" + threshold,
                    pendingCount.toString(),
                    threshold.toString()
                );
            }
        }
    }

    @Override
    public void checkProductAnomaly() {
        log.info("检查商品异常");

        LambdaQueryWrapper<Product> lowStockWrapper = new LambdaQueryWrapper<>();
        lowStockWrapper.le(Product::getStock, 10);
        Long lowStockCount = productMapper.selectCount(lowStockWrapper);

        WarningRuleDTO rule = warningRules.values().stream()
                .filter(r -> "product".equals(r.getRuleType()))
                .filter(WarningRuleDTO::getEnabled)
                .findFirst()
                .orElse(null);

        if (rule != null) {
            Long threshold = Long.parseLong(rule.getThreshold());
            if (lowStockCount > threshold) {
                createWarning(
                    "product",
                    rule.getLevel(),
                    "商品库存预警",
                    "当前库存预警商品数量为" + lowStockCount + "，超过阈值" + threshold,
                    lowStockCount.toString(),
                    threshold.toString()
                );
            }
        }
    }

    private BigDecimal calculateRevenue(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end)
                     .in(Appointment::getStatus, Arrays.asList("completed", "paid"));
        List<Appointment> serviceOrders = appointmentMapper.selectList(serviceWrapper);
        BigDecimal serviceRevenue = serviceOrders.stream()
                .map(Appointment::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end)
                     .in(ProductOrder::getStatus, Arrays.asList("completed", "paid", "shipped"));
        List<ProductOrder> productOrders = productOrderMapper.selectList(productWrapper);
        BigDecimal productRevenue = productOrders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return serviceRevenue.add(productRevenue);
    }

    private Long countOrders(LocalDateTime start, LocalDateTime end) {
        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, start).le(Appointment::getCreatedAt, end);
        Long serviceOrders = appointmentMapper.selectCount(serviceWrapper);

        LambdaQueryWrapper<ProductOrder> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.ge(ProductOrder::getCreatedAt, start).le(ProductOrder::getCreatedAt, end);
        Long productOrders = productOrderMapper.selectCount(productWrapper);

        return serviceOrders + productOrders;
    }

    private Double calculateRetentionRate() {
        LocalDate today = LocalDate.now();
        LocalDate yesterday = today.minusDays(1);

        LocalDateTime yesterdayStart = yesterday.atStartOfDay();
        LocalDateTime yesterdayEnd = yesterday.atTime(LocalTime.MAX);

        LambdaQueryWrapper<User> yesterdayUserWrapper = new LambdaQueryWrapper<>();
        yesterdayUserWrapper.ge(User::getCreatedAt, yesterdayStart).le(User::getCreatedAt, yesterdayEnd);
        List<Integer> yesterdayUserIds = userMapper.selectList(yesterdayUserWrapper)
                .stream().map(User::getId).toList();

        if (yesterdayUserIds.isEmpty()) {
            return 100.0;
        }

        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime todayEnd = today.atTime(LocalTime.MAX);

        LambdaQueryWrapper<Appointment> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.ge(Appointment::getCreatedAt, todayStart).le(Appointment::getCreatedAt, todayEnd)
                     .in(Appointment::getUserId, yesterdayUserIds);
        long retainedUsers = appointmentMapper.selectList(serviceWrapper)
                .stream().map(Appointment::getUserId).distinct().count();

        return (double) Math.round((double) retainedUsers * 100.0 / yesterdayUserIds.size());
    }
}
