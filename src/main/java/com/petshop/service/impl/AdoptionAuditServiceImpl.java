package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.AdoptionApplication;
import com.petshop.mapper.AdoptionApplicationMapper;
import com.petshop.service.AdoptionAuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;

@Service
public class AdoptionAuditServiceImpl implements AdoptionAuditService {

    @Autowired
    private AdoptionApplicationMapper adoptionApplicationMapper;

    @Override
    public AdoptionApplication submitApplication(AdoptionApplication application) {
        if (application == null) {
            throw new IllegalArgumentException("申请信息不能为空");
        }
        if (application.getPetId() == null) {
            throw new IllegalArgumentException("请选择领养宠物");
        }
        LocalDateTime now = LocalDateTime.now();
        application.setId(null);
        if (!StringUtils.hasText(application.getStatus())) {
            application.setStatus("pending");
        }
        if (!StringUtils.hasText(application.getFollowUpStatus())) {
            application.setFollowUpStatus("pending");
        }
        if (!StringUtils.hasText(application.getFollowUp7dStatus())) {
            application.setFollowUp7dStatus("pending");
        }
        if (!StringUtils.hasText(application.getFollowUp30dStatus())) {
            application.setFollowUp30dStatus("pending");
        }
        if (application.getCreatedAt() == null) {
            application.setCreatedAt(now);
        }
        application.setUpdatedAt(now);
        adoptionApplicationMapper.insert(application);
        return application;
    }

    @Override
    public boolean auditApplication(Long applicationId, boolean approved, String notes, Integer auditorId) {
        AdoptionApplication application = adoptionApplicationMapper.selectById(applicationId);
        if (application == null) {
            return false;
        }
        application.setStatus(approved ? "approved" : "rejected");
        application.setReviewNotes(notes);
        application.setReviewedBy(auditorId);
        application.setReviewedAt(LocalDateTime.now());
        application.setUpdatedAt(LocalDateTime.now());
        return adoptionApplicationMapper.updateById(application) > 0;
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
                        .orderByDesc(AdoptionApplication::getCreatedAt)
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
    public int processFollowUpReminders() {
        LocalDateTime now = LocalDateTime.now();
        List<AdoptionApplication> applications = adoptionApplicationMapper.selectList(
                new LambdaQueryWrapper<AdoptionApplication>()
                        .eq(AdoptionApplication::getStatus, "approved")
                        .eq(AdoptionApplication::getFollowUpStatus, "pending")
        );
        int count = 0;
        for (AdoptionApplication application : applications) {
            boolean changed = false;
            if ("pending".equals(application.getFollowUp7dStatus())
                    && application.getFollowUp7dReminderTime() != null
                    && !application.getFollowUp7dReminderTime().isAfter(now)) {
                application.setFollowUp7dStatus("notified");
                changed = true;
            }
            if ("pending".equals(application.getFollowUp30dStatus())
                    && application.getFollowUp30dReminderTime() != null
                    && !application.getFollowUp30dReminderTime().isAfter(now)) {
                application.setFollowUp30dStatus("notified");
                changed = true;
            }
            if (changed) {
                application.setUpdatedAt(now);
                adoptionApplicationMapper.updateById(application);
                count++;
            }
        }
        return count;
    }

    @Override
    public boolean updateFollowUpStatus(Long applicationId, String followUpType, String status) {
        AdoptionApplication application = adoptionApplicationMapper.selectById(applicationId);
        if (application == null) {
            return false;
        }
        if ("7d".equalsIgnoreCase(followUpType)) {
            application.setFollowUp7dStatus(status);
        } else if ("30d".equalsIgnoreCase(followUpType)) {
            application.setFollowUp30dStatus(status);
        } else {
            application.setFollowUpStatus(status);
        }
        application.setUpdatedAt(LocalDateTime.now());
        return adoptionApplicationMapper.updateById(application) > 0;
    }

    @Override
    public AdoptionApplication getLatestApplication(Integer userId, Integer petId) {
        List<AdoptionApplication> applications = getPetApplications(petId);
        Optional<AdoptionApplication> latest = applications.stream()
                .filter(application -> userId == null || userId.equals(application.getUserId()))
                .filter(application -> !"cancelled".equals(application.getStatus()))
                .max(Comparator.comparing(AdoptionApplication::getCreatedAt,
                        Comparator.nullsLast(Comparator.naturalOrder())));
        return latest.orElse(null);
    }

    @Override
    public boolean cancelApplication(Long applicationId, Integer userId) {
        AdoptionApplication application = adoptionApplicationMapper.selectById(applicationId);
        if (application == null || !"pending".equals(application.getStatus())) {
            return false;
        }
        if (userId != null && application.getUserId() != null && !userId.equals(application.getUserId())) {
            return false;
        }
        application.setStatus("cancelled");
        application.setUpdatedAt(LocalDateTime.now());
        return adoptionApplicationMapper.updateById(application) > 0;
    }
}
