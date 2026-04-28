package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.ApiResponse;
import com.petshop.dto.MembershipLevelRequest;
import com.petshop.dto.PointsUpdateRequest;
import com.petshop.entity.MembershipLevel;
import com.petshop.entity.User;
import com.petshop.entity.UserMembership;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MembershipLevelMapper;
import com.petshop.mapper.UserMapper;
import com.petshop.mapper.UserMembershipMapper;
import com.petshop.service.MembershipService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class MembershipServiceImpl implements MembershipService {

    private final MembershipLevelMapper membershipLevelMapper;
    private final UserMembershipMapper userMembershipMapper;
    private final UserMapper userMapper;

    @Override
    public MembershipLevel createLevel(MembershipLevel level) {
        level.setStatus("active");
        membershipLevelMapper.insert(level);
        return level;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public MembershipLevel createMembershipLevel(MembershipLevelRequest request) {
        LambdaQueryWrapper<MembershipLevel> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(MembershipLevel::getName, request.getName());
        Long count = membershipLevelMapper.selectCount(wrapper);
        if (count > 0) {
            throw new BadRequestException("会员等级名称已存在");
        }

        MembershipLevel level = new MembershipLevel();
        level.setName(request.getName());
        level.setDiscountRate(request.getDiscountRate());
        level.setBenefits(request.getBenefits());
        level.setPrice(request.getPrice());
        level.setDurationDays(request.getDurationDays());
        level.setStatus(request.getStatus() != null ? request.getStatus() : "active");
        level.setCreatedAt(LocalDateTime.now());
        level.setUpdatedAt(LocalDateTime.now());

        membershipLevelMapper.insert(level);
        log.info("创建会员等级成功，等级ID: {}, 名称: {}", level.getId(), level.getName());
        return level;
    }

    @Override
    public MembershipLevel findLevelById(Integer id) {
        MembershipLevel level = membershipLevelMapper.selectById(id);
        if (level == null) {
            throw new ResourceNotFoundException("会员等级", "id", id);
        }
        return level;
    }

    @Override
    public List<MembershipLevel> findAllLevels() {
        return membershipLevelMapper.selectList(
            new LambdaQueryWrapper<MembershipLevel>()
                .orderByAsc(MembershipLevel::getDiscountRate)
        );
    }

    @Override
    public List<MembershipLevel> findActiveLevels() {
        return membershipLevelMapper.selectAllActive();
    }

    @Override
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

    @Override
    public MembershipLevel updateLevel(Integer id, MembershipLevel level) {
        MembershipLevel existing = findLevelById(id);
        level.setId(id);
        level.setCreatedAt(existing.getCreatedAt());
        membershipLevelMapper.updateById(level);
        return level;
    }

    @Override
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

    @Override
    @Transactional(rollbackFor = Exception.class)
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

    @Override
    public boolean isActiveMember(Integer userId) {
        UserMembership membership = userMembershipMapper.selectActiveMembership(userId);
        return membership != null && "active".equals(membership.getStatus());
    }

    @Override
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

    @Override
    public UserMembership getMembershipByUserId(Integer userId) {
        return userMembershipMapper.selectActiveMembership(userId);
    }

    @Override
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

    @Override
    @Transactional(rollbackFor = Exception.class)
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
        log.info("已处理 {} 个过期会员", expiredMemberships.size());
    }

    @Override
    public ApiResponse<MembershipLevel> calculateUserLevel(Long userId) {
        User user = userMapper.selectById(userId.intValue());
        if (user == null) {
            return ApiResponse.error(404, "用户不存在");
        }

        UserMembership activeMembership = userMembershipMapper.selectActiveMembership(userId.intValue());
        if (activeMembership != null && "active".equals(activeMembership.getStatus())) {
            MembershipLevel level = membershipLevelMapper.selectById(activeMembership.getLevelId());
            return ApiResponse.success(level);
        }

        List<MembershipLevel> activeLevels = membershipLevelMapper.selectAllActive();
        MembershipLevel defaultLevel = activeLevels.stream()
            .filter(level -> "active".equals(level.getStatus()))
            .min((l1, l2) -> l1.getDiscountRate().compareTo(l2.getDiscountRate()))
            .orElse(null);

        if (defaultLevel == null) {
            return ApiResponse.error(404, "未找到默认会员等级");
        }

        return ApiResponse.success(defaultLevel);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ApiResponse<Integer> updatePoints(Long userId, PointsUpdateRequest request) {
        User user = userMapper.selectById(userId.intValue());
        if (user == null) {
            return ApiResponse.error(404, "用户不存在");
        }

        log.info("用户 {} 积分变动: {}, 类型: {}, 原因: {}", 
            userId, request.getPoints(), request.getChangeType(), request.getReason());

        return ApiResponse.success(request.getPoints());
    }

    @Override
    public ApiResponse<Map<String, Object>> getMembershipBenefits(Integer levelId) {
        MembershipLevel level = membershipLevelMapper.selectById(levelId);
        if (level == null) {
            return ApiResponse.error(404, "会员等级不存在");
        }

        Map<String, Object> benefits = new HashMap<>();
        benefits.put("levelId", level.getId());
        benefits.put("levelName", level.getName());
        benefits.put("discountRate", level.getDiscountRate());
        benefits.put("benefits", level.getBenefits());
        benefits.put("price", level.getPrice());
        benefits.put("durationDays", level.getDurationDays());

        Map<String, Object> privilegeDetails = new HashMap<>();
        privilegeDetails.put("discount", level.getDiscountRate().multiply(new BigDecimal("10")).intValue() + "折优惠");
        privilegeDetails.put("pointsRate", "消费1元得" + level.getDiscountRate().multiply(new BigDecimal("2")).intValue() + "积分");
        privilegeDetails.put("birthdayBonus", "生日当月双倍积分");
        privilegeDetails.put("exclusiveOffers", "会员专属优惠活动");
        benefits.put("privilegeDetails", privilegeDetails);

        return ApiResponse.success(benefits);
    }
}
