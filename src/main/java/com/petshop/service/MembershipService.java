package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.MembershipLevel;
import com.petshop.entity.UserMembership;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MembershipLevelMapper;
import com.petshop.mapper.UserMembershipMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class MembershipService {

    @Autowired
    private MembershipLevelMapper membershipLevelMapper;

    @Autowired
    private UserMembershipMapper userMembershipMapper;

    public MembershipLevel createLevel(MembershipLevel level) {
        level.setStatus("active");
        membershipLevelMapper.insert(level);
        return level;
    }

    public MembershipLevel findLevelById(Integer id) {
        MembershipLevel level = membershipLevelMapper.selectById(id);
        if (level == null) {
            throw new ResourceNotFoundException("会员等级", "id", id);
        }
        return level;
    }

    public List<MembershipLevel> findAllLevels() {
        return membershipLevelMapper.selectList(
            new LambdaQueryWrapper<MembershipLevel>()
                .orderByAsc(MembershipLevel::getDiscountRate)
        );
    }

    public List<MembershipLevel> findActiveLevels() {
        return membershipLevelMapper.selectAllActive();
    }

    public Map<String, Object> findLevelsWithPage(String keyword, String status, int page, int size) {
        LambdaQueryWrapper<MembershipLevel> wrapper = new LambdaQueryWrapper<MembershipLevel>()
            .orderByAsc(MembershipLevel::getDiscountRate);

        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.like(MembershipLevel::getName, keyword.trim());
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(MembershipLevel::getStatus, status);
        }

        Page<MembershipLevel> levelPage = membershipLevelMapper.selectPage(
            new Page<>(page, size), wrapper
        );

        Map<String, Object> result = new HashMap<>();
        result.put("data", levelPage.getRecords());
        result.put("total", levelPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) levelPage.getTotal() / size));
        return result;
    }

    public MembershipLevel updateLevel(Integer id, MembershipLevel level) {
        MembershipLevel existing = findLevelById(id);
        level.setId(id);
        level.setCreatedAt(existing.getCreatedAt());
        membershipLevelMapper.updateById(level);
        return level;
    }

    public void deleteLevel(Integer id) {
        findLevelById(id);
        LambdaQueryWrapper<UserMembership> wrapper = new LambdaQueryWrapper<UserMembership>()
            .eq(UserMembership::getLevelId, id)
            .eq(UserMembership::getStatus, "active");
        long count = userMembershipMapper.selectCount(wrapper);
        if (count > 0) {
            throw new BadRequestException("该等级下有活跃会员，无法删除");
        }
        membershipLevelMapper.deleteById(id);
    }

    public UserMembership purchaseMembership(Integer userId, Integer levelId) {
        MembershipLevel level = findLevelById(levelId);

        if (!"active".equals(level.getStatus())) {
            throw new BadRequestException("该会员等级已下架");
        }

        LambdaQueryWrapper<UserMembership> activeWrapper = new LambdaQueryWrapper<UserMembership>()
            .eq(UserMembership::getUserId, userId)
            .eq(UserMembership::getLevelId, levelId)
            .eq(UserMembership::getStatus, "active")
            .ge(UserMembership::getEndDate, LocalDate.now());
        long activeCount = userMembershipMapper.selectCount(activeWrapper);
        if (activeCount > 0) {
            throw new BadRequestException("您已拥有该等级的活跃会员，无需重复购买");
        }

        LocalDate startDate = LocalDate.now();
        LocalDate endDate = startDate.plusDays(level.getDurationDays());

        UserMembership userMembership = new UserMembership();
        userMembership.setUserId(userId);
        userMembership.setLevelId(levelId);
        userMembership.setStartDate(startDate);
        userMembership.setEndDate(endDate);
        userMembership.setStatus("active");
        userMembershipMapper.insert(userMembership);

        return userMembership;
    }

    public boolean isActiveMember(Integer userId) {
        UserMembership membership = userMembershipMapper.selectActiveMembership(userId);
        return membership != null && "active".equals(membership.getStatus());
    }

    public BigDecimal getDiscountRate(Integer userId) {
        UserMembership membership = userMembershipMapper.selectActiveMembership(userId);
        if (membership == null || !"active".equals(membership.getStatus())) {
            return BigDecimal.ONE;
        }
        MembershipLevel level = membershipLevelMapper.selectById(membership.getLevelId());
        if (level == null || level.getDiscountRate() == null) {
            return BigDecimal.ONE;
        }
        return level.getDiscountRate();
    }

    public UserMembership getMembershipByUserId(Integer userId) {
        return userMembershipMapper.selectActiveMembership(userId);
    }

    public Map<String, Object> getUserMemberships(Integer userId, String status, int page, int size) {
        LambdaQueryWrapper<UserMembership> wrapper = new LambdaQueryWrapper<UserMembership>()
            .eq(UserMembership::getUserId, userId)
            .orderByDesc(UserMembership::getCreatedAt);

        if (status != null && !status.isEmpty()) {
            wrapper.eq(UserMembership::getStatus, status);
        }

        Page<UserMembership> membershipPage = userMembershipMapper.selectPage(
            new Page<>(page, size), wrapper
        );

        for (UserMembership membership : membershipPage.getRecords()) {
            if (membership.getLevelId() != null) {
                membership.setLevel(membershipLevelMapper.selectById(membership.getLevelId()));
            }
        }

        Map<String, Object> result = new HashMap<>();
        result.put("data", membershipPage.getRecords());
        result.put("total", membershipPage.getTotal());
        result.put("page", page);
        result.put("size", size);
        result.put("totalPages", (int) Math.ceil((double) membershipPage.getTotal() / size));
        return result;
    }

    @Transactional
    public void expireOldMemberships() {
        LocalDate today = LocalDate.now();
        LambdaQueryWrapper<UserMembership> wrapper = new LambdaQueryWrapper<UserMembership>()
            .eq(UserMembership::getStatus, "active")
            .lt(UserMembership::getEndDate, today);

        List<UserMembership> expiredMemberships = userMembershipMapper.selectList(wrapper);
        for (UserMembership membership : expiredMemberships) {
            membership.setStatus("expired");
            userMembershipMapper.updateById(membership);
        }
    }
}
