package com.petshop.merchant.lifecycle.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.toolkit.StringUtils;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.entity.MerchantExit;
import com.petshop.mapper.MerchantExitMapper;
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
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Random;

/**
 * 商户退出服务实现类
 *
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Service
public class MerchantExitServiceImpl extends ServiceImpl<MerchantExitMapper, MerchantExit> implements MerchantExitService {

    @Autowired
    private MerchantExitMapper merchantExitMapper;

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit applyExit(MerchantExitRequest request) {
        log.info("商户申请退出，merchantId: {}, exitType: {}", request.getMerchantId(), request.getExitType());

        // 检查退出条件
        Map<String, Object> eligibility = checkExitEligibility(request.getMerchantId());
        if (!(Boolean) eligibility.get("eligible")) {
            throw new IllegalArgumentException((String) eligibility.get("message"));
        }

        // 创建退出申请
        MerchantExit exit = new MerchantExit();
        exit.setMerchantId(request.getMerchantId());
        exit.setExitType(request.getExitType());
        exit.setExitReason(request.getExitReason());
        exit.setExitDescription(request.getExitDescription());
        exit.setApplyTime(LocalDateTime.now());
        exit.setReviewStatus("applying");
        exit.setStatus("active");
        exit.setPendingOrderCount((Integer) eligibility.get("pendingOrderCount"));
        exit.setPendingRefundAmount((BigDecimal) eligibility.get("pendingRefundAmount"));
        exit.setSettlementAmount((BigDecimal) eligibility.get("pendingSettlementAmount"));
        exit.setQualificationsCancelled(false);
        exit.setAccountClosed(false);

        save(exit);
        log.info("商户退出申请创建成功，exitId: {}", exit.getId());
        return exit;
    }

    @Override
    public MerchantExit getExitById(Long id) {
        return getById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit reviewExit(ExitReviewRequest request) {
        log.info("审核退出申请，exitId: {}, reviewResult: {}", request.getId(), request.getReviewResult());

        MerchantExit exit = getById(request.getId());
        if (exit == null) {
            throw new IllegalArgumentException("退出申请不存在");
        }

        if (!"applying".equals(exit.getReviewStatus()) && !"reviewing".equals(exit.getReviewStatus())) {
            throw new IllegalArgumentException("当前状态不允许审核");
        }

        // 更新审核状态
        exit.setReviewStatus(request.getReviewResult());
        exit.setReviewedBy(request.getReviewerId());
        exit.setReviewedAt(LocalDateTime.now());

        // 如果审核通过，进入结算流程
        if ("approved".equals(request.getReviewResult())) {
            exit.setReviewStatus("reviewing");
            exit.setStatus("settling");
            log.info("退出申请审核通过，进入结算流程，exitId: {}", exit.getId());
        } else if ("rejected".equals(request.getReviewResult())) {
            exit.setStatus("active");
            log.info("退出申请被驳回，exitId: {}", exit.getId());
        }

        updateById(exit);
        return exit;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit freezeMerchant(ExitFreezeRequest request) {
        log.info("冻结商户，merchantId: {}, reason: {}", request.getMerchantId(), request.getFreezeReason());

        // 查找该商户的退出记录，如果没有则创建
        MerchantExit exit = merchantExitMapper.selectByMerchantId(request.getMerchantId());
        if (exit == null) {
            exit = new MerchantExit();
            exit.setMerchantId(request.getMerchantId());
            exit.setExitType("forced");
            exit.setExitReason("违规冻结");
            exit.setExitDescription(request.getFreezeDescription());
            exit.setApplyTime(LocalDateTime.now());
            exit.setReviewStatus("approved");
            exit.setQualificationsCancelled(false);
            exit.setAccountClosed(false);
            save(exit);
        }

        exit.setStatus("frozen");
        exit.setClosureReason(request.getFreezeReason());
        updateById(exit);

        log.info("商户冻结成功，merchantId: {}", request.getMerchantId());
        return exit;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantExit unfreezeMerchant(Integer merchantId, Integer operatorId) {
        log.info("解冻商户，merchantId: {}, operatorId: {}", merchantId, operatorId);

        MerchantExit exit = merchantExitMapper.selectByMerchantId(merchantId);
        if (exit == null) {
            throw new IllegalArgumentException("商户退出记录不存在");
        }

        if (!"frozen".equals(exit.getStatus())) {
            throw new IllegalArgumentException("商户未处于冻结状态");
        }

        exit.setStatus("active");
        updateById(exit);

        log.info("商户解冻成功，merchantId: {}", merchantId);
        return exit;
    }

    @Override
    public Page<MerchantExit> getExitList(Map<String, Object> params, int page, int size) {
        log.info("查询退出列表，params: {}, page: {}, size: {}", params, page, size);

        LambdaQueryWrapper<MerchantExit> queryWrapper = new LambdaQueryWrapper<>();

        // 退出类型
        if (params.containsKey("exitType") && StringUtils.isNotBlank((String) params.get("exitType"))) {
            queryWrapper.eq(MerchantExit::getExitType, params.get("exitType"));
        }

        // 审核状态
        if (params.containsKey("reviewStatus") && StringUtils.isNotBlank((String) params.get("reviewStatus"))) {
            queryWrapper.eq(MerchantExit::getReviewStatus, params.get("reviewStatus"));
        }

        // 退出状态
        if (params.containsKey("status") && StringUtils.isNotBlank((String) params.get("status"))) {
            queryWrapper.eq(MerchantExit::getStatus, params.get("status"));
        }

        // 关键字搜索
        if (params.containsKey("keyword") && StringUtils.isNotBlank((String) params.get("keyword"))) {
            String keyword = (String) params.get("keyword");
            queryWrapper.like(MerchantExit::getExitReason, keyword)
                    .or()
                    .like(MerchantExit::getExitDescription, keyword);
        }

        // 时间范围
        if (params.containsKey("startDate") && params.get("startDate") != null) {
            queryWrapper.ge(MerchantExit::getApplyTime, params.get("startDate"));
        }
        if (params.containsKey("endDate") && params.get("endDate") != null) {
            queryWrapper.le(MerchantExit::getApplyTime, params.get("endDate"));
        }

        queryWrapper.orderByDesc(MerchantExit::getApplyTime);

        Page<MerchantExit> mpPage = new Page<>(page, size);
        return page(mpPage, queryWrapper);
    }

    @Override
    public Map<String, Object> checkExitEligibility(Integer merchantId) {
        log.info("检查商户退出条件，merchantId: {}", merchantId);

        Map<String, Object> result = new HashMap<>();
        int pendingOrderCount = new Random().nextInt(5); // 模拟未完成订单数
        BigDecimal pendingSettlementAmount = BigDecimal.valueOf(new Random().nextDouble() * 1000); // 模拟待结算金额
        BigDecimal pendingRefundAmount = BigDecimal.valueOf(new Random().nextDouble() * 500); // 模拟待退款金额

        result.put("pendingOrderCount", pendingOrderCount);
        result.put("pendingSettlementAmount", pendingSettlementAmount);
        result.put("pendingRefundAmount", pendingRefundAmount);

        boolean eligible = pendingOrderCount == 0 && pendingSettlementAmount.compareTo(BigDecimal.ZERO) == 0;
        result.put("eligible", eligible);

        if (!eligible) {
            StringBuilder message = new StringBuilder("商户不满足退出条件：");
            if (pendingOrderCount > 0) {
                message.append("有").append(pendingOrderCount).append("个未完成订单；");
            }
            if (pendingSettlementAmount.compareTo(BigDecimal.ZERO) > 0) {
                message.append("有待结算金额：¥").append(pendingSettlementAmount);
            }
            result.put("message", message.toString());
        } else {
            result.put("message", "商户满足退出条件");
        }

        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean cancelQualifications(Integer merchantId, Integer operatorId) {
        log.info("注销商户资质，merchantId: {}, operatorId: {}", merchantId, operatorId);

        MerchantExit exit = merchantExitMapper.selectByMerchantId(merchantId);
        if (exit == null) {
            throw new IllegalArgumentException("商户退出记录不存在");
        }

        exit.setQualificationsCancelled(true);
        updateById(exit);

        log.info("商户资质注销成功，merchantId: {}", merchantId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public boolean closeAccount(Integer merchantId, Integer operatorId, String closureReason) {
        log.info("关闭商户账户，merchantId: {}, operatorId: {}", merchantId, operatorId);

        MerchantExit exit = merchantExitMapper.selectByMerchantId(merchantId);
        if (exit == null) {
            throw new IllegalArgumentException("商户退出记录不存在");
        }

        exit.setAccountClosed(true);
        exit.setClosedAt(LocalDateTime.now());
        exit.setClosureReason(closureReason);
        exit.setReviewStatus("completed");
        exit.setStatus("cancelled");
        updateById(exit);

        log.info("商户账户关闭成功，merchantId: {}", merchantId);
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int autoCancelInactiveMerchants() {
        log.info("开始自动注销长期未经营商户");

        // 查找 180 天无订单的商户（这里使用模拟数据，实际需要关联订单表）
        int cancelCount = 0;
        List<MerchantExit> exits = list(new LambdaQueryWrapper<MerchantExit>()
                .eq(MerchantExit::getExitType, "voluntary")
                .eq(MerchantExit::getReviewStatus, "applying")
                .lt(MerchantExit::getApplyTime, LocalDate.now().minusDays(180)));

        for (MerchantExit exit : exits) {
            try {
                // 提前 30 天通知逻辑（这里省略实际的通知实现）
                log.info("通知商户即将自动注销，merchantId: {}", exit.getMerchantId());

                // 执行自动注销
                exit.setReviewStatus("approved");
                exit.setReviewedAt(LocalDateTime.now());
                exit.setStatus("cancelled");
                exit.setClosedAt(LocalDateTime.now());
                exit.setQualificationsCancelled(true);
                exit.setAccountClosed(true);
                exit.setClosureReason("180 天无订单，自动注销");
                updateById(exit);
                cancelCount++;
            } catch (Exception e) {
                log.error("自动注销商户失败，merchantId: {}, error: {}", exit.getMerchantId(), e.getMessage());
            }
        }

        log.info("自动注销完成，共注销 {} 个商户", cancelCount);
        return cancelCount;
    }
}
