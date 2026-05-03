package com.petshop.service;

import com.petshop.entity.CrmCustomer;
import com.petshop.entity.CrmMember;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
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

    Map<String, Object> getRepurchaseStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    List<Map<String, Object>> getRepurchaseTrends(Integer merchantId, LocalDate startDate, LocalDate endDate, String dimension);

    List<Map<String, Object>> getHighRepurchaseCustomers(Integer merchantId, int page, int size, int minRepurchaseCount);

    List<Map<String, Object>> getRepurchaseReminders(Integer merchantId, String type, int overdueDays);

    Map<String, Object> sendRepurchaseReminder(Integer customerId, String channel, String template, String customMessage, Integer merchantId);

    Map<String, Object> batchSendRepurchaseReminders(List<Integer> customerIds, String channel, String template, Integer merchantId);

    List<Map<String, Object>> getReferrals(Integer merchantId, int page, int size, String status, LocalDate startDate, LocalDate endDate);

    Map<String, Object> getReferralById(Integer id, Integer merchantId);

    Map<String, Object> issueReferralReward(Integer referralId, String rewardType, Double rewardAmount, String remark, Integer merchantId);

    Map<String, Object> updateReferralStatus(Integer id, String status, String remark, Integer merchantId);

    Map<String, Object> getReferralStats(Integer merchantId, LocalDate startDate, LocalDate endDate);

    byte[] exportRepurchaseStats(Integer merchantId, LocalDate startDate, LocalDate endDate, String format);
}
