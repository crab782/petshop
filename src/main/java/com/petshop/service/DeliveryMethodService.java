package com.petshop.service;

import com.petshop.entity.DeliveryMethod;
import com.petshop.mapper.DeliveryMethodMapper;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DeliveryMethodService {
    
    @Autowired
    private DeliveryMethodMapper deliveryMethodMapper;
    
    public DeliveryMethod create(DeliveryMethod deliveryMethod) {
        deliveryMethod.setCreatedAt(LocalDateTime.now());
        deliveryMethod.setUpdatedAt(LocalDateTime.now());
        if (deliveryMethod.getEnabled() == null) {
            deliveryMethod.setEnabled(true);
        }
        if (deliveryMethod.getSortOrder() == null) {
            deliveryMethod.setSortOrder(0);
        }
        deliveryMethodMapper.insert(deliveryMethod);
        return deliveryMethod;
    }
    
    public DeliveryMethod update(DeliveryMethod deliveryMethod) {
        DeliveryMethod existing = deliveryMethodMapper.selectById(deliveryMethod.getId());
        if (existing == null) {
            throw new RuntimeException("配送方式不存在");
        }
        deliveryMethod.setUpdatedAt(LocalDateTime.now());
        deliveryMethodMapper.updateById(deliveryMethod);
        return deliveryMethod;
    }
    
    public DeliveryMethod findById(Integer id) {
        return deliveryMethodMapper.selectById(id);
    }
    
    public List<DeliveryMethod> findAll() {
        return deliveryMethodMapper.selectList(new LambdaQueryWrapper<DeliveryMethod>()
                .orderByAsc(DeliveryMethod::getSortOrder));
    }
    
    public List<DeliveryMethod> findByStatus(Boolean enabled) {
        return deliveryMethodMapper.selectList(new LambdaQueryWrapper<DeliveryMethod>()
                .eq(DeliveryMethod::getEnabled, enabled)
                .orderByAsc(DeliveryMethod::getSortOrder));
    }
    
    @Transactional
    public void delete(Integer id) {
        DeliveryMethod deliveryMethod = deliveryMethodMapper.selectById(id);
        if (deliveryMethod == null) {
            throw new RuntimeException("配送方式不存在");
        }
        deliveryMethodMapper.deleteById(id);
    }
    
    @Transactional
    public DeliveryMethod toggleStatus(Integer id) {
        DeliveryMethod deliveryMethod = deliveryMethodMapper.selectById(id);
        if (deliveryMethod == null) {
            throw new RuntimeException("配送方式不存在");
        }
        boolean newStatus = !deliveryMethod.getEnabled();
        deliveryMethod.setEnabled(newStatus);
        deliveryMethod.setUpdatedAt(LocalDateTime.now());
        deliveryMethodMapper.updateById(deliveryMethod);
        return deliveryMethod;
    }
}
