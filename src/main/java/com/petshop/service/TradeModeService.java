package com.petshop.service;

import com.petshop.entity.TradeMode;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import com.petshop.mapper.TradeModeMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class TradeModeService {
    
    @Autowired
    private TradeModeMapper tradeModeMapper;
    
    public TradeMode create(TradeMode tradeMode) {
        tradeMode.setCreatedAt(LocalDateTime.now());
        tradeMode.setUpdatedAt(LocalDateTime.now());
        if (tradeMode.getEnabled() == null) {
            tradeMode.setEnabled(true);
        }
        if (tradeMode.getSortOrder() == null) {
            tradeMode.setSortOrder(0);
        }
        tradeModeMapper.insert(tradeMode);
        return tradeMode;
    }
    
    public TradeMode update(TradeMode tradeMode) {
        TradeMode existing = tradeModeMapper.selectById(tradeMode.getId());
        if (existing == null) {
            throw new RuntimeException("交易模式不存在");
        }
        tradeMode.setUpdatedAt(LocalDateTime.now());
        tradeModeMapper.updateById(tradeMode);
        return tradeMode;
    }
    
    public TradeMode findById(Integer id) {
        return tradeModeMapper.selectById(id);
    }
    
    public List<TradeMode> findAll() {
        return tradeModeMapper.selectList(new LambdaQueryWrapper<TradeMode>()
                .orderByAsc(TradeMode::getSortOrder));
    }
    
    public List<TradeMode> findByStatus(Boolean enabled) {
        return tradeModeMapper.selectList(new LambdaQueryWrapper<TradeMode>()
                .eq(TradeMode::getEnabled, enabled)
                .orderByAsc(TradeMode::getSortOrder));
    }
    
    @Transactional
    public void delete(Integer id) {
        TradeMode tradeMode = tradeModeMapper.selectById(id);
        if (tradeMode == null) {
            throw new RuntimeException("交易模式不存在");
        }
        tradeModeMapper.deleteById(id);
    }
    
    @Transactional
    public TradeMode toggleStatus(Integer id) {
        TradeMode tradeMode = tradeModeMapper.selectById(id);
        if (tradeMode == null) {
            throw new RuntimeException("交易模式不存在");
        }
        boolean newStatus = !tradeMode.getEnabled();
        tradeMode.setEnabled(newStatus);
        tradeMode.setUpdatedAt(LocalDateTime.now());
        tradeModeMapper.updateById(tradeMode);
        return tradeMode;
    }
}
