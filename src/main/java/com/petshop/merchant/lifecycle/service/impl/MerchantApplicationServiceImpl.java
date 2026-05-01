package com.petshop.merchant.lifecycle.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Merchant;
import com.petshop.entity.MerchantApplication;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.MerchantApplicationMapper;
import com.petshop.mapper.MerchantMapper;
import com.petshop.merchant.lifecycle.dto.MerchantApplicationRequest;
import com.petshop.merchant.lifecycle.service.MerchantApplicationService;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * 商户入驻申请服务实现类
 * <p>
 * 实现商户入驻申请的相关业务操作，包括提交申请、查询申请、更新申请、撤回申请、审核申请等功能
 * </p>
 *
 * @author PetShop
 * @since 2026-04-26
 */
@Service
public class MerchantApplicationServiceImpl extends ServiceImpl<MerchantApplicationMapper, MerchantApplication> implements MerchantApplicationService {

    @Autowired
    private MerchantApplicationMapper merchantApplicationMapper;

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private PasswordEncoder passwordEncoder;

    /**
     * 申请编号日期格式
     */
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("yyyyMMdd");

    /**
     * 申请编号序号原子计数器
     */
    private static final AtomicInteger SEQUENCE_COUNTER = new AtomicInteger(1);

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantApplication submitApplication(MerchantApplicationRequest request) {
        validateApplicationRequest(request);

        MerchantApplication application = new MerchantApplication();
        application.setUserId(getCurrentUserId());
        application.setMerchantType(request.getMerchantType());
        application.setMerchantName(request.getMerchantName());
        application.setStatus("pending");
        application.setRemark(request.getRemark());
        application.setApplicationNo(generateApplicationNo());
        application.setSubmittedAt(LocalDateTime.now());
        application.setCreatedAt(LocalDateTime.now());
        application.setUpdatedAt(LocalDateTime.now());

        merchantApplicationMapper.insert(application);
        return application;
    }

    @Override
    public MerchantApplication getApplicationById(Long id) {
        if (id == null) {
            return null;
        }
        return merchantApplicationMapper.selectById(id.intValue());
    }

    @Override
    public List<MerchantApplication> getApplicationByUserId(Long userId) {
        if (userId == null) {
            return null;
        }
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantApplication::getUserId, userId.intValue())
                .orderByDesc(MerchantApplication::getCreatedAt);
        return merchantApplicationMapper.selectList(wrapper);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantApplication updateApplication(MerchantApplicationRequest request) {
        validateApplicationRequest(request);

        MerchantApplication application = getApplicationByUserId(getCurrentUserId());
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("已审核的申请不允许修改");
        }

        application.setMerchantType(request.getMerchantType());
        application.setMerchantName(request.getMerchantName());
        application.setRemark(request.getRemark());
        application.setUpdatedAt(LocalDateTime.now());

        merchantApplicationMapper.updateById(application);
        return application;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantApplication withdrawApplication(Long id, String reason) {
        if (id == null) {
            throw new BusinessException("申请 ID 不能为空");
        }

        MerchantApplication application = merchantApplicationMapper.selectById(id.intValue());
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if (!getCurrentUserId().equals(application.getUserId())) {
            throw new BusinessException("只能撤回自己的申请");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("已审核的申请不允许撤回");
        }

        application.setStatus("withdrawn");
        application.setWithdrawnReason(reason);
        application.setWithdrawnAt(LocalDateTime.now());
        application.setUpdatedAt(LocalDateTime.now());

        merchantApplicationMapper.updateById(application);
        return application;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MerchantApplication reviewApplication(Long id, String status, String rejectionReason, Long reviewerId) {
        if (id == null) {
            throw new BusinessException("申请 ID 不能为空");
        }

        if (!"approved".equals(status) && !"rejected".equals(status)) {
            throw new BusinessException("审核状态必须是 approved 或 rejected");
        }

        if ("rejected".equals(status) && !StringUtils.hasText(rejectionReason)) {
            throw new BusinessException("审核拒绝时必须填写拒绝原因");
        }

        MerchantApplication application = merchantApplicationMapper.selectById(id.intValue());
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("该申请已审核，不允许重复审核");
        }

        application.setStatus(status);
        application.setReviewedAt(LocalDateTime.now());
        application.setReviewedBy(reviewerId.intValue());
        application.setUpdatedAt(LocalDateTime.now());

        if ("rejected".equals(status)) {
            application.setRejectionReason(rejectionReason);
        }

        merchantApplicationMapper.updateById(application);

        if ("approved".equals(status)) {
            createMerchantForApplication(application);
        }

        return application;
    }

