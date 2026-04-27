package com.petshop.util;

import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Component
public class DistributionCalculator {

    private static final int DEFAULT_SCALE = 2;
    private static final RoundingMode DEFAULT_ROUNDING_MODE = RoundingMode.HALF_UP;

    public enum OrderType {
        APPOINTMENT,
        PRODUCT
    }

    public static class DistributionResult {
        private BigDecimal totalAmount;
        private BigDecimal platformCommission;
        private BigDecimal merchantSettlement;
        private BigDecimal platformCommissionRate;
        private String remark;

        public DistributionResult() {
        }

        public DistributionResult(BigDecimal totalAmount, BigDecimal platformCommission, 
                                  BigDecimal merchantSettlement, BigDecimal platformCommissionRate) {
            this.totalAmount = totalAmount;
            this.platformCommission = platformCommission;
            this.merchantSettlement = merchantSettlement;
            this.platformCommissionRate = platformCommissionRate;
        }

        public BigDecimal getTotalAmount() {
            return totalAmount;
        }

        public void setTotalAmount(BigDecimal totalAmount) {
            this.totalAmount = totalAmount;
        }

        public BigDecimal getPlatformCommission() {
            return platformCommission;
        }

        public void setPlatformCommission(BigDecimal platformCommission) {
            this.platformCommission = platformCommission;
        }

        public BigDecimal getMerchantSettlement() {
            return merchantSettlement;
        }

        public void setMerchantSettlement(BigDecimal merchantSettlement) {
            this.merchantSettlement = merchantSettlement;
        }

        public BigDecimal getPlatformCommissionRate() {
            return platformCommissionRate;
        }

        public void setPlatformCommissionRate(BigDecimal platformCommissionRate) {
            this.platformCommissionRate = platformCommissionRate;
        }

        public String getRemark() {
            return remark;
        }

        public void setRemark(String remark) {
            this.remark = remark;
        }

        @Override
        public String toString() {
            return "DistributionResult{" +
                    "totalAmount=" + totalAmount +
                    ", platformCommission=" + platformCommission +
                    ", merchantSettlement=" + merchantSettlement +
                    ", platformCommissionRate=" + platformCommissionRate +
                    '}';
        }
    }

    public static class RefundDistributionResult {
        private BigDecimal refundAmount;
        private BigDecimal platformRefundCommission;
        private BigDecimal merchantRefundAmount;
        private BigDecimal penalty;
        private String remark;

        public RefundDistributionResult() {
        }

        public RefundDistributionResult(BigDecimal refundAmount, BigDecimal platformRefundCommission, 
                                       BigDecimal merchantRefundAmount, BigDecimal penalty) {
            this.refundAmount = refundAmount;
            this.platformRefundCommission = platformRefundCommission;
            this.merchantRefundAmount = merchantRefundAmount;
            this.penalty = penalty;
        }

        public BigDecimal getRefundAmount() {
            return refundAmount;
        }

        public void setRefundAmount(BigDecimal refundAmount) {
            this.refundAmount = refundAmount;
        }

        public BigDecimal getPlatformRefundCommission() {
            return platformRefundCommission;
        }

        public void setPlatformRefundCommission(BigDecimal platformRefundCommission) {
            this.platformRefundCommission = platformRefundCommission;
        }

        public BigDecimal getMerchantRefundAmount() {
            return merchantRefundAmount;
        }

        public void setMerchantRefundAmount(BigDecimal merchantRefundAmount) {
            this.merchantRefundAmount = merchantRefundAmount;
        }

        public BigDecimal getPenalty() {
            return penalty;
        }

        public void setPenalty(BigDecimal penalty) {
            this.penalty = penalty;
        }

        public String getRemark() {
            return remark;
        }

        public void setRemark(String remark) {
            this.remark = remark;
        }

        @Override
        public String toString() {
            return "RefundDistributionResult{" +
                    "refundAmount=" + refundAmount +
                    ", platformRefundCommission=" + platformRefundCommission +
                    ", merchantRefundAmount=" + merchantRefundAmount +
                    ", penalty=" + penalty +
                    '}';
        }
    }

    /**
     * Calculate profit distribution for appointment order
     * @param totalAmount total order amount
     * @param commissionRate platform commission rate (e.g., 0.10 for 10%)
     * @return distribution result
     */
    public DistributionResult calculateAppointmentDistribution(BigDecimal totalAmount, BigDecimal commissionRate) {
        return calculateDistribution(totalAmount, commissionRate, OrderType.APPOINTMENT);
    }

    /**
     * Calculate profit distribution for product order
     * @param totalAmount total order amount
     * @param commissionRate platform commission rate (e.g., 0.10 for 10%)
     * @return distribution result
     */
    public DistributionResult calculateProductDistribution(BigDecimal totalAmount, BigDecimal commissionRate) {
        return calculateDistribution(totalAmount, commissionRate, OrderType.PRODUCT);
    }

