package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.AdoptionApplication;
import com.petshop.entity.Product;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.AdoptionApplicationMapper;
import com.petshop.mapper.ProductMapper;
import com.petshop.service.AdoptionAuditService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AdoptionAuditServiceImpl implements AdoptionAuditService {

    @Resource
    private AdoptionApplicationMapper adoptionApplicationMapper;

    @Resource
    private ProductMapper productMapper;

    @Override
    @Transactional
    public AdoptionApplication submitApplication(AdoptionApplication application) {
        if (application.getPetId() == null) {
            throw new BusinessException("宠物 ID 不能为空");
        }

        Product pet = productMapper.selectById(application.getPetId());
        if (pet == null) {
            throw new BusinessException("宠物不存在");
        }

        if (!"adoption".equals(pet.getTradeMode())) {
            throw new BusinessException("该宠物不支持领养");
        }

        List<AdoptionApplication> existingApplications = adoptionApplicationMapper.selectList(
            new LambdaQueryWrapper<AdoptionApplication>()
                .eq(AdoptionApplication::getPetId, application.getPetId())
                .eq(AdoptionApplication::getUserId, application.getUserId())
                .eq(AdoptionApplication::getStatus, "pending")
        );

        if (!existingApplications.isEmpty()) {
            throw new BusinessException("您已提交过该宠物的领养申请，请等待审核结果");
        }

        application.setStatus("pending");
        application.setFollowUpStatus("pending");
        application.setFollowUp7dStatus("pending");
        application.setFollowUp30dStatus("pending");
        
        adoptionApplicationMapper.insert(application);

        LocalDateTime now = LocalDateTime.now();
        application.setFollowUp7dReminderTime(now.plusDays(7));
        application.setFollowUp30dReminderTime(now.plusDays(30));
        adoptionApplicationMapper.updateById(application);

        return application;
    }

    @Override
    @Transactional
    public boolean auditApplication(Long applicationId, boolean approved, String notes, Integer auditorId) {
        AdoptionApplication application = adoptionApplicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("申请状态不允许审核");
        }

        application.setStatus(approved ? "approved" : "rejected");
        application.setReviewNotes(notes);
        application.setReviewedBy(auditorId);
        application.setReviewedAt(LocalDateTime.now());

        adoptionApplicationMapper.updateById(application);

        if (!approved) {
            Product pet = productMapper.selectById(application.getPetId());
            if (pet != null && "adopted".equals(pet.getStatus())) {
                pet.setStatus("enabled");
                productMapper.updateById(pet);
            }
        }

        return true;
    }

    @Override
    public List<AdoptionApplication> getUserApplications(Integer userId) {
        return adoptionApplicationMapper.selectList(
            new LambdaQueryWrapper<AdoptionApplication>()
                .eq(AdoptionApplication::getUserId, userId)
                .orderByDesc(AdoptionApplication::getCreatedAt)
        );
    }

    @Override
    public List<AdoptionApplication> getPetApplications(Integer petId) {
        return adoptionApplicationMapper.selectList(
            new LambdaQueryWrapper<AdoptionApplication>()
                .eq(AdoptionApplication::getPetId, petId)
                .orderByAsc(AdoptionApplication::getCreatedAt)
        );
    }

    @Override
    public List<AdoptionApplication> getPendingApplications() {
        return adoptionApplicationMapper.selectList(
            new LambdaQueryWrapper<AdoptionApplication>()
                .eq(AdoptionApplication::getStatus, "pending")
                .orderByAsc(AdoptionApplication::getCreatedAt)
        );
    }

    @Override
    public AdoptionApplication getApplicationDetail(Long applicationId) {
        return adoptionApplicationMapper.selectById(applicationId);
    }

    @Override
    @Transactional
    public int processFollowUpReminders() {
        LocalDateTime now = LocalDateTime.now();
        
        List<AdoptionApplication> applications = adoptionApplicationMapper.selectList(
            new LambdaQueryWrapper<AdoptionApplication>()
                .eq(AdoptionApplication::getStatus, "approved")
                .and(w -> w.eq(AdoptionApplication::getFollowUp7dStatus, "pending")
                        .or().eq(AdoptionApplication::getFollowUp30dStatus, "pending"))
        );

        int count = 0;
        for (AdoptionApplication app : applications) {
            if (app.getFollowUp7dReminderTime() != null && 
                now.isAfter(app.getFollowUp7dReminderTime()) &&
                "pending".equals(app.getFollowUp7dStatus())) {
                app.setFollowUp7dStatus("notified");
                adoptionApplicationMapper.updateById(app);
                count++;
            }

            if (app.getFollowUp30dReminderTime() != null && 
                now.isAfter(app.getFollowUp30dReminderTime()) &&
                "pending".equals(app.getFollowUp30dStatus())) {
                app.setFollowUp30dStatus("notified");
                adoptionApplicationMapper.updateById(app);
                count++;
            }
        }

        return count;
    }

    @Override
    @Transactional
    public boolean updateFollowUpStatus(Long applicationId, String followUpType, String status) {
        AdoptionApplication application = adoptionApplicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if ("7d".equals(followUpType)) {
            application.setFollowUp7dStatus(status);
        } else if ("30d".equals(followUpType)) {
            application.setFollowUp30dStatus(status);
        } else {
            throw new BusinessException("无效的回访类型");
        }

        adoptionApplicationMapper.updateById(application);
        return true;
    }

    @Override
    @Transactional
    public boolean cancelApplication(Long applicationId, Integer userId) {
        AdoptionApplication application = adoptionApplicationMapper.selectById(applicationId);
        if (application == null) {
            throw new BusinessException("申请不存在");
        }

        if (!userId.equals(application.getUserId())) {
            throw new BusinessException("无权限取消该申请");
        }

        if (!"pending".equals(application.getStatus())) {
            throw new BusinessException("只有待审核的申请可以取消");
        }

        application.setStatus("cancelled");
        adoptionApplicationMapper.updateById(application);

        return true;
    }
}
