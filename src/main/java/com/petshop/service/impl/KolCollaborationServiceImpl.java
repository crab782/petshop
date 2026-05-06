package com.petshop.service.impl;

import com.petshop.service.impl.KolCollaborationServiceImpl;


import com.petshop.dto.KolCollaborationDTO;
import com.petshop.dto.KolCollaborationRequest;
import com.petshop.dto.KolCommissionSettlementRequest;
import com.petshop.dto.KolPromotionEffectDTO;
import com.petshop.service.KolCollaborationService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class KolCollaborationServiceImpl implements KolCollaborationService {

    @Override
    public KolCollaborationDTO createCollaboration(KolCollaborationRequest request) {
        return null;
    }

    @Override
    public KolPromotionEffectDTO trackPromotionEffect(Long collaborationId) {
        return null;
    }

    @Override
    public KolCollaborationDTO settleCommission(Long collaborationId, KolCommissionSettlementRequest request) {
        return null;
    }

    @Override
    public List<KolCollaborationDTO> getCollaborationsByKol(String kolName) {
        return List.of();
    }

    @Override
    public KolCollaborationDTO getCollaborationById(Long id) {
        return null;
    }

    @Override
    public List<KolCollaborationDTO> getCollaborationsByMerchant(Long merchantId) {
        return List.of();
    }

    @Override
    public KolCollaborationDTO updateCollaborationStatus(Long id, String status) {
        return null;
    }
}