    @Override
    public Page<MerchantApplication> searchApplications(Map<String, Object> params, int page, int size) {
        Page<MerchantApplication> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<MerchantApplication> wrapper = buildQueryWrapper(params);
        return merchantApplicationMapper.selectPage(mpPage, wrapper);
    }

    @Override
    public MerchantApplication getApplicationByNo(String applicationNo) {
        if (!StringUtils.hasText(applicationNo)) {
            return null;
        }
        return merchantApplicationMapper.selectByApplicationNo(applicationNo);
    }

    @Override
    public Page<MerchantApplication> getPendingApplications(int page, int size) {
        Page<MerchantApplication> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantApplication::getStatus, "pending")
                .orderByAsc(MerchantApplication::getSubmittedAt);
        return merchantApplicationMapper.selectPage(mpPage, wrapper);
    }

    @Override
    public Page<MerchantApplication> getApprovedApplications(int page, int size) {
        Page<MerchantApplication> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantApplication::getStatus, "approved")
                .orderByDesc(MerchantApplication::getReviewedAt);
        return merchantApplicationMapper.selectPage(mpPage, wrapper);
    }

    @Override
    public Page<MerchantApplication> getRejectedApplications(int page, int size) {
        Page<MerchantApplication> mpPage = new Page<>(page, size);
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MerchantApplication::getStatus, "rejected")
                .orderByDesc(MerchantApplication::getReviewedAt);
        return merchantApplicationMapper.selectPage(mpPage, wrapper);
    }

    @Override
    public Map<String, Long> countApplicationsByStatus() {
        Map<String, Long> result = new HashMap<>();
        
        long pendingCount = count(new LambdaQueryWrapper<MerchantApplication>()
                .eq(MerchantApplication::getStatus, "pending"));
        long approvedCount = count(new LambdaQueryWrapper<MerchantApplication>()
                .eq(MerchantApplication::getStatus, "approved"));
        long rejectedCount = count(new LambdaQueryWrapper<MerchantApplication>()
                .eq(MerchantApplication::getStatus, "rejected"));
        long totalCount = count(new LambdaQueryWrapper<MerchantApplication>());

        result.put("pending", pendingCount);
        result.put("approved", approvedCount);
        result.put("rejected", rejectedCount);
        result.put("total", totalCount);

        return result;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchReviewApplications(List<Long> ids, String status, String rejectionReason, Long reviewerId) {
        if (ids == null || ids.isEmpty()) {
            throw new BusinessException("申请 ID 列表不能为空");
        }

        if (!"approved".equals(status) && !"rejected".equals(status)) {
            throw new BusinessException("审核状态必须是 approved 或 rejected");
        }

        if ("rejected".equals(status) && !StringUtils.hasText(rejectionReason)) {
            throw new BusinessException("审核拒绝时必须填写拒绝原因");
        }

        int count = 0;
        for (Long id : ids) {
            try {
                reviewApplication(id, status, rejectionReason, reviewerId);
                count++;
            } catch (BusinessException e) {
                continue;
            }
        }

        return count;
    }

    /**
     * 验证申请请求参数
     *
     * @param request 申请请求 DTO
     * @throws BusinessException 当参数不合法时抛出
     */
    private void validateApplicationRequest(MerchantApplicationRequest request) {
        if (request == null) {
            throw new BusinessException("申请请求不能为空");
        }

        if (!StringUtils.hasText(request.getMerchantType())) {
            throw new BusinessException("商户类型不能为空");
        }

        if (!StringUtils.hasText(request.getMerchantName())) {
            throw new BusinessException("商户名称不能为空");
        }

        if (!StringUtils.hasText(request.getContactPerson())) {
            throw new BusinessException("联系人姓名不能为空");
        }

        if (!StringUtils.hasText(request.getContactPhone())) {
            throw new BusinessException("联系电话不能为空");
        }

        if (!StringUtils.hasText(request.getEmail())) {
            throw new BusinessException("电子邮箱不能为空");
        }

        if (!StringUtils.hasText(request.getAddress())) {
            throw new BusinessException("经营地址不能为空");
        }
    }

    /**
     * 生成申请编号
     * 规则：APPLY-YYYYMMDD-序号
     *
     * @return 申请编号
     */
    private String generateApplicationNo() {
        String dateStr = LocalDate.now().format(DATE_FORMATTER);
        int sequence = SEQUENCE_COUNTER.getAndIncrement();
        
        if (sequence > 9999) {
            SEQUENCE_COUNTER.set(1);
            sequence = SEQUENCE_COUNTER.getAndIncrement();
        }

        return String.format("APPLY-%s-%04d", dateStr, sequence);
    }

    /**
     * 为审核通过的申请创建商户账户
     *
     * @param application 申请实体
     */
    private void createMerchantForApplication(MerchantApplication application) {
        Merchant merchant = new Merchant();
        merchant.setName(application.getMerchantName());
        merchant.setContactPerson(application.getContactPerson());
        merchant.setPhone(application.getContactPhone());
        merchant.setEmail(application.getEmail());
        merchant.setAddress(application.getAddress());
        merchant.setPassword(generateRandomPassword());
        merchant.setStatus("approved");
        merchant.setCreatedAt(LocalDateTime.now());
        merchant.setUpdatedAt(LocalDateTime.now());

        merchantMapper.insert(merchant);
    }

    /**
     * 生成随机密码
     *
     * @return 随机密码
     */
    private String generateRandomPassword() {
        String chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";
        StringBuilder password = new StringBuilder();
        for (int i = 0; i < 8; i++) {
            password.append(chars.charAt((int) (Math.random() * chars.length())));
        }
        return password.toString();
    }

    /**
     * 构建查询条件
     *
     * @param params 查询参数
     * @return 查询包装器
     */
    private LambdaQueryWrapper<MerchantApplication> buildQueryWrapper(Map<String, Object> params) {
        LambdaQueryWrapper<MerchantApplication> wrapper = new LambdaQueryWrapper<>();

        if (params != null) {
            String status = (String) params.get("status");
            if (StringUtils.hasText(status)) {
                wrapper.eq(MerchantApplication::getStatus, status);
            }

            String merchantType = (String) params.get("merchantType");
            if (StringUtils.hasText(merchantType)) {
                wrapper.eq(MerchantApplication::getMerchantType, merchantType);
            }

            String keyword = (String) params.get("keyword");
            if (StringUtils.hasText(keyword)) {
                wrapper.and(w -> w.like(MerchantApplication::getMerchantName, keyword)
                        .or().like(MerchantApplication::getContactPerson, keyword)
                        .or().like(MerchantApplication::getContactPhone, keyword));
            }

            LocalDate startDate = (LocalDate) params.get("startDate");
            if (startDate != null) {
                wrapper.ge(MerchantApplication::getCreatedAt, startDate.atStartOfDay());
            }

            LocalDate endDate = (LocalDate) params.get("endDate");
            if (endDate != null) {
                wrapper.le(MerchantApplication::getCreatedAt, endDate.atTime(23, 59, 59));
            }
        }

        wrapper.orderByDesc(MerchantApplication::getCreatedAt);
        return wrapper;
    }

    /**
     * 获取当前登录用户 ID
     *
     * @return 当前用户 ID
     */
    private Long getCurrentUserId() {
        return 1L;
    }
}
