package com.petshop.service;

import com.petshop.dto.KolCollaborationDTO;
import com.petshop.dto.KolCollaborationRequest;
import com.petshop.dto.KolCommissionSettlementRequest;
import com.petshop.dto.KolPromotionEffectDTO;
import com.petshop.entity.KolCollaboration;
import com.petshop.mapper.KolCollaborationMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class KolCollaborationServiceImpl implements KolCollaborationService {

    @Autowired
    private KolCollaborationMapper kolCollaborationMapper;

    @Override
    @Transactional
    public KolCollaborationDTO createCollaboration(KolCollaborationRequest request) {
        KolCollaboration collaboration = new KolCollaboration();
        BeanUtils.copyProperties(request, collaboration);
        collaboration.setTotalClicks(0);
        collaboration.setTotalViews(0);
        collaboration.setTotalConversions(0);
        collaboration.setTotalSales(BigDecimal.ZERO);
        collaboration.setTotalCommission(BigDecimal.ZERO);
        collaboration.setSettledCommission(BigDecimal.ZERO);
        collaboration.setPendingCommission(BigDecimal.ZERO);
        collaboration.setStatus("ACTIVE");
        collaboration.setSettlementStatus("PENDING");
        collaboration.setCreatedAt(LocalDateTime.now());
        collaboration.setUpdatedAt(LocalDateTime.now());
        
        kolCollaborationMapper.insert(collaboration);
        return convertToDTO(collaboration);
    }

    @Override
    public KolPromotionEffectDTO trackPromotionEffect(Long collaborationId) {
        KolCollaboration collaboration = kolCollaborationMapper.selectById(collaborationId);
        if (collaboration == null) {
            throw new RuntimeException("协作记录不存在");
        }

        KolPromotionEffectDTO effectDTO = new KolPromotionEffectDTO();
        effectDTO.setCollaborationId(collaborationId);
        effectDTO.setKolName(collaboration.getKolName());
        effectDTO.setTotalClicks(collaboration.getTotalClicks());
        effectDTO.setTotalViews(collaboration.getTotalViews());
        effectDTO.setTotalConversions(collaboration.getTotalConversions());
        effectDTO.setTotalSales(collaboration.getTotalSales());
        effectDTO.setTotalCommission(collaboration.getTotalCommission());

        if (collaboration.getTotalViews() != null && collaboration.getTotalViews() > 0) {
            BigDecimal conversionRate = BigDecimal.valueOf(collaboration.getTotalConversions())
                    .divide(BigDecimal.valueOf(collaboration.getTotalViews()), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            effectDTO.setConversionRate(conversionRate);

            BigDecimal clickRate = BigDecimal.valueOf(collaboration.getTotalClicks())
                    .divide(BigDecimal.valueOf(collaboration.getTotalViews()), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            effectDTO.setClickRate(clickRate);
        } else {
            effectDTO.setConversionRate(BigDecimal.ZERO);
            effectDTO.setClickRate(BigDecimal.ZERO);
        }

        return effectDTO;
    }

    @Override
    @Transactional
    public KolCollaborationDTO settleCommission(Long collaborationId, KolCommissionSettlementRequest request) {
        KolCollaboration collaboration = kolCollaborationMapper.selectById(collaborationId);
        if (collaboration == null) {
            throw new RuntimeException("协作记录不存在");
        }

        BigDecimal pendingCommission = collaboration.getPendingCommission();
        if (pendingCommission == null) {
            pendingCommission = BigDecimal.ZERO;
        }

        if (request.getSettlementAmount().compareTo(pendingCommission) > 0) {
            throw new RuntimeException("结算金额超过待结算佣金");
        }

        BigDecimal settledCommission = collaboration.getSettledCommission();
        if (settledCommission == null) {
            settledCommission = BigDecimal.ZERO;
        }
        collaboration.setSettledCommission(settledCommission.add(request.getSettlementAmount()));
        collaboration.setPendingCommission(pendingCommission.subtract(request.getSettlementAmount()));
        collaboration.setLastSettlementTime(LocalDateTime.now());
        collaboration.setUpdatedAt(LocalDateTime.now());

        if (collaboration.getPendingCommission().compareTo(BigDecimal.ZERO) == 0) {
            collaboration.setSettlementStatus("SETTLED");
        } else {
            collaboration.setSettlementStatus("PARTIAL");
        }

        kolCollaborationMapper.updateById(collaboration);
        return convertToDTO(collaboration);
    }

    @Override
    public List<KolCollaborationDTO> getCollaborationsByKol(String kolName) {
        List<KolCollaboration> collaborations = kolCollaborationMapper.selectByKolName(kolName);
        return collaborations.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    public KolCollaborationDTO getCollaborationById(Long id) {
        KolCollaboration collaboration = kolCollaborationMapper.selectById(id);
        if (collaboration == null) {
            return null;
        }
        return convertToDTO(collaboration);
    }

    @Override
    public List<KolCollaborationDTO> getCollaborationsByMerchant(Long merchantId) {
        List<KolCollaboration> collaborations = kolCollaborationMapper.selectByMerchantId(merchantId);
        return collaborations.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public KolCollaborationDTO updateCollaborationStatus(Long id, String status) {
        KolCollaboration collaboration = kolCollaborationMapper.selectById(id);
        if (collaboration == null) {
            throw new RuntimeException("协作记录不存在");
        }
        collaboration.setStatus(status);
        collaboration.setUpdatedAt(LocalDateTime.now());
        kolCollaborationMapper.updateById(collaboration);
        return convertToDTO(collaboration);
    }

    private KolCollaborationDTO convertToDTO(KolCollaboration collaboration) {
        KolCollaborationDTO dto = new KolCollaborationDTO();
        BeanUtils.copyProperties(collaboration, dto);
        return dto;
    }
}
