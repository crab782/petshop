package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.*;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.*;
import com.petshop.service.ShopStatisticsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 店铺统计服务实现类
 */
@Service
public class ShopStatisticsServiceImpl implements ShopStatisticsService {

    @Autowired
    private ShopStatisticsMapper shopStatisticsMapper;

    @Autowired
    private AppointmentMapper appointmentMapper;

    @Autowired
    private ProductOrderMapper productOrderMapper;

    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;

    @Autowired
    private ProductMapper productMapper;

    @Autowired
    private ServiceMapper serviceMapper;

    @Autowired
    private UserMapper userMapper;

    @Autowired
    private ReviewMapper reviewMapper;

    @Autowired
    private ProductOrderMapper orderMapper;

    // ==================== 营收统计 ====================
    
    @Override
    public Map<String, Object> getRevenueStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        BigDecimal serviceRevenue = getServiceRevenue(merchantId, startDate, endDate);
        BigDecimal productRevenue = getProductRevenue(merchantId, startDate, endDate);
        BigDecimal totalRevenue = serviceRevenue.add(productRevenue);
        
        long serviceOrders = getServiceOrderCount(merchantId, startDate, endDate);
        long productOrders = getProductOrderCount(merchantId, startDate, endDate);
        long totalOrders = serviceOrders + productOrders;
        
        result.put("totalRevenue", totalRevenue);
        result.put("serviceRevenue", serviceRevenue);
        result.put("productRevenue", productRevenue);
        result.put("totalOrders", totalOrders);
        result.put("serviceOrders", serviceOrders);
        result.put("productOrders", productOrders);
        
