package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.*;
import com.petshop.entity.*;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.*;
import com.petshop.service.DistributionService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class DistributionServiceImpl implements DistributionService {

    @Resource
    private DistributionMapper distributionMapper;
    @Resource
    private DistributionOrderMapper distributionOrderMapper;
    @Resource
    private DistributionWithdrawalMapper distributionWithdrawalMapper;
    @Resource
    private UserMapper userMapper;
    @Resource
    private AdminMapper adminMapper;
    @Resource
    private ProductOrderMapper productOrderMapper;

    @Override
    public DistributionDTO getDistributionByUserId(Integer userId) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, userId)
        );
        return distribution != null ? convertToDTO(distribution) : null;
    }

    @Override
    public List<DistributionDTO> getAllDistributors() {
        return distributionMapper.selectList(
            new LambdaQueryWrapper<Distribution>().orderByDesc(Distribution::getCreatedAt)
        ).stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    @Override
    public Page<DistributionDTO> getDistributors(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<Distribution> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<Distribution> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(Distribution::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<Distribution> result = 
            distributionMapper.selectPage(page, wrapper);
        
        List<DistributionDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public DistributionDTO createDistributor(DistributionDTO distributionDTO) {
        Distribution distribution = new Distribution();
        distribution.setUserId(distributionDTO.getUserId());
        distribution.setParentId(distributionDTO.getParentId());
        distribution.setLevel(distributionDTO.getLevel() != null ? distributionDTO.getLevel() : 1);
        distribution.setTotalSales(BigDecimal.ZERO);
        distribution.setTotalCommission(BigDecimal.ZERO);
        distribution.setWithdrawnCommission(BigDecimal.ZERO);
        distribution.setAvailableCommission(BigDecimal.ZERO);
        distribution.setStatus(distributionDTO.getStatus() != null ? distributionDTO.getStatus() : "active");
        distribution.setCreatedAt(LocalDateTime.now());
        distributionMapper.insert(distribution);
        return getDistributionByUserId(distribution.getUserId());
    }

    @Override
    @Transactional
    public DistributionDTO updateDistributor(DistributionDTO distributionDTO) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, distributionDTO.getUserId())
        );
        if (distribution == null) throw new BadRequestException("分销商不存在");
        
        distribution.setParentId(distributionDTO.getParentId());
        distribution.setLevel(distributionDTO.getLevel());
        distribution.setStatus(distributionDTO.getStatus());
        distribution.setUpdatedAt(LocalDateTime.now());
        distributionMapper.updateById(distribution);
        return getDistributionByUserId(distribution.getUserId());
    }

    @Override
    @Transactional
    public void deleteDistributor(Integer userId) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, userId)
        );
        if (distribution != null) distributionMapper.deleteById(distribution.getId());
    }

    @Override
    @Transactional
    public DistributionDTO activateDistributor(Integer userId) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, userId)
        );
        if (distribution == null) throw new BadRequestException("分销商不存在");
        distribution.setStatus("active");
        distribution.setUpdatedAt(LocalDateTime.now());
        distributionMapper.updateById(distribution);
        return getDistributionByUserId(userId);
    }

    @Override
    @Transactional
    public DistributionDTO deactivateDistributor(Integer userId) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, userId)
        );
        if (distribution == null) throw new BadRequestException("分销商不存在");
        distribution.setStatus("inactive");
        distribution.setUpdatedAt(LocalDateTime.now());
        distributionMapper.updateById(distribution);
        return getDistributionByUserId(userId);
    }

    @Override
    @Transactional
    public DistributionOrderDTO createDistributionOrder(Integer orderId, Integer userId) {
        ProductOrder productOrder = productOrderMapper.selectById(orderId);
        if (productOrder == null) throw new BadRequestException("订单不存在");

        Distribution distributor = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, userId)
        );
        if (distributor == null) throw new BadRequestException("分销商不存在");

        BigDecimal commissionRate = new BigDecimal("0.1");
        BigDecimal commissionAmount = productOrder.getTotalPrice().multiply(commissionRate);

        DistributionOrder distributionOrder = new DistributionOrder();
        distributionOrder.setOrderId(orderId);
        distributionOrder.setUserId(productOrder.getUserId());
        distributionOrder.setDistributorId(userId);
        distributionOrder.setOrderAmount(productOrder.getTotalPrice());
        distributionOrder.setCommissionRate(commissionRate);
        distributionOrder.setCommissionAmount(commissionAmount);
        distributionOrder.setLevel(distributor.getLevel());
        distributionOrder.setStatus("pending");
        distributionOrder.setCreatedAt(LocalDateTime.now());
        distributionOrderMapper.insert(distributionOrder);

        distributor.setTotalSales(distributor.getTotalSales().add(productOrder.getTotalPrice()));
        distributor.setTotalCommission(distributor.getTotalCommission().add(commissionAmount));
        distributor.setAvailableCommission(distributor.getAvailableCommission().add(commissionAmount));
        distributionMapper.updateById(distributor);

        return convertOrderToDTO(distributionOrder);
    }

    @Override
    public List<DistributionOrderDTO> getDistributionOrders(Integer distributorId) {
        return distributionOrderMapper.selectList(
            new LambdaQueryWrapper<DistributionOrder>()
                .eq(DistributionOrder::getDistributorId, distributorId)
                .orderByDesc(DistributionOrder::getCreatedAt)
        ).stream().map(this::convertOrderToDTO).collect(Collectors.toList());
    }

    @Override
    public Page<DistributionOrderDTO> getDistributionOrderHistory(Integer distributorId, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DistributionOrder> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<DistributionOrder> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(DistributionOrder::getDistributorId, distributorId);
        wrapper.orderByDesc(DistributionOrder::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DistributionOrder> result = 
            distributionOrderMapper.selectPage(page, wrapper);
        
        List<DistributionOrderDTO> dtoList = result.getRecords().stream()
                .map(this::convertOrderToDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public WithdrawalDTO createWithdrawal(WithdrawalDTO withdrawalDTO) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, withdrawalDTO.getUserId())
        );
        if (distribution == null) throw new BadRequestException("分销商不存在");
        if (distribution.getAvailableCommission().compareTo(withdrawalDTO.getAmount()) < 0) {
            throw new BadRequestException("可提现佣金不足");
        }

        DistributionWithdrawal withdrawal = new DistributionWithdrawal();
        withdrawal.setUserId(withdrawalDTO.getUserId());
        withdrawal.setAmount(withdrawalDTO.getAmount());
        withdrawal.setBankName(withdrawalDTO.getBankName());
        withdrawal.setBankAccount(withdrawalDTO.getBankAccount());
        withdrawal.setAccountHolder(withdrawalDTO.getAccountHolder());
        withdrawal.setStatus("pending");
        withdrawal.setCreatedAt(LocalDateTime.now());
        distributionWithdrawalMapper.insert(withdrawal);

        return getWithdrawalById(withdrawal.getId());
    }

    @Override
    @Transactional
    public WithdrawalDTO processWithdrawal(Integer withdrawalId, Integer adminId, String remark) {
        DistributionWithdrawal withdrawal = distributionWithdrawalMapper.selectById(withdrawalId);
        if (withdrawal == null) throw new BadRequestException("提现申请不存在");

        withdrawal.setStatus("processed");
        withdrawal.setRemark(remark);
        withdrawal.setProcessedBy(adminId);
        withdrawal.setProcessedAt(LocalDateTime.now());
        withdrawal.setUpdatedAt(LocalDateTime.now());
        distributionWithdrawalMapper.updateById(withdrawal);

        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, withdrawal.getUserId())
        );
        if (distribution != null) {
            distribution.setWithdrawnCommission(distribution.getWithdrawnCommission().add(withdrawal.getAmount()));
            distribution.setAvailableCommission(distribution.getAvailableCommission().subtract(withdrawal.getAmount()));
            distributionMapper.updateById(distribution);
        }

        return getWithdrawalById(withdrawalId);
    }

    @Override
    @Transactional
    public WithdrawalDTO approveWithdrawal(Integer withdrawalId, Integer adminId) {
        return processWithdrawal(withdrawalId, adminId, "审核通过");
    }

    @Override
    @Transactional
    public WithdrawalDTO rejectWithdrawal(Integer withdrawalId, Integer adminId, String reason) {
        DistributionWithdrawal withdrawal = distributionWithdrawalMapper.selectById(withdrawalId);
        if (withdrawal == null) throw new BadRequestException("提现申请不存在");

        withdrawal.setStatus("rejected");
        withdrawal.setRemark(reason);
        withdrawal.setProcessedBy(adminId);
        withdrawal.setProcessedAt(LocalDateTime.now());
        withdrawal.setUpdatedAt(LocalDateTime.now());
        distributionWithdrawalMapper.updateById(withdrawal);

        return getWithdrawalById(withdrawalId);
    }

    @Override
    public Page<WithdrawalDTO> getWithdrawals(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DistributionWithdrawal> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<DistributionWithdrawal> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(DistributionWithdrawal::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DistributionWithdrawal> result = 
            distributionWithdrawalMapper.selectPage(page, wrapper);
        
        List<WithdrawalDTO> dtoList = result.getRecords().stream()
                .map(this::convertToWithdrawalDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<WithdrawalDTO> searchWithdrawals(String status, String keyword, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DistributionWithdrawal> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, pageable.getPageSize()
            );
        LambdaQueryWrapper<DistributionWithdrawal> wrapper = new LambdaQueryWrapper<>();
        
        if (status != null && !status.isEmpty()) wrapper.eq(DistributionWithdrawal::getStatus, status);
        wrapper.orderByDesc(DistributionWithdrawal::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<DistributionWithdrawal> result = 
            distributionWithdrawalMapper.selectPage(page, wrapper);
        
        List<WithdrawalDTO> dtoList = result.getRecords().stream()
                .map(this::convertToWithdrawalDTO).collect(Collectors.toList());
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public CommissionStatsDTO getCommissionStatistics(Integer distributorId) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, distributorId)
        );
        if (distribution == null) throw new BadRequestException("分销商不存在");

        CommissionStatsDTO stats = new CommissionStatsDTO();
        stats.setDistributorId(distributorId);
        
        User user = userMapper.selectById(distributorId);
        if (user != null) stats.setDistributorName(user.getUsername());
        
        stats.setTotalSales(distribution.getTotalSales());
        stats.setTotalCommission(distribution.getTotalCommission());
        stats.setWithdrawnCommission(distribution.getWithdrawnCommission());
        stats.setPendingCommission(distribution.getAvailableCommission());
        stats.setConfirmedCommission(
            distribution.getTotalCommission()
                .subtract(distribution.getAvailableCommission())
                .subtract(distribution.getWithdrawnCommission())
        );

        long totalOrders = distributionOrderMapper.selectCount(
            new LambdaQueryWrapper<DistributionOrder>().eq(DistributionOrder::getDistributorId, distributorId)
        );
        stats.setTotalOrders((int) totalOrders);

        return stats;
    }

    @Override
    public DistributionTreeDTO getDistributionTree(Integer userId) {
        Distribution distribution = distributionMapper.selectOne(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getUserId, userId)
        );
        if (distribution == null) return null;

        DistributionTreeDTO treeDTO = new DistributionTreeDTO();
        treeDTO.setUserId(userId);
        
        User user = userMapper.selectById(userId);
        if (user != null) treeDTO.setUsername(user.getUsername());
        
        treeDTO.setLevel(distribution.getLevel());
        treeDTO.setTotalSales(distribution.getTotalSales());
        treeDTO.setTotalCommission(distribution.getTotalCommission());

        List<Distribution> subDistributors = distributionMapper.selectList(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getParentId, userId)
        );
        
        if (!subDistributors.isEmpty()) {
            List<DistributionTreeDTO> children = subDistributors.stream()
                    .map(d -> getDistributionTree(d.getUserId()))
                    .collect(Collectors.toList());
            treeDTO.setChildren(children);
        }

        return treeDTO;
    }

    @Override
    public Map<String, Object> getDistributionOverview() {
        Map<String, Object> overview = new HashMap<>();
        
        long totalDistributors = distributionMapper.selectCount(null);
        long activeDistributors = distributionMapper.selectCount(
            new LambdaQueryWrapper<Distribution>().eq(Distribution::getStatus, "active")
        );

        List<Distribution> distributions = distributionMapper.selectList(null);
        BigDecimal totalSales = distributions.stream()
                .map(Distribution::getTotalSales)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalCommission = distributions.stream()
                .map(Distribution::getTotalCommission)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal withdrawnCommission = distributions.stream()
                .map(Distribution::getWithdrawnCommission)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        overview.put("totalDistributors", totalDistributors);
        overview.put("activeDistributors", activeDistributors);
        overview.put("totalSales", totalSales);
        overview.put("totalCommission", totalCommission);
        overview.put("withdrawnCommission", withdrawnCommission);
        overview.put("availableCommission", totalCommission.subtract(withdrawnCommission));

        return overview;
    }

    @Override
    public List<DistributionDTO> getSubDistributors(Integer userId) {
        List<Distribution> distributions = distributionMapper.selectList(
            new LambdaQueryWrapper<Distribution>()
                .eq(Distribution::getParentId, userId)
                .orderByDesc(Distribution::getCreatedAt)
        );
        return distributions.stream().map(this::convertToDTO).collect(Collectors.toList());
    }

    private DistributionDTO convertToDTO(Distribution distribution) {
        DistributionDTO dto = new DistributionDTO();
        dto.setId(distribution.getId());
        dto.setUserId(distribution.getUserId());
        dto.setParentId(distribution.getParentId());
        dto.setLevel(distribution.getLevel());
        dto.setTotalSales(distribution.getTotalSales());
        dto.setTotalCommission(distribution.getTotalCommission());
        dto.setWithdrawnCommission(distribution.getWithdrawnCommission());
        dto.setAvailableCommission(distribution.getAvailableCommission());
        dto.setStatus(distribution.getStatus());
        dto.setCreatedAt(distribution.getCreatedAt());
        dto.setUpdatedAt(distribution.getUpdatedAt());

        if (distribution.getUserId() != null) {
            User user = userMapper.selectById(distribution.getUserId());
            if (user != null) dto.setUsername(user.getUsername());
        }
        
        if (distribution.getParentId() != null) {
            User parent = userMapper.selectById(distribution.getParentId());
            if (parent != null) dto.setParentName(parent.getUsername());
        }
        
        return dto;
    }

    private DistributionOrderDTO convertOrderToDTO(DistributionOrder order) {
        DistributionOrderDTO dto = new DistributionOrderDTO();
        dto.setId(order.getId());
        dto.setOrderId(order.getOrderId());
        dto.setUserId(order.getUserId());
        dto.setDistributorId(order.getDistributorId());
        dto.setOrderAmount(order.getOrderAmount());
        dto.setCommissionRate(order.getCommissionRate());
        dto.setCommissionAmount(order.getCommissionAmount());
        dto.setLevel(order.getLevel());
        dto.setStatus(order.getStatus());
        dto.setCreatedAt(order.getCreatedAt());
        dto.setUpdatedAt(order.getUpdatedAt());

        if (order.getUserId() != null) {
            User user = userMapper.selectById(order.getUserId());
            if (user != null) dto.setUsername(user.getUsername());
        }
        
        if (order.getDistributorId() != null) {
            User distributor = userMapper.selectById(order.getDistributorId());
            if (distributor != null) dto.setDistributorName(distributor.getUsername());
        }
        
        return dto;
    }

    private WithdrawalDTO getWithdrawalById(Integer id) {
        DistributionWithdrawal withdrawal = distributionWithdrawalMapper.selectById(id);
        if (withdrawal == null) throw new BadRequestException("提现申请不存在");

        WithdrawalDTO dto = new WithdrawalDTO();
        dto.setId(withdrawal.getId());
        dto.setUserId(withdrawal.getUserId());
        dto.setAmount(withdrawal.getAmount());
        dto.setBankName(withdrawal.getBankName());
        dto.setBankAccount(withdrawal.getBankAccount());
        dto.setAccountHolder(withdrawal.getAccountHolder());
        dto.setStatus(withdrawal.getStatus());
        dto.setRemark(withdrawal.getRemark());
        dto.setProcessedBy(withdrawal.getProcessedBy());
        dto.setProcessedAt(withdrawal.getProcessedAt());
        dto.setCreatedAt(withdrawal.getCreatedAt());
        dto.setUpdatedAt(withdrawal.getUpdatedAt());

        if (withdrawal.getUserId() != null) {
            User user = userMapper.selectById(withdrawal.getUserId());
            if (user != null) dto.setUsername(user.getUsername());
        }
        
        if (withdrawal.getProcessedBy() != null) {
            Admin admin = adminMapper.selectById(withdrawal.getProcessedBy());
            if (admin != null) dto.setProcessorName(admin.getUsername());
        }
        
        return dto;
    }

    private WithdrawalDTO convertToWithdrawalDTO(DistributionWithdrawal withdrawal) {
        WithdrawalDTO dto = new WithdrawalDTO();
        dto.setId(withdrawal.getId());
        dto.setUserId(withdrawal.getUserId());
        dto.setAmount(withdrawal.getAmount());
        dto.setBankName(withdrawal.getBankName());
        dto.setBankAccount(withdrawal.getBankAccount());
        dto.setAccountHolder(withdrawal.getAccountHolder());
        dto.setStatus(withdrawal.getStatus());
        dto.setRemark(withdrawal.getRemark());
        dto.setProcessedBy(withdrawal.getProcessedBy());
        dto.setProcessedAt(withdrawal.getProcessedAt());
        dto.setCreatedAt(withdrawal.getCreatedAt());
        dto.setUpdatedAt(withdrawal.getUpdatedAt());

        if (withdrawal.getUserId() != null) {
            User user = userMapper.selectById(withdrawal.getUserId());
            if (user != null) dto.setUsername(user.getUsername());
        }
        
        if (withdrawal.getProcessedBy() != null) {
            Admin admin = adminMapper.selectById(withdrawal.getProcessedBy());
            if (admin != null) dto.setProcessorName(admin.getUsername());
        }
        
        return dto;
    }
}
