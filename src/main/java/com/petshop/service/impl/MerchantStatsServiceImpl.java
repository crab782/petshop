package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ApiResponse;
import com.petshop.entity.Appointment;
import com.petshop.entity.Product;
import com.petshop.entity.ProductOrder;
import com.petshop.entity.ProductOrderItem;
import com.petshop.entity.PetService;
import com.petshop.entity.Review;
import com.petshop.entity.User;
import com.petshop.mapper.AppointmentMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.mapper.ProductOrderMapper;
import com.petshop.mapper.ProductOrderItemMapper;
import com.petshop.mapper.PetServiceMapper;
import com.petshop.mapper.ReviewMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.service.MerchantStatsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.IsoFields;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 商家统计 Service 实现类
 */
@Service
public class MerchantStatsServiceImpl implements MerchantStatsService {

    @Autowired
    private AppointmentMapper appointmentMapper;
    
    @Autowired
    private ProductOrderMapper productOrderMapper;
    
    @Autowired
    private ReviewMapper reviewMapper;
    
    @Autowired
    private ProductMapper productMapper;
    
    @Autowired
    private PetServiceMapper petServiceMapper;
    
    @Autowired
    private ProductOrderItemMapper productOrderItemMapper;
    
    @Autowired
    private UserMapper userMapper;

    @Override
    public ApiResponse<Map<String, Object>> getDashboardStats(Integer merchantId) {
        Map<String, Object> stats = new HashMap<>();
        LocalDateTime todayStart = LocalDate.now().atStartOfDay();
        LocalDateTime todayEnd = LocalDate.now().atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> todayWrapper = new LambdaQueryWrapper<>();
        todayWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(todayWrapper);
        List<Appointment> todayAppointments = allAppointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .filter(a -> !a.getAppointmentTime().isBefore(todayStart) && !a.getAppointmentTime().isAfter(todayEnd))
                .toList();
        stats.put("todayAppointments", todayAppointments.size());
        
        LambdaQueryWrapper<Appointment> pendingWrapper = new LambdaQueryWrapper<>();
        pendingWrapper.eq(Appointment::getMerchantId, merchantId)
                     .eq(Appointment::getStatus, "pending");
        long pendingAppointments = appointmentMapper.selectCount(pendingWrapper);
        stats.put("pendingAppointments", pendingAppointments);
        
        BigDecimal todayRevenue = todayAppointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> todayOrders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(todayStart) && !o.getCreatedAt().isAfter(todayEnd))
                .toList();
        BigDecimal todayProductRevenue = todayOrders.stream()
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .map(o -> o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        stats.put("todayRevenue", todayRevenue.add(todayProductRevenue));
        
        Double avgRating = reviewMapper.getAverageRatingByMerchantId(merchantId);
        stats.put("avgRating", avgRating != null ? Math.round(avgRating * 10) / 10.0 : 0.0);
        
        LambdaQueryWrapper<Review> reviewWrapper = new LambdaQueryWrapper<>();
        reviewWrapper.eq(Review::getMerchantId, merchantId);
        stats.put("totalReviews", reviewMapper.selectCount(reviewWrapper));
        
        return ApiResponse.success(stats);
    }

