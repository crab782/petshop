package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.pms.ServiceStandardUpdateRequest;
import com.petshop.entity.pms.PmsServiceStandard;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceStandardMapper;
import com.petshop.service.pms.PmsServiceStandardService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 服务标准服务实现类
 */
@Slf4j
@Service
public class PmsServiceStandardServiceImpl implements PmsServiceStandardService {

    @Resource
    private PmsServiceStandardMapper serviceStandardMapper;

    @Override
    public List<PmsServiceStandard> findByMerchantId(Integer merchantId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getMerchantId, merchantId)
               .orderByAsc(PmsServiceStandard::getSort);
        return serviceStandardMapper.selectList(wrapper);
    }

    @Override
    public List<PmsServiceStandard> findByServiceItemId(Integer serviceItemId) {
        LambdaQueryWrapper<PmsServiceStandard> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceStandard::getServiceItemId, serviceItemId)
               .orderByAsc(PmsServiceStandard::getSort);
        return serviceStandardMapper.selectList(wrapper);
    }

    @Override
    public PmsServiceStandard findById(Integer id) {
        PmsServiceStandard standard = serviceStandardMapper.selectById(id);
        if (standard == null) {
            throw new ResourceNotFoundException("服务标准不存在");
        }
        return standard;
    }

    @Override
    public PmsServiceStandard findByIdWithMerchant(Integer id) {
        return findById(id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard create(Integer serviceItemId, ServiceStandardUpdateRequest request, Integer merchantId) {
        PmsServiceStandard standard = new PmsServiceStandard();
        standard.setServiceItemId(serviceItemId);
        standard.setMerchantId(merchantId);
        standard.setName(request.getName());
        standard.setDescription(request.getDescription());
        standard.setSteps(request.getSteps());
        standard.setQualityRequirements(request.getQualityRequirements());
        standard.setDuration(request.getDuration());
        standard.setSort(request.getSort() != null ? request.getSort() : 0);
        standard.setStatus(1);
        standard.setVersion("1.0");
        standard.setCreatedAt(LocalDateTime.now());
        
        serviceStandardMapper.insert(standard);
        log.info("创建服务标准，serviceItemId: {}, name: {}", serviceItemId, request.getName());
        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard create(ServiceStandardUpdateRequest request, Integer merchantId) {
        return create(null, request, merchantId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request, Integer merchantId) {
        PmsServiceStandard standard = findById(id);
        
        if (!standard.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作该服务标准");
        }
        
        if (request.getName() != null) {
            standard.setName(request.getName());
        }
        if (request.getDescription() != null) {
            standard.setDescription(request.getDescription());
        }
        if (request.getSteps() != null) {
            standard.setSteps(request.getSteps());
        }
        if (request.getQualityRequirements() != null) {
            standard.setQualityRequirements(request.getQualityRequirements());
        }
        if (request.getDuration() != null) {
            standard.setDuration(request.getDuration());
        }
        if (request.getSort() != null) {
            standard.setSort(request.getSort());
        }
        
        standard.setUpdatedAt(LocalDateTime.now());
        serviceStandardMapper.updateById(standard);
        log.info("更新服务标准，standardId: {}", id);
        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceStandard update(Integer id, ServiceStandardUpdateRequest request) {
        PmsServiceStandard standard = findById(id);
        
        if (request.getName() != null) {
            standard.setName(request.getName());
        }
        if (request.getDescription() != null) {
            standard.setDescription(request.getDescription());
        }
        if (request.getSteps() != null) {
            standard.setSteps(request.getSteps());
        }
        if (request.getQualityRequirements() != null) {
            standard.setQualityRequirements(request.getQualityRequirements());
        }
        if (request.getDuration() != null) {
            standard.setDuration(request.getDuration());
        }
        if (request.getSort() != null) {
            standard.setSort(request.getSort());
        }
        
        standard.setUpdatedAt(LocalDateTime.now());
        serviceStandardMapper.updateById(standard);
        log.info("更新服务标准（无商家校验），standardId: {}", id);
        return standard;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id, Integer merchantId) {
        PmsServiceStandard standard = findById(id);
        
        if (!standard.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权删除该服务标准");
        }
        
        serviceStandardMapper.deleteById(id);
        log.info("删除服务标准，standardId: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public int batchUpdateStatus(List<Integer> ids, Integer status, Integer merchantId) {
        int count = 0;
        for (Integer id : ids) {
            try {
                PmsServiceStandard standard = findById(id);
                if (standard.getMerchantId().equals(merchantId)) {
                    standard.setStatus(status);
                    standard.setUpdatedAt(LocalDateTime.now());
                    serviceStandardMapper.updateById(standard);
                    count++;
                }
            } catch (Exception e) {
                log.error("批量更新状态失败，standardId: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量更新服务标准状态，count: {}, status: {}", count, status);
        return count;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void publish(Integer id, Integer merchantId) {
        PmsServiceStandard standard = findById(id);
        
        if (!standard.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作该服务标准");
        }
        
        standard.setStatus(1);
        standard.setPublishedAt(LocalDateTime.now());
        standard.setUpdatedAt(LocalDateTime.now());
        serviceStandardMapper.updateById(standard);
        log.info("发布服务标准，standardId: {}", id);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void archive(Integer id, Integer merchantId) {
        PmsServiceStandard standard = findById(id);
        
        if (!standard.getMerchantId().equals(merchantId)) {
            throw new BadRequestException("无权操作该服务标准");
        }
        
        standard.setStatus(0);
        standard.setArchivedAt(LocalDateTime.now());
        standard.setUpdatedAt(LocalDateTime.now());
        serviceStandardMapper.updateById(standard);
        log.info("归档服务标准，standardId: {}", id);
    }
}
