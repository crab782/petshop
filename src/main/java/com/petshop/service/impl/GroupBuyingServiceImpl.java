package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.GroupBuyingDTO;
import com.petshop.dto.GroupOrderDTO;
import com.petshop.entity.*;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.*;
import com.petshop.service.GroupBuyingService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class GroupBuyingServiceImpl implements GroupBuyingService {

    @Resource
    private GroupBuyingMapper groupBuyingMapper;

    @Resource
    private GroupOrderMapper groupOrderMapper;

    @Resource
    private ProductMapper productMapper;

    @Resource
    private PetServiceMapper petServiceMapper;

    @Resource
    private MerchantMapper merchantMapper;

    @Resource
    private UserMapper userMapper;

    @Override
    public GroupBuyingDTO getGroupBuyingById(Integer id) {
        GroupBuying groupBuying = groupBuyingMapper.selectById(id);
        if (groupBuying == null) {
            throw new BadRequestException("拼团活动不存在");
        }
        return convertToDTO(groupBuying);
    }

    @Override
    public List<GroupBuyingDTO> getAllGroupBuyings() {
        List<GroupBuying> groupBuyings = groupBuyingMapper.selectList(
            new LambdaQueryWrapper<GroupBuying>()
                .orderByDesc(GroupBuying::getCreatedAt)
        );
        return groupBuyings.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public Page<GroupBuyingDTO> getGroupBuyings(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<GroupBuying> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<GroupBuying> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(GroupBuying::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<GroupBuying> result = 
            groupBuyingMapper.selectPage(page, wrapper);
        
        List<GroupBuyingDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<GroupBuyingDTO> searchGroupBuyings(Integer merchantId, String keyword, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<GroupBuying> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<GroupBuying> wrapper = new LambdaQueryWrapper<>();
        
        if (merchantId != null) wrapper.eq(GroupBuying::getMerchantId, merchantId);
        if (status != null && !status.isEmpty()) wrapper.eq(GroupBuying::getStatus, status);
        wrapper.orderByDesc(GroupBuying::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<GroupBuying> result = 
            groupBuyingMapper.selectPage(page, wrapper);
        
        List<GroupBuyingDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public GroupBuyingDTO createGroupBuying(GroupBuyingDTO groupBuyingDTO) {
        GroupBuying groupBuying = new GroupBuying();
        groupBuying.setMerchantId(groupBuyingDTO.getMerchantId());
        groupBuying.setProductId(groupBuyingDTO.getProductId());
        groupBuying.setServiceId(groupBuyingDTO.getServiceId());
        groupBuying.setGroupPrice(groupBuyingDTO.getGroupPrice());
        groupBuying.setOriginalPrice(groupBuyingDTO.getOriginalPrice());
        groupBuying.setMinParticipants(groupBuyingDTO.getMinParticipants());
        groupBuying.setMaxParticipants(groupBuyingDTO.getMaxParticipants());
        groupBuying.setCurrentParticipants(0);
        groupBuying.setStartTime(groupBuyingDTO.getStartTime());
        groupBuying.setEndTime(groupBuyingDTO.getEndTime());
        groupBuying.setStatus(groupBuyingDTO.getStatus() != null ? groupBuyingDTO.getStatus() : "active");
        groupBuying.setCreatedAt(LocalDateTime.now());
        groupBuyingMapper.insert(groupBuying);
        return getGroupBuyingById(groupBuying.getId());
    }

    @Override
    @Transactional
    public GroupBuyingDTO updateGroupBuying(GroupBuyingDTO groupBuyingDTO) {
        GroupBuying groupBuying = groupBuyingMapper.selectById(groupBuyingDTO.getId());
        if (groupBuying == null) throw new BadRequestException("拼团活动不存在");
        
        groupBuying.setGroupPrice(groupBuyingDTO.getGroupPrice());
        groupBuying.setOriginalPrice(groupBuyingDTO.getOriginalPrice());
        groupBuying.setMinParticipants(groupBuyingDTO.getMinParticipants());
        groupBuying.setMaxParticipants(groupBuyingDTO.getMaxParticipants());
        groupBuying.setStartTime(groupBuyingDTO.getStartTime());
        groupBuying.setEndTime(groupBuyingDTO.getEndTime());
        groupBuying.setStatus(groupBuyingDTO.getStatus());
        groupBuying.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(groupBuying);
        return getGroupBuyingById(groupBuying.getId());
    }

    @Override
    @Transactional
    public void deleteGroupBuying(Integer id) {
        groupBuyingMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteGroupBuyings(List<Integer> ids) {
        groupBuyingMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public GroupBuyingDTO startGroupBuying(Integer id) {
        GroupBuying groupBuying = groupBuyingMapper.selectById(id);
        if (groupBuying == null) throw new BadRequestException("拼团活动不存在");
        groupBuying.setStatus("active");
        groupBuying.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(groupBuying);
        return getGroupBuyingById(id);
    }

    @Override
    @Transactional
    public GroupBuyingDTO endGroupBuying(Integer id) {
        GroupBuying groupBuying = groupBuyingMapper.selectById(id);
        if (groupBuying == null) throw new BadRequestException("拼团活动不存在");
        groupBuying.setStatus("ended");
        groupBuying.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(groupBuying);
        return getGroupBuyingById(id);
    }

    @Override
    @Transactional
    public GroupOrderDTO joinGroupBuying(Integer groupId, Integer userId) {
        GroupBuying groupBuying = groupBuyingMapper.selectById(groupId);
        if (groupBuying == null) throw new BadRequestException("拼团活动不存在");
        if (!"active".equals(groupBuying.getStatus())) throw new BadRequestException("拼团活动已结束");
        if (groupBuying.getCurrentParticipants() >= groupBuying.getMaxParticipants()) {
            throw new BadRequestException("拼团人数已满");
        }

        GroupOrder groupOrder = new GroupOrder();
        groupOrder.setGroupId(String.valueOf(groupId));
        groupOrder.setUserId(userId);
        groupOrder.setMerchantId(groupBuying.getMerchantId());
        groupOrder.setOrderNo("GO" + System.currentTimeMillis());
        groupOrder.setQuantity(1);
        groupOrder.setTotalPrice(groupBuying.getGroupPrice());
        groupOrder.setStatus("pending");
        groupOrder.setIsLeader(false);
        groupOrder.setCreatedAt(LocalDateTime.now());
        groupOrderMapper.insert(groupOrder);

        groupBuying.setCurrentParticipants(groupBuying.getCurrentParticipants() + 1);
        groupBuying.setUpdatedAt(LocalDateTime.now());
        groupBuyingMapper.updateById(groupBuying);

        return convertOrderToDTO(groupOrder);
    }

    @Override
    public List<GroupOrderDTO> getGroupOrders(Integer groupId) {
        List<GroupOrder> orders = groupOrderMapper.selectList(
            new LambdaQueryWrapper<GroupOrder>()
                .eq(GroupOrder::getGroupId, groupId)
                .orderByDesc(GroupOrder::getCreatedAt)
        );
        return orders.stream().map(this::convertOrderToDTO).collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> getGroupBuyingStatistics(Integer groupId) {
        GroupBuying groupBuying = groupBuyingMapper.selectById(groupId);
        if (groupBuying == null) throw new BadRequestException("拼团活动不存在");

        Map<String, Object> statistics = new HashMap<>();
        statistics.put("groupBuying", getGroupBuyingById(groupId));
        statistics.put("currentParticipants", groupBuying.getCurrentParticipants());
        statistics.put("maxParticipants", groupBuying.getMaxParticipants());
        statistics.put("minParticipants", groupBuying.getMinParticipants());
        
        long totalOrders = groupOrderMapper.selectCount(
            new LambdaQueryWrapper<GroupOrder>().eq(GroupOrder::getGroupId, groupId)
        );
        statistics.put("totalOrders", totalOrders);
        
        return statistics;
    }

    @Override
    public Page<GroupOrderDTO> getGroupOrderHistory(Integer userId, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<GroupOrder> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<GroupOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(GroupOrder::getUserId, userId);
        wrapper.orderByDesc(GroupOrder::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<GroupOrder> result = 
            groupOrderMapper.selectPage(page, wrapper);
        
        List<GroupOrderDTO> dtoList = result.getRecords().stream()
                .map(this::convertOrderToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    private GroupBuyingDTO convertToDTO(GroupBuying groupBuying) {
        GroupBuyingDTO dto = new GroupBuyingDTO();
        dto.setId(groupBuying.getId());
        dto.setMerchantId(groupBuying.getMerchantId());
        dto.setProductId(groupBuying.getProductId());
        dto.setServiceId(groupBuying.getServiceId());
        dto.setGroupPrice(groupBuying.getGroupPrice());
        dto.setOriginalPrice(groupBuying.getOriginalPrice());
        dto.setMinParticipants(groupBuying.getMinParticipants());
        dto.setMaxParticipants(groupBuying.getMaxParticipants());
        dto.setCurrentParticipants(groupBuying.getCurrentParticipants());
        dto.setStartTime(groupBuying.getStartTime());
        dto.setEndTime(groupBuying.getEndTime());
        dto.setStatus(groupBuying.getStatus());
        dto.setCreatedAt(groupBuying.getCreatedAt());
        dto.setUpdatedAt(groupBuying.getUpdatedAt());

        if (groupBuying.getProductId() != null) {
            Product product = productMapper.selectById(groupBuying.getProductId());
            if (product != null) dto.setProductName(product.getName());
        }
        if (groupBuying.getServiceId() != null) {
            PetService service = petServiceMapper.selectById(groupBuying.getServiceId());
            if (service != null) dto.setServiceName(service.getName());
        }
        if (groupBuying.getMerchantId() != null) {
            Merchant merchant = merchantMapper.selectById(groupBuying.getMerchantId());
            if (merchant != null) dto.setMerchantName(merchant.getName());
        }
        return dto;
    }

    private GroupOrderDTO convertOrderToDTO(GroupOrder order) {
        GroupOrderDTO dto = new GroupOrderDTO();
        dto.setId(order.getId());
        dto.setGroupId(order.getGroupId() != null ? Integer.parseInt(order.getGroupId()) : null);
        dto.setUserId(order.getUserId());
        dto.setMerchantId(order.getMerchantId());
        dto.setOrderNo(order.getOrderNo());
        dto.setQuantity(order.getQuantity());
        dto.setTotalPrice(order.getTotalPrice());
        dto.setStatus(order.getStatus());
        dto.setIsLeader(order.getIsLeader());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());

        if (order.getUserId() != null) {
            User user = userMapper.selectById(order.getUserId());
            if (user != null) dto.setUsername(user.getUsername());
        }
        return dto;
    }
}