    @Override
    public ApiResponse<Map<String, Object>> getRevenueStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(start) && !a.getCreatedAt().isAfter(end))
                .toList();
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .toList();
        
        BigDecimal serviceRevenue = appointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal productRevenue = orders.stream()
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .map(o -> o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        result.put("totalRevenue", serviceRevenue.add(productRevenue));
        result.put("serviceRevenue", serviceRevenue);
        result.put("productRevenue", productRevenue);
        result.put("serviceOrderCount", appointments.stream().filter(a -> "completed".equals(a.getStatus())).count());
        result.put("productOrderCount", orders.stream().filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus())).count());
        
        Map<LocalDate, BigDecimal> dailyRevenue = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            dailyRevenue.put(date, BigDecimal.ZERO);
        }
        
        for (Appointment a : appointments) {
            if (a.getCreatedAt() != null && "completed".equals(a.getStatus())) {
                LocalDate date = a.getCreatedAt().toLocalDate();
                if (dailyRevenue.containsKey(date)) {
                    BigDecimal current = dailyRevenue.get(date);
                    dailyRevenue.put(date, current.add(a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO));
                }
            }
        }
        
        for (ProductOrder o : orders) {
            if (o.getCreatedAt() != null && ("completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))) {
                LocalDate date = o.getCreatedAt().toLocalDate();
                if (dailyRevenue.containsKey(date)) {
                    BigDecimal current = dailyRevenue.get(date);
                    dailyRevenue.put(date, current.add(o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO));
                }
            }
        }
        
        result.put("dailyRevenue", dailyRevenue);
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getAppointmentStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(wrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
                .toList();
        
        result.put("totalAppointments", appointments.size());
        
        long completed = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        long cancelled = appointments.stream().filter(a -> "cancelled".equals(a.getStatus())).count();
        long pending = appointments.stream().filter(a -> "pending".equals(a.getStatus())).count();
        long confirmed = appointments.stream().filter(a -> "confirmed".equals(a.getStatus())).count();
        
        result.put("completedCount", completed);
        result.put("cancelledCount", cancelled);
        result.put("pendingCount", pending);
        result.put("confirmedCount", confirmed);
        
        double cancelRate = appointments.size() > 0 ? (double) cancelled / appointments.size() * 100 : 0;
        result.put("cancelRate", Math.round(cancelRate * 100) / 100.0);
        
        double completeRate = appointments.size() > 0 ? (double) completed / appointments.size() * 100 : 0;
        result.put("completeRate", Math.round(completeRate * 100) / 100.0);
        
        Map<LocalDate, Map<String, Long>> dailyStats = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            Map<String, Long> dayStat = new HashMap<>();
            dayStat.put("total", 0L);
            dayStat.put("completed", 0L);
            dayStat.put("cancelled", 0L);
            dailyStats.put(date, dayStat);
        }
        
        for (Appointment a : appointments) {
            LocalDate date = a.getAppointmentTime().toLocalDate();
            if (dailyStats.containsKey(date)) {
                Map<String, Long> dayStat = dailyStats.get(date);
                dayStat.put("total", dayStat.get("total") + 1);
                if ("completed".equals(a.getStatus())) {
                    dayStat.put("completed", dayStat.get("completed") + 1);
                } else if ("cancelled".equals(a.getStatus())) {
                    dayStat.put("cancelled", dayStat.get("cancelled") + 1);
                }
            }
        }
        
        result.put("dailyStats", dailyStats);
        
        Map<Integer, Long> hourlyDistribution = new TreeMap<>();
        for (int hour = 0; hour < 24; hour++) {
            hourlyDistribution.put(hour, 0L);
        }
        
        for (Appointment a : appointments) {
            int hour = a.getAppointmentTime().getHour();
            hourlyDistribution.put(hour, hourlyDistribution.get(hour) + 1);
        }
        
        result.put("hourlyDistribution", hourlyDistribution);
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getProductStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Product> productWrapper = new LambdaQueryWrapper<>();
        productWrapper.eq(Product::getMerchantId, merchantId);
        List<Product> products = productMapper.selectList(productWrapper);
        
        result.put("totalProducts", products.size());
        result.put("enabledProducts", products.stream().filter(p -> "enabled".equals(p.getStatus())).count());
        result.put("disabledProducts", products.stream().filter(p -> "disabled".equals(p.getStatus())).count());
        
        long lowStockProducts = products.stream()
                .filter(p -> p.getStock() != null && p.getLowStockThreshold() != null)
                .filter(p -> p.getStock() <= p.getLowStockThreshold())
                .count();
        result.put("lowStockProducts", lowStockProducts);
        
        long outOfStockProducts = products.stream()
                .filter(p -> p.getStock() != null && p.getStock() == 0)
                .count();
        result.put("outOfStockProducts", outOfStockProducts);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .toList();
        
        long totalOrderCount = orders.stream()
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .count();
        result.put("totalOrderCount", totalOrderCount);
        
        BigDecimal totalRevenue = orders.stream()
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .map(o -> o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        result.put("totalRevenue", totalRevenue);
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getServiceStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<PetService> serviceWrapper = new LambdaQueryWrapper<>();
        serviceWrapper.eq(PetService::getMerchantId, merchantId);
        List<PetService> services = petServiceMapper.selectList(serviceWrapper);
        
        result.put("totalServices", services.size());
        result.put("enabledServices", services.stream().filter(s -> "enabled".equals(s.getStatus())).count());
        result.put("disabledServices", services.stream().filter(s -> "disabled".equals(s.getStatus())).count());
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
                .toList();
        
        long totalBookings = appointments.size();
        result.put("totalBookings", totalBookings);
        
        long completedBookings = appointments.stream().filter(a -> "completed".equals(a.getStatus())).count();
        result.put("completedBookings", completedBookings);
        
        BigDecimal totalRevenue = appointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        result.put("totalRevenue", totalRevenue);
        
        Map<Integer, Long> serviceBookingCount = new HashMap<>();
        for (PetService service : services) {
            serviceBookingCount.put(service.getId(), 0L);
        }
        
        for (Appointment a : appointments) {
            if (a.getServiceId() != null && serviceBookingCount.containsKey(a.getServiceId())) {
                serviceBookingCount.put(a.getServiceId(), serviceBookingCount.get(a.getServiceId()) + 1);
            }
        }
        
        result.put("serviceBookingCount", serviceBookingCount);
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getReviewStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Review> reviewWrapper = new LambdaQueryWrapper<>();
        reviewWrapper.eq(Review::getMerchantId, merchantId);
        List<Review> allReviews = reviewMapper.selectList(reviewWrapper);
        List<Review> reviews = allReviews.stream()
                .filter(r -> r.getCreatedAt() != null)
                .filter(r -> !r.getCreatedAt().isBefore(start) && !r.getCreatedAt().isAfter(end))
                .toList();
        
        result.put("totalReviews", reviews.size());
        
        Double avgRating = reviews.stream()
                .filter(r -> r.getRating() != null)
                .mapToInt(Review::getRating)
                .average()
                .orElse(0.0);
        result.put("avgRating", Math.round(avgRating * 10) / 10.0);
        
        Map<Integer, Long> ratingDistribution = new HashMap<>();
        for (int i = 1; i <= 5; i++) {
            ratingDistribution.put(i, 0L);
        }
        
        for (Review r : reviews) {
            if (r.getRating() != null && r.getRating() >= 1 && r.getRating() <= 5) {
                ratingDistribution.put(r.getRating(), ratingDistribution.get(r.getRating()) + 1);
            }
        }
        
        result.put("ratingDistribution", ratingDistribution);
        
        // 计算回复率
        long repliedCount = reviews.stream()
                .filter(r -> r.getReplyContent() != null && !r.getReplyContent().isEmpty())
                .count();
        double replyRate = reviews.size() > 0 ? (double) repliedCount / reviews.size() : 0;
        result.put("repliedCount", repliedCount);
        result.put("pendingCount", reviews.size() - repliedCount);
        result.put("replyRate", Math.round(replyRate * 100) / 100.0);
        
        // 计算平均回复时间 (分钟)
        List<Long> responseTimes = reviews.stream()
                .filter(r -> r.getReplyTime() != null && r.getCreatedAt() != null)
                .map(r -> ChronoUnit.MINUTES.between(r.getCreatedAt(), r.getReplyTime()))
                .filter(minutes -> minutes > 0)
                .collect(Collectors.toList());
        
        double avgResponseTime = responseTimes.isEmpty() ? 0 : 
                responseTimes.stream().mapToLong(Long::longValue).average().orElse(0.0);
        result.put("avgResponseTime", Math.round(avgResponseTime));
        
        return ApiResponse.success(result);
    }

    @Override
    public List<Map<String, Object>> getRevenueStatsForExport(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        List<Map<String, Object>> exportData = new ArrayList<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(start) && !a.getCreatedAt().isAfter(end))
                .toList();
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .toList();
        
        Map<LocalDate, BigDecimal> dailyRevenue = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            dailyRevenue.put(date, BigDecimal.ZERO);
        }
        
        for (Appointment a : appointments) {
            if (a.getCreatedAt() != null && "completed".equals(a.getStatus())) {
                LocalDate date = a.getCreatedAt().toLocalDate();
                if (dailyRevenue.containsKey(date)) {
                    BigDecimal current = dailyRevenue.get(date);
                    dailyRevenue.put(date, current.add(a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO));
                }
            }
        }
        
        for (ProductOrder o : orders) {
            if (o.getCreatedAt() != null && ("completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))) {
                LocalDate date = o.getCreatedAt().toLocalDate();
                if (dailyRevenue.containsKey(date)) {
                    BigDecimal current = dailyRevenue.get(date);
                    dailyRevenue.put(date, current.add(o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO));
                }
            }
        }
        
        for (Map.Entry<LocalDate, BigDecimal> entry : dailyRevenue.entrySet()) {
            Map<String, Object> row = new HashMap<>();
            row.put("date", entry.getKey().toString());
            row.put("revenue", entry.getValue());
            exportData.add(row);
        }
        
        return exportData;
    }

    @Override
    public List<Map<String, Object>> getAppointmentStatsForExport(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        List<Map<String, Object>> exportData = new ArrayList<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(wrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
                .toList();
        
        Map<LocalDate, Map<String, Long>> dailyStats = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            Map<String, Long> dayStat = new HashMap<>();
            dayStat.put("total", 0L);
            dayStat.put("completed", 0L);
            dayStat.put("cancelled", 0L);
            dailyStats.put(date, dayStat);
        }
        
        for (Appointment a : appointments) {
            LocalDate date = a.getAppointmentTime().toLocalDate();
            if (dailyStats.containsKey(date)) {
                Map<String, Long> dayStat = dailyStats.get(date);
                dayStat.put("total", dayStat.get("total") + 1);
                if ("completed".equals(a.getStatus())) {
                    dayStat.put("completed", dayStat.get("completed") + 1);
                } else if ("cancelled".equals(a.getStatus())) {
                    dayStat.put("cancelled", dayStat.get("cancelled") + 1);
                }
            }
        }
        
        for (Map.Entry<LocalDate, Map<String, Long>> entry : dailyStats.entrySet()) {
            Map<String, Object> row = new HashMap<>();
            row.put("date", entry.getKey().toString());
            row.put("total", entry.getValue().get("total"));
            row.put("completed", entry.getValue().get("completed"));
            row.put("cancelled", entry.getValue().get("cancelled"));
            exportData.add(row);
        }
        
        return exportData;
    }

    @Override
    public List<Map<String, Object>> getProductStatsForExport(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        List<Map<String, Object>> exportData = new ArrayList<>();
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(startDate.atStartOfDay()) && !o.getCreatedAt().isAfter(endDate.atTime(LocalTime.MAX)))
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .toList();
        
        Map<Integer, Map<String, Object>> productStats = new HashMap<>();
        
        for (ProductOrder order : orders) {
            LambdaQueryWrapper<ProductOrderItem> itemWrapper = new LambdaQueryWrapper<>();
            itemWrapper.eq(ProductOrderItem::getOrderId, order.getId());
            List<ProductOrderItem> items = productOrderItemMapper.selectList(itemWrapper);
            
            for (ProductOrderItem item : items) {
                if (!productStats.containsKey(item.getProductId())) {
                    Product product = productMapper.selectById(item.getProductId());
                    if (product != null) {
                        Map<String, Object> stat = new HashMap<>();
                        stat.put("productId", product.getId());
                        stat.put("productName", product.getName());
                        stat.put("category", product.getCategory());
                        stat.put("quantity", 0);
                        stat.put("revenue", BigDecimal.ZERO);
                        productStats.put(item.getProductId(), stat);
                    }
                }
                
                Map<String, Object> stat = productStats.get(item.getProductId());
                if (stat != null) {
                    stat.put("quantity", (Integer) stat.get("quantity") + item.getQuantity());
                    stat.put("revenue", ((BigDecimal) stat.get("revenue")).add(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()))));
                }
            }
        }
        
        exportData.addAll(productStats.values());
        
        return exportData;
    }

    @Override
    public ApiResponse<List<Review>> getRecentReviews(Integer merchantId, int limit) {
        LambdaQueryWrapper<Review> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Review::getMerchantId, merchantId)
               .orderByDesc(Review::getCreatedAt);
        
        List<Review> reviews = reviewMapper.selectList(wrapper);
        if (reviews.size() > limit) {
            reviews = reviews.subList(0, limit);
        }
        
        return ApiResponse.success(reviews);
    }

    @Override
    public ApiResponse<List<Appointment>> getRecentAppointments(Integer merchantId, int limit) {
        LambdaQueryWrapper<Appointment> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(Appointment::getMerchantId, merchantId)
               .orderByDesc(Appointment::getCreatedAt);
        
        List<Appointment> appointments = appointmentMapper.selectList(wrapper);
        if (appointments.size() > limit) {
            appointments = appointments.subList(0, limit);
        }
        
        return ApiResponse.success(appointments);
    }

    @Override
    public ApiResponse<List<ProductOrder>> getRecentOrders(Integer merchantId, int limit) {
        LambdaQueryWrapper<ProductOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ProductOrder::getMerchantId, merchantId)
               .orderByDesc(ProductOrder::getCreatedAt);
        
        List<ProductOrder> orders = productOrderMapper.selectList(wrapper);
        if (orders.size() > limit) {
            orders = orders.subList(0, limit);
        }
        
        return ApiResponse.success(orders);
    }

    @Override
    public ApiResponse<Map<String, Object>> getMonthlyStats(Integer merchantId, String month) {
        Map<String, Object> result = new HashMap<>();
        
        LocalDate startDate = LocalDate.parse(month + "-01");
        LocalDate endDate = startDate.plusMonths(1).minusDays(1);
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(start) && !a.getCreatedAt().isAfter(end))
                .toList();
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .toList();
        
        BigDecimal serviceRevenue = appointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal productRevenue = orders.stream()
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .map(o -> o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        result.put("month", month);
        result.put("totalRevenue", serviceRevenue.add(productRevenue));
        result.put("serviceRevenue", serviceRevenue);
        result.put("productRevenue", productRevenue);
        result.put("appointmentCount", appointments.size());
        result.put("completedAppointments", appointments.stream().filter(a -> "completed".equals(a.getStatus())).count());
        result.put("orderCount", orders.size());
        result.put("completedOrders", orders.stream().filter(o -> "completed".equals(o.getStatus())).count());
        
        Double avgRating = reviewMapper.getAverageRatingByMerchantId(merchantId);
        result.put("avgRating", avgRating != null ? Math.round(avgRating * 10) / 10.0 : 0.0);
        
        LambdaQueryWrapper<Review> reviewWrapper = new LambdaQueryWrapper<>();
        reviewWrapper.eq(Review::getMerchantId, merchantId);
        List<Review> allReviews = reviewMapper.selectList(reviewWrapper);
        List<Review> reviews = allReviews.stream()
                .filter(r -> r.getCreatedAt() != null)
                .filter(r -> !r.getCreatedAt().isBefore(start) && !r.getCreatedAt().isAfter(end))
                .toList();
        result.put("reviewCount", reviews.size());
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<Map<String, Object>> getYearlyStats(Integer merchantId, Integer year) {
        Map<String, Object> result = new HashMap<>();
        
        LocalDate startDate = LocalDate.of(year, 1, 1);
        LocalDate endDate = LocalDate.of(year, 12, 31);
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(start) && !a.getCreatedAt().isAfter(end))
                .toList();
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .toList();
        
        BigDecimal serviceRevenue = appointments.stream()
                .filter(a -> "completed".equals(a.getStatus()))
                .map(a -> a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal productRevenue = orders.stream()
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .map(o -> o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        result.put("year", year);
        result.put("totalRevenue", serviceRevenue.add(productRevenue));
        result.put("serviceRevenue", serviceRevenue);
        result.put("productRevenue", productRevenue);
        result.put("totalAppointments", appointments.size());
        result.put("completedAppointments", appointments.stream().filter(a -> "completed".equals(a.getStatus())).count());
        result.put("totalOrders", orders.size());
        result.put("completedOrders", orders.stream().filter(o -> "completed".equals(o.getStatus())).count());
        
        Map<String, BigDecimal> monthlyRevenue = new LinkedHashMap<>();
        for (int i = 1; i <= 12; i++) {
            monthlyRevenue.put(String.format("%02d", i), BigDecimal.ZERO);
        }
        
        for (Appointment a : appointments) {
            if (a.getCreatedAt() != null && "completed".equals(a.getStatus())) {
                String monthKey = String.format("%02d", a.getCreatedAt().getMonthValue());
                BigDecimal current = monthlyRevenue.get(monthKey);
                monthlyRevenue.put(monthKey, current.add(a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO));
            }
        }
        
        for (ProductOrder o : orders) {
            if (o.getCreatedAt() != null && ("completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))) {
                String monthKey = String.format("%02d", o.getCreatedAt().getMonthValue());
                BigDecimal current = monthlyRevenue.get(monthKey);
                monthlyRevenue.put(monthKey, current.add(o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO));
            }
        }
        
        result.put("monthlyRevenue", monthlyRevenue);
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getProductSalesRanking(Integer merchantId, int limit, LocalDate startDate, LocalDate endDate) {
        List<Map<String, Object>> ranking = new ArrayList<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .toList();
        
        Map<Integer, Map<String, Object>> productStats = new HashMap<>();
        
        for (ProductOrder order : orders) {
            LambdaQueryWrapper<ProductOrderItem> itemWrapper = new LambdaQueryWrapper<>();
            itemWrapper.eq(ProductOrderItem::getOrderId, order.getId());
            List<ProductOrderItem> items = productOrderItemMapper.selectList(itemWrapper);
            
            for (ProductOrderItem item : items) {
                if (!productStats.containsKey(item.getProductId())) {
                    Product product = productMapper.selectById(item.getProductId());
                    if (product != null) {
                        Map<String, Object> stat = new HashMap<>();
                        stat.put("productId", product.getId());
                        stat.put("productName", product.getName());
                        stat.put("image", product.getImage());
                        stat.put("price", product.getPrice());
                        stat.put("category", product.getCategory());
                        stat.put("quantity", 0);
                        stat.put("revenue", BigDecimal.ZERO);
                        productStats.put(item.getProductId(), stat);
                    }
                }
                
                Map<String, Object> stat = productStats.get(item.getProductId());
                if (stat != null) {
                    stat.put("quantity", (Integer) stat.get("quantity") + item.getQuantity());
                    stat.put("revenue", ((BigDecimal) stat.get("revenue")).add(item.getPrice().multiply(BigDecimal.valueOf(item.getQuantity()))));
                }
            }
        }
        
        ranking.addAll(productStats.values());
        
        ranking.sort((a, b) -> {
            BigDecimal revenueA = (BigDecimal) a.get("revenue");
            BigDecimal revenueB = (BigDecimal) b.get("revenue");
            return revenueB.compareTo(revenueA);
        });
        
        if (ranking.size() > limit) {
            ranking = ranking.subList(0, limit);
        }
        
        for (int i = 0; i < ranking.size(); i++) {
            ranking.get(i).put("rank", i + 1);
        }
        
        return ApiResponse.success(ranking);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getServiceBookingRanking(Integer merchantId, int limit, LocalDate startDate, LocalDate endDate) {
        List<Map<String, Object>> ranking = new ArrayList<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .filter(a -> !a.getAppointmentTime().isBefore(start) && !a.getAppointmentTime().isAfter(end))
                .filter(a -> "completed".equals(a.getStatus()))
                .toList();
        
        Map<Integer, Map<String, Object>> serviceStats = new HashMap<>();
        
        for (Appointment a : appointments) {
            if (a.getServiceId() == null) continue;
            
            if (!serviceStats.containsKey(a.getServiceId())) {
                PetService service = petServiceMapper.selectById(a.getServiceId());
                if (service != null) {
                    Map<String, Object> stat = new HashMap<>();
                    stat.put("serviceId", service.getId());
                    stat.put("serviceName", service.getName());
                    stat.put("image", service.getImage());
                    stat.put("price", service.getPrice());
                    stat.put("category", service.getCategory());
                    stat.put("bookingCount", 0);
                    stat.put("revenue", BigDecimal.ZERO);
                    serviceStats.put(service.getId(), stat);
                }
            }
            
            Map<String, Object> stat = serviceStats.get(a.getServiceId());
            if (stat != null) {
                stat.put("bookingCount", (Integer) stat.get("bookingCount") + 1);
                stat.put("revenue", ((BigDecimal) stat.get("revenue")).add(a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO));
            }
        }
        
        ranking.addAll(serviceStats.values());
        
        ranking.sort((a, b) -> {
            Integer countA = (Integer) a.get("bookingCount");
            Integer countB = (Integer) b.get("bookingCount");
            return countB.compareTo(countA);
        });
        
        if (ranking.size() > limit) {
            ranking = ranking.subList(0, limit);
        }
        
        for (int i = 0; i < ranking.size(); i++) {
            ranking.get(i).put("rank", i + 1);
        }
        
        return ApiResponse.success(ranking);
    }

    @Override
    public ApiResponse<Map<String, Object>> getCustomerStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> result = new HashMap<>();
        LocalDateTime start = startDate.atStartOfDay();
        LocalDateTime end = endDate.atTime(LocalTime.MAX);
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(start) && !a.getCreatedAt().isAfter(end))
                .toList();
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(start) && !o.getCreatedAt().isAfter(end))
                .toList();
        
        Set<Integer> uniqueUserIds = new HashSet<>();
        for (Appointment a : appointments) {
            if (a.getUserId() != null) {
                uniqueUserIds.add(a.getUserId());
            }
        }
        for (ProductOrder o : orders) {
            if (o.getUserId() != null) {
                uniqueUserIds.add(o.getUserId());
            }
        }
        
        result.put("totalCustomers", uniqueUserIds.size());
        
        List<User> users = userMapper.selectBatchIds(uniqueUserIds);
        long newCustomers = users.stream()
                .filter(u -> u.getCreatedAt() != null)
                .filter(u -> !u.getCreatedAt().isBefore(start) && !u.getCreatedAt().isAfter(end))
                .count();
        result.put("newCustomers", newCustomers);
        
        Map<Integer, Integer> customerOrderCount = new HashMap<>();
        for (Appointment a : appointments) {
            if (a.getUserId() != null) {
                customerOrderCount.put(a.getUserId(), customerOrderCount.getOrDefault(a.getUserId(), 0) + 1);
            }
        }
        for (ProductOrder o : orders) {
            if (o.getUserId() != null) {
                customerOrderCount.put(o.getUserId(), customerOrderCount.getOrDefault(o.getUserId(), 0) + 1);
            }
        }
        
        double avgOrdersPerCustomer = uniqueUserIds.size() > 0 ? (double) (appointments.size() + orders.size()) / uniqueUserIds.size() : 0;
        result.put("avgOrdersPerCustomer", Math.round(avgOrdersPerCustomer * 100) / 100.0);
        
        return ApiResponse.success(result);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getOrderTrend(Integer merchantId, LocalDate startDate, LocalDate endDate, String groupBy) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        Map<LocalDate, Long> dailyOrderCount = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            dailyOrderCount.put(date, 0L);
        }
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getAppointmentTime() != null)
                .filter(a -> !a.getAppointmentTime().isBefore(startDate.atStartOfDay()) && !a.getAppointmentTime().isAfter(endDate.atTime(LocalTime.MAX)))
                .toList();
        
        for (Appointment a : appointments) {
            LocalDate date = a.getAppointmentTime().toLocalDate();
            if (dailyOrderCount.containsKey(date)) {
                dailyOrderCount.put(date, dailyOrderCount.get(date) + 1);
            }
        }
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(startDate.atStartOfDay()) && !o.getCreatedAt().isAfter(endDate.atTime(LocalTime.MAX)))
                .toList();
        
        for (ProductOrder o : orders) {
            LocalDate date = o.getCreatedAt().toLocalDate();
            if (dailyOrderCount.containsKey(date)) {
                dailyOrderCount.put(date, dailyOrderCount.get(date) + 1);
            }
        }
        
        if ("day".equals(groupBy)) {
            for (Map.Entry<LocalDate, Long> entry : dailyOrderCount.entrySet()) {
                Map<String, Object> point = new HashMap<>();
                point.put("date", entry.getKey().toString());
                point.put("orderCount", entry.getValue());
                trend.add(point);
            }
        } else if ("week".equals(groupBy)) {
            Map<String, Long> weeklyCount = new LinkedHashMap<>();
            for (Map.Entry<LocalDate, Long> entry : dailyOrderCount.entrySet()) {
                String weekKey = entry.getKey().getYear() + "-W" + String.format("%02d", entry.getKey().get(IsoFields.WEEK_OF_WEEK_BASED_YEAR));
                weeklyCount.put(weekKey, weeklyCount.getOrDefault(weekKey, 0L) + entry.getValue());
            }
            for (Map.Entry<String, Long> entry : weeklyCount.entrySet()) {
                Map<String, Object> point = new HashMap<>();
                point.put("week", entry.getKey());
                point.put("orderCount", entry.getValue());
                trend.add(point);
            }
        } else if ("month".equals(groupBy)) {
            Map<String, Long> monthlyCount = new LinkedHashMap<>();
            for (Map.Entry<LocalDate, Long> entry : dailyOrderCount.entrySet()) {
                String monthKey = entry.getKey().getYear() + "-" + String.format("%02d", entry.getKey().getMonthValue());
                monthlyCount.put(monthKey, monthlyCount.getOrDefault(monthKey, 0L) + entry.getValue());
            }
            for (Map.Entry<String, Long> entry : monthlyCount.entrySet()) {
                Map<String, Object> point = new HashMap<>();
                point.put("month", entry.getKey());
                point.put("orderCount", entry.getValue());
                trend.add(point);
            }
        }
        
        return ApiResponse.success(trend);
    }

    @Override
    public ApiResponse<List<Map<String, Object>>> getRevenueTrend(Integer merchantId, LocalDate startDate, LocalDate endDate, String groupBy) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        Map<LocalDate, BigDecimal> dailyRevenue = new TreeMap<>();
        for (LocalDate date = startDate; !date.isAfter(endDate); date = date.plusDays(1)) {
            dailyRevenue.put(date, BigDecimal.ZERO);
        }
        
        LambdaQueryWrapper<Appointment> apptWrapper = new LambdaQueryWrapper<>();
        apptWrapper.eq(Appointment::getMerchantId, merchantId);
        List<Appointment> allAppointments = appointmentMapper.selectList(apptWrapper);
        List<Appointment> appointments = allAppointments.stream()
                .filter(a -> a.getCreatedAt() != null)
                .filter(a -> !a.getCreatedAt().isBefore(startDate.atStartOfDay()) && !a.getCreatedAt().isAfter(endDate.atTime(LocalTime.MAX)))
                .filter(a -> "completed".equals(a.getStatus()))
                .toList();
        
        for (Appointment a : appointments) {
            if (a.getCreatedAt() != null) {
                LocalDate date = a.getCreatedAt().toLocalDate();
                if (dailyRevenue.containsKey(date)) {
                    BigDecimal current = dailyRevenue.get(date);
                    dailyRevenue.put(date, current.add(a.getTotalPrice() != null ? a.getTotalPrice() : BigDecimal.ZERO));
                }
            }
        }
        
        LambdaQueryWrapper<ProductOrder> orderWrapper = new LambdaQueryWrapper<>();
        orderWrapper.eq(ProductOrder::getMerchantId, merchantId);
        List<ProductOrder> allOrders = productOrderMapper.selectList(orderWrapper);
        List<ProductOrder> orders = allOrders.stream()
                .filter(o -> o.getCreatedAt() != null)
                .filter(o -> !o.getCreatedAt().isBefore(startDate.atStartOfDay()) && !o.getCreatedAt().isAfter(endDate.atTime(LocalTime.MAX)))
                .filter(o -> "completed".equals(o.getStatus()) || "paid".equals(o.getStatus()) || "shipped".equals(o.getStatus()))
                .toList();
        
        for (ProductOrder o : orders) {
            if (o.getCreatedAt() != null) {
                LocalDate date = o.getCreatedAt().toLocalDate();
                if (dailyRevenue.containsKey(date)) {
                    BigDecimal current = dailyRevenue.get(date);
                    dailyRevenue.put(date, current.add(o.getTotalPrice() != null ? o.getTotalPrice() : BigDecimal.ZERO));
                }
            }
        }
        
        if ("day".equals(groupBy)) {
            for (Map.Entry<LocalDate, BigDecimal> entry : dailyRevenue.entrySet()) {
                Map<String, Object> point = new HashMap<>();
                point.put("date", entry.getKey().toString());
                point.put("revenue", entry.getValue());
                trend.add(point);
            }
        } else if ("week".equals(groupBy)) {
            Map<String, BigDecimal> weeklyRevenue = new LinkedHashMap<>();
            for (Map.Entry<LocalDate, BigDecimal> entry : dailyRevenue.entrySet()) {
                String weekKey = entry.getKey().getYear() + "-W" + String.format("%02d", entry.getKey().get(IsoFields.WEEK_OF_WEEK_BASED_YEAR));
                weeklyRevenue.put(weekKey, weeklyRevenue.getOrDefault(weekKey, BigDecimal.ZERO).add(entry.getValue()));
            }
            for (Map.Entry<String, BigDecimal> entry : weeklyRevenue.entrySet()) {
                Map<String, Object> point = new HashMap<>();
                point.put("week", entry.getKey());
                point.put("revenue", entry.getValue());
                trend.add(point);
            }
        } else if ("month".equals(groupBy)) {
            Map<String, BigDecimal> monthlyRevenue = new LinkedHashMap<>();
            for (Map.Entry<LocalDate, BigDecimal> entry : dailyRevenue.entrySet()) {
                String monthKey = entry.getKey().getYear() + "-" + String.format("%02d", entry.getKey().getMonthValue());
                monthlyRevenue.put(monthKey, monthlyRevenue.getOrDefault(monthKey, BigDecimal.ZERO).add(entry.getValue()));
            }
            for (Map.Entry<String, BigDecimal> entry : monthlyRevenue.entrySet()) {
                Map<String, Object> point = new HashMap<>();
                point.put("month", entry.getKey());
                point.put("revenue", entry.getValue());
                trend.add(point);
            }
        }
        
        return ApiResponse.success(trend);
    }
}
