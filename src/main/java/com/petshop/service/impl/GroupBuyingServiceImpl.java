package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.GroupBuyingDTO;
import com.petshop.dto.GroupOrderDTO;
import com.petshop.entity.GroupBuying;
import com.petshop.entity.GroupOrder;
import com.petshop.exception.BusinessException;
import com.petshop.mapper.GroupBuyingMapper;
import com.petshop.mapper.GroupOrderMapper;
import com.petshop.service.GroupBuyingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
public class GroupBuyingServiceImpl implements GroupBuyingService {

    @Autowired
    private GroupBuyingMapper groupBuyingMapper;

    @Autowired
    private GroupOrderMapper groupOrderMapper;

    @Override
    public GroupBuyingDTO getGroupBuyingById(Integer id) {
        GroupBuying entity = groupBuyingMapper.selectById(id);
        return entity == null ? null : toDTO(entity);
    }

    @Override
    public List<GroupBuyingDTO> getAllGroupBuyings() {
        return groupBuyingMapper.selectList(
                        new LambdaQueryWrapper<GroupBuying>().orderByDesc(GroupBuying::getCreatedAt))
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Override
    public Page<GroupBuyingDTO> getGroupBuyings(Pageable pageable) {
        List<GroupBuying> all = groupBuyingMapper.selectList(
                new LambdaQueryWrapper<GroupBuying>().orderByDesc(GroupBuying::getCreatedAt).orderByDesc(GroupBuying::getId));
        return slice(all.stream().map(this::toDTO).collect(Collectors.toList()), pageable);
    }

    @Override
    public Page<GroupBuyingDTO> searchGroupBuyings(Integer merchantId, String keyword, String status, Pageable pageable) {
        LambdaQueryWrapper<GroupBuying> query = new LambdaQueryWrapper<>();
        if (merchantId != null) {
            query.eq(GroupBuying::getMerchantId, merchantId);
        }
        if (keyword != null && !keyword.isBlank()) {
            query.like(GroupBuying::getActivityName, keyword);
        }
        if (status != null && !status.isBlank()) {
            query.eq(GroupBuying::getStatus, status);
        }
        query.orderByDesc(GroupBuying::getCreatedAt).orderByDesc(GroupBuying::getId);
        List<GroupBuyingDTO> all = groupBuyingMapper.selectList(query)
                .stream().map(this::toDTO).collect(Collectors.toList());
        return slice(all, pageable);
    }

    @Override
    @Transactional
    public GroupBuyingDTO createGroupBuying(GroupBuyingDTO dto) {
        if (dto == null) {
            throw new BusinessException("拼团活动信息不能为空");
        }
        if (dto.getGroupPrice() == null || dto.getGroupPrice().compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("拼团价格必须大于0");
        }
        LocalDateTime now = LocalDateTime.now();
        String name = dto.getProductName() != null && !dto.getProductName().isBlank()
                ? dto.getProductName() + "拼团"
                : (dto.getServiceName() != null && !dto.getServiceName().isBlank()
                        ? dto.getServiceName() + "拼团" : "拼团活动");
        GroupBuying entity = new GroupBuying()
                .setActivityName(name)
                .setActivityType(dto.getProductId() != null ? "PRODUCT" : "SERVICE")
                .setMerchantId(dto.getMerchantId())
                .setProductId(dto.getProductId())
                .setServiceId(dto.getServiceId())
                .setGroupSize(dto.getMinParticipants() == null ? 2 : dto.getMinParticipants())
                .setMaxGroups(dto.getMaxParticipants())
                .setGroupPrice(dto.getGroupPrice())
                .setOriginalPrice(dto.getOriginalPrice())
                .setMaxJoinPerUser(1)
                .setStatus("upcoming")
                .setStartTime(dto.getStartTime())
                .setEndTime(dto.getEndTime())
                .setTotalParticipants(0)
                .setTotalGroups(0)
                .setTotalSales(BigDecimal.ZERO)
                .setAutoJoin(false)
                .setAutoRefund(false)
                .setCreatedAt(now)
                .setUpdatedAt(now);
        groupBuyingMapper.insert(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public GroupBuyingDTO updateGroupBuying(GroupBuyingDTO dto) {
        if (dto == null || dto.getId() == null) {
            throw new BusinessException("拼团活动ID不能为空");
        }
        GroupBuying entity = requireActivity(dto.getId());
        if (dto.getMerchantId() != null) {
            entity.setMerchantId(dto.getMerchantId());
        }
        if (dto.getProductId() != null) {
            entity.setProductId(dto.getProductId());
        }
        if (dto.getServiceId() != null) {
            entity.setServiceId(dto.getServiceId());
        }
        if (dto.getGroupPrice() != null) {
            entity.setGroupPrice(dto.getGroupPrice());
        }
        if (dto.getOriginalPrice() != null) {
            entity.setOriginalPrice(dto.getOriginalPrice());
        }
        if (dto.getMinParticipants() != null) {
            entity.setGroupSize(dto.getMinParticipants());
        }
        if (dto.getMaxParticipants() != null) {
            entity.setMaxGroups(dto.getMaxParticipants());
        }
        if (dto.getStartTime() != null) {
            entity.setStartTime(dto.getStartTime());
        }
        if (dto.getEndTime() != null) {
            entity.setEndTime(dto.getEndTime());
        }
        if (dto.getStatus() != null) {
            entity.setStatus(dto.getStatus());
        }
        if (dto.getProductName() != null && !dto.getProductName().isBlank()) {
            entity.setActivityName(dto.getProductName() + "拼团");
        } else if (dto.getServiceName() != null && !dto.getServiceName().isBlank()) {
            entity.setActivityName(dto.getServiceName() + "拼团");
        }
        entity.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public void deleteGroupBuying(Integer id) {
        if (id != null) {
            groupBuyingMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public void batchDeleteGroupBuyings(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            return;
        }
        groupBuyingMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public GroupBuyingDTO startGroupBuying(Integer id) {
        GroupBuying entity = requireActivity(id);
        entity.setStatus("ongoing");
        if (entity.getStartTime() == null) {
            entity.setStartTime(LocalDateTime.now().minusSeconds(1));
        }
        entity.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public GroupBuyingDTO endGroupBuying(Integer id) {
        GroupBuying entity = requireActivity(id);
        entity.setStatus("ended");
        entity.setEndTime(LocalDateTime.now());
        entity.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(entity);
        return toDTO(entity);
    }

    @Override
    @Transactional
    public GroupOrderDTO joinGroupBuying(Integer groupId, Integer userId) {
        GroupBuying activity = requireActivity(groupId);
        if (!"ongoing".equals(activity.getStatus())) {
            throw new BusinessException("拼团活动未进行中，无法参团");
        }
        LocalDateTime now = LocalDateTime.now();
        if (activity.getStartTime() != null && now.isBefore(activity.getStartTime())) {
            throw new BusinessException("拼团活动尚未开始");
        }
        if (activity.getEndTime() != null && now.isAfter(activity.getEndTime())) {
            throw new BusinessException("拼团活动已结束");
        }
        if (userId == null) {
            throw new BusinessException("用户ID不能为空");
        }
        int maxJoin = activity.getMaxJoinPerUser() == null ? 1 : activity.getMaxJoinPerUser();
        List<GroupOrder> userOrders = groupOrderMapper.selectByGroupBuyingIdAndUserId(groupId, userId);
        if (userOrders.size() >= maxJoin) {
            throw new BusinessException("超过每人参与次数限制");
        }
        List<GroupOrder> orders = groupOrderMapper.selectByGroupBuyingId(groupId);
        int groupSize = activity.getGroupSize() == null ? 2 : activity.getGroupSize();
        Map<String, Integer> groupCounts = new HashMap<>();
        for (GroupOrder o : orders) {
            if (o.getGroupId() != null && ("pending".equals(o.getGroupStatus()) || o.getGroupStatus() == null)) {
                groupCounts.merge(o.getGroupId(), 1, Integer::sum);
            }
        }
        String targetGroupId = groupCounts.entrySet().stream()
                .filter(e -> e.getValue() < groupSize)
                .map(Map.Entry::getKey)
                .findFirst()
                .orElse("G" + groupId + "-" + UUID.randomUUID().toString().substring(0, 8));
        boolean isLeader = !groupCounts.containsKey(targetGroupId);
        int existingParticipants = activity.getTotalParticipants() == null ? 0 : activity.getTotalParticipants();
        int maxGroups = activity.getMaxGroups() == null ? 0 : activity.getMaxGroups();
        Set<String> allGroups = new HashSet<>();
        orders.stream().filter(o -> o.getGroupId() != null).forEach(o -> allGroups.add(o.getGroupId()));
        allGroups.add(targetGroupId);
        if (maxGroups > 0 && isLeader && allGroups.size() > maxGroups) {
            throw new BusinessException("拼团活动已成团数量已达上限");
        }
        BigDecimal price = activity.getGroupPrice() == null ? BigDecimal.ZERO : activity.getGroupPrice();
        GroupOrder order = new GroupOrder()
                .setGroupBuyingId(groupId)
                .setGroupId(targetGroupId)
                .setUserId(userId)
                .setOrderType(activity.getProductId() != null ? "PRODUCT" : "SERVICE")
                .setProductId(activity.getProductId())
                .setServiceId(activity.getServiceId())
                .setQuantity(1)
                .setGroupPrice(price)
                .setTotalAmount(price)
                .setIsLeader(isLeader)
                .setGroupStatus("pending")
                .setGroupStartTime(now)
                .setGroupEndTime(now.plusHours(24))
                .setPaymentStatus("paid")
                .setPaymentTime(now)
                .setStatus("pending")
                .setCreatedAt(now)
                .setUpdatedAt(now);
        groupOrderMapper.insert(order);

        activity.setTotalParticipants(existingParticipants + 1);
        activity.setTotalGroups(allGroups.size());
        BigDecimal sales = activity.getTotalSales() == null ? BigDecimal.ZERO : activity.getTotalSales();
        activity.setTotalSales(sales.add(price));
        activity.setUpdatedAt(now);
        groupBuyingMapper.updateById(activity);
        return toOrderDTO(order, activity);
    }

    @Override
    public List<GroupOrderDTO> getGroupOrders(Integer groupId) {
        GroupBuying activity = groupBuyingMapper.selectById(groupId);
        return groupOrderMapper.selectByGroupBuyingId(groupId).stream()
                .map(o -> toOrderDTO(o, activity))
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getGroupBuyingStatistics(Integer groupId) {
        GroupBuying activity = requireActivity(groupId);
        List<GroupOrder> orders = groupOrderMapper.selectByGroupBuyingId(groupId);
        long successGroups = orders.stream()
                .filter(o -> "success".equals(o.getGroupStatus()))
                .map(GroupOrder::getGroupId)
                .distinct()
                .count();
        BigDecimal sales = orders.stream()
                .map(o -> o.getTotalAmount() == null ? BigDecimal.ZERO : o.getTotalAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        Map<String, Object> stats = new HashMap<>();
        stats.put("groupBuyingId", groupId);
        stats.put("activityName", activity.getActivityName());
        stats.put("status", activity.getStatus());
        stats.put("groupSize", activity.getGroupSize());
        stats.put("maxGroups", activity.getMaxGroups());
        stats.put("totalParticipants", activity.getTotalParticipants());
        stats.put("totalGroups", activity.getTotalGroups());
        stats.put("orderCount", orders.size());
        stats.put("successGroups", successGroups);
        stats.put("totalSales", sales);
        return stats;
    }

    @Override
    public Page<GroupOrderDTO> getGroupOrderHistory(Integer userId, Pageable pageable) {
        List<GroupOrderDTO> all = userId == null ? new ArrayList<>()
                : groupOrderMapper.selectByUserId(userId).stream()
                .map(o -> toOrderDTO(o, groupBuyingMapper.selectById(o.getGroupBuyingId())))
                .collect(Collectors.toList());
        return slice(all, pageable);
    }

    private GroupBuying requireActivity(Integer id) {
        if (id == null) {
            throw new BusinessException("拼团活动ID不能为空");
        }
        GroupBuying entity = groupBuyingMapper.selectById(id);
        if (entity == null) {
            throw new BusinessException("拼团活动不存在");
        }
        return entity;
    }

    private <T> Page<T> slice(List<T> all, Pageable pageable) {
        if (pageable == null || pageable.isUnpaged()) {
            return new PageImpl<>(all);
        }
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), all.size());
        List<T> content = start >= all.size() ? List.of() : all.subList(start, end);
        return new PageImpl<>(content, pageable, all.size());
    }

    private GroupBuyingDTO toDTO(GroupBuying g) {
        GroupBuyingDTO dto = new GroupBuyingDTO();
        dto.setId(g.getId());
        dto.setMerchantId(g.getMerchantId());
        dto.setProductId(g.getProductId());
        dto.setServiceId(g.getServiceId());
        dto.setGroupPrice(g.getGroupPrice());
        dto.setOriginalPrice(g.getOriginalPrice());
        dto.setMinParticipants(g.getGroupSize());
        dto.setMaxParticipants(g.getMaxGroups());
        dto.setCurrentParticipants(g.getTotalParticipants());
        dto.setStartTime(g.getStartTime());
        dto.setEndTime(g.getEndTime());
        dto.setStatus(g.getStatus());
        dto.setCreatedAt(g.getCreatedAt());
        dto.setUpdatedAt(g.getUpdatedAt());
        return dto;
    }

    private GroupOrderDTO toOrderDTO(GroupOrder o, GroupBuying activity) {
        GroupOrderDTO dto = new GroupOrderDTO();
        dto.setId(o.getId());
        dto.setGroupId(o.getGroupBuyingId());
        dto.setUserId(o.getUserId());
        dto.setMerchantId(activity == null ? null : activity.getMerchantId());
        dto.setQuantity(o.getQuantity());
        dto.setTotalPrice(o.getTotalAmount());
        dto.setStatus(o.getStatus());
        dto.setIsLeader(o.getIsLeader());
        dto.setCreatedAt(o.getCreatedAt());
        dto.setUpdatedAt(o.getUpdatedAt());
        return dto;
    }
}
