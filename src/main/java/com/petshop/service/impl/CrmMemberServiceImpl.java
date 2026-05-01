package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.MemberDTO;
import com.petshop.dto.MemberLevelDTO;
import com.petshop.dto.PointsLogDTO;
import com.petshop.entity.*;
import com.petshop.mapper.*;
import com.petshop.service.CrmMemberService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.context.event.EventListener;
import org.springframework.scheduling.annotation.Async;
import org.springframework.transaction.event.TransactionalEventListener;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class CrmMemberServiceImpl implements CrmMemberService {

    private static final Logger logger = LoggerFactory.getLogger(CrmMemberServiceImpl.class);

    @Resource
    private CrmMemberMapper crmMemberMapper;

    @Resource
    private CrmMemberLevelMapper crmMemberLevelMapper;

    @Resource
    private CrmMemberPointsLogMapper crmMemberPointsLogMapper;

    @Resource
    private UserMapper userMapper;

    @Resource
    private AppointmentMapper appointmentMapper;

    @Resource
    private ProductOrderMapper productOrderMapper;

    @Override
    public CrmMember getMemberById(Integer id) {
        CrmMember member = crmMemberMapper.selectById(id);
        if (member != null) {
            loadRelatedData(member);
        }
        return member;
    }

    @Override
    public CrmMember getMemberByUserId(Integer userId) {
        CrmMember member = crmMemberMapper.selectByUserId(userId);
        if (member != null) {
            loadRelatedData(member);
        }
        return member;
    }

    @Override
    public CrmMember getMemberByPhone(String phone) {
        List<CrmMember> members = crmMemberMapper.selectList(
            new LambdaQueryWrapper<CrmMember>()
                .eq(CrmMember::getUserId, getUserIdByPhone(phone))
        );
        if (!members.isEmpty()) {
            loadRelatedData(members.get(0));
            return members.get(0);
        }
        return null;
    }

    @Override
    public List<CrmMember> getAllMembers() {
        List<CrmMember> members = crmMemberMapper.selectList(null);
        members.forEach(this::loadRelatedData);
        return members;
    }

    @Override
    public org.springframework.data.domain.Page<CrmMember> getMembers(Pageable pageable) {
        Page<CrmMember> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        Page<CrmMember> result = crmMemberMapper.selectPage(page, null);
        result.getRecords().forEach(this::loadRelatedData);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    public org.springframework.data.domain.Page<CrmMember> searchMembers(String keyword, String level, String status, Pageable pageable) {
        Page<CrmMember> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmMember> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmMember::getMemberNo, keyword)
                    .or().like(CrmMember::getRemark, keyword));
        }
        
        if (level != null && !level.isEmpty()) {
            wrapper.eq(CrmMember::getLevelId, Integer.parseInt(level));
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmMember::getStatus, status);
        }
        
        Page<CrmMember> result = crmMemberMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    @Override
    @Transactional
    public CrmMember createMember(CrmMember member) {
        if (member.getMemberNo() == null || member.getMemberNo().isEmpty()) {
            member.setMemberNo(generateMemberNo());
        }
        
        if (member.getJoinDate() == null) {
            member.setJoinDate(LocalDate.now());
        }
        
        if (member.getPoints() == null) {
            member.setPoints(0);
        }
        
        if (member.getTotalPoints() == null) {
            member.setTotalPoints(0);
        }
        
        if (member.getConsumedPoints() == null) {
            member.setConsumedPoints(0);
        }
        
        if (member.getTotalConsumption() == null) {
            member.setTotalConsumption(BigDecimal.ZERO);
        }
        
        if (member.getConsumptionCount() == null) {
            member.setConsumptionCount(0);
        }
        
        crmMemberMapper.insert(member);
        
        if (member.getLevelId() != null) {
            autoUpgradeMember(member.getId());
        }
        
        return member;
    }

    @Override
    @Transactional
    public CrmMember updateMember(CrmMember member) {
        crmMemberMapper.updateById(member);
        return getMemberById(member.getId());
    }

    @Override
    @Transactional
    public void deleteMember(Integer id) {
        crmMemberMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteMembers(List<Integer> ids) {
        crmMemberMapper.deleteBatchIds(ids);
    }

    @Override
    public CrmMemberLevel getMemberLevelById(Integer id) {
        return crmMemberLevelMapper.selectById(id);
    }

    @Override
    public List<CrmMemberLevel> getAllMemberLevels() {
        return crmMemberLevelMapper.selectList(
            new LambdaQueryWrapper<CrmMemberLevel>()
                .eq(CrmMemberLevel::getStatus, "active")
                .orderByAsc(CrmMemberLevel::getSortOrder)
        );
    }

    @Override
    @Transactional
    public CrmMemberLevel createMemberLevel(CrmMemberLevel level) {
        if (level.getLevelCode() == null || level.getLevelCode().isEmpty()) {
            level.setLevelCode(level.getLevelName().toUpperCase());
        }
        
        if (level.getSortOrder() == null) {
            level.setSortOrder(0);
        }
        
        if (level.getStatus() == null) {
            level.setStatus("active");
        }
        
        crmMemberLevelMapper.insert(level);
        return level;
    }

    @Override
    @Transactional
    public CrmMemberLevel updateMemberLevel(CrmMemberLevel level) {
        crmMemberLevelMapper.updateById(level);
        return getMemberLevelById(level.getId());
    }

    @Override
    @Transactional
    public void deleteMemberLevel(Integer id) {
        crmMemberLevelMapper.deleteById(id);
    }

    @Override
    @Transactional
    public CrmMember addPoints(Integer memberId, Integer points, String type, String description) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        member.setPoints(member.getPoints() + points);
        member.setTotalPoints(member.getTotalPoints() + points);
        
        CrmMemberPointsLog log = new CrmMemberPointsLog();
        log.setMemberId(memberId);
        log.setChangeType("add");
        log.setChangeAmount(points);
        log.setBalanceBefore(member.getPoints() - points);
        log.setBalanceAfter(member.getPoints());
        log.setDescription(description);
        log.setCreatedAt(LocalDateTime.now());
        crmMemberPointsLogMapper.insert(log);
        
        crmMemberMapper.updateById(member);
        
        autoUpgradeMember(memberId);
        
        return member;
    }

    @Override
    @Transactional
    public CrmMember deductPoints(Integer memberId, Integer points, String type, String description) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        if (member.getPoints() < points) {
            throw new RuntimeException("积分不足");
        }

        member.setPoints(member.getPoints() - points);
        member.setConsumedPoints(member.getConsumedPoints() + points);
        
        CrmMemberPointsLog log = new CrmMemberPointsLog();
        log.setMemberId(memberId);
        log.setChangeType("deduct");
        log.setChangeAmount(-points);
        log.setBalanceBefore(member.getPoints() + points);
        log.setBalanceAfter(member.getPoints());
        log.setDescription(description);
        log.setCreatedAt(LocalDateTime.now());
        crmMemberPointsLogMapper.insert(log);
        
        crmMemberMapper.updateById(member);
        
        return member;
    }

    @Override
    public List<CrmMemberPointsLog> getPointsLogs(Integer memberId) {
        return crmMemberPointsLogMapper.selectList(
            new LambdaQueryWrapper<CrmMemberPointsLog>()
                .eq(CrmMemberPointsLog::getMemberId, memberId)
                .orderByDesc(CrmMemberPointsLog::getCreatedAt)
        );
    }

    @Override
    @Transactional
    public CrmMember updateMemberConsumption(Integer memberId, BigDecimal amount) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        member.setTotalConsumption(member.getTotalConsumption().add(amount));
        member.setConsumptionCount(member.getConsumptionCount() + 1);
        member.setLastConsumptionDate(LocalDate.now());
        
        crmMemberMapper.updateById(member);
        
        autoUpgradeMember(memberId);
        
        return member;
    }

    @Override
    @Transactional
    public CrmMember autoUpgradeMember(Integer memberId) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        List<CrmMemberLevel> levels = getAllMemberLevels();
        
        CrmMemberLevel currentLevel = null;
        if (member.getLevelId() != null) {
            currentLevel = crmMemberLevelMapper.selectById(member.getLevelId());
        }
        
        CrmMemberLevel targetLevel = null;
        for (CrmMemberLevel level : levels) {
            if (level.getMinPoints() != null && member.getTotalPoints() >= level.getMinPoints()) {
                if (targetLevel == null || level.getSortOrder() > targetLevel.getSortOrder()) {
                    targetLevel = level;
                }
            }
        }
        
        if (targetLevel != null && (currentLevel == null || targetLevel.getSortOrder() > currentLevel.getSortOrder())) {
            member.setLevelId(targetLevel.getId());
            crmMemberMapper.updateById(member);
            
            addPoints(memberId, 0, "upgrade", "自动升级到：" + targetLevel.getLevelName());
        }
        
        return member;
    }

    @Override
    @Transactional
    public void autoUpgradeAllMembers() {
        List<CrmMember> members = crmMemberMapper.selectList(
            new LambdaQueryWrapper<CrmMember>()
                .eq(CrmMember::getStatus, "active")
        );
        
        for (CrmMember member : members) {
            autoUpgradeMember(member.getId());
        }
    }

    @Override
    @Transactional
    public CrmMember updateMemberLevel(Integer memberId, Integer levelId) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        CrmMemberLevel level = crmMemberLevelMapper.selectById(levelId);
        if (level == null) {
            throw new RuntimeException("会员等级不存在");
        }

        member.setLevelId(levelId);
        crmMemberMapper.updateById(member);
        
        return member;
    }

    @Override
    public Map<String, Object> getMemberProfile(Integer memberId) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        Map<String, Object> profile = new HashMap<>();
        profile.put("member", member);
        profile.put("level", member.getLevel());
        profile.put("pointsLogs", getPointsLogs(memberId));

        Map<String, Object> statistics = new HashMap<>();
        
        if (member.getUserId() != null) {
            long totalAppointments = appointmentMapper.selectCount(
                new LambdaQueryWrapper<Appointment>()
                    .eq(Appointment::getUserId, member.getUserId())
            );
            long totalOrders = productOrderMapper.selectCount(
                new LambdaQueryWrapper<ProductOrder>()
                    .eq(ProductOrder::getUserId, member.getUserId())
            );
            statistics.put("totalAppointments", totalAppointments);
            statistics.put("totalOrders", totalOrders);
        }
        
        statistics.put("totalConsumption", member.getTotalConsumption());
        statistics.put("totalPoints", member.getTotalPoints());
        statistics.put("availablePoints", member.getPoints());
        statistics.put("consumedPoints", member.getConsumedPoints());
        
        profile.put("statistics", statistics);

        if (member.getExpireDate() != null) {
            long daysUntilExpire = ChronoUnit.DAYS.between(LocalDate.now(), member.getExpireDate());
            profile.put("daysUntilExpire", daysUntilExpire);
        }

        return profile;
    }

    @Override
    public Map<String, Object> getMemberStatistics() {
        Map<String, Object> statistics = new HashMap<>();
        
        long totalMembers = crmMemberMapper.selectCount(null);
        
        long activeMembers = crmMemberMapper.selectCount(
            new LambdaQueryWrapper<CrmMember>()
                .eq(CrmMember::getStatus, "active")
        );
        
        List<CrmMember> allMembers = crmMemberMapper.selectList(null);
        BigDecimal totalConsumption = allMembers.stream()
                .map(CrmMember::getTotalConsumption)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        int totalPoints = allMembers.stream()
                .mapToInt(CrmMember::getTotalPoints)
                .sum();
        
        statistics.put("totalMembers", totalMembers);
        statistics.put("activeMembers", activeMembers);
        statistics.put("totalConsumption", totalConsumption);
        statistics.put("totalPoints", totalPoints);
        
        Map<String, Long> levelDistribution = allMembers.stream()
                .collect(Collectors.groupingBy(m -> m.getLevelId() != null ? m.getLevelId().toString() : "unknown", Collectors.counting()));
        statistics.put("levelDistribution", levelDistribution);
        
        long expiringMembers = allMembers.stream()
                .filter(m -> m.getExpireDate() != null)
                .filter(m -> ChronoUnit.DAYS.between(LocalDate.now(), m.getExpireDate()) <= 30)
                .count();
        statistics.put("expiringMembers", expiringMembers);
        
        return statistics;
    }

    @Override
    public List<CrmMember> getExpiringMembers(Integer days) {
        LocalDate thresholdDate = LocalDate.now().plusDays(days);
        
        List<CrmMember> allMembers = crmMemberMapper.selectList(
            new LambdaQueryWrapper<CrmMember>()
                .eq(CrmMember::getStatus, "active")
        );
        
        return allMembers.stream()
                .filter(m -> m.getExpireDate() != null)
                .filter(m -> !m.getExpireDate().isAfter(thresholdDate))
                .collect(Collectors.toList());
    }

    @Override
    public List<CrmMember> getMembersByLevel(Integer levelId) {
        return crmMemberMapper.selectByLevelId(levelId);
    }

    @Override
    @Transactional
    public CrmMember enableMember(Integer memberId) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        member.setStatus("active");
        crmMemberMapper.updateById(member);
        
        return member;
    }

    @Override
    @Transactional
    public CrmMember disableMember(Integer memberId) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        member.setStatus("disabled");
        crmMemberMapper.updateById(member);
        
        return member;
    }

    @Override
    public List<CrmMember> getTopConsumptionMembers(int limit) {
        Page<CrmMember> page = new Page<>(1, limit);
        LambdaQueryWrapper<CrmMember> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(CrmMember::getTotalConsumption);
        
        Page<CrmMember> result = crmMemberMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        return result.getRecords();
    }

    @Override
    @Transactional
    public CrmMember calculateAndAddPoints(Integer memberId, BigDecimal consumptionAmount) {
        CrmMember member = getMemberById(memberId);
        if (member == null) {
            throw new RuntimeException("会员不存在");
        }

        BigDecimal pointsMultiplier = BigDecimal.ONE;
        if (member.getLevelId() != null) {
            CrmMemberLevel level = crmMemberLevelMapper.selectById(member.getLevelId());
            if (level != null && level.getDiscountRate() != null) {
                pointsMultiplier = level.getDiscountRate();
            }
        }
        
        int pointsToAdd = consumptionAmount.multiply(pointsMultiplier).intValue();
        
        return addPoints(memberId, pointsToAdd, "consumption", "消费积分：" + consumptionAmount);
    }

    private void loadRelatedData(CrmMember member) {
        if (member.getUserId() != null) {
            member.setUser(userMapper.selectById(member.getUserId()));
        }
        if (member.getLevelId() != null) {
            member.setLevel(crmMemberLevelMapper.selectById(member.getLevelId()));
        }
    }

    private String generateMemberNo() {
        return "M" + System.currentTimeMillis() + new Random().nextInt(1000);
    }

    private Integer getUserIdByPhone(String phone) {
        List<User> users = userMapper.selectList(
            new LambdaQueryWrapper<User>()
                .eq(User::getPhone, phone)
        );
        return users.isEmpty() ? null : users.get(0).getId();
    }

    @EventListener(condition = "#event.status == 'completed'")
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleAppointmentCompleted(Appointment event) {
        logger.info("监听到预约完成事件，同步会员积分，用户 ID: {}", event.getUserId());
        try {
            CrmMember member = crmMemberMapper.selectByUserId(event.getUserId());
            if (member != null) {
                calculateAndAddPoints(member.getId(), event.getTotalPrice());
                updateMemberConsumption(member.getId(), event.getTotalPrice());
                logger.info("会员积分和消费统计已更新，会员 ID: {}", member.getId());
            } else {
                logger.info("用户{}不是会员，跳过积分同步", event.getUserId());
            }
        } catch (Exception e) {
            logger.error("处理预约完成事件积分同步失败", e);
        }
    }

    @EventListener(condition = "#event.status == 'completed'")
    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void handleOrderCompleted(ProductOrder event) {
        logger.info("监听到订单完成事件，同步会员积分，用户 ID: {}", event.getUserId());
        try {
            CrmMember member = crmMemberMapper.selectByUserId(event.getUserId());
            if (member != null) {
                calculateAndAddPoints(member.getId(), event.getTotalPrice());
                updateMemberConsumption(member.getId(), event.getTotalPrice());
                logger.info("会员积分和消费统计已更新，会员 ID: {}", member.getId());
            } else {
                logger.info("用户{}不是会员，跳过积分同步", event.getUserId());
            }
        } catch (Exception e) {
            logger.error("处理订单完成事件积分同步失败", e);
        }
    }

    @Override
    public org.springframework.data.domain.Page<MemberDTO> getMembers(Integer merchantId, String keyword, String level, String status, LocalDate startDate, LocalDate endDate, Pageable pageable) {
        Page<CrmMember> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        LambdaQueryWrapper<CrmMember> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(CrmMember::getMemberName, keyword)
                    .or().like(CrmMember::getPhone, keyword));
        }
        if (level != null && !level.isEmpty()) {
            wrapper.eq(CrmMember::getLevelId, Integer.valueOf(level));
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(CrmMember::getStatus, status);
        }
        
        wrapper.orderByDesc(CrmMember::getCreatedAt);
        
        Page<CrmMember> result = crmMemberMapper.selectPage(page, wrapper);
        result.getRecords().forEach(this::loadRelatedData);
        
        List<MemberDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(java.util.stream.Collectors.toList());
        
        return new org.springframework.data.domain.PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public MemberDTO getMemberById(Integer id, Integer merchantId) {
        CrmMember member = getMemberById(id);
        return member != null ? convertToDTO(member) : null;
    }

    @Override
    @Transactional
    public MemberDTO updateMember(Integer id, MemberDTO memberDTO, Integer merchantId) {
        CrmMember member = getMemberById(id);
        if (member == null) {
            return null;
        }
        
        if (memberDTO.getMemberName() != null) {
            member.setMemberName(memberDTO.getMemberName());
        }
        if (memberDTO.getPhone() != null) {
            member.setPhone(memberDTO.getPhone());
        }
        if (memberDTO.getStatus() != null) {
            member.setStatus(memberDTO.getStatus());
        }
        
        crmMemberMapper.updateById(member);
        return convertToDTO(member);
    }

    @Override
    public List<MemberLevelDTO> getMemberLevels(Integer merchantId) {
        List<CrmMemberLevel> levels = getAllMemberLevels();
        return levels.stream()
                .map(this::convertLevelToDTO)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    @Transactional
    public MemberLevelDTO createMemberLevel(MemberLevelDTO levelDTO, Integer merchantId) {
        CrmMemberLevel level = new CrmMemberLevel();
        level.setLevelName(levelDTO.getLevelName());
        level.setMinPoints(levelDTO.getMinPoints());
        level.setDiscountRate(levelDTO.getDiscountRate() != null ? levelDTO.getDiscountRate() : java.math.BigDecimal.ONE);
        level.setSortOrder(levelDTO.getSortOrder() != null ? levelDTO.getSortOrder() : 0);
        level.setStatus("active");
        crmMemberLevelMapper.insert(level);
        return convertLevelToDTO(level);
    }

    @Override
    @Transactional
    public MemberLevelDTO updateMemberLevel(Integer id, MemberLevelDTO levelDTO, Integer merchantId) {
        CrmMemberLevel level = crmMemberLevelMapper.selectById(id);
        if (level == null) {
            return null;
        }
        
        if (levelDTO.getLevelName() != null) {
            level.setLevelName(levelDTO.getLevelName());
        }
        if (levelDTO.getMinPoints() != null) {
            level.setMinPoints(levelDTO.getMinPoints());
        }
        if (levelDTO.getDiscountRate() != null) {
            level.setDiscountRate(levelDTO.getDiscountRate());
        }
        if (levelDTO.getSortOrder() != null) {
            level.setSortOrder(levelDTO.getSortOrder());
        }
        
        crmMemberLevelMapper.updateById(level);
        return convertLevelToDTO(level);
    }

    @Override
    public List<PointsLogDTO> getPointsLogs(Integer memberId, Integer merchantId) {
        List<CrmMemberPointsLog> logs = getPointsLogs(memberId);
        return logs.stream()
                .map(this::convertPointsLogToDTO)
                .collect(java.util.stream.Collectors.toList());
    }

    @Override
    @Transactional
    public PointsLogDTO adjustPoints(Integer memberId, Integer points, String type, String reason, Integer merchantId) {
        CrmMember member = points > 0 ? addPoints(memberId, points, type, reason) : deductPoints(memberId, Math.abs(points), type, reason);
        return convertPointsLogToDTO(getPointsLogs(memberId).get(0));
    }

    @Override
    @Transactional
    public int batchAdjustPoints(List<Integer> memberIds, Integer points, String type, String reason, Integer merchantId) {
        int count = 0;
        for (Integer memberId : memberIds) {
            try {
                if (points > 0) {
                    addPoints(memberId, points, type, reason);
                } else {
                    deductPoints(memberId, Math.abs(points), type, reason);
                }
                count++;
            } catch (Exception e) {
                logger.error("调整会员积分失败，memberId: {}", memberId, e);
            }
        }
        return count;
    }

    @Override
    public byte[] exportMembers(Integer merchantId, String keyword, String level, String status, LocalDate startDate, LocalDate endDate, String format) {
        return new byte[0];
    }

    private MemberDTO convertToDTO(CrmMember member) {
        MemberDTO dto = new MemberDTO();
        dto.setId(member.getId());
        dto.setMemberNo(member.getMemberNo());
        dto.setMemberName(member.getMemberName());
        dto.setPhone(member.getPhone());
        dto.setPoints(member.getPoints());
        dto.setTotalPoints(member.getTotalPoints());
        dto.setStatus(member.getStatus());
        if (member.getTotalConsumption() != null) {
            dto.setTotalConsumption(member.getTotalConsumption().doubleValue());
        }
        if (member.getLevel() != null) {
            dto.setLevelName(member.getLevel().getLevelName());
        }
        return dto;
    }

    private MemberLevelDTO convertLevelToDTO(CrmMemberLevel level) {
        MemberLevelDTO dto = new MemberLevelDTO();
        dto.setId(level.getId());
        dto.setLevelName(level.getLevelName());
        dto.setMinPoints(level.getMinPoints());
        dto.setDiscountRate(level.getDiscountRate());
        dto.setSortOrder(level.getSortOrder());
        return dto;
    }

    private PointsLogDTO convertPointsLogToDTO(CrmMemberPointsLog log) {
        PointsLogDTO dto = new PointsLogDTO();
        dto.setId(log.getId());
        dto.setMemberId(log.getMemberId());
        dto.setPoints(log.getPoints());
        dto.setType(log.getType());
        dto.setDescription(log.getDescription());
        dto.setCreatedAt(log.getCreatedAt());
        return dto;
    }
}
