package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.ServiceDTO;
import com.petshop.entity.PetService;
import com.petshop.mapper.PetServiceMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PetServiceService {
    @Autowired
    private PetServiceMapper serviceMapper;

    public PetService create(PetService service) {
        serviceMapper.insert(service);
        return service;
    }

    public PetService findById(Integer id) {
        return serviceMapper.selectById(id);
    }

    /**
     * 根据 ID 查询服务，同时加载商家信息
     *
     * @param id 服务 ID
     * @return 包含商家信息的服务对象
     */
    public PetService findByIdWithMerchant(Integer id) {
        return serviceMapper.selectByIdWithMerchant(id);
    }

    public List<PetService> findByMerchantId(Integer merchantId) {
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getMerchantId, merchantId));
    }

    public List<PetService> findAll() {
        return serviceMapper.selectList(null);
    }
    
    public com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> findAll(org.springframework.data.domain.Pageable pageable) {
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> page = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        return serviceMapper.selectPage(page, new LambdaQueryWrapper<PetService>().orderByDesc(PetService::getCreatedAt));
    }

    public PetService update(PetService service) {
        serviceMapper.updateById(service);
        return service;
    }

    public void delete(Integer id) {
        serviceMapper.deleteById(id);
    }
    
    @Transactional
    public int batchUpdateStatus(List<Integer> ids, String status, Integer merchantId) {
        int count = 0;
        for (Integer id : ids) {
            PetService service = serviceMapper.selectById(id);
            if (service != null && service.getMerchantId().equals(merchantId)) {
                service.setStatus(status);
                serviceMapper.updateById(service);
                count++;
            }
        }
        return count;
    }

    /**
     * 批量上架服务
     */
    @Transactional
    public int batchOnShelf(List<Integer> ids, Integer merchantId) {
        return batchUpdateStatus(ids, "enabled", merchantId);
    }

    /**
     * 批量下架服务
     */
    @Transactional
    public int batchOffShelf(List<Integer> ids, Integer merchantId) {
        return batchUpdateStatus(ids, "disabled", merchantId);
    }
    
    public List<PetService> findByType(String type) {
        if (type == null || type.isEmpty()) {
            return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                    .eq(PetService::getStatus, "enabled"));
        }
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getCategory, type));
    }
    
    public List<PetService> searchByKeyword(String keyword) {
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .like(PetService::getName, keyword)
                .or().like(PetService::getDescription, keyword));
    }
    
    public List<PetService> findRecommended(int limit) {
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getStatus, "enabled")
                .last("LIMIT " + limit));
    }

    public com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> searchServices(
            String name, Double minPrice, Double maxPrice, 
            Integer minDuration, Integer maxDuration, 
            String status, int page, int pageSize) {
        LambdaQueryWrapper<PetService> wrapper = new LambdaQueryWrapper<PetService>();
        if (name != null && !name.trim().isEmpty()) {
            wrapper.like(PetService::getName, name);
        }
        if (minPrice != null) {
            wrapper.ge(PetService::getPrice, minPrice);
        }
        if (maxPrice != null) {
            wrapper.le(PetService::getPrice, maxPrice);
        }
        if (minDuration != null) {
            wrapper.ge(PetService::getDuration, minDuration);
        }
        if (maxDuration != null) {
            wrapper.le(PetService::getDuration, maxDuration);
        }
        if (status != null && !status.isEmpty()) {
            wrapper.eq(PetService::getStatus, status);
        }
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> pageResult = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, pageSize);
        return serviceMapper.selectPage(pageResult, wrapper);
    }

    public com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> searchServices(
            String keyword, Integer merchantId, 
            String sortBy, String sortOrder, 
            int page, int pageSize) {
        LambdaQueryWrapper<PetService> wrapper = new LambdaQueryWrapper<PetService>();
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(PetService::getName, keyword)
                    .or().like(PetService::getDescription, keyword));
        }
        if (merchantId != null) {
            wrapper.eq(PetService::getMerchantId, merchantId);
        }
        if ("price".equals(sortBy)) {
            if ("asc".equalsIgnoreCase(sortOrder)) {
                wrapper.orderByAsc(PetService::getPrice);
            } else {
                wrapper.orderByDesc(PetService::getPrice);
            }
        } else if ("duration".equals(sortBy)) {
            if ("asc".equalsIgnoreCase(sortOrder)) {
                wrapper.orderByAsc(PetService::getDuration);
            } else {
                wrapper.orderByDesc(PetService::getDuration);
            }
        } else {
            wrapper.orderByDesc(PetService::getCreatedAt);
        }
        com.baomidou.mybatisplus.extension.plugins.pagination.Page<PetService> pageResult = 
            new com.baomidou.mybatisplus.extension.plugins.pagination.Page<>(page, pageSize);
        return serviceMapper.selectPage(pageResult, wrapper);
    }

    public List<PetService> getRecommendedServices(int limit) {
        return serviceMapper.selectList(new LambdaQueryWrapper<PetService>()
                .eq(PetService::getStatus, "enabled")
                .orderByDesc(PetService::getCreatedAt)
                .last("LIMIT " + limit));
    }
    
    public ServiceDTO convertToDTO(PetService service) {
        if (service == null) {
            return null;
        }
        return ServiceDTO.builder()
                .id(service.getId())
                .name(service.getName())
                .description(service.getDescription())
                .price(service.getPrice())
                .duration(service.getDuration())
                .merchantId(service.getMerchantId())
                .category(service.getCategory())
                .image(service.getImage())
                .status(service.getStatus())
                .build();
    }
    
    public List<ServiceDTO> convertToDTOList(List<PetService> services) {
        return services.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }
}
