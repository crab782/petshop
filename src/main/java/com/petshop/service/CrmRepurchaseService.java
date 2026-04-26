package com.petshop.service;

import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmMember;
import org.springframework.data.domain.Pageable;

import java.util.List;
import java.util.Map;

public interface CrmRepurchaseService {

    Map<String, Object> getRepurchaseAnalysis(Integer customerId);

    Map<String, Object> getOverallRepurchaseStatistics();

    List<Map<String, Object>> getRepurchaseTrend(Integer days);

    List<CrmCustomer> getHighRepurchaseCustomers(int minRepurchases);

    List<CrmCustomer> getAtRiskCustomers(Integer daysSinceLastPurchase);

    List<CrmCustomer> getPotentialRepurchaseCustomers();

    Map<String, Object> getCustomerLifetimeValue(Integer customerId);

    List<Map<String, Object>> getProductRepurchaseRanking(int limit);

    List<Map<String, Object>> getServiceRepurchaseRanking(int limit);

    Map<String, Object> generateRepurchaseRecommendation(Integer customerId);

    List<Map<String, Object>> getRepurchaseReminders();

    void sendRepurchaseReminders();

    Map<String, Object> getRepurchaseRateByTimeRange(String timeRange);

    List<CrmCustomer> getChurnedCustomers(Integer months);

    Map<String, Object> getChurnAnalysis();

    List<Map<String, Object>> getRepurchaseSegmentation();

    Map<String, Object> predictRepurchaseProbability(Integer customerId);

    List<Map<String, Object>> getMonthlyRepurchaseReport(Integer year, Integer month);

    void calculateAllCustomerRepurchaseData();

    Map<String, Object> getRepurchaseFunnelAnalysis();

    List<CrmMember> getMembersNeedingRepurchase(Integer days);

    Map<String, Object> compareRepurchaseMetrics(String period1, String period2);
}
