package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsPriceGuideService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.PriceGuideRequest;
import com.petshop.entity.pms.PmsPriceGuide;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PmsPriceGuideServiceImpl extends ServiceImpl<BaseMapper<PmsPriceGuide>, PmsPriceGuide> implements PmsPriceGuideService {

    public PmsPriceGuideServiceImpl() { super(); }

    @Override
    public Page<PmsPriceGuide> listPriceGuides(Integer serviceItemId, Integer merchantId, String priceType, String region, Integer status, Pageable pageable) {
        return null;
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
        // TODO
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO
    }

    @Override
    public void updateStatus(Integer id, Integer status) {
        // TODO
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