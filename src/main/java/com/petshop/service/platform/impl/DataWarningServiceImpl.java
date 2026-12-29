package com.petshop.service.platform.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.platform.DataWarningDTO;
import com.petshop.dto.platform.WarningRuleDTO;
import com.petshop.entity.ShopDataWarning;
import com.petshop.mapper.ShopDataWarningMapper;
import com.petshop.service.platform.DataWarningService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicLong;
import java.util.stream.Collectors;

@Service
public class DataWarningServiceImpl implements DataWarningService {

    @Autowired
    private ShopDataWarningMapper warningMapper;

    @Autowired
    private JdbcTemplate jdbcTemplate;

    private final Map<Long, WarningRuleDTO> ruleStore = new LinkedHashMap<>();
    private final AtomicLong ruleIdGenerator = new AtomicLong(0);

    public DataWarningServiceImpl() {
        seedDefaultRules();
    }

    @Override
    public List<DataWarningDTO> getWarnings(String status, String level) {
        List<ShopDataWarning> warnings = warningMapper.selectList(
                new LambdaQueryWrapper<ShopDataWarning>().orderByDesc(ShopDataWarning::getCreatedAt));
        return warnings.stream()
                .filter(w -> level == null || level.isBlank() || level.equalsIgnoreCase(w.getWarningLevel()))
                .filter(w -> {
                    if (status == null || status.isBlank()) {
                        return true;
                    }
                    boolean handled = Boolean.TRUE.equals(w.getIsHandled());
                    String s = status.toLowerCase();
                    if ("pending".equals(s) || "processing".equals(s)) {
                        return !handled;
                    }
                    if ("resolved".equals(s) || "handled".equals(s) || "ignored".equals(s)) {
                        return handled;
                    }
                    return true;
                })
                .map(this::toWarningDTO)
                .collect(Collectors.toList());
    }

    @Override
    public DataWarningDTO getWarningById(Long id) {
        ShopDataWarning warning = id == null ? null : warningMapper.selectById(id.intValue());
        return warning == null ? null : toWarningDTO(warning);
    }

    @Override
    @Transactional
    public boolean handleWarning(Long id, String handler, String remark) {
        if (id == null) {
            return false;
        }
        ShopDataWarning warning = warningMapper.selectById(id.intValue());
        if (warning == null) {
            return false;
        }
        warning.setIsHandled(true);
        warning.setHandledTime(LocalDateTime.now());
        warning.setHandleRemark(remark);
        if (handler != null) {
            try {
                warning.setHandledBy(Integer.parseInt(handler.trim()));
            } catch (NumberFormatException ignored) {
                warning.setHandledBy(null);
            }
        }
        warning.setUpdatedAt(LocalDateTime.now());
        warningMapper.updateById(warning);
        return true;
    }

    @Override
    public List<WarningRuleDTO> getWarningRules() {
        synchronized (ruleStore) {
            return ruleStore.values().stream()
                    .sorted(Comparator.comparing(WarningRuleDTO::getId))
                    .collect(Collectors.toList());
        }
    }

    @Override
    public WarningRuleDTO getWarningRuleById(Long id) {
        if (id == null) {
            return null;
        }
        synchronized (ruleStore) {
            return ruleStore.get(id);
        }
    }

    @Override
    public synchronized boolean updateWarningRule(WarningRuleDTO rule) {
        if (rule == null) {
            return false;
        }
        WarningRuleDTO merged = null;
        if (rule.getId() != null) {
            merged = ruleStore.get(rule.getId());
        }
        if (merged == null && rule.getRuleType() != null) {
            merged = ruleStore.values().stream()
                    .filter(r -> rule.getRuleType().equalsIgnoreCase(r.getRuleType()))
                    .findFirst().orElse(null);
        }
        if (merged == null) {
            merged = new WarningRuleDTO();
            merged.setId(ruleIdGenerator.incrementAndGet());
            merged.setEnabled(true);
            merged.setCheckFrequency("daily");
            merged.setNotificationMethods(List.of("system"));
            merged.setReceivers(List.of("admin"));
        }
        if (rule.getRuleType() != null) {
            merged.setRuleType(rule.getRuleType());
        }
        if (rule.getRuleName() != null) {
            merged.setRuleName(rule.getRuleName());
        }
        if (rule.getDescription() != null) {
            merged.setDescription(rule.getDescription());
        }
        if (rule.getMetric() != null) {
            merged.setMetric(rule.getMetric());
        }
        if (rule.getOperator() != null) {
            merged.setOperator(rule.getOperator());
        }
        if (rule.getThreshold() != null) {
            merged.setThreshold(rule.getThreshold());
        }
        if (rule.getLevel() != null) {
            merged.setLevel(rule.getLevel());
        }
        if (rule.getEnabled() != null) {
            merged.setEnabled(rule.getEnabled());
        }
        if (rule.getCheckFrequency() != null) {
            merged.setCheckFrequency(rule.getCheckFrequency());
        }
        if (rule.getNotificationMethods() != null) {
            merged.setNotificationMethods(rule.getNotificationMethods());
        }
        if (rule.getReceivers() != null) {
            merged.setReceivers(rule.getReceivers());
        }
        if (merged.getRuleType() == null) {
            merged.setRuleType("revenue");
        }
        if (merged.getRuleName() == null) {
            merged.setRuleName(merged.getRuleType() + "异常预警");
        }
        if (merged.getThreshold() == null) {
            merged.setThreshold("0");
        }
        merged.setUpdatedAt(LocalDateTime.now().toString());
        ruleStore.put(merged.getId(), merged);
        return true;
    }

    @Override
    @Transactional
    public Long createWarning(String warningType, String level, String title, String content,
                              String dataValue, String threshold) {
        LocalDateTime now = LocalDateTime.now();
        ShopDataWarning warning = new ShopDataWarning();
        warning.setWarningType(warningType);
        warning.setWarningLevel(level == null ? "medium" : level);
        warning.setWarningTitle(title);
        warning.setWarningContent(content);
        warning.setWarningData(dataValue);
        warning.setThresholdValue(parseDecimal(threshold));
        warning.setCurrentValue(parseDecimal(dataValue));
        warning.setIsHandled(false);
        warning.setCreatedAt(now);
        warning.setUpdatedAt(now);
        warningMapper.insert(warning);
        return warning.getId() == null ? 0L : warning.getId().longValue();
    }

    @Override
    public void checkRevenueAnomaly() {
        WarningRuleDTO rule = ruleByType("revenue");
        if (rule == null || Boolean.FALSE.equals(rule.getEnabled())) {
            return;
        }
        BigDecimal revenue = jdbcTemplate.queryForObject(
                "SELECT COALESCE(SUM(total_price), 0) FROM product_order " +
                        "WHERE status IN ('paid','shipped','completed') AND created_at >= ?",
                BigDecimal.class, LocalDateTime.now().minusDays(1));
        BigDecimal value = revenue == null ? BigDecimal.ZERO : revenue;
        if (violates(value, rule)) {
            createWarning("revenue", rule.getLevel(), "营收异常预警",
                    "近 24 小时营收 " + value + " 触发阈值 " + rule.getThreshold(),
                    value.toPlainString(), rule.getThreshold());
        }
    }

