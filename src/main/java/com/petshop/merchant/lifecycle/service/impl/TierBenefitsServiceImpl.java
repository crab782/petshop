package com.petshop.merchant.lifecycle.service.impl;

import com.petshop.merchant.lifecycle.service.TierBenefitsService;

import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.merchant.lifecycle.dto.TierBenefitsDTO;
import com.petshop.merchant.lifecycle.entity.TierBenefits;
import com.petshop.merchant.lifecycle.mapper.TierBenefitsMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.BeanUtils;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

/**
 * 分层权益服务实现类
 * 
 * 实现分层权益的 CRUD 操作
 * 
 * @author PetShop
 * @since 2026-05-07
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TierBenefitsServiceImpl extends ServiceImpl<TierBenefitsMapper, TierBenefits>
        implements TierBenefitsService {

    @Override
    public List<TierBenefitsDTO> getBenefitsByTierLevel(String tierLevel) {
        List<TierBenefits> benefits = baseMapper.selectByTierLevel(tierLevel);
        return benefits.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void saveOrUpdateBenefits(List<TierBenefitsDTO> benefits) {
        if (benefits == null || benefits.isEmpty()) {
            return;
        }

        for (TierBenefitsDTO dto : benefits) {
            if (dto.getId() != null) {
                TierBenefits entity = new TierBenefits();
                BeanUtils.copyProperties(dto, entity);
                baseMapper.updateById(entity);
            } else {
                TierBenefits entity = new TierBenefits();
                BeanUtils.copyProperties(dto, entity);
                if (entity.getIsActive() == null) {
                    entity.setIsActive(true);
                }
                baseMapper.insert(entity);
            }
        }

        log.info("分层权益保存/更新完成");
    }

    private TierBenefitsDTO convertToDTO(TierBenefits entity) {
        TierBenefitsDTO dto = new TierBenefitsDTO();
        BeanUtils.copyProperties(entity, dto);
        dto.setTierLevelName(getTierLevelName(entity.getTierLevel()));
        dto.setBenefitTypeName(getBenefitTypeName(entity.getBenefitType()));
        return dto;
    }

    private String getTierLevelName(String tierLevel) {
        if (tierLevel == null) {
            return null;
        }
        return switch (tierLevel) {
            case "BRONZE" -> "青铜";
            case "SILVER" -> "白银";
            case "GOLD" -> "黄金";
            case "PLATINUM" -> "白金";
            case "DIAMOND" -> "钻石";
            default -> tierLevel;
        };
    }

    private String getBenefitTypeName(String benefitType) {
        if (benefitType == null) {
            return null;
        }
        return switch (benefitType) {
            case "TRAFFIC_BOOST" -> "流量倾斜";
            case "COMMISSION_DISCOUNT" -> "佣金折扣";
            case "PRIORITY_SUPPORT" -> "优先客服";
            case "ACTIVITY_PRIORITY" -> "活动优先参与";
            case "EXCLUSIVE_SERVICE" -> "专属服务";
            case "PROMOTION_BONUS" -> "推广加成";
            default -> benefitType;
        };
    }
}