        if (totalOrders > 0) {
            result.put("avgOrderValue", totalRevenue.divide(BigDecimal.valueOf(totalOrders), 2, RoundingMode.HALF_UP));
        } else {
            result.put("avgOrderValue", BigDecimal.ZERO);
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getRevenueTrend(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String timeUnit) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        List<LocalDateTime> timePoints = getTimePoints(startDate, endDate, timeUnit);
        
        for (int i = 0; i < timePoints.size() - 1; i++) {
            LocalDateTime pointStart = timePoints.get(i);
            LocalDateTime pointEnd = timePoints.get(i + 1);
            
            BigDecimal revenue = getServiceRevenue(merchantId, pointStart, pointEnd)
                    .add(getProductRevenue(merchantId, pointStart, pointEnd));
            
            Map<String, Object> data = new HashMap<>();
            data.put("time", pointStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
            data.put("revenue", revenue);
            trend.add(data);
        }
        
        return trend;
    }

    @Override
    public Map<String, Object> getRevenueComposition(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> composition = new HashMap<>();
        
        BigDecimal serviceRevenue = getServiceRevenue(merchantId, startDate, endDate);
        BigDecimal productRevenue = getProductRevenue(merchantId, startDate, endDate);
        BigDecimal totalRevenue = serviceRevenue.add(productRevenue);
        
        composition.put("serviceRevenue", serviceRevenue);
        composition.put("productRevenue", productRevenue);
        composition.put("totalRevenue", totalRevenue);
        
        if (totalRevenue.compareTo(BigDecimal.ZERO) > 0) {
            double serviceRatio = serviceRevenue.multiply(BigDecimal.valueOf(100))
                    .divide(totalRevenue, 2, RoundingMode.HALF_UP).doubleValue();
            double productRatio = productRevenue.multiply(BigDecimal.valueOf(100))
                    .divide(totalRevenue, 2, RoundingMode.HALF_UP).doubleValue();
            composition.put("serviceRatio", serviceRatio);
            composition.put("productRatio", productRatio);
        }
        
        return composition;
    }

    @Override
    public Map<String, Object> getAverageOrderValue(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        BigDecimal totalRevenue = getServiceRevenue(merchantId, startDate, endDate)
                .add(getProductRevenue(merchantId, startDate, endDate));
        
        long totalOrders = getServiceOrderCount(merchantId, startDate, endDate)
                + getProductOrderCount(merchantId, startDate, endDate);
        
        result.put("totalRevenue", totalRevenue);
        result.put("totalOrders", totalOrders);
        
        if (totalOrders > 0) {
            result.put("avgOrderValue", totalRevenue.divide(BigDecimal.valueOf(totalOrders), 2, RoundingMode.HALF_UP));
        } else {
            result.put("avgOrderValue", BigDecimal.ZERO);
        }
        
        return result;
    }

    // ==================== 订单统计 ====================
    
    @Override
    public Map<String, Object> getOrderStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        long totalOrders = getServiceOrderCount(merchantId, startDate, endDate)
                + getProductOrderCount(merchantId, startDate, endDate);
        
        long completedOrders = getCompletedOrderCount(merchantId, startDate, endDate);
        long cancelledOrders = getCancelledOrderCount(merchantId, startDate, endDate);
        long pendingOrders = getPendingOrderCount(merchantId, startDate, endDate);
        
        result.put("totalOrders", totalOrders);
        result.put("completedOrders", completedOrders);
        result.put("cancelledOrders", cancelledOrders);
        result.put("pendingOrders", pendingOrders);
        
        if (totalOrders > 0) {
            result.put("completionRate", (double) completedOrders / totalOrders * 100);
            result.put("cancellationRate", (double) cancelledOrders / totalOrders * 100);
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getOrderTrend(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String timeUnit) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        List<LocalDateTime> timePoints = getTimePoints(startDate, endDate, timeUnit);
        
        for (int i = 0; i < timePoints.size() - 1; i++) {
            LocalDateTime pointStart = timePoints.get(i);
            LocalDateTime pointEnd = timePoints.get(i + 1);
            
            long orders = getServiceOrderCount(merchantId, pointStart, pointEnd)
                    + getProductOrderCount(merchantId, pointStart, pointEnd);
            
            Map<String, Object> data = new HashMap<>();
            data.put("time", pointStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
            data.put("orders", orders);
            trend.add(data);
        }
        
        return trend;
    }

    @Override
    public Map<String, Object> getOrderStatusStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        long pending = getPendingOrderCount(merchantId, startDate, endDate);
        long confirmed = getConfirmedOrderCount(merchantId, startDate, endDate);
        long completed = getCompletedOrderCount(merchantId, startDate, endDate);
        long cancelled = getCancelledOrderCount(merchantId, startDate, endDate);
        
        result.put("pending", pending);
        result.put("confirmed", confirmed);
        result.put("completed", completed);
        result.put("cancelled", cancelled);
        
        return result;
    }

    @Override
    public Double getOrderCompletionRate(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        long totalOrders = getServiceOrderCount(merchantId, startDate, endDate)
                + getProductOrderCount(merchantId, startDate, endDate);
        
        long completedOrders = getCompletedOrderCount(merchantId, startDate, endDate);
        
        if (totalOrders > 0) {
            return (double) completedOrders / totalOrders * 100;
        }
        
        return 0.0;
    }

    // ==================== 用户统计 ====================
    
    @Override
    public Map<String, Object> getUserStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        long totalCustomers = getTotalCustomerCount(merchantId, startDate, endDate);
        long newCustomers = getNewCustomerCount(merchantId, startDate, endDate);
        long activeCustomers = getActiveCustomerCount(merchantId, startDate, endDate);
        
        result.put("totalCustomers", totalCustomers);
        result.put("newCustomers", newCustomers);
        result.put("activeCustomers", activeCustomers);
        
        if (totalCustomers > 0) {
            result.put("newCustomerRate", (double) newCustomers / totalCustomers * 100);
            result.put("activeCustomerRate", (double) activeCustomers / totalCustomers * 100);
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getNewUserTrend(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String timeUnit) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        List<LocalDateTime> timePoints = getTimePoints(startDate, endDate, timeUnit);
        
        for (int i = 0; i < timePoints.size() - 1; i++) {
            LocalDateTime pointStart = timePoints.get(i);
            LocalDateTime pointEnd = timePoints.get(i + 1);
            
            long newUsers = getNewCustomerCount(merchantId, pointStart, pointEnd);
            
            Map<String, Object> data = new HashMap<>();
            data.put("time", pointStart.format(DateTimeFormatter.ofPattern("yyyy-MM-dd")));
            data.put("newUsers", newUsers);
            trend.add(data);
        }
        
        return trend;
    }

    @Override
    public Map<String, Object> getActiveUserStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        long activeCustomers = getActiveCustomerCount(merchantId, startDate, endDate);
        long totalOrders = getServiceOrderCount(merchantId, startDate, endDate)
                + getProductOrderCount(merchantId, startDate, endDate);
        
        result.put("activeCustomers", activeCustomers);
        result.put("totalOrders", totalOrders);
        
        if (activeCustomers > 0) {
            result.put("avgOrdersPerCustomer", (double) totalOrders / activeCustomers);
        }
        
        return result;
    }