    @Override
    public void checkOrderAnomaly() {
        WarningRuleDTO rule = ruleByType("order");
        if (rule == null || Boolean.FALSE.equals(rule.getEnabled())) {
            return;
        }
        Long total = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM product_order WHERE created_at >= ?", Long.class,
                LocalDateTime.now().minusDays(1));
        Long cancelled = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM product_order WHERE status = 'cancelled' AND created_at >= ?", Long.class,
                LocalDateTime.now().minusDays(1));
        BigDecimal rate = total == null || total == 0 ? BigDecimal.ZERO
                : BigDecimal.valueOf(cancelled == null ? 0 : cancelled)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(total), 2, java.math.RoundingMode.HALF_UP);
        if (violates(rate, rule)) {
            createWarning("order", rule.getLevel(), "订单异常预警",
                    "近 24 小时取消率 " + rate + "% 触发阈值 " + rule.getThreshold(),
                    rate.toPlainString(), rule.getThreshold());
        }
    }

    @Override
    public void checkUserAnomaly() {
        WarningRuleDTO rule = ruleByType("user");
        if (rule == null || Boolean.FALSE.equals(rule.getEnabled())) {
            return;
        }
        Long active = jdbcTemplate.queryForObject(
                "SELECT COUNT(DISTINCT user_id) FROM product_order WHERE created_at >= ?", Long.class,
                LocalDateTime.now().minusDays(7));
        BigDecimal value = BigDecimal.valueOf(active == null ? 0 : active);
        if (violates(value, rule)) {
            createWarning("user", rule.getLevel(), "用户异常预警",
                    "近 7 天活跃用户 " + value + " 触发阈值 " + rule.getThreshold(),
                    value.toPlainString(), rule.getThreshold());
        }
    }

    @Override
    public void checkShopAnomaly() {
        WarningRuleDTO rule = ruleByType("shop");
        if (rule == null || Boolean.FALSE.equals(rule.getEnabled())) {
            return;
        }
        Long pending = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM merchant WHERE status = 'pending'", Long.class);
        BigDecimal value = BigDecimal.valueOf(pending == null ? 0 : pending);
        if (violates(value, rule)) {
            createWarning("shop", rule.getLevel(), "店铺异常预警",
                    "待审核店铺 " + value + " 触发阈值 " + rule.getThreshold(),
                    value.toPlainString(), rule.getThreshold());
        }
    }

    @Override
    public void checkProductAnomaly() {
        WarningRuleDTO rule = ruleByType("product");
        if (rule == null || Boolean.FALSE.equals(rule.getEnabled())) {
            return;
        }
        Long lowStock = jdbcTemplate.queryForObject(
                "SELECT COUNT(*) FROM product WHERE stock <= COALESCE(low_stock_threshold, 10)", Long.class);
        BigDecimal value = BigDecimal.valueOf(lowStock == null ? 0 : lowStock);
        if (violates(value, rule)) {
            createWarning("product", rule.getLevel(), "商品异常预警",
                    "低库存商品 " + value + " 触发阈值 " + rule.getThreshold(),
                    value.toPlainString(), rule.getThreshold());
        }
    }

    // ==================== 内部辅助方法 ====================

    private void seedDefaultRules() {
        String[][] defaults = {
                {"revenue", "营收异常预警", "近 24 小时营收", "dailyRevenue", "lt", "0", "high"},
                {"order", "订单异常预警", "近 24 小时取消率", "cancelRate", "gt", "50", "high"},
                {"user", "用户异常预警", "近 7 天活跃用户", "activeUsers", "lt", "0", "medium"},
                {"shop", "店铺异常预警", "待审核店铺数", "pendingShops", "gt", "100", "medium"},
                {"product", "商品异常预警", "低库存商品数", "lowStockProducts", "gt", "100", "medium"},
        };
        for (String[] d : defaults) {
            WarningRuleDTO rule = new WarningRuleDTO();
            rule.setId(ruleIdGenerator.incrementAndGet());
            rule.setRuleType(d[0]);
            rule.setRuleName(d[1]);
            rule.setDescription(d[2]);
            rule.setMetric(d[3]);
            rule.setOperator(d[4]);
            rule.setThreshold(d[5]);
            rule.setLevel(d[6]);
            rule.setEnabled(true);
            rule.setCheckFrequency("daily");
            rule.setNotificationMethods(List.of("system"));
            rule.setReceivers(List.of("admin"));
            rule.setUpdatedAt(LocalDateTime.now().toString());
            ruleStore.put(rule.getId(), rule);
        }
    }

    private WarningRuleDTO ruleByType(String type) {
        synchronized (ruleStore) {
            return ruleStore.values().stream()
                    .filter(r -> type.equalsIgnoreCase(r.getRuleType()))
                    .findFirst().orElse(null);
        }
    }

    private boolean violates(BigDecimal value, WarningRuleDTO rule) {
        BigDecimal threshold;
        try {
            threshold = new BigDecimal(rule.getThreshold() == null ? "0" : rule.getThreshold().trim());
        } catch (NumberFormatException e) {
            return false;
        }
        String op = rule.getOperator() == null ? "gt" : rule.getOperator().toLowerCase();
        int cmp = value.compareTo(threshold);
        return switch (op) {
            case "gt" -> cmp > 0;
            case "gte" -> cmp >= 0;
            case "lt" -> cmp < 0;
            case "lte" -> cmp <= 0;
            case "eq" -> cmp == 0;
            case "ne" -> cmp != 0;
            default -> false;
        };
    }

    private BigDecimal parseDecimal(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return new BigDecimal(value.trim());
        } catch (NumberFormatException e) {
            return null;
        }
    }

    private DataWarningDTO toWarningDTO(ShopDataWarning w) {
        DataWarningDTO dto = new DataWarningDTO();
        dto.setId(w.getId() == null ? null : w.getId().longValue());
        dto.setWarningType(w.getWarningType());
        dto.setLevel(w.getWarningLevel());
        dto.setTitle(w.getWarningTitle());
        dto.setContent(w.getWarningContent());
        dto.setDataValue(w.getWarningData());
        dto.setThreshold(w.getThresholdValue() == null ? null : w.getThresholdValue().toPlainString());
        dto.setTriggeredAt(w.getCreatedAt());
        dto.setStatus(Boolean.TRUE.equals(w.getIsHandled()) ? "resolved" : "pending");
        dto.setHandler(w.getHandledBy() == null ? null : String.valueOf(w.getHandledBy()));
        dto.setHandledAt(w.getHandledTime());
        dto.setHandleRemark(w.getHandleRemark());
        dto.setCreatedAt(w.getCreatedAt());
        return dto;
    }
}
