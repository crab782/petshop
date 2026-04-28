package com.petshop.service;

import com.petshop.dto.KolCollaborationDTO;
import com.petshop.dto.KolCollaborationRequest;
import com.petshop.dto.KolCommissionSettlementRequest;
import com.petshop.dto.KolPromotionEffectDTO;

import java.util.List;

public interface KolCollaborationService {

    KolCollaborationDTO createCollaboration(KolCollaborationRequest request);

    KolPromotionEffectDTO trackPromotionEffect(Long collaborationId);

    KolCollaborationDTO settleCommission(Long collaborationId, KolCommissionSettlementRequest request);

    List<KolCollaborationDTO> getCollaborationsByKol(String kolName);

    KolCollaborationDTO getCollaborationById(Long id);

    List<KolCollaborationDTO> getCollaborationsByMerchant(Long merchantId);

    KolCollaborationDTO updateCollaborationStatus(Long id, String status);
}
