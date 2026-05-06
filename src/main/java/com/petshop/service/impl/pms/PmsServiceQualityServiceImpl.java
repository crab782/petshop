package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsServiceQualityCheck;
import com.petshop.service.impl.pms.PmsServiceQualityServiceImpl;


import com.petshop.dto.QualityCheckRequest;
import com.petshop.service.pms.PmsServiceQualityService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class PmsServiceQualityServiceImpl implements PmsServiceQualityService {

    @Override
    public PmsServiceQualityCheck create(Integer recordId, QualityCheckRequest request, Integer inspectorId, Integer merchantId) {
        return null;
    }

    @Override
    public PmsServiceQualityCheck getById(Integer id, Integer merchantId) {
        return null;
    }

    @Override
    public Page<PmsServiceQualityCheck> list(Integer merchantId, String checkType, String status, Pageable pageable) {
        return new Page<>();
    }

    @Override
    public List<PmsServiceQualityCheck> listByRecordId(Integer recordId, Integer merchantId) {
        return List.of();
    }

    @Override
    public PmsServiceQualityCheck update(Integer id, QualityCheckRequest request, Integer merchantId) {
        return null;
    }

    @Override
    public void delete(Integer id, Integer merchantId) {
        // TODO: implement
    }

    @Override
    public java.math.BigDecimal calculateServiceQualityScore(Integer recordId) {
        return null;
    }
}
