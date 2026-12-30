package com.petshop.merchant.lifecycle.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantExit;
import com.petshop.mapper.MerchantExitMapper;
import com.petshop.mapper.MerchantMapper;
import com.petshop.merchant.lifecycle.dto.ExitFreezeRequest;
import com.petshop.merchant.lifecycle.dto.ExitReviewRequest;
import com.petshop.merchant.lifecycle.dto.MerchantExitRequest;
import com.petshop.merchant.lifecycle.service.MerchantExitService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

/**
 * 商户退出服务实现
 * <p>
 * 基于 MyBatis-Plus 持久化 merchant_exit 表，提供退出申请、审核、
 * 冻结/解冻、退出列表分页、资格检查与统计等能力
 * </p>
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Service
public class MerchantExitServiceImpl extends ServiceImpl<MerchantExitMapper, MerchantExit>
        implements MerchantExitService {

    private static final String REVIEW_PENDING = "pending";
    private static final String REVIEW_REVIEWING = "reviewing";
    private static final String REVIEW_APPROVED = "approved";
    private static final String REVIEW_REJECTED = "rejected";

    private static final String STATUS_ACTIVE = "active";
    private static final String STATUS_FROZEN = "frozen";
    private static final String STATUS_SETTLING = "settling";
    private static final String STATUS_CANCELLED = "cancelled";

    private static final String EXIT_TYPE_VOLUNTARY = "voluntary";
    private static final String EXIT_TYPE_FORCED = "forced";

    @Autowired
    private MerchantMapper merchantMapper;

    public MerchantExitServiceImpl() {
        super();
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit applyExit(MerchantExitRequest request) {
        if (request == null || request.getMerchantId() == null) {
            throw new IllegalArgumentException("商户 ID 不能为空");
        }
        Merchant merchant = merchantMapper.selectById(request.getMerchantId());
        if (merchant == null) {
            throw new IllegalArgumentException("商户不存在");
        }
        String exitType = normalizeExitType(request.getExitType());
        if (exitType == null) {
            throw new IllegalArgumentException("退出类型必须是 voluntary 或 forced");
        }
        if (request.getExitReason() == null || request.getExitReason().trim().isEmpty()) {
            throw new IllegalArgumentException("退出原因不能为空");
        }

        MerchantExit entity = new MerchantExit();
        entity.setMerchantId(request.getMerchantId());
        entity.setExitType(exitType);
        entity.setExitReason(request.getExitReason().trim());
        entity.setExitDescription(request.getExitDescription());
        entity.setApplyTime(LocalDateTime.now());
        entity.setReviewStatus(REVIEW_PENDING);
        entity.setStatus(STATUS_ACTIVE);
        entity.setQualificationsCancelled(false);
        entity.setAccountClosed(false);
        entity.setPendingOrderCount(0);
        entity.setPendingRefundAmount(BigDecimal.ZERO);
        entity.setSettlementAmount(BigDecimal.ZERO);
        entity.setBlacklistDays(0);
        save(entity);
        return entity;
    }

    @Override
    public MerchantExit getExitById(Long id) {
        if (id == null) {
            return null;
        }
        return getById(id.intValue());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit reviewExit(ExitReviewRequest request) {
        if (request == null || request.getId() == null) {
            throw new IllegalArgumentException("退出申请 ID 不能为空");
        }
        MerchantExit entity = getById(request.getId());
        if (entity == null) {
            throw new IllegalArgumentException("退出申请不存在");
        }
        if (!isReviewable(entity.getReviewStatus())) {
            throw new IllegalArgumentException("该退出申请已审核，不能重复审核");
        }
        String reviewResult = request.getReviewResult() == null ? null : request.getReviewResult().trim().toLowerCase();
        if (!REVIEW_APPROVED.equals(reviewResult) && !REVIEW_REJECTED.equals(reviewResult)) {
            throw new IllegalArgumentException("审核结果必须是 approved 或 rejected");
        }
        if (request.getReviewComment() == null || request.getReviewComment().trim().isEmpty()) {
            throw new IllegalArgumentException("审核意见不能为空");
        }

        entity.setReviewStatus(reviewResult);
        entity.setReviewComment(request.getReviewComment().trim());
        entity.setReviewedBy(request.getReviewerId());
        entity.setReviewedAt(LocalDateTime.now());
        if (REVIEW_APPROVED.equals(reviewResult)) {
            entity.setStatus(STATUS_SETTLING);
        }
        updateById(entity);
        return entity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit freezeMerchant(ExitFreezeRequest request) {
        if (request == null || request.getMerchantId() == null) {
            throw new IllegalArgumentException("商户 ID 不能为空");
        }
        if (request.getFreezeReason() == null || request.getFreezeReason().trim().isEmpty()) {
            throw new IllegalArgumentException("冻结原因不能为空");
        }
        Merchant merchant = merchantMapper.selectById(request.getMerchantId());
        if (merchant == null) {
            throw new IllegalArgumentException("商户不存在");
        }

        MerchantExit entity = baseMapper.selectByMerchantId(request.getMerchantId());
        if (entity == null) {
            entity = new MerchantExit();
            entity.setMerchantId(request.getMerchantId());
            entity.setExitType(EXIT_TYPE_FORCED);
            entity.setExitReason(request.getFreezeReason().trim());
            entity.setExitDescription(request.getFreezeDescription());
            entity.setApplyTime(LocalDateTime.now());
            entity.setReviewStatus(REVIEW_PENDING);
            entity.setStatus(STATUS_FROZEN);
            entity.setQualificationsCancelled(false);
        entity.setAccountClosed(false);
            entity.setPendingOrderCount(0);
            entity.setPendingRefundAmount(BigDecimal.ZERO);
            entity.setSettlementAmount(BigDecimal.ZERO);
            entity.setFreezeReason(request.getFreezeReason().trim());
            save(entity);
            return entity;
        }

        entity.setStatus(STATUS_FROZEN);
        entity.setFreezeReason(request.getFreezeReason().trim());
        updateById(entity);
        return entity;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit unfreezeMerchant(Integer merchantId, Integer operatorId) {
        if (merchantId == null) {
            throw new IllegalArgumentException("商户 ID 不能为空");
        }
        MerchantExit entity = baseMapper.selectByMerchantId(merchantId);
        if (entity == null) {
            throw new IllegalArgumentException("商户退出记录不存在");
        }
        if (!STATUS_FROZEN.equals(normalizeStatus(entity.getStatus()))) {
            throw new IllegalArgumentException("商户未处于冻结状态");
        }
        entity.setStatus(STATUS_ACTIVE);
        entity.setFreezeReason(null);
        updateById(entity);
        return entity;
    }

    @Override
    public Page<MerchantExit> getExitList(Map<String, Object> params, int page, int size) {
        Map<String, Object> query = params == null ? new LinkedHashMap<>() : params;
        LambdaQueryWrapper<MerchantExit> wrapper = new LambdaQueryWrapper<>();

        String exitType = stringValue(query.get("exitType"));
        if (exitType != null) {
            wrapper.eq(MerchantExit::getExitType, exitType);
        }
        String reviewStatus = stringValue(query.get("reviewStatus"));
        if (reviewStatus != null) {
            wrapper.eq(MerchantExit::getReviewStatus, reviewStatus);
        }
        String status = stringValue(query.get("status"));
        if (status != null) {
            wrapper.eq(MerchantExit::getStatus, status);
        }
        String keyword = stringValue(query.get("keyword"));
        if (keyword != null) {
            wrapper.and(w -> w.like(MerchantExit::getExitReason, keyword)
                    .or().like(MerchantExit::getExitDescription, keyword)
                    .or().like(MerchantExit::getClosureReason, keyword)
                    .or().like(MerchantExit::getReviewComment, keyword));
        }
        LocalDate startDate = parseDate(query.get("startDate"));
        if (startDate != null) {
            wrapper.ge(MerchantExit::getApplyTime, startDate.atStartOfDay());
        }
        LocalDate endDate = parseDate(query.get("endDate"));
        if (endDate != null) {
            wrapper.le(MerchantExit::getApplyTime, endDate.atTime(23, 59, 59));
        }

        wrapper.orderByDesc(MerchantExit::getApplyTime).orderByDesc(MerchantExit::getId);
        int safePage = Math.max(page, 1);
        int safeSize = Math.max(size, 1);
        return this.page(new Page<>(safePage, safeSize), wrapper);
    }

    @Override
    public Map<String, Object> checkExitEligibility(Integer merchantId) {
        Map<String, Object> result = new LinkedHashMap<>();
        if (merchantId == null) {
            result.put("eligible", false);
            result.put("pendingOrderCount", 0);
            result.put("pendingSettlementAmount", BigDecimal.ZERO);
            result.put("pendingRefundAmount", BigDecimal.ZERO);
            result.put("message", "商户 ID 不能为空");
            return result;
        }
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            result.put("eligible", false);
            result.put("pendingOrderCount", 0);
            result.put("pendingSettlementAmount", BigDecimal.ZERO);
            result.put("pendingRefundAmount", BigDecimal.ZERO);
            result.put("message", "商户不存在");
            return result;
        }

        MerchantExit latest = baseMapper.selectByMerchantId(merchantId);
        int pendingOrderCount = latest != null && latest.getPendingOrderCount() != null
                ? latest.getPendingOrderCount() : 0;
        BigDecimal pendingSettlementAmount = latest != null && latest.getSettlementAmount() != null
                ? latest.getSettlementAmount() : BigDecimal.ZERO;
        BigDecimal pendingRefundAmount = latest != null && latest.getPendingRefundAmount() != null
                ? latest.getPendingRefundAmount() : BigDecimal.ZERO;
        boolean hasPendingReview = latest != null && isReviewable(latest.getReviewStatus());

        boolean eligible = pendingOrderCount == 0
                && pendingRefundAmount.compareTo(BigDecimal.ZERO) <= 0
                && !hasPendingReview;
        String message;
        if (hasPendingReview) {
            message = "已存在待审核的退出申请，请勿重复提交";
        } else if (pendingOrderCount > 0) {
            message = "存在 " + pendingOrderCount + " 个未完成订单，暂不满足退出条件";
        } else if (pendingRefundAmount.compareTo(BigDecimal.ZERO) > 0) {
            message = "存在待退款金额 ¥" + pendingRefundAmount + "，暂不满足退出条件";
        } else {
            message = "符合退出条件";
        }

        result.put("eligible", eligible);
        result.put("pendingOrderCount", pendingOrderCount);
        result.put("pendingSettlementAmount", pendingSettlementAmount);
        result.put("pendingRefundAmount", pendingRefundAmount);
        result.put("message", message);
        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelQualifications(Integer merchantId, Integer operatorId) {
        if (merchantId == null) {
            return false;
        }
        MerchantExit entity = baseMapper.selectByMerchantId(merchantId);
        if (entity == null) {
            return false;
        }
        entity.setQualificationsCancelled(true);
        return updateById(entity);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean closeAccount(Integer merchantId, Integer operatorId, String closureReason) {
        if (merchantId == null) {
            return false;
        }
        MerchantExit entity = baseMapper.selectByMerchantId(merchantId);
        if (entity == null) {
            return false;
        }
        entity.setAccountClosed(true);
        entity.setStatus(STATUS_CANCELLED);
        entity.setClosedAt(LocalDateTime.now());
        entity.setClosureReason(closureReason);
        return updateById(entity);
    }

    @Override
    public Map<String, Object> getStatistics() {
        Map<String, Object> stats = new LinkedHashMap<>();
        stats.put("total", count());

        Map<String, Long> reviewStatusCounts = new LinkedHashMap<>();
        for (String status : new String[]{REVIEW_PENDING, REVIEW_REVIEWING, REVIEW_APPROVED, REVIEW_REJECTED, "settling", "completed"}) {
            reviewStatusCounts.put(status, count(new LambdaQueryWrapper<MerchantExit>()
                    .eq(MerchantExit::getReviewStatus, status)));
        }
        stats.put("reviewStatusCounts", reviewStatusCounts);

        Map<String, Long> statusCounts = new LinkedHashMap<>();
        for (String status : new String[]{STATUS_ACTIVE, STATUS_FROZEN, STATUS_SETTLING, STATUS_CANCELLED}) {
            statusCounts.put(status, count(new LambdaQueryWrapper<MerchantExit>()
                    .eq(MerchantExit::getStatus, status)));
        }
        stats.put("statusCounts", statusCounts);
        return stats;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int autoCancelInactiveMerchants() {
        LocalDateTime cutoff = LocalDateTime.now().minusDays(180);
        List<MerchantExit> list = list(new LambdaQueryWrapper<MerchantExit>()
                .eq(MerchantExit::getReviewStatus, REVIEW_APPROVED)
                .isNull(MerchantExit::getClosedAt)
                .le(MerchantExit::getApplyTime, cutoff));
        int count = 0;
        for (MerchantExit entity : list) {
            entity.setAccountClosed(true);
            entity.setStatus(STATUS_CANCELLED);
            entity.setClosedAt(LocalDateTime.now());
            if (entity.getClosureReason() == null || entity.getClosureReason().trim().isEmpty()) {
                entity.setClosureReason("长期未经营自动注销");
            }
            if (updateById(entity)) {
                count++;
            }
        }
        return count;
    }

    private boolean isReviewable(String reviewStatus) {
        String value = reviewStatus == null ? "" : reviewStatus.trim().toLowerCase();
        return value.isEmpty() || REVIEW_PENDING.equals(value) || REVIEW_REVIEWING.equals(value)
                || "applying".equals(value);
    }

    private String normalizeExitType(String exitType) {
        if (exitType == null || exitType.trim().isEmpty()) {
            return EXIT_TYPE_VOLUNTARY;
        }
        String value = exitType.trim().toLowerCase();
        if (EXIT_TYPE_VOLUNTARY.equals(value) || EXIT_TYPE_FORCED.equals(value)) {
            return value;
        }
        return null;
    }

    private String normalizeStatus(String status) {
        return status == null ? null : status.trim().toLowerCase();
    }

    private String stringValue(Object value) {
        if (value == null) {
            return null;
        }
        String text = String.valueOf(value).trim();
        return text.isEmpty() ? null : text;
    }

    private LocalDate parseDate(Object value) {
        String text = stringValue(value);
        if (text == null) {
            return null;
        }
        if (text.length() > 10) {
            text = text.substring(0, 10);
        }
        try {
            return LocalDate.parse(text);
        } catch (DateTimeParseException e) {
            log.warn("无法解析日期参数：{}", value);
            return null;
        }
    }
}
