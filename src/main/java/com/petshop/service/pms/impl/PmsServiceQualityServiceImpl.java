package com.petshop.service.pms.impl;

import com.petshop.entity.pms.PmsServiceQualityCheck;
import com.petshop.dto.QualityCheckRequest;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import java.util.*;
import com.petshop.service.pms.*;

@Service("pmsServiceQualityServiceImpl_com_petshop_service_pms_impl")
public class PmsServiceQualityServiceImpl implements PmsServiceQualityService {

    @Override public PmsServiceQualityCheck create(Integer recordId, QualityCheckRequest request, Integer inspectorId, Integer merchantId) { return null; }
    @Override public PmsServiceQualityCheck getById(Integer id, Integer merchantId) { return null; }
    @Override public Page<PmsServiceQualityCheck> list(Integer merchantId, String checkType, String status, Pageable pageable) { return null; }
    @Override public List<PmsServiceQualityCheck> listByRecordId(Integer recordId, Integer merchantId) { return java.util.Collections.emptyList(); }
    @Override public PmsServiceQualityCheck update(Integer id, QualityCheckRequest request, Integer merchantId) { return null; }
    @Override public void delete(Integer id, Integer merchantId) {  }
    @Override public java.math.BigDecimal calculateServiceQualityScore(Integer recordId) { return null; }
}