    /**
     * Calculate profit distribution with default commission rate
     * @param totalAmount total order amount
     * @return distribution result
     */
    public DistributionResult calculateDistribution(BigDecimal totalAmount) {
        return calculateDistribution(totalAmount, OrderType.APPOINTMENT);
    }

    /**
     * Calculate profit distribution with default commission rate
     * @param totalAmount total order amount
     * @param orderType order type
     * @return distribution result
     */
    public DistributionResult calculateDistribution(BigDecimal totalAmount, OrderType orderType) {
        BigDecimal commissionRate = getDefaultCommissionRate(orderType);
        return calculateDistribution(totalAmount, commissionRate, orderType);
    }

    /**
     * Calculate profit distribution
     * @param totalAmount total order amount
     * @param commissionRate platform commission rate
     * @param orderType order type
     * @return distribution result
     */
    public DistributionResult calculateDistribution(BigDecimal totalAmount, BigDecimal commissionRate, OrderType orderType) {
        validateAmount(totalAmount);
        validateCommissionRate(commissionRate);

        if (totalAmount.compareTo(BigDecimal.ZERO) <= 0) {
            DistributionResult result = new DistributionResult();
            result.setTotalAmount(totalAmount);
            result.setPlatformCommission(BigDecimal.ZERO);
            result.setMerchantSettlement(BigDecimal.ZERO);
            result.setPlatformCommissionRate(commissionRate);
            result.setRemark("Order amount is zero");
            return result;
        }

        BigDecimal platformCommission = totalAmount.multiply(commissionRate)
                .setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);

