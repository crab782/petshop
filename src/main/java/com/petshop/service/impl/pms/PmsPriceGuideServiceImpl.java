package com.petshop.service.impl.pms;

import com.petshop.entity.pms.PmsPriceGuide;
import com.petshop.service.impl.pms.PmsPriceGuideServiceImpl;


import com.petshop.dto.pms.PriceGuideRequest;
import com.petshop.service.pms.PmsPriceGuideService;


import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import java.util.List;
import org.springframework.data.domain.Pageable;

@Service
public class PmsPriceGuideServiceImpl implements PmsPriceGuideService {

    @Override
    public Page<PmsPriceGuide> listPriceGuides(Integer serviceItemId, Integer merchantId, String priceType, String region, Integer status, Pageable pageable) {
        return new Page<>();
    }

    @Override
    public PmsPriceGuide getById(Integer id) {
        return null;
    }

    @Override
    public PmsPriceGuide create(PriceGuideRequest request) {
        return null;
    }

    @Override
    public PmsPriceGuide update(Integer id, PriceGuideRequest request) {
        return null;
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public void updateStatus(Integer id, Integer status) {
        // TODO: implement
    }

    @Override
    public List<PmsPriceGuide> listByServiceItemId(Integer serviceItemId) {
        return List.of();
    }

    @Override
    public List<PmsPriceGuide> listByMerchantId(Integer merchantId) {
        return List.of();
    }

    @Override
    public List<PmsPriceGuide> listValidPriceGuides(Integer serviceItemId, Integer merchantId) {
        return List.of();
    }

    @Override
    public BigDecimal[] getPriceRangeStats(Integer serviceItemId) {
        return null;
    }

    @Override
    public boolean isPriceReasonable(Integer serviceItemId, BigDecimal price) {
        return false;
    }
}
