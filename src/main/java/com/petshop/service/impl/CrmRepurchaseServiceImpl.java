package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.CrmRepurchaseService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmRepurchaseServiceImpl implements CrmRepurchaseService {

    @Resource
    private CrmCustomerMapper crmCustomerMapper;

    @Resource
    private CrmMemberMapper crmMemberMapper;

    @Resource
    private AppointmentMapper appointmentMapper;

    @Resource
    private ProductOrderMapper productOrderMapper;

    @Resource
    private ProductMapper productMapper;

    @Resource
    private PetServiceMapper petServiceMapper;

    @Resource
    private UserMapper userMapper;

    @Override
    public Map<String, Object> getRepurchaseAnalysis(Integer customerId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        Map<String, Object> analysis = new HashMap<>();
        analysis.put("customer", customer);

        List<Appointment> appointments = appointmentMapper.selectList(
            new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, customer.getUserId())
                .orderByAsc(Appointment::getAppointmentTime)
        );

        List<ProductOrder> orders = productOrderMapper.selectList(
            new LambdaQueryWrapper<ProductOrder>()
                .eq(ProductOrder::getUserId, customer.getUserId())
                .orderByAsc(ProductOrder::getCreatedAt)
        );

        int totalPurchases = appointments.size() + orders.size();
        analysis.put("totalPurchases", totalPurchases);

        if (totalPurchases > 1) {
            analysis.put("repurchaseCount", totalPurchases - 1);
            analysis.put("repurchaseRate", (totalPurchases - 1) * 100.0 / totalPurchases);
        } else {
            analysis.put("repurchaseCount", 0);
            analysis.put("repurchaseRate", 0.0);
        }

        if (!appointments.isEmpty() || !orders.isEmpty()) {
            LocalDateTime firstPurchase = null;
            LocalDateTime lastPurchase = null;

            if (!appointments.isEmpty()) {
                firstPurchase = appointments.get(0).getAppointmentTime();
                lastPurchase = appointments.get(appointments.size() - 1).getAppointmentTime();
            }

            if (!orders.isEmpty()) {
                if (firstPurchase == null || orders.get(0).getCreatedAt().isBefore(firstPurchase)) {
                    firstPurchase = orders.get(0).getCreatedAt();
                }
                if (lastPurchase == null || orders.get(orders.size() - 1).getCreatedAt().isAfter(lastPurchase)) {
                    lastPurchase = orders.get(orders.size() - 1).getCreatedAt();
                }
            }

            if (firstPurchase != null && lastPurchase != null) {
                long daysBetween = ChronoUnit.DAYS.between(firstPurchase, lastPurchase);
                analysis.put("customerAge", daysBetween);
                
                if (totalPurchases > 1) {
                    analysis.put("averagePurchaseCycle", daysBetween / (totalPurchases - 1));
                }
            }
        }

        analysis.put("totalConsumption", customer.getTotalConsumption());
        analysis.put("consumptionCount", customer.getConsumptionCount());

        return analysis;
    }

    @Override
    public Map<String, Object> getOverallRepurchaseStatistics() {
        Map<String, Object> statistics = new HashMap<>();

        long totalCustomers = crmCustomerMapper.selectCount(null);
        statistics.put("totalCustomers", totalCustomers);

        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(null);
        
        long repurchaseCustomers = allCustomers.stream()
                .filter(c -> c.getConsumptionCount() != null && c.getConsumptionCount() > 1)
                .count();
        statistics.put("repurchaseCustomers", repurchaseCustomers);

        if (totalCustomers > 0) {
            statistics.put("overallRepurchaseRate", repurchaseCustomers * 100.0 / totalCustomers);
        }

        BigDecimal totalConsumption = allCustomers.stream()
                .map(CrmCustomer::getTotalConsumption)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        statistics.put("totalConsumption", totalConsumption);

        int totalConsumptionCount = allCustomers.stream()
                .mapToInt(c -> c.getConsumptionCount() != null ? c.getConsumptionCount() : 0)
                .sum();
        statistics.put("totalConsumptionCount", totalConsumptionCount);

        if (repurchaseCustomers > 0) {
            BigDecimal repurchaseConsumption = allCustomers.stream()
                    .filter(c -> c.getConsumptionCount() != null && c.getConsumptionCount() > 1)
                    .map(CrmCustomer::getTotalConsumption)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            statistics.put("repurchaseConsumption", repurchaseConsumption);
            
            if (totalConsumption.compareTo(BigDecimal.ZERO) > 0) {
                statistics.put("repurchaseConsumptionRate", 
                    repurchaseConsumption.multiply(new BigDecimal("100")).divide(totalConsumption, 2));
            }
        }

        return statistics;
    }

    @Override
    public List<Map<String, Object>> getRepurchaseTrend(Integer days) {
        List<Map<String, Object>> trend = new ArrayList<>();
        
        LocalDate endDate = LocalDate.now();
        LocalDate startDate = endDate.minusDays(days);

        while (startDate.isBefore(endDate) || startDate.isEqual(endDate)) {
            Map<String, Object> dayData = new HashMap<>();
            dayData.put("date", startDate.toString());

            long newCustomers = crmCustomerMapper.selectCount(
                new LambdaQueryWrapper<CrmCustomer>()
                    .between(CrmCustomer::getCreatedAt, startDate.atStartOfDay(), startDate.plusDays(1).atStartOfDay())
            );
            dayData.put("newCustomers", newCustomers);

            long repurchaseCustomers = crmCustomerMapper.selectList(
                new LambdaQueryWrapper<CrmCustomer>()
                    .eq(CrmCustomer::getLastConsumptionDate, startDate)
                    .gt(CrmCustomer::getConsumptionCount, 1)
            ).size();
            dayData.put("repurchaseCustomers", repurchaseCustomers);

            trend.add(dayData);
            startDate = startDate.plusDays(1);
        }

        return trend;
    }

    @Override
    public List<CrmCustomer> getHighRepurchaseCustomers(int minRepurchases) {
        List<CrmCustomer> customers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .ge(CrmCustomer::getConsumptionCount, minRepurchases)
                .orderByDesc(CrmCustomer::getConsumptionCount)
        );
        
        customers.forEach(c -> {
            if (c.getUserId() != null) {
                c.setUser(userMapper.selectById(c.getUserId()));
            }
        });
        
        return customers;
    }

    @Override
    public List<CrmCustomer> getAtRiskCustomers(Integer daysSinceLastPurchase) {
        LocalDate thresholdDate = LocalDate.now().minusDays(daysSinceLastPurchase);
        
        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getStatus, "active")
                .gt(CrmCustomer::getConsumptionCount, 1)
        );

        return allCustomers.stream()
                .filter(c -> c.getLastConsumptionDate() != null)
                .filter(c -> c.getLastConsumptionDate().isBefore(thresholdDate))
                .collect(Collectors.toList());
    }

    @Override
    public List<CrmCustomer> getPotentialRepurchaseCustomers() {
        List<CrmCustomer> customers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getStatus, "active")
                .ge(CrmCustomer::getConsumptionCount, 1)
        );

        LocalDate now = LocalDate.now();
        return customers.stream()
                .filter(c -> {
                    if (c.getLastConsumptionDate() == null) return false;
                    
                    long daysSinceLastPurchase = ChronoUnit.DAYS.between(c.getLastConsumptionDate(), now);
                    
                    if (c.getConsumptionCount() > 5) {
                        return daysSinceLastPurchase >= 30 && daysSinceLastPurchase <= 60;
                    } else if (c.getConsumptionCount() > 2) {
                        return daysSinceLastPurchase >= 60 && daysSinceLastPurchase <= 90;
                    } else {
                        return daysSinceLastPurchase >= 90 && daysSinceLastPurchase <= 180;
                    }
                })
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getCustomerLifetimeValue(Integer customerId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        Map<String, Object> clv = new HashMap<>();
        clv.put("customer", customer);

        BigDecimal totalRevenue = customer.getTotalConsumption();
        clv.put("totalRevenue", totalRevenue);

        int purchaseCount = customer.getConsumptionCount() != null ? customer.getConsumptionCount() : 0;
        clv.put("purchaseCount", purchaseCount);

        if (purchaseCount > 0) {
            clv.put("averageOrderValue", totalRevenue.divide(new BigDecimal(purchaseCount), 2));
        }

        if (customer.getCreatedAt() != null) {
            long customerAgeInMonths = ChronoUnit.MONTHS.between(customer.getCreatedAt(), LocalDateTime.now());
            clv.put("customerAgeInMonths", customerAgeInMonths);
            
            if (customerAgeInMonths > 0) {
                clv.put("monthlyValue", totalRevenue.divide(new BigDecimal(customerAgeInMonths), 2));
                clv.put("projectedAnnualValue", totalRevenue.divide(new BigDecimal(customerAgeInMonths), 2)
                        .multiply(new BigDecimal(12)));
            }
        }

        if (customer.getLastConsumptionDate() != null) {
            long daysSinceLastPurchase = ChronoUnit.DAYS.between(customer.getLastConsumptionDate(), LocalDate.now());
            clv.put("daysSinceLastPurchase", daysSinceLastPurchase);
            
            double churnRisk = calculateChurnRisk(daysSinceLastPurchase, purchaseCount);
            clv.put("churnRisk", churnRisk);
        }

        return clv;
    }

    @Override
    public List<Map<String, Object>> getProductRepurchaseRanking(int limit) {
        List<Map<String, Object>> ranking = new ArrayList<>();

        List<ProductOrderItem> allOrderItems = new ArrayList<>();
        List<ProductOrder> orders = productOrderMapper.selectList(null);
        
        for (ProductOrder order : orders) {
            List<ProductOrderItem> orderItems = productOrderItemMapper.selectList(
                new LambdaQueryWrapper<ProductOrderItem>()
                    .eq(ProductOrderItem::getOrderId, order.getId())
            );
            allOrderItems.addAll(orderItems);
        }

        Map<Integer, Long> productRepurchaseCount = allOrderItems.stream()
                .collect(Collectors.groupingBy(ProductOrderItem::getProductId, Collectors.counting()));

        productRepurchaseCount.entrySet().stream()
                .sorted(Map.Entry.<Integer, Long>comparingByValue().reversed())
                .limit(limit)
                .forEach(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    Product product = productMapper.selectById(entry.getKey());
                    item.put("product", product);
                    item.put("repurchaseCount", entry.getValue());
                    if (product != null) {
                        item.put("productName", product.getName());
                        item.put("totalRevenue", product.getPrice()
                                .multiply(new BigDecimal(entry.getValue())));
                    }
                    ranking.add(item);
                });

        return ranking;
    }

    @Override
    public List<Map<String, Object>> getServiceRepurchaseRanking(int limit) {
        List<Map<String, Object>> ranking = new ArrayList<>();

        List<Appointment> appointments = appointmentMapper.selectList(null);

        Map<Integer, Long> serviceRepurchaseCount = appointments.stream()
                .collect(Collectors.groupingBy(Appointment::getServiceId, Collectors.counting()));

        serviceRepurchaseCount.entrySet().stream()
                .sorted(Map.Entry.<Integer, Long>comparingByValue().reversed())
                .limit(limit)
                .forEach(entry -> {
                    Map<String, Object> item = new HashMap<>();
                    PetService service = petServiceMapper.selectById(entry.getKey());
                    item.put("service", service);
                    item.put("repurchaseCount", entry.getValue());
                    if (service != null) {
                        item.put("serviceName", service.getName());
                        item.put("totalRevenue", service.getPrice()
                                .multiply(new BigDecimal(entry.getValue())));
                    }
                    ranking.add(item);
                });

        return ranking;
    }

    @Override
    public Map<String, Object> generateRepurchaseRecommendation(Integer customerId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        Map<String, Object> recommendation = new HashMap<>();
        recommendation.put("customer", customer);

        List<Appointment> appointments = appointmentMapper.selectList(
            new LambdaQueryWrapper<Appointment>()
                .eq(Appointment::getUserId, customer.getUserId())
                .orderByDesc(Appointment::getAppointmentTime)
        );

        List<ProductOrder> orders = productOrderMapper.selectList(
            new LambdaQueryWrapper<ProductOrder>()
                .eq(ProductOrder::getUserId, customer.getUserId())
                .orderByDesc(ProductOrder::getCreatedAt)
        );

        List<String> recommendations = new ArrayList<>();
        List<String> recommendedProducts = new ArrayList<>();
        List<String> recommendedServices = new ArrayList<>();

        if (!appointments.isEmpty()) {
            Integer lastServiceId = appointments.get(0).getServiceId();
            PetService lastService = petServiceMapper.selectById(lastServiceId);
            if (lastService != null) {
                recommendedServices.add(lastService.getName());
                
                List<Appointment> sameServiceAppointments = appointments.stream()
                        .filter(a -> a.getServiceId().equals(lastServiceId))
                        .collect(Collectors.toList());
                
                if (sameServiceAppointments.size() >= 2) {
                    recommendations.add("该客户经常使用" + lastService.getName() + "服务，可推荐相关套餐");
                }
            }
        }

        if (!orders.isEmpty()) {
            Map<Integer, Integer> productFrequency = new HashMap<>();
            for (ProductOrder order : orders) {
                List<ProductOrderItem> items = productOrderItemMapper.selectList(
                    new LambdaQueryWrapper<ProductOrderItem>()
                        .eq(ProductOrderItem::getOrderId, order.getId())
                );
                for (ProductOrderItem item : items) {
                    productFrequency.put(item.getProductId(), 
                            productFrequency.getOrDefault(item.getProductId(), 0) + item.getQuantity());
                }
            }

            productFrequency.entrySet().stream()
                    .sorted(Map.Entry.<Integer, Integer>comparingByValue().reversed())
                    .limit(3)
                    .forEach(entry -> {
                        Product product = productMapper.selectById(entry.getKey());
                        if (product != null) {
                            recommendedProducts.add(product.getName());
                        }
                    });

            if (!recommendedProducts.isEmpty()) {
                recommendations.add("客户偏好的产品：" + String.join(", ", recommendedProducts));
            }
        }

        if (customer.getLastConsumptionDate() != null) {
            long daysSinceLastPurchase = ChronoUnit.DAYS.between(customer.getLastConsumptionDate(), LocalDate.now());
            if (daysSinceLastPurchase > 60) {
                recommendations.add("客户已超过" + daysSinceLastPurchase + "天未消费，建议发送优惠券激活");
            }
        }

        recommendation.put("recommendedProducts", recommendedProducts);
        recommendation.put("recommendedServices", recommendedServices);
        recommendation.put("recommendations", recommendations);

        return recommendation;
    }

    @Override
    public List<Map<String, Object>> getRepurchaseReminders() {
        List<Map<String, Object>> reminders = new ArrayList<>();

        List<CrmCustomer> potentialCustomers = getPotentialRepurchaseCustomers();

        for (CrmCustomer customer : potentialCustomers) {
            Map<String, Object> reminder = new HashMap<>();
            reminder.put("customer", customer);

            if (customer.getLastConsumptionDate() != null) {
                long daysSinceLastPurchase = ChronoUnit.DAYS.between(customer.getLastConsumptionDate(), LocalDate.now());
                reminder.put("daysSinceLastPurchase", daysSinceLastPurchase);
            }

            String reminderType;
            if (customer.getConsumptionCount() > 5) {
                reminderType = "high_value_reminder";
            } else if (customer.getConsumptionCount() > 2) {
                reminderType = "regular_reminder";
            } else {
                reminderType = "new_customer_reminder";
            }
            reminder.put("reminderType", reminderType);

            String suggestedAction;
            if (customer.getConsumptionCount() > 5) {
                suggestedAction = "发送 VIP 专属优惠券";
            } else if (customer.getConsumptionCount() > 2) {
                suggestedAction = "发送一般优惠券";
            } else {
                suggestedAction = "发送新人关怀短信";
            }
            reminder.put("suggestedAction", suggestedAction);

            reminders.add(reminder);
        }

        return reminders;
    }

    @Override
    @Transactional
    public void sendRepurchaseReminders() {
        List<Map<String, Object>> reminders = getRepurchaseReminders();

        for (Map<String, Object> reminder : reminders) {
            CrmCustomer customer = (CrmCustomer) reminder.get("customer");
            
            String reminderType = (String) reminder.get("reminderType");
            
        }
    }

    @Override
    public Map<String, Object> getRepurchaseRateByTimeRange(String timeRange) {
        Map<String, Object> result = new HashMap<>();
        result.put("timeRange", timeRange);

        LocalDate now = LocalDate.now();
        LocalDate startDate;

        switch (timeRange) {
            case "7d":
                startDate = now.minusDays(7);
                break;
            case "30d":
                startDate = now.minusDays(30);
                break;
            case "90d":
                startDate = now.minusDays(90);
                break;
            case "1y":
                startDate = now.minusYears(1);
                break;
            default:
                startDate = now.minusDays(30);
        }

        List<CrmCustomer> customers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .between(CrmCustomer::getCreatedAt, startDate.atStartOfDay(), LocalDateTime.now())
        );

        long totalCustomers = customers.size();
        long repurchaseCustomers = customers.stream()
                .filter(c -> c.getConsumptionCount() != null && c.getConsumptionCount() > 1)
                .count();

        result.put("totalCustomers", totalCustomers);
        result.put("repurchaseCustomers", repurchaseCustomers);
        
        if (totalCustomers > 0) {
            result.put("repurchaseRate", repurchaseCustomers * 100.0 / totalCustomers);
        } else {
            result.put("repurchaseRate", 0.0);
        }

        return result;
    }

    @Override
    public List<CrmCustomer> getChurnedCustomers(Integer months) {
        LocalDate thresholdDate = LocalDate.now().minusMonths(months);
        
        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getStatus, "active")
                .ge(CrmCustomer::getConsumptionCount, 2)
        );

        return allCustomers.stream()
                .filter(c -> c.getLastConsumptionDate() != null)
                .filter(c -> c.getLastConsumptionDate().isBefore(thresholdDate))
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getChurnAnalysis() {
        Map<String, Object> analysis = new HashMap<>();

        List<CrmCustomer> churnedCustomers1Month = getChurnedCustomers(1);
        List<CrmCustomer> churnedCustomers3Months = getChurnedCustomers(3);
        List<CrmCustomer> churnedCustomers6Months = getChurnedCustomers(6);

        analysis.put("churnedCustomers1Month", churnedCustomers1Month.size());
        analysis.put("churnedCustomers3Months", churnedCustomers3Months.size());
        analysis.put("churnedCustomers6Months", churnedCustomers6Months.size());

        long totalCustomers = crmCustomerMapper.selectCount(null);
        
        if (totalCustomers > 0) {
            analysis.put("churnRate1Month", churnedCustomers1Month.size() * 100.0 / totalCustomers);
            analysis.put("churnRate3Month", churnedCustomers3Months.size() * 100.0 / totalCustomers);
            analysis.put("churnRate6Month", churnedCustomers6Months.size() * 100.0 / totalCustomers);
        }

        if (!churnedCustomers3Months.isEmpty()) {
            BigDecimal lostRevenue = churnedCustomers3Months.stream()
                    .map(CrmCustomer::getTotalConsumption)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            analysis.put("estimatedLostRevenue", lostRevenue);
        }

        return analysis;
    }

    @Override
    public List<Map<String, Object>> getRepurchaseSegmentation() {
        List<Map<String, Object>> segmentation = new ArrayList<>();

        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getStatus, "active")
        );

        Map<String, List<CrmCustomer>> segments = new HashMap<>();
        segments.put("high_value", allCustomers.stream()
                .filter(c -> c.getTotalConsumption() != null && c.getTotalConsumption().compareTo(new BigDecimal("5000")) >= 0)
                .collect(Collectors.toList()));
        segments.put("medium_value", allCustomers.stream()
                .filter(c -> c.getTotalConsumption() != null && c.getTotalConsumption().compareTo(new BigDecimal("1000")) >= 0 
                           && c.getTotalConsumption().compareTo(new BigDecimal("5000")) < 0)
                .collect(Collectors.toList()));
        segments.put("low_value", allCustomers.stream()
                .filter(c -> c.getTotalConsumption() == null || c.getTotalConsumption().compareTo(new BigDecimal("1000")) < 0)
                .collect(Collectors.toList()));

        for (Map.Entry<String, List<CrmCustomer>> entry : segments.entrySet()) {
            Map<String, Object> segment = new HashMap<>();
            segment.put("segment", entry.getKey());
            segment.put("customerCount", entry.getValue().size());
            
            if (!entry.getValue().isEmpty()) {
                double avgRepurchaseRate = entry.getValue().stream()
                        .filter(c -> c.getConsumptionCount() != null && c.getConsumptionCount() > 1)
                        .count() * 100.0 / entry.getValue().size();
                segment.put("avgRepurchaseRate", avgRepurchaseRate);
                
                BigDecimal avgConsumption = entry.getValue().stream()
                        .map(CrmCustomer::getTotalConsumption)
                        .reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(new BigDecimal(entry.getValue().size()), 2);
                segment.put("avgConsumption", avgConsumption);
            }

            segmentation.add(segment);
        }

        return segmentation;
    }

    @Override
    public Map<String, Object> predictRepurchaseProbability(Integer customerId) {
        CrmCustomer customer = crmCustomerMapper.selectById(customerId);
        if (customer == null) {
            throw new RuntimeException("客户不存在");
        }

        Map<String, Object> prediction = new HashMap<>();
        prediction.put("customer", customer);

        double baseProbability = 50.0;

        if (customer.getConsumptionCount() != null) {
            if (customer.getConsumptionCount() > 5) {
                baseProbability += 30.0;
            } else if (customer.getConsumptionCount() > 2) {
                baseProbability += 15.0;
            }
        }

        if (customer.getLastConsumptionDate() != null) {
            long daysSinceLastPurchase = ChronoUnit.DAYS.between(customer.getLastConsumptionDate(), LocalDate.now());
            
            if (daysSinceLastPurchase < 30) {
                baseProbability += 20.0;
            } else if (daysSinceLastPurchase < 60) {
                baseProbability += 10.0;
            } else if (daysSinceLastPurchase < 90) {
                baseProbability -= 10.0;
            } else {
                baseProbability -= 30.0;
            }
        }

        if (customer.getTotalConsumption() != null) {
            if (customer.getTotalConsumption().compareTo(new BigDecimal("5000")) >= 0) {
                baseProbability += 15.0;
            } else if (customer.getTotalConsumption().compareTo(new BigDecimal("1000")) >= 0) {
                baseProbability += 5.0;
            }
        }

        baseProbability = Math.max(0, Math.min(100, baseProbability));
        prediction.put("repurchaseProbability", baseProbability);

        String probabilityLevel;
        if (baseProbability >= 80) {
            probabilityLevel = "very_high";
        } else if (baseProbability >= 60) {
            probabilityLevel = "high";
        } else if (baseProbability >= 40) {
            probabilityLevel = "medium";
        } else if (baseProbability >= 20) {
            probabilityLevel = "low";
        } else {
            probabilityLevel = "very_low";
        }
        prediction.put("probabilityLevel", probabilityLevel);

        return prediction;
    }

    @Override
    public List<Map<String, Object>> getMonthlyRepurchaseReport(Integer year, Integer month) {
        List<Map<String, Object>> report = new ArrayList<>();

        YearMonth yearMonth = YearMonth.of(year, month);
        LocalDate firstDay = yearMonth.atDay(1);
        LocalDate lastDay = yearMonth.atEndOfMonth();

        List<CrmCustomer> customers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .between(CrmCustomer::getCreatedAt, firstDay.atStartOfDay(), lastDay.plusDays(1).atStartOfDay())
        );

        Map<String, Object> summary = new HashMap<>();
        summary.put("year", year);
        summary.put("month", month);
        summary.put("newCustomers", customers.size());

        long repurchaseCustomers = customers.stream()
                .filter(c -> c.getConsumptionCount() != null && c.getConsumptionCount() > 1)
                .count();
        summary.put("repurchaseCustomers", repurchaseCustomers);

        if (!customers.isEmpty()) {
            summary.put("repurchaseRate", repurchaseCustomers * 100.0 / customers.size());
        }

        BigDecimal totalRevenue = customers.stream()
                .map(CrmCustomer::getTotalConsumption)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        summary.put("totalRevenue", totalRevenue);

        report.add(summary);

        return report;
    }

    @Override
    @Transactional
    public void calculateAllCustomerRepurchaseData() {
        List<CrmCustomer> allCustomers = crmCustomerMapper.selectList(null);

        for (CrmCustomer customer : allCustomers) {
            if (customer.getUserId() != null) {
                long appointmentCount = appointmentMapper.selectCount(
                    new LambdaQueryWrapper<Appointment>()
                        .eq(Appointment::getUserId, customer.getUserId())
                );

                long orderCount = productOrderMapper.selectCount(
                    new LambdaQueryWrapper<ProductOrder>()
                        .eq(ProductOrder::getUserId, customer.getUserId())
                );

                int totalConsumptionCount = (int) (appointmentCount + orderCount);
                
                if (totalConsumptionCount != customer.getConsumptionCount()) {
                    customer.setConsumptionCount(totalConsumptionCount);
                    crmCustomerMapper.updateById(customer);
                }
            }
        }
    }

    @Override
    public Map<String, Object> getRepurchaseFunnelAnalysis() {
        Map<String, Object> funnel = new HashMap<>();

        long totalCustomers = crmCustomerMapper.selectCount(null);
        funnel.put("totalCustomers", totalCustomers);

        long onePurchaseCustomers = crmCustomerMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomer>()
                .eq(CrmCustomer::getConsumptionCount, 1)
        );
        funnel.put("onePurchaseCustomers", onePurchaseCustomers);

        long twoToFivePurchasesCustomers = crmCustomerMapper.selectList(
            new LambdaQueryWrapper<CrmCustomer>()
                .between(CrmCustomer::getConsumptionCount, 2, 5)
        ).size();
        funnel.put("twoToFivePurchasesCustomers", twoToFivePurchasesCustomers);

        long moreThanFivePurchasesCustomers = crmCustomerMapper.selectCount(
            new LambdaQueryWrapper<CrmCustomer>()
                .gt(CrmCustomer::getConsumptionCount, 5)
        );
        funnel.put("moreThanFivePurchasesCustomers", moreThanFivePurchasesCustomers);

        if (totalCustomers > 0) {
            funnel.put("onePurchaseRate", onePurchaseCustomers * 100.0 / totalCustomers);
            funnel.put("twoToFivePurchasesRate", twoToFivePurchasesCustomers * 100.0 / totalCustomers);
            funnel.put("moreThanFivePurchasesRate", moreThanFivePurchasesCustomers * 100.0 / totalCustomers);
        }

        return funnel;
    }

    @Override
    public List<CrmMember> getMembersNeedingRepurchase(Integer days) {
        LocalDate thresholdDate = LocalDate.now().minusDays(days);
        
        List<CrmMember> allMembers = crmMemberMapper.selectList(
            new LambdaQueryWrapper<CrmMember>()
                .eq(CrmMember::getStatus, "active")
        );

        return allMembers.stream()
                .filter(m -> m.getLastConsumptionDate() != null)
                .filter(m -> m.getLastConsumptionDate().isBefore(thresholdDate))
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> compareRepurchaseMetrics(String period1, String period2) {
        Map<String, Object> comparison = new HashMap<>();

        Map<String, Object> metrics1 = getRepurchaseRateByTimeRange(period1);
        Map<String, Object> metrics2 = getRepurchaseRateByTimeRange(period2);

        comparison.put("period1", period1);
        comparison.put("period1Metrics", metrics1);
        comparison.put("period2", period2);
        comparison.put("period2Metrics", metrics2);

        if (metrics1.get("repurchaseRate") != null && metrics2.get("repurchaseRate") != null) {
            double rate1 = (double) metrics1.get("repurchaseRate");
            double rate2 = (double) metrics2.get("repurchaseRate");
            double change = rate2 - rate1;
            comparison.put("repurchaseRateChange", change);
            comparison.put("repurchaseRateChangePercent", change != 0 ? (change / rate1) * 100 : 0);
        }

        return comparison;
    }

    private double calculateChurnRisk(long daysSinceLastPurchase, int purchaseCount) {
        double risk = 0.0;
        
        risk += Math.min(daysSinceLastPurchase / 30.0, 5.0) * 10;
        
        if (purchaseCount <= 2) {
            risk += 20.0;
        }
        
        return Math.min(risk, 100.0);
    }
    
    @Resource
    private ProductOrderItemMapper productOrderItemMapper;

    @Override
    public Map<String, Object> getRepurchaseStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("merchantId", merchantId);
        stats.put("startDate", startDate);
        stats.put("endDate", endDate);
        stats.put("totalCustomers", 0);
        stats.put("repurchaseCustomers", 0);
        stats.put("repurchaseRate", 0.0);
        stats.put("avgRepurchaseCount", 0.0);
        stats.put("totalRepurchaseRevenue", 0.0);
        return stats;
    }

    @Override
    public List<Map<String, Object>> getRepurchaseTrends(Integer merchantId, LocalDate startDate, LocalDate endDate, String dimension) {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> getHighRepurchaseCustomers(Integer merchantId, int page, int size, int minRepurchaseCount) {
        return List.of();
    }

    @Override
    public List<Map<String, Object>> getRepurchaseReminders(Integer merchantId, String type, int overdueDays) {
        return List.of();
    }

    @Override
    public Map<String, Object> sendRepurchaseReminder(Integer customerId, String channel, String template, String customMessage, Integer merchantId) {
        Map<String, Object> result = new HashMap<>();
        result.put("customerId", customerId);
        result.put("channel", channel);
        result.put("success", true);
        return result;
    }

    @Override
    public Map<String, Object> batchSendRepurchaseReminders(List<Integer> customerIds, String channel, String template, Integer merchantId) {
        Map<String, Object> result = new HashMap<>();
        result.put("totalSent", customerIds.size());
        result.put("channel", channel);
        result.put("success", true);
        return result;
    }

    @Override
    public List<Map<String, Object>> getReferrals(Integer merchantId, int page, int size, String status, LocalDate startDate, LocalDate endDate) {
        return List.of();
    }

    @Override
    public Map<String, Object> getReferralById(Integer id, Integer merchantId) {
        Map<String, Object> result = new HashMap<>();
        result.put("id", id);
        result.put("merchantId", merchantId);
        return result;
    }

    @Override
    public Map<String, Object> issueReferralReward(Integer referralId, String rewardType, Double rewardAmount, String remark, Integer merchantId) {
        Map<String, Object> result = new HashMap<>();
        result.put("referralId", referralId);
        result.put("rewardType", rewardType);
        result.put("rewardAmount", rewardAmount);
        result.put("success", true);
        return result;
    }

    @Override
    public Map<String, Object> updateReferralStatus(Integer id, String status, String remark, Integer merchantId) {
        Map<String, Object> result = new HashMap<>();
        result.put("id", id);
        result.put("status", status);
        result.put("success", true);
        return result;
    }

    @Override
    public Map<String, Object> getReferralStats(Integer merchantId, LocalDate startDate, LocalDate endDate) {
        Map<String, Object> stats = new HashMap<>();
        stats.put("merchantId", merchantId);
        stats.put("totalReferrals", 0);
        stats.put("successfulReferrals", 0);
        stats.put("successRate", 0.0);
        return stats;
    }

    @Override
    public byte[] exportRepurchaseStats(Integer merchantId, LocalDate startDate, LocalDate endDate, String format) {
        return new byte[0];
    }
}
