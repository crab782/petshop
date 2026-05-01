package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Admin;
import com.petshop.entity.crm.CrmMemberPoints;
import com.petshop.entity.crm.CrmMemberPointsLog;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.AdminMapper;
import com.petshop.mapper.crm.CrmMemberPointsMapper;
import com.petshop.mapper.crm.CrmMemberPointsLogMapper;
import com.petshop.service.crm.CrmMemberPointsService;
import jakarta.annotation.Resource;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmMemberPointsServiceImpl implements CrmMemberPointsService {

    @Resource
    private CrmMemberPointsMapper crmMemberPointsMapper;

    @Resource
    private CrmMemberPointsLogMapper crmMemberPointsLogMapper;

    @Resource
    private AdminMapper adminMapper;

    @Override
    public CrmMemberPoints getPointsByUserId(Integer userId) {
        return crmMemberPointsMapper.selectByUserId(userId);
    }

    @Override
    public CrmMemberPoints getPointsByMemberId(Integer memberId) {
        return crmMemberPointsMapper.selectByMemberId(memberId);
    }

    @Override
    public CrmMemberPoints createPoints(CrmMemberPoints points) {
        if (points.getMemberId() == null) {
            throw new BadRequestException("会员 ID 不能为空");
        }
        
        CrmMemberPoints exists = crmMemberPointsMapper.selectByMemberId(points.getMemberId());
        if (exists != null) {
            throw new BadRequestException("该会员的积分账户已存在");
        }
        
        if (points.getTotalPoints() == null) {
            points.setTotalPoints(0);
        }
        if (points.getAvailablePoints() == null) {
            points.setAvailablePoints(0);
        }
        if (points.getUsedPoints() == null) {
            points.setUsedPoints(0);
        }
        if (points.getFrozenPoints() == null) {
            points.setFrozenPoints(0);
        }
        
        points.setCreatedAt(LocalDateTime.now());
        points.setUpdatedAt(LocalDateTime.now());
        
        crmMemberPointsMapper.insert(points);
        return points;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public CrmMemberPoints updatePoints(Integer id, CrmMemberPoints points) {
        CrmMemberPoints exists = crmMemberPointsMapper.selectById(id);
        if (exists == null) {
            throw new ResourceNotFoundException("积分账户不存在");
        }
        
        if (points.getTotalPoints() != null) {
            exists.setTotalPoints(points.getTotalPoints());
        }
        if (points.getAvailablePoints() != null) {
            exists.setAvailablePoints(points.getAvailablePoints());
        }
        if (points.getUsedPoints() != null) {
            exists.setUsedPoints(points.getUsedPoints());
        }
        if (points.getFrozenPoints() != null) {
            exists.setFrozenPoints(points.getFrozenPoints());
        }
        
        exists.setUpdatedAt(LocalDateTime.now());
        
        crmMemberPointsMapper.updateById(exists);
        return exists;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Map<String, Object> adjustPoints(Integer memberId, Integer points, String type, String reason, Integer operatorId) {
        if (points == null || points == 0) {
            throw new BadRequestException("积分数量不能为空或 0");
        }
        
        if (type == null || type.trim().isEmpty()) {
            throw new BadRequestException("积分类型不能为空");
        }
        
        if (reason == null || reason.trim().isEmpty()) {
            throw new BadRequestException("调整原因不能为空");
        }
        
        CrmMemberPoints memberPoints = crmMemberPointsMapper.selectByMemberId(memberId);
        if (memberPoints == null) {
            throw new ResourceNotFoundException("会员积分账户不存在");
        }
        
        int oldBalance = memberPoints.getAvailablePoints();
        int newBalance;
        
        LocalDateTime now = LocalDateTime.now();
        
        if (points > 0) {
            newBalance = oldBalance + points;
            crmMemberPointsMapper.increasePoints(memberId, points, now);
        } else {
            int decreasePoints = Math.abs(points);
            if (oldBalance < decreasePoints) {
                throw new BadRequestException("可用积分不足");
            }
            newBalance = oldBalance - decreasePoints;
            int result = crmMemberPointsMapper.decreasePoints(memberId, decreasePoints, now);
            if (result == 0) {
                throw new BadRequestException("积分扣减失败，可用积分不足");
            }
        }
        
        CrmMemberPointsLog pointsLog = new CrmMemberPointsLog();
        pointsLog.setMemberId(memberId != null ? memberId.longValue() : null);
        pointsLog.setUserId(memberPoints.getUserId() != null ? memberPoints.getUserId().longValue() : null);
        pointsLog.setChangeType(type);
        pointsLog.setChangeAmount(points);
        pointsLog.setBalanceBefore(oldBalance);
        pointsLog.setBalanceAfter(newBalance);
        pointsLog.setDescription(reason);
        pointsLog.setOperatorId(operatorId);
        pointsLog.setCreatedAt(now);
        
        crmMemberPointsLogMapper.insert(pointsLog);
        
        Map<String, Object> result = new HashMap<>();
        result.put("memberId", memberId);
        result.put("pointsChange", points);
        result.put("oldBalance", oldBalance);
        result.put("newBalance", newBalance);
        result.put("logId", pointsLog.getId());
        
        return result;
    }

    @Override
    public List<CrmMemberPointsLog> getPointsHistory(Integer memberId, Integer page, int size) {
        Page<CrmMemberPointsLog> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmMemberPointsLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmMemberPointsLog::getMemberId, memberId)
               .orderByDesc(CrmMemberPointsLog::getCreatedAt);
        
        Page<CrmMemberPointsLog> result = crmMemberPointsLogMapper.selectPage(pageParam, wrapper);
        return result.getRecords();
    }

    @Override
    public Page<CrmMemberPointsLog> getPointsLogsPage(Integer memberId, int page, int size, String changeType) {
        Page<CrmMemberPointsLog> pageParam = new Page<>(page, size);
        LambdaQueryWrapper<CrmMemberPointsLog> wrapper = new LambdaQueryWrapper<>();
        
        wrapper.eq(CrmMemberPointsLog::getMemberId, memberId);
        
        if (StringUtils.hasText(changeType)) {
            wrapper.eq(CrmMemberPointsLog::getChangeType, changeType);
        }
        
        wrapper.orderByDesc(CrmMemberPointsLog::getCreatedAt);
        
        return crmMemberPointsLogMapper.selectPage(pageParam, wrapper);
    }

    @Override
    public CrmMemberPointsLog addPointsLog(CrmMemberPointsLog pointsLog) {
        if (pointsLog.getMemberId() == null) {
            throw new BadRequestException("会员 ID 不能为空");
        }
        
        if (pointsLog.getChangeType() == null || pointsLog.getChangeType().trim().isEmpty()) {
            throw new BadRequestException("变动类型不能为空");
        }
        
        if (pointsLog.getChangeAmount() == null) {
            throw new BadRequestException("变动积分不能为空");
        }
        
        pointsLog.setCreatedAt(LocalDateTime.now());
        
        crmMemberPointsLogMapper.insert(pointsLog);
        return pointsLog;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchAdjustPoints(List<Integer> memberIds, Integer points, String type, String reason, Integer operatorId) {
        if (memberIds == null || memberIds.isEmpty()) {
            throw new BadRequestException("会员 ID 列表不能为空");
        }
        
        if (points == null || points == 0) {
            throw new BadRequestException("积分数量不能为空或 0");
        }
        
        if (type == null || type.trim().isEmpty()) {
            throw new BadRequestException("积分类型不能为空");
        }
        
        if (reason == null || reason.trim().isEmpty()) {
            throw new BadRequestException("调整原因不能为空");
        }
        
        int successCount = 0;
        for (Integer memberId : memberIds) {
            try {
                adjustPoints(memberId, points, type, reason, operatorId);
                successCount++;
            } catch (Exception e) {
                continue;
            }
        }
        
        if (successCount == 0) {
            throw new BadRequestException("所有会员积分调整失败");
        }
    }

    @Override
    public Map<String, Object> getPointsStatistics(Integer memberId) {
        CrmMemberPoints points = crmMemberPointsMapper.selectByMemberId(memberId);
        if (points == null) {
            throw new ResourceNotFoundException("会员积分账户不存在");
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("totalPoints", points.getTotalPoints());
        result.put("availablePoints", points.getAvailablePoints());
        result.put("usedPoints", points.getUsedPoints());
        result.put("frozenPoints", points.getFrozenPoints());
        result.put("lastChangeTime", points.getLastChangeTime());
        
        LambdaQueryWrapper<CrmMemberPointsLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmMemberPointsLog::getMemberId, memberId);
        
        long totalCount = crmMemberPointsLogMapper.selectCount(wrapper);
        result.put("totalLogs", totalCount);
        
        LambdaQueryWrapper<CrmMemberPointsLog> increaseWrapper = new LambdaQueryWrapper<>();
        increaseWrapper.eq(CrmMemberPointsLog::getMemberId, memberId)
                      .gt(CrmMemberPointsLog::getChangeAmount, 0);
        long increaseCount = crmMemberPointsLogMapper.selectCount(increaseWrapper);
        result.put("increaseCount", increaseCount);
        
        LambdaQueryWrapper<CrmMemberPointsLog> decreaseWrapper = new LambdaQueryWrapper<>();
        decreaseWrapper.eq(CrmMemberPointsLog::getMemberId, memberId)
                      .lt(CrmMemberPointsLog::getChangeAmount, 0);
        long decreaseCount = crmMemberPointsLogMapper.selectCount(decreaseWrapper);
        result.put("decreaseCount", decreaseCount);
        
        return result;
    }

    @Override
    public List<Map<String, Object>> getPointsTrend(LocalDateTime startDate, LocalDateTime endDate) {
        LambdaQueryWrapper<CrmMemberPointsLog> wrapper = new LambdaQueryWrapper<>();
        wrapper.between(CrmMemberPointsLog::getCreatedAt, startDate, endDate)
               .orderByAsc(CrmMemberPointsLog::getCreatedAt);
        
        List<CrmMemberPointsLog> logs = crmMemberPointsLogMapper.selectList(wrapper);
        
        Map<String, Integer> dailyPoints = new LinkedHashMap<>();
        for (CrmMemberPointsLog log : logs) {
            String date = log.getCreatedAt().toLocalDate().toString();
            dailyPoints.putIfAbsent(date, 0);
            dailyPoints.put(date, dailyPoints.get(date) + log.getChangeAmount());
        }
        
        return dailyPoints.entrySet().stream().map(entry -> {
            Map<String, Object> map = new HashMap<>();
            map.put("date", entry.getKey());
            map.put("points", entry.getValue());
            return map;
        }).collect(Collectors.toList());
    }
}