    @Override
    public Double getUserRepurchaseRate(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Integer> userIds = getCustomerIds(merchantId, startDate, endDate);
        
        if (userIds.isEmpty()) {
            return 0.0;
        }
        
        long repeatCustomers = userIds.stream()
                .filter(userId -> {
                    long orderCount = getUserOrderCount(merchantId, userId, startDate, endDate);
                    return orderCount > 1;
                })
                .count();
        
        return (double) repeatCustomers / userIds.size() * 100;
    }

    // ==================== 服务统计 ====================
    
    @Override
    public Map<String, Object> getServiceStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        long totalServices = getServiceOrderCount(merchantId, startDate, endDate);
        BigDecimal totalRevenue = getServiceRevenue(merchantId, startDate, endDate);
        
        result.put("totalServices", totalServices);
        result.put("totalRevenue", totalRevenue);
        
        if (totalServices > 0) {
            result.put("avgServicePrice", totalRevenue.divide(BigDecimal.valueOf(totalServices), 2, RoundingMode.HALF_UP));
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getServiceItemStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        List<Appointment> appointments = appointmentMapper.selectList(wrapper);
        
        Map<Integer, Long> serviceCountMap = appointments.stream()
                .collect(Collectors.groupingBy(Appointment::getServiceId, Collectors.counting()));
        
        for (Map.Entry<Integer, Long> entry : serviceCountMap.entrySet()) {
            Map<String, Object> data = new HashMap<>();
            data.put("serviceId", entry.getKey());
            data.put("count", entry.getValue());
            result.add(data);
        }
        
        result.sort((a, b) -> ((Long) b.get("count")).compareTo((Long) a.get("count")));
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getTopServices(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, int limit) {
        List<Map<String, Object>> topServices = getServiceItemStatistics(merchantId, startDate, endDate);
        
        if (topServices.size() > limit) {
            topServices = topServices.subList(0, limit);
        }
        
        for (Map<String, Object> data : topServices) {
            Integer serviceId = (Integer) data.get("serviceId");
            com.petshop.entity.PetService petService = serviceMapper.selectById(serviceId);
            if (petService != null) {
                data.put("serviceName", petService.getName());
                data.put("price", petService.getPrice());
            }
        }
        
        return topServices;
    }

    @Override
    public List<Map<String, Object>> getServiceTimeSlotStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        List<Appointment> appointments = appointmentMapper.selectList(wrapper);
        
        Map<Integer, Long> hourCountMap = appointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .collect(Collectors.groupingBy(
                        a -> a.getAppointmentTime().getHour(),
                        Collectors.counting()
                ));
        
        for (int hour = 0; hour < 24; hour++) {
            Map<String, Object> data = new HashMap<>();
            data.put("hour", hour);
            data.put("count", hourCountMap.getOrDefault(hour, 0L));
            result.add(data);
        }
        
        return result;
    }

    // ==================== 商品销量统计 ====================
    
    @Override
    public Map<String, Object> getProductSalesStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> result = new HashMap<>();
        
        long totalProductsSold = getTotalProductsSold(merchantId, startDate, endDate);
        BigDecimal totalRevenue = getProductRevenue(merchantId, startDate, endDate);
        
        result.put("totalProductsSold", totalProductsSold);
        result.put("totalRevenue", totalRevenue);
        
        if (totalProductsSold > 0) {
            result.put("avgProductPrice", totalRevenue.divide(BigDecimal.valueOf(totalProductsSold), 2, RoundingMode.HALF_UP));
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getTopProducts(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, int limit) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        LambdaQueryWrapper<ProductOrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.inSql(ProductOrderItem::getOrderId,
                "SELECT id FROM product_order WHERE merchant_id = " + merchantId +
                        " AND created_at >= '" + startDate + "'" +
                        " AND created_at <= '" + endDate + "'");
        
        List<ProductOrderItem> orderItems = productOrderItemMapper.selectList(wrapper);
        
        Map<Integer, Long> productSalesMap = orderItems.stream()
                .collect(Collectors.groupingBy(ProductOrderItem::getProductId, Collectors.summingLong(ProductOrderItem::getQuantity)));
        
        List<Map<String, Object>> sortedProducts = new ArrayList<>();
        for (Map.Entry<Integer, Long> entry : productSalesMap.entrySet()) {
            Map<String, Object> data = new HashMap<>();
            data.put("productId", entry.getKey());
            data.put("quantitySold", entry.getValue());
            sortedProducts.add(data);
        }
        
        sortedProducts.sort((a, b) -> ((Long) b.get("quantitySold")).compareTo((Long) a.get("quantitySold")));
        
        if (sortedProducts.size() > limit) {
            sortedProducts = sortedProducts.subList(0, limit);
        }
        
        for (Map<String, Object> data : sortedProducts) {
            Integer productId = (Integer) data.get("productId");
            Product product = productMapper.selectById(productId);
            if (product != null) {
                data.put("productName", product.getName());
                data.put("price", product.getPrice());
            }
        }
        
        return sortedProducts;
    }

    @Override
    public List<Map<String, Object>> getProductInventoryWarning(Long merchantId, int warningThreshold) {
        List<Map<String, Object>> result = new ArrayList<>();
        
        LambdaQueryWrapper<Product> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Product::getMerchantId, merchantId)
                .le(Product::getStock, warningThreshold);
        
        List<Product> products = productMapper.selectList(wrapper);
        
        for (Product product : products) {
            Map<String, Object> data = new HashMap<>();
            data.put("productId", product.getId());
            data.put("productName", product.getName());
            data.put("currentStock", product.getStock());
            data.put("warningThreshold", warningThreshold);
            data.put("warningLevel", product.getStock() <= warningThreshold / 2 ? "high" : "medium");
            result.add(data);
        }
        