        BigDecimal merchantSettlement = totalAmount.subtract(platformCommission)
                .setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);

        DistributionResult result = new DistributionResult(
                totalAmount.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE),
                platformCommission,
                merchantSettlement,
                commissionRate
        );

        result.setRemark("Calculated for " + orderType.name().toLowerCase());
        return result;
    }

    /**
     * Calculate refund distribution
     * @param originalAmount original order amount
     * @param refundAmount refund amount
     * @param commissionRate original commission rate
     * @param penaltyRate penalty rate for merchant (if applicable)
     * @return refund distribution result
     */
    public RefundDistributionResult calculateRefundDistribution(BigDecimal originalAmount, 
                                                                BigDecimal refundAmount, 
                                                                BigDecimal commissionRate,
                                                                BigDecimal penaltyRate) {
        validateAmount(originalAmount);
        validateAmount(refundAmount);
        validateCommissionRate(commissionRate);
        validateCommissionRate(penaltyRate);

        if (refundAmount.compareTo(BigDecimal.ZERO) <= 0) {
            RefundDistributionResult result = new RefundDistributionResult();
            result.setRefundAmount(refundAmount);
            result.setPlatformRefundCommission(BigDecimal.ZERO);
            result.setMerchantRefundAmount(BigDecimal.ZERO);
            result.setPenalty(BigDecimal.ZERO);
            result.setRemark("Refund amount is zero");
            return result;
        }

        if (refundAmount.compareTo(originalAmount) > 0) {
            throw new IllegalArgumentException("Refund amount cannot exceed original order amount");
        }

        BigDecimal platformRefundCommission = refundAmount.multiply(commissionRate)
                .setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);

        BigDecimal merchantRefundAmount = refundAmount.subtract(platformRefundCommission)
                .setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);

        BigDecimal penalty = BigDecimal.ZERO;
        if (penaltyRate != null && penaltyRate.compareTo(BigDecimal.ZERO) > 0) {
            penalty = merchantRefundAmount.multiply(penaltyRate)
                    .setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
            merchantRefundAmount = merchantRefundAmount.subtract(penalty)
                    .setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
        }

        RefundDistributionResult result = new RefundDistributionResult(
                refundAmount.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE),
                platformRefundCommission,
                merchantRefundAmount,
                penalty
        );

        result.setRemark("Refund processed with penalty rate: " + (penaltyRate != null ? penaltyRate : "0"));
        return result;
    }

    /**
     * Calculate refund distribution without penalty
     */
    public RefundDistributionResult calculateRefundDistribution(BigDecimal originalAmount,
                                                                BigDecimal refundAmount,
                                                                BigDecimal commissionRate) {
        return calculateRefundDistribution(originalAmount, refundAmount, commissionRate, BigDecimal.ZERO);
    }

    /**
     * Calculate batch distribution for multiple orders
     * @param amounts array of order amounts
     * @param commissionRate platform commission rate
     * @return array of distribution results
     */
    public DistributionResult[] calculateBatchDistribution(BigDecimal[] amounts, BigDecimal commissionRate) {
        if (amounts == null || amounts.length == 0) {
            return new DistributionResult[0];
        }

        DistributionResult[] results = new DistributionResult[amounts.length];
        for (int i = 0; i < amounts.length; i++) {
            results[i] = calculateDistribution(amounts[i], commissionRate, OrderType.APPOINTMENT);
        }
        return results;
    }

    /**
     * Calculate total platform commission from multiple orders
     * @param amounts array of order amounts
     * @param commissionRate platform commission rate
     * @return total platform commission
     */
    public BigDecimal calculateTotalPlatformCommission(BigDecimal[] amounts, BigDecimal commissionRate) {
        if (amounts == null || amounts.length == 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalCommission = BigDecimal.ZERO;
        for (BigDecimal amount : amounts) {
            DistributionResult result = calculateDistribution(amount, commissionRate, OrderType.APPOINTMENT);
            totalCommission = totalCommission.add(result.getPlatformCommission());
        }
        return totalCommission.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
    }

    /**
     * Calculate total merchant settlement from multiple orders
     * @param amounts array of order amounts
     * @param commissionRate platform commission rate
     * @return total merchant settlement
     */
    public BigDecimal calculateTotalMerchantSettlement(BigDecimal[] amounts, BigDecimal commissionRate) {
        if (amounts == null || amounts.length == 0) {
            return BigDecimal.ZERO;
        }

        BigDecimal totalSettlement = BigDecimal.ZERO;
        for (BigDecimal amount : amounts) {
            DistributionResult result = calculateDistribution(amount, commissionRate, OrderType.APPOINTMENT);
            totalSettlement = totalSettlement.add(result.getMerchantSettlement());
        }
        return totalSettlement.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE);
    }

    /**
     * Get default commission rate based on order type
     */
    private BigDecimal getDefaultCommissionRate(OrderType orderType) {
        switch (orderType) {
            case APPOINTMENT:
                return new BigDecimal("0.10");
            case PRODUCT:
                return new BigDecimal("0.05");
            default:
                return new BigDecimal("0.10");
        }
    }

    /**
     * Validate amount
     */
    private void validateAmount(BigDecimal amount) {
        if (amount == null) {
            throw new IllegalArgumentException("Amount cannot be null");
        }
        if (amount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Amount cannot be negative");
        }
    }

    /**
     * Validate commission rate
     */
    private void validateCommissionRate(BigDecimal rate) {
        if (rate == null) {
            throw new IllegalArgumentException("Commission rate cannot be null");
        }
        if (rate.compareTo(BigDecimal.ZERO) < 0 || rate.compareTo(BigDecimal.ONE) > 0) {
            throw new IllegalArgumentException("Commission rate must be between 0 and 1");
        }
    }

    /**
     * Calculate distribution with minimum commission guarantee
     * @param totalAmount total order amount
     * @param commissionRate platform commission rate
     * @param minCommission minimum commission amount
     * @return distribution result
     */
    public DistributionResult calculateDistributionWithMinCommission(BigDecimal totalAmount, 
                                                                      BigDecimal commissionRate,
                                                                      BigDecimal minCommission) {
        validateAmount(totalAmount);
        validateCommissionRate(commissionRate);
        validateAmount(minCommission);

        DistributionResult baseResult = calculateDistribution(totalAmount, commissionRate, OrderType.APPOINTMENT);

        if (minCommission.compareTo(BigDecimal.ZERO) > 0 && 
            baseResult.getPlatformCommission().compareTo(minCommission) < 0) {
            baseResult.setPlatformCommission(minCommission.setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE));
            baseResult.setMerchantSettlement(
                totalAmount.subtract(minCommission).setScale(DEFAULT_SCALE, DEFAULT_ROUNDING_MODE)
            );
            baseResult.setRemark("Minimum commission guarantee applied");
        }

        return baseResult;
    }

    /**
     * Calculate distribution with tiered commission rates
     * @param totalAmount total order amount
     * @param tiers array of commission tiers [threshold, rate]
     * @return distribution result
     */
    public DistributionResult calculateTieredDistribution(BigDecimal totalAmount, BigDecimal[][] tiers) {
        validateAmount(totalAmount);

        if (tiers == null || tiers.length == 0) {
            return calculateDistribution(totalAmount);
        }

        BigDecimal commissionRate = BigDecimal.ZERO;
        for (int i = tiers.length - 1; i >= 0; i--) {
            if (totalAmount.compareTo(tiers[i][0]) >= 0) {
                commissionRate = tiers[i][1];
                break;
            }
        }

        return calculateDistribution(totalAmount, commissionRate, OrderType.APPOINTMENT);
    }
}
