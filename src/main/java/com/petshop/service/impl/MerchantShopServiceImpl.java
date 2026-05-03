package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.entity.Merchant;
import com.petshop.entity.ShopQualification;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.MerchantMapper;
import com.petshop.mapper.erp.shop.ShopQualificationMapper;
import com.petshop.service.MerchantShopService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 商家店铺服务实现类
 */
@Service
public class MerchantShopServiceImpl implements MerchantShopService {

    @Autowired
    private MerchantMapper merchantMapper;

    @Autowired
    private ShopQualificationMapper shopQualificationMapper;

    @Override
    public Merchant getMerchantById(Long merchantId) {
        return merchantMapper.selectById(merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public Merchant updateMerchant(Merchant merchant) {
        if (merchant == null || merchant.getId() == null) {
            throw new IllegalArgumentException("商家信息不能为空");
        }
        
        Merchant existingMerchant = merchantMapper.selectById(merchant.getId());
        if (existingMerchant == null) {
            throw new ResourceNotFoundException("商家不存在");
        }
        
        merchant.setUpdatedAt(LocalDateTime.now());
        merchantMapper.updateById(merchant);
        return merchant;
    }

    @Override
    public List<ShopQualification> getQualifications(Long merchantId) {
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getMerchantId, merchantId)
                .orderByDesc(ShopQualification::getCreatedAt);
        return shopQualificationMapper.selectList(wrapper);
    }

    @Override
    public ShopQualification getQualificationById(Long qualificationId) {
        ShopQualification qualification = shopQualificationMapper.selectById(qualificationId);
        if (qualification == null) {
            throw new ResourceNotFoundException("资质不存在");
        }
        return qualification;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopQualification addQualification(ShopQualification qualification) {
        if (qualification == null || qualification.getMerchantId() == null) {
            throw new IllegalArgumentException("商家 ID 不能为空");
        }
        
        qualification.setStatus(1);
        qualification.setCreatedAt(LocalDateTime.now());
        qualification.setUpdatedAt(LocalDateTime.now());
        shopQualificationMapper.insert(qualification);
        return qualification;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public ShopQualification updateQualification(ShopQualification qualification) {
        if (qualification == null || qualification.getId() == null) {
            throw new IllegalArgumentException("资质信息不能为空");
        }
        
        ShopQualification existing = shopQualificationMapper.selectById(qualification.getId());
        if (existing == null) {
            throw new ResourceNotFoundException("资质不存在");
        }
        
        qualification.setUpdatedAt(LocalDateTime.now());
        shopQualificationMapper.updateById(qualification);
        return qualification;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteQualification(Long qualificationId) {
        ShopQualification qualification = shopQualificationMapper.selectById(qualificationId);
        if (qualification == null) {
            throw new ResourceNotFoundException("资质不存在");
        }
        shopQualificationMapper.deleteById(qualificationId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public String uploadMerchantImage(Long merchantId, String imageUrl, String imageType) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            throw new ResourceNotFoundException("商家不存在");
        }
        
        if ("logo".equals(imageType)) {
            merchant.setLogo(imageUrl);
        }
        
        merchant.setUpdatedAt(LocalDateTime.now());
        merchantMapper.updateById(merchant);
        
        return imageUrl;
    }

    @Override
    public List<String> getMerchantImages(Long merchantId, String imageType) {
        List<String> images = new ArrayList<>();
        
        if ("logo".equals(imageType)) {
            Merchant merchant = merchantMapper.selectById(merchantId);
            if (merchant != null && merchant.getLogo() != null) {
                images.add(merchant.getLogo());
            }
        }
        
        return images;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteMerchantImage(Long merchantId, String imageUrl) {
        Merchant merchant = merchantMapper.selectById(merchantId);
        if (merchant == null) {
            throw new ResourceNotFoundException("商家不存在");
        }
        
        if (imageUrl != null && imageUrl.equals(merchant.getLogo())) {
            merchant.setLogo(null);
            merchant.setUpdatedAt(LocalDateTime.now());
            merchantMapper.updateById(merchant);
        }
    }

    @Override
    public Page<ShopQualification> getQualificationsPage(Long merchantId, int page, int size) {
        Page<ShopQualification> resultPage = new Page<>(page, size);
        LambdaQueryWrapper<ShopQualification> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(ShopQualification::getMerchantId, merchantId)
                .orderByDesc(ShopQualification::getCreatedAt);
        return shopQualificationMapper.selectPage(resultPage, wrapper);
    }

    @Override
    public boolean checkQualificationValid(Long qualificationId) {
        ShopQualification qualification = shopQualificationMapper.selectById(qualificationId);
        if (qualification == null) {
            return false;
        }
        
        if (qualification.getStatus() != 1) {
            return false;
        }
        
        if (qualification.getValidTo() != null && qualification.getValidTo().isBefore(LocalDateTime.now())) {
            qualification.setStatus(2);
            shopQualificationMapper.updateById(qualification);
            return false;
        }
        
        return true;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateQualificationStatus(Long qualificationId, Integer status) {
        ShopQualification qualification = shopQualificationMapper.selectById(qualificationId);
        if (qualification == null) {
            throw new ResourceNotFoundException("资质不存在");
        }
        
        qualification.setStatus(status);
        qualification.setUpdatedAt(LocalDateTime.now());
        shopQualificationMapper.updateById(qualification);
    }
}