        return result;
    }

    // ==================== 数据预警 ====================
    
    @Override
    public List<Map<String, Object>> getDataWarnings(Long merchantId) {
        List<Map<String, Object>> warnings = new ArrayList<>();
        
        LocalDateTime today = LocalDateTime.now().withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime tomorrow = today.plusDays(1);
        
        Map<String, Object> revenueAnomaly = checkRevenueAnomaly(merchantId, today);
        if ((Boolean) revenueAnomaly.get("hasAnomaly")) {
            warnings.add(revenueAnomaly);
        }
        
        Map<String, Object> orderAnomaly = checkOrderAnomaly(merchantId, today);
        if ((Boolean) orderAnomaly.get("hasAnomaly")) {
            warnings.add(orderAnomaly);
        }
        
        List<Map<String, Object>> inventoryAnomalies = checkInventoryAnomaly(merchantId);
        warnings.addAll(inventoryAnomalies);
        
        return warnings;
    }

    @Override
    public Map<String, Object> checkRevenueAnomaly(Long merchantId, LocalDateTime date) {
        Map<String, Object> result = new HashMap<>();
        result.put("hasAnomaly", false);
        result.put("type", "revenue");
        
        LocalDateTime startOfDay = date.withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        
        BigDecimal todayRevenue = getServiceRevenue(merchantId, startOfDay, endOfDay)
                .add(getProductRevenue(merchantId, startOfDay, endOfDay));
        
        LocalDateTime lastWeekSameDay = date.minusWeeks(1);
        LocalDateTime lastWeekStart = lastWeekSameDay.withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime lastWeekEnd = lastWeekStart.plusDays(1);
        
        BigDecimal lastWeekRevenue = getServiceRevenue(merchantId, lastWeekStart, lastWeekEnd)
                .add(getProductRevenue(merchantId, lastWeekStart, lastWeekEnd));
        
        if (lastWeekRevenue.compareTo(BigDecimal.ZERO) > 0) {
            double changeRate = todayRevenue.subtract(lastWeekRevenue)
                    .divide(lastWeekRevenue, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100))
                    .doubleValue();
            
            result.put("changeRate", changeRate);
            
            if (changeRate < -50) {
                result.put("hasAnomaly", true);
                result.put("level", "high");
                result.put("message", "今日营收较上周同日下降超过 50%");
            } else if (changeRate < -30) {
                result.put("hasAnomaly", true);
                result.put("level", "medium");
                result.put("message", "今日营收较上周同日下降超过 30%");
            }
        }
        
        return result;
    }

    @Override
    public Map<String, Object> checkOrderAnomaly(Long merchantId, LocalDateTime date) {
        Map<String, Object> result = new HashMap<>();
        result.put("hasAnomaly", false);
        result.put("type", "order");
        
        LocalDateTime startOfDay = date.withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime endOfDay = startOfDay.plusDays(1);
        
        long todayOrders = getServiceOrderCount(merchantId, startOfDay, endOfDay)
                + getProductOrderCount(merchantId, startOfDay, endOfDay);
        
        LocalDateTime lastWeekSameDay = date.minusWeeks(1);
        LocalDateTime lastWeekStart = lastWeekSameDay.withHour(0).withMinute(0).withSecond(0).withNano(0);
        LocalDateTime lastWeekEnd = lastWeekStart.plusDays(1);
        
        long lastWeekOrders = getServiceOrderCount(merchantId, lastWeekStart, lastWeekEnd)
                + getProductOrderCount(merchantId, lastWeekStart, lastWeekEnd);
        
        if (lastWeekOrders > 0) {
            double changeRate = (double) (todayOrders - lastWeekOrders) / lastWeekOrders * 100;
            result.put("changeRate", changeRate);
            
            if (changeRate < -50) {
                result.put("hasAnomaly", true);
                result.put("level", "high");
                result.put("message", "今日订单数较上周同日下降超过 50%");
            } else if (changeRate < -30) {
                result.put("hasAnomaly", true);
                result.put("level", "medium");
                result.put("message", "今日订单数较上周同日下降超过 30%");
            }
        }
        
        return result;
    }

    @Override
    public List<Map<String, Object>> checkInventoryAnomaly(Long merchantId) {
        return getProductInventoryWarning(merchantId, 10);
    }

    // ==================== 综合统计 ====================
    
    @Override
    public Map<String, Object> getDashboardStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        Map<String, Object> dashboard = new HashMap<>();
        
        dashboard.put("revenue", getRevenueStatistics(merchantId, startDate, endDate));
        dashboard.put("orders", getOrderStatistics(merchantId, startDate, endDate));
        dashboard.put("users", getUserStatistics(merchantId, startDate, endDate));
        dashboard.put("services", getServiceStatistics(merchantId, startDate, endDate));
        dashboard.put("products", getProductSalesStatistics(merchantId, startDate, endDate));
        
        long totalReviews = getReviewCount(merchantId, startDate, endDate);
        double avgRating = getAverageRating(merchantId, startDate, endDate);
        dashboard.put("reviews", Map.of(
                "totalReviews", totalReviews,
                "avgRating", avgRating
        ));
        
        dashboard.put("warnings", getDataWarnings(merchantId));
        
        return dashboard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void saveStatistics(ShopStatistics statistics) {
        if (statistics == null || statistics.getMerchantId() == null) {
            throw new IllegalArgumentException("商家 ID 不能为空");
        }
        
        statistics.setCreatedAt(LocalDateTime.now());
        statistics.setUpdatedAt(LocalDateTime.now());
        shopStatisticsMapper.insert(statistics);
    }

    @Override
    public List<ShopStatistics> getHistoricalStatistics(Long merchantId, LocalDateTime startDate, LocalDateTime endDate, String statisticsType) {
        LambdaQueryWrapper<ShopStatistics> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopStatistics::getMerchantId, merchantId)
                .ge(ShopStatistics::getStatisticsDate, startDate)
                .le(ShopStatistics::getStatisticsDate, endDate);
        
        if (statisticsType != null && !statisticsType.isEmpty()) {
            wrapper.eq(ShopStatistics::getStatisticsType, statisticsType);
        }
        
        wrapper.orderByAsc(ShopStatistics::getStatisticsDate);
        
        return shopStatisticsMapper.selectList(wrapper);
    }

    // ==================== 辅助方法 ====================
    
    private BigDecimal getServiceRevenue(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate)
                .in(Appointment::getStatus, "completed", "confirmed");
        
        List<Appointment> appointments = appointmentMapper.selectList(wrapper);
        return appointments.stream()
                .map(Appointment::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private BigDecimal getProductRevenue(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getMerchantId, merchantId)
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate)
                .in(ProductOrder::getStatus, "completed", "paid");
        
        List<ProductOrder> orders = productOrderMapper.selectList(wrapper);
        return orders.stream()
                .map(ProductOrder::getTotalPrice)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
    }

    private long getServiceOrderCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        return appointmentMapper.selectCount(wrapper);
    }

    private long getProductOrderCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getMerchantId, merchantId)
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate);
        return productOrderMapper.selectCount(wrapper);
    }

    private long getCompletedOrderCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .eq(Appointment::getStatus, "completed")
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId)
                .eq(ProductOrder::getStatus, "completed")
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate);
        
        return appointmentMapper.selectCount(appointmentWrapper) + productOrderMapper.selectCount(orderWrapper);
    }

    private long getCancelledOrderCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .eq(Appointment::getStatus, "cancelled")
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId)
                .eq(ProductOrder::getStatus, "cancelled")
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate);
        
        return appointmentMapper.selectCount(appointmentWrapper) + productOrderMapper.selectCount(orderWrapper);
    }

    private long getPendingOrderCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .eq(Appointment::getStatus, "pending")
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId)
                .eq(ProductOrder::getStatus, "pending")
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate);
        
        return appointmentMapper.selectCount(appointmentWrapper) + productOrderMapper.selectCount(orderWrapper);
    }

    private long getConfirmedOrderCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .eq(Appointment::getStatus, "confirmed")
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        return appointmentMapper.selectCount(appointmentWrapper);
    }

    private long getTotalCustomerCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate)
                .select(Appointment::getUserId);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId)
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate)
                .select(ProductOrder::getUserId);
        
        Set<Integer> userIds = new HashSet<>();
        appointmentMapper.selectList(appointmentWrapper).forEach(a -> userIds.add(a.getUserId()));
        orderMapper.selectList(orderWrapper).forEach(o -> userIds.add(o.getUserId()));
        
        return userIds.size();
    }

    private long getNewCustomerCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        List<Appointment> appointments = appointmentMapper.selectList(wrapper);
        
        return appointments.stream()
                .filter(a -> {
                    LambdaQueryWrapper<Appointment> firstOrderWrapper = new LambdaQueryWrapper<>();
                    firstOrderWrapper.eq(Appointment::getUserId, a.getUserId())
                            .eq(Appointment::getMerchantId, merchantId)
                            .orderByAsc(Appointment::getCreatedAt)
                            .last("LIMIT 1");
                    
                    List<Appointment> firstOrders = appointmentMapper.selectList(firstOrderWrapper);
                    return !firstOrders.isEmpty() && 
                           firstOrders.get(0).getCreatedAt().isAfter(startDate) &&
                           firstOrders.get(0).getCreatedAt().isBefore(endDate);
                })
                .map(Appointment::getUserId)
                .distinct()
                .count();
    }

    private long getActiveCustomerCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        return getTotalCustomerCount(merchantId, startDate, endDate);
    }

    private List<Integer> getCustomerIds(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate)
                .select(Appointment::getUserId);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId)
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate)
                .select(ProductOrder::getUserId);
        
        Set<Integer> userIds = new HashSet<>();
        appointmentMapper.selectList(appointmentWrapper).forEach(a -> userIds.add(a.getUserId()));
        orderMapper.selectList(orderWrapper).forEach(o -> userIds.add(o.getUserId()));
        
        return new ArrayList<>(userIds);
    }

    private long getUserOrderCount(Long merchantId, Integer userId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Appointment> appointmentWrapper = new LambdaQueryWrapper<>();
        appointmentWrapper.eq(Appointment::getMerchantId, merchantId)
                .eq(Appointment::getUserId, userId)
                .ge(Appointment::getCreatedAt, startDate)
                .le(Appointment::getCreatedAt, endDate);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId)
                .eq(ProductOrder::getUserId, userId)
                .ge(ProductOrder::getCreatedAt, startDate)
                .le(ProductOrder::getCreatedAt, endDate);
        
        return appointmentMapper.selectCount(appointmentWrapper) + productOrderMapper.selectCount(orderWrapper);
    }

    private long getTotalProductsSold(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<ProductOrderItem> wrapper = new LambdaQueryWrapper<>();
        wrapper.inSql(ProductOrderItem::getOrderId,
                "SELECT id FROM product_order WHERE merchant_id = " + merchantId +
                        " AND created_at >= '" + startDate + "'" +
                        " AND created_at <= '" + endDate + "'");
        
        List<ProductOrderItem> items = productOrderItemMapper.selectList(wrapper);
        return items.stream().mapToLong(ProductOrderItem::getQuantity).sum();
    }

    private long getReviewCount(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Review> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Review::getMerchantId, merchantId)
                .ge(Review::getCreatedAt, startDate)
                .le(Review::getCreatedAt, endDate);
        return reviewMapper.selectCount(wrapper);
    }

    private double getAverageRating(Long merchantId, LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<Review> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Review::getMerchantId, merchantId)
                .ge(Review::getCreatedAt, startDate)
                .le(Review::getCreatedAt, endDate);
        
        List<Review> reviews = reviewMapper.selectList(wrapper);
        if (reviews.isEmpty()) {
            return 0.0;
        }
        
        return reviews.stream()
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
    }

    private List<LocalDateTime> getTimePoints(LocalDateTime startDate, LocalDateTime endDate, String timeUnit) {
        List<LocalDateTime> points = new ArrayList<>();
        LocalDateTime current = startDate;
        
        switch (timeUnit.toLowerCase()) {
            case "day":
                while (!current.isAfter(endDate)) {
                    points.add(current);
                    current = current.plusDays(1);
                }
                break;
            case "week":
                while (!current.isAfter(endDate)) {
                    points.add(current);
                    current = current.plusWeeks(1);
                }
                break;
            case "month":
                while (!current.isAfter(endDate)) {
                    points.add(current);
                    current = current.plusMonths(1);
                }
                break;
            default:
                while (!current.isAfter(endDate)) {
                    points.add(current);
                    current = current.plusDays(1);
                }
        }
        
        points.add(endDate);
        return points;
    }
}
