package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.*;
import com.petshop.entity.MarketingChannel;
import com.petshop.exception.BadRequestException;
import com.petshop.mapper.MarketingChannelMapper;
import com.petshop.service.MarketingChannelService;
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
public class MarketingChannelServiceImpl implements MarketingChannelService {

    @Resource
    private MarketingChannelMapper marketingChannelMapper;

    @Override
    public MarketingChannelDTO getChannelById(Integer id) {
        MarketingChannel channel = marketingChannelMapper.selectById(id);
        if (channel == null) {
            throw new BadRequestException("推广渠道不存在");
        }
        return convertToDTO(channel);
    }

    @Override
    public List<MarketingChannelDTO> getAllChannels() {
        List<MarketingChannel> channels = marketingChannelMapper.selectList(
            new LambdaQueryWrapper<MarketingChannel>()
                .orderByDesc(MarketingChannel::getCreatedAt)
        );
        return channels.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public Page<MarketingChannelDTO> getChannels(Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MarketingChannel> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        LambdaQueryWrapper<MarketingChannel> wrapper = new LambdaQueryWrapper<>();
        wrapper.orderByDesc(MarketingChannel::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MarketingChannel> result = 
            marketingChannelMapper.selectPage(page, wrapper);
        
        List<MarketingChannelDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    public Page<MarketingChannelDTO> searchChannels(String keyword, String type, String status, Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MarketingChannel> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(
                pageable.getPageNumber() + 1, 
                pageable.getPageSize()
            );
        LambdaQueryWrapper<MarketingChannel> wrapper = new LambdaQueryWrapper<>();
        
        if (keyword != null && !keyword.isEmpty()) {
            wrapper.and(w -> w.like(MarketingChannel::getChannelName, keyword)
                    .or().like(MarketingChannel::getDescription, keyword));
        }
        
        if (type != null && !type.isEmpty()) {
            wrapper.eq(MarketingChannel::getChannelType, type);
        }
        
        if (status != null && !status.isEmpty()) {
            wrapper.eq(MarketingChannel::getStatus, status);
        }
        
        wrapper.orderByDesc(MarketingChannel::getCreatedAt);
        
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<MarketingChannel> result = 
            marketingChannelMapper.selectPage(page, wrapper);
        
        List<MarketingChannelDTO> dtoList = result.getRecords().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
        
        return new PageImpl<>(dtoList, pageable, result.getTotal());
    }

    @Override
    @Transactional
    public MarketingChannelDTO createChannel(MarketingChannelDTO channelDTO) {
        MarketingChannel channel = new MarketingChannel();
        channel.setChannelName(channelDTO.getChannelName());
        channel.setChannelType(channelDTO.getChannelType());
        channel.setDescription(channelDTO.getDescription());
        channel.setBudget(channelDTO.getBudget());
        channel.setActualCost(channelDTO.getActualCost());
        if (channelDTO.getStartDate() != null) {
            channel.setStartDate(channelDTO.getStartDate().toLocalDate());
        }
        if (channelDTO.getEndDate() != null) {
            channel.setEndDate(channelDTO.getEndDate().toLocalDate());
        }
        channel.setStatus(channelDTO.getStatus() != null ? channelDTO.getStatus() : "active");
        channel.setConversionRate(channelDTO.getConversionRate());
        channel.setTotalClicks(channelDTO.getTotalClicks());
        channel.setTotalConversions(channelDTO.getTotalConversions());
        channel.setCreatedAt(LocalDateTime.now());
        marketingChannelMapper.insert(channel);
        return convertToDTO(channel);
    }

    @Override
    @Transactional
    public MarketingChannelDTO updateChannel(MarketingChannelDTO channelDTO) {
        MarketingChannel channel = marketingChannelMapper.selectById(channelDTO.getId());
        if (channel == null) {
            throw new BadRequestException("推广渠道不存在");
        }
        
        channel.setChannelName(channelDTO.getChannelName());
        channel.setChannelType(channelDTO.getChannelType());
        channel.setDescription(channelDTO.getDescription());
        channel.setBudget(channelDTO.getBudget());
        channel.setActualCost(channelDTO.getActualCost());
        if (channelDTO.getStartDate() != null) {
            channel.setStartDate(channelDTO.getStartDate().toLocalDate());
        }
        if (channelDTO.getEndDate() != null) {
            channel.setEndDate(channelDTO.getEndDate().toLocalDate());
        }
        channel.setStatus(channelDTO.getStatus());
        channel.setConversionRate(channelDTO.getConversionRate());
        channel.setTotalClicks(channelDTO.getTotalClicks());
        channel.setTotalConversions(channelDTO.getTotalConversions());
        channel.setUpdatedAt(LocalDateTime.now());
        marketingChannelMapper.updateById(channel);
        return convertToDTO(channel);
    }

    @Override
    @Transactional
    public void deleteChannel(Integer id) {
        marketingChannelMapper.deleteById(id);
    }

    @Override
    @Transactional
    public void batchDeleteChannels(List<Integer> ids) {
        marketingChannelMapper.deleteBatchIds(ids);
    }

    @Override
    @Transactional
    public MarketingChannelDTO activateChannel(Integer id) {
        MarketingChannel channel = marketingChannelMapper.selectById(id);
        if (channel == null) {
            throw new BadRequestException("推广渠道不存在");
        }
        channel.setStatus("active");
        channel.setUpdatedAt(LocalDateTime.now());
        marketingChannelMapper.updateById(channel);
        return convertToDTO(channel);
    }

    @Override
    @Transactional
    public MarketingChannelDTO deactivateChannel(Integer id) {
        MarketingChannel channel = marketingChannelMapper.selectById(id);
        if (channel == null) {
            throw new BadRequestException("推广渠道不存在");
        }
        channel.setStatus("inactive");
        channel.setUpdatedAt(LocalDateTime.now());
        marketingChannelMapper.updateById(channel);
        return convertToDTO(channel);
    }

    @Override
    public ChannelStatsDTO getChannelStatistics(Integer channelId) {
        MarketingChannel channel = marketingChannelMapper.selectById(channelId);
        if (channel == null) {
            throw new BadRequestException("推广渠道不存在");
        }

        ChannelStatsDTO stats = new ChannelStatsDTO();
        stats.setChannelId(channel.getId());
        stats.setChannelName(channel.getChannelName());
        stats.setChannelType(channel.getChannelType());
        stats.setBudget(channel.getBudget());
        stats.setActualCost(channel.getActualCost());
        stats.setTotalClicks(channel.getTotalClicks() != null ? channel.getTotalClicks() : 0);
        stats.setTotalConversions(channel.getTotalConversions() != null ? channel.getTotalConversions() : 0);
        stats.setConversionRate(channel.getConversionRate());

        if (stats.getTotalClicks() > 0 && channel.getActualCost() != null) {
            stats.setCostPerClick(channel.getActualCost().divide(
                new BigDecimal(stats.getTotalClicks()), 2, BigDecimal.ROUND_HALF_UP
            ));
        }

        if (stats.getTotalConversions() > 0 && channel.getActualCost() != null) {
            stats.setCostPerConversion(channel.getActualCost().divide(
                new BigDecimal(stats.getTotalConversions()), 2, BigDecimal.ROUND_HALF_UP
            ));
        }

        return stats;
    }

    @Override
    public MarketingOverviewDTO getMarketingOverview() {
        MarketingOverviewDTO overview = new MarketingOverviewDTO();
        
        long totalCount = marketingChannelMapper.selectCount(null);
        long activeCount = marketingChannelMapper.selectCount(
            new LambdaQueryWrapper<MarketingChannel>()
                .eq(MarketingChannel::getStatus, "active")
        );

        List<MarketingChannel> channels = marketingChannelMapper.selectList(null);
        BigDecimal totalBudget = channels.stream()
                .map(MarketingChannel::getBudget)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        
        BigDecimal totalActualCost = channels.stream()
                .map(MarketingChannel::getActualCost)
                .filter(Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        int totalClicks = channels.stream()
                .mapToInt(c -> c.getTotalClicks() != null ? c.getTotalClicks() : 0)
                .sum();
        
        int totalConversions = channels.stream()
                .mapToInt(c -> c.getTotalConversions() != null ? c.getTotalConversions() : 0)
                .sum();

        overview.setTotalChannels((int) totalCount);
        overview.setActiveChannels((int) activeCount);
        overview.setTotalBudget(totalBudget);
        overview.setTotalActualCost(totalActualCost);
        overview.setTotalClicks(totalClicks);
        overview.setTotalConversions(totalConversions);

        if (totalClicks > 0) {
            overview.setAverageConversionRate(
                new BigDecimal(totalConversions).divide(
                    new BigDecimal(totalClicks), 4, BigDecimal.ROUND_HALF_UP
                ).multiply(new BigDecimal("100"))
            );
        }

        overview.setLastUpdated(LocalDateTime.now());
        return overview;
    }

    @Override
    public List<ChannelStatsDTO> getChannelStatsByDateRange(String startDate, String endDate) {
        List<MarketingChannel> channels = marketingChannelMapper.selectList(null);
        return channels.stream()
                .map(channel -> {
                    ChannelStatsDTO stats = new ChannelStatsDTO();
                    stats.setChannelId(channel.getId());
                    stats.setChannelName(channel.getChannelName());
                    stats.setChannelType(channel.getChannelType());
                    stats.setBudget(channel.getBudget());
                    stats.setActualCost(channel.getActualCost());
                    stats.setTotalClicks(channel.getTotalClicks() != null ? channel.getTotalClicks() : 0);
                    stats.setTotalConversions(channel.getTotalConversions() != null ? channel.getTotalConversions() : 0);
                    return stats;
                })
                .collect(Collectors.toList());
    }

    @Override
    public Map<String, Object> analyzeChannelEffectiveness(Integer channelId) {
        MarketingChannel channel = marketingChannelMapper.selectById(channelId);
        if (channel == null) {
            throw new BadRequestException("推广渠道不存在");
        }

        Map<String, Object> analysis = new HashMap<>();
        analysis.put("channel", convertToDTO(channel));
        analysis.put("totalClicks", channel.getTotalClicks());
        analysis.put("totalConversions", channel.getTotalConversions());
        
        if (channel.getTotalClicks() != null && channel.getTotalClicks() > 0) {
            analysis.put("conversionRate", channel.getConversionRate());
        }
        
        if (channel.getBudget() != null && channel.getActualCost() != null) {
            analysis.put("costEfficiency", channel.getActualCost().divide(
                channel.getBudget(), 4, BigDecimal.ROUND_HALF_UP
            ));
        }

        boolean isEffective = false;
        if (channel.getConversionRate() != null && 
            channel.getConversionRate().compareTo(new BigDecimal("0.05")) >= 0) {
            isEffective = true;
        }
        analysis.put("isEffective", isEffective);
        
        return analysis;
    }

    private MarketingChannelDTO convertToDTO(MarketingChannel channel) {
        MarketingChannelDTO dto = new MarketingChannelDTO();
        dto.setId(channel.getId());
        dto.setChannelName(channel.getChannelName());
        dto.setChannelType(channel.getChannelType());
        dto.setDescription(channel.getDescription());
        dto.setBudget(channel.getBudget());
        dto.setActualCost(channel.getActualCost());
        if (channel.getStartDate() != null) {
            dto.setStartDate(channel.getStartDate().atStartOfDay());
        }
        if (channel.getEndDate() != null) {
            dto.setEndDate(channel.getEndDate().atStartOfDay());
        }
        dto.setStatus(channel.getStatus());
        dto.setConversionRate(channel.getConversionRate());
        dto.setTotalClicks(channel.getTotalClicks());
        dto.setTotalConversions(channel.getTotalConversions());
        dto.setCreatedAt(channel.getCreatedAt());
        dto.setUpdatedAt(channel.getUpdatedAt());
        return dto;
    }
}
