package com.petshop.service.category;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.*;
import com.petshop.entity.category.ServiceTemplate;
import com.petshop.entity.category.ServiceTemplateItem;
import com.petshop.mapper.category.ServiceCategoryMapper;
import com.petshop.mapper.category.ServiceTemplateItemMapper;
import com.petshop.mapper.category.ServiceTemplateMapper;
import org.springframework.beans.BeanUtils;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ServiceTemplateService {

    @Autowired
    private ServiceTemplateMapper serviceTemplateMapper;

    @Autowired
    private ServiceTemplateItemMapper serviceTemplateItemMapper;

    @Autowired
    private ServiceCategoryMapper serviceCategoryMapper;

    public ServiceTemplateDTO create(ServiceTemplateCreateRequest request) {
        ServiceTemplate template = new ServiceTemplate();
        BeanUtils.copyProperties(request, template);
        template.setStatus("enabled");
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.insert(template);

        if (request.getItems() != null && !request.getItems().isEmpty()) {
            List<ServiceTemplateItem> items = new ArrayList<>();
            for (ServiceTemplateItemRequest itemRequest : request.getItems()) {
                ServiceTemplateItem item = new ServiceTemplateItem();
                BeanUtils.copyProperties(itemRequest, item);
                item.setTemplateId(template.getId());
                item.setStatus(itemRequest.getStatus() != null ? itemRequest.getStatus() : "enabled");
                item.setCreatedAt(LocalDateTime.now());
                item.setUpdatedAt(LocalDateTime.now());
                items.add(item);
            }
            for (ServiceTemplateItem item : items) {
                serviceTemplateItemMapper.insert(item);
            }
        }

        return findById(template.getId());
    }

    public ServiceTemplateDTO update(Integer id, ServiceTemplateUpdateRequest request) {
        ServiceTemplate existing = serviceTemplateMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("模板不存在");
        }

        if (request.getTemplateName() != null) {
            existing.setTemplateName(request.getTemplateName());
        }
        if (request.getCategoryId() != null) {
            existing.setCategoryId(request.getCategoryId());
        }
        if (request.getDescription() != null) {
            existing.setDescription(request.getDescription());
        }
        if (request.getBasePrice() != null) {
            existing.setBasePrice(request.getBasePrice());
        }
        if (request.getBaseDuration() != null) {
            existing.setBaseDuration(request.getBaseDuration());
        }
        if (request.getTemplateType() != null) {
            existing.setTemplateType(request.getTemplateType());
        }
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }
        existing.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.updateById(existing);

        if (request.getItems() != null) {
            serviceTemplateItemMapper.delete(new LambdaQueryWrapper<ServiceTemplateItem>()
                    .eq(ServiceTemplateItem::getTemplateId, id));

            List<ServiceTemplateItem> items = new ArrayList<>();
            for (ServiceTemplateItemRequest itemRequest : request.getItems()) {
                ServiceTemplateItem item = new ServiceTemplateItem();
                BeanUtils.copyProperties(itemRequest, item);
                item.setTemplateId(id);
                item.setStatus(itemRequest.getStatus() != null ? itemRequest.getStatus() : "enabled");
                item.setCreatedAt(LocalDateTime.now());
                item.setUpdatedAt(LocalDateTime.now());
                items.add(item);
            }
            for (ServiceTemplateItem item : items) {
                serviceTemplateItemMapper.insert(item);
            }
        }

        return findById(id);
    }

    public ServiceTemplateDTO findById(Integer id) {
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateDTO dto = new ServiceTemplateDTO();
        BeanUtils.copyProperties(template, dto);

        if (template.getCategoryId() != null) {
            var category = serviceCategoryMapper.selectById(template.getCategoryId());
            if (category != null) {
                dto.setCategoryName(category.getName());
            }
        }

        List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
                new LambdaQueryWrapper<ServiceTemplateItem>()
                        .eq(ServiceTemplateItem::getTemplateId, id)
                        .orderByAsc(ServiceTemplateItem::getSortOrder)
        );

        List<ServiceTemplateDTO.TemplateItemDTO> itemDTOs = items.stream().map(item -> {
            ServiceTemplateDTO.TemplateItemDTO itemDTO = new ServiceTemplateDTO.TemplateItemDTO();
            itemDTO.setId(item.getId());
            itemDTO.setTemplateId(item.getTemplateId());
            itemDTO.setItemName(item.getItemName());
            itemDTO.setDescription(item.getItemDescription());
            itemDTO.setPrice(item.getPriceAdjustment());
            itemDTO.setDuration(item.getDurationAdjustment());
            itemDTO.setSortOrder(item.getSortOrder());
            itemDTO.setStatus(item.getStatus());
            itemDTO.setCreatedAt(item.getCreatedAt());
            itemDTO.setUpdatedAt(item.getUpdatedAt());
            return itemDTO;
        }).collect(Collectors.toList());

        dto.setItems(itemDTOs);

        Integer usageCount = countUsage(id).intValue();
        dto.setUsageCount(usageCount);

        return dto;
    }

    public List<ServiceTemplateDTO> findAll(String keyword, Integer categoryId, String templateType, 
                                            String status, Integer page, Integer pageSize) {
        LambdaQueryWrapper<ServiceTemplate> wrapper = new LambdaQueryWrapper<>();

        if (keyword != null && !keyword.isEmpty()) {
            wrapper.like(ServiceTemplate::getTemplateName, keyword)
                    .or().like(ServiceTemplate::getDescription, keyword);
        }

        if (categoryId != null) {
            wrapper.eq(ServiceTemplate::getCategoryId, categoryId);
        }

        if (templateType != null) {
            wrapper.eq(ServiceTemplate::getTemplateType, templateType);
        }

        if (status != null) {
            wrapper.eq(ServiceTemplate::getStatus, status);
        }

        wrapper.orderByDesc(ServiceTemplate::getCreatedAt);

        List<ServiceTemplate> templates;
        if (page != null && pageSize != null) {
            long offset = (long) page * pageSize;
            templates = serviceTemplateMapper.selectList(wrapper);
            templates = templates.stream()
                    .skip(offset)
                    .limit(pageSize)
                    .collect(Collectors.toList());
        } else {
            templates = serviceTemplateMapper.selectList(wrapper);
        }

        return templates.stream().map(template -> {
            ServiceTemplateDTO dto = new ServiceTemplateDTO();
            BeanUtils.copyProperties(template, dto);

            if (template.getCategoryId() != null) {
                var category = serviceCategoryMapper.selectById(template.getCategoryId());
                if (category != null) {
                    dto.setCategoryName(category.getName());
                }
            }

            List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
                    new LambdaQueryWrapper<ServiceTemplateItem>()
                            .eq(ServiceTemplateItem::getTemplateId, template.getId())
                            .orderByAsc(ServiceTemplateItem::getSortOrder)
            );

            List<ServiceTemplateDTO.TemplateItemDTO> itemDTOs = items.stream().map(item -> {
                ServiceTemplateDTO.TemplateItemDTO itemDTO = new ServiceTemplateDTO.TemplateItemDTO();
                itemDTO.setId(item.getId());
                itemDTO.setTemplateId(item.getTemplateId());
                itemDTO.setItemName(item.getItemName());
                itemDTO.setDescription(item.getItemDescription());
                itemDTO.setPrice(item.getPriceAdjustment());
                itemDTO.setDuration(item.getDurationAdjustment());
                itemDTO.setSortOrder(item.getSortOrder());
                itemDTO.setStatus(item.getStatus());
                itemDTO.setCreatedAt(item.getCreatedAt());
                itemDTO.setUpdatedAt(item.getUpdatedAt());
                return itemDTO;
            }).collect(Collectors.toList());

            dto.setItems(itemDTOs);
            Integer usageCount = countUsage(template.getId()).intValue();
            dto.setUsageCount(usageCount);

            return dto;
        }).collect(Collectors.toList());
    }

    public List<ServiceTemplateDTO> findByCategoryId(Integer categoryId) {
        List<ServiceTemplate> templates = serviceTemplateMapper.selectByCategoryId(categoryId);

        return templates.stream().map(template -> {
            ServiceTemplateDTO dto = new ServiceTemplateDTO();
            BeanUtils.copyProperties(template, dto);

            if (template.getCategoryId() != null) {
                var category = serviceCategoryMapper.selectById(template.getCategoryId());
                if (category != null) {
                    dto.setCategoryName(category.getName());
                }
            }

            List<ServiceTemplateItem> items = serviceTemplateItemMapper.selectList(
                    new LambdaQueryWrapper<ServiceTemplateItem>()
                            .eq(ServiceTemplateItem::getTemplateId, template.getId())
                            .orderByAsc(ServiceTemplateItem::getSortOrder)
            );

            List<ServiceTemplateDTO.TemplateItemDTO> itemDTOs = items.stream().map(item -> {
                ServiceTemplateDTO.TemplateItemDTO itemDTO = new ServiceTemplateDTO.TemplateItemDTO();
                itemDTO.setId(item.getId());
                itemDTO.setTemplateId(item.getTemplateId());
                itemDTO.setItemName(item.getItemName());
                itemDTO.setDescription(item.getItemDescription());
                itemDTO.setPrice(item.getPriceAdjustment());
                itemDTO.setDuration(item.getDurationAdjustment());
                itemDTO.setSortOrder(item.getSortOrder());
                itemDTO.setStatus(item.getStatus());
                itemDTO.setCreatedAt(item.getCreatedAt());
                itemDTO.setUpdatedAt(item.getUpdatedAt());
                return itemDTO;
            }).collect(Collectors.toList());

            dto.setItems(itemDTOs);
            Integer usageCount = countUsage(template.getId()).intValue();
            dto.setUsageCount(usageCount);

            return dto;
        }).collect(Collectors.toList());
    }

    public List<ServiceTemplateDTO> findAvailableTemplates() {
        return findAll(null, null, "standard", "enabled", null, null);
    }

    @Transactional
    public void delete(Integer id) {
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        serviceTemplateItemMapper.delete(new LambdaQueryWrapper<ServiceTemplateItem>()
                .eq(ServiceTemplateItem::getTemplateId, id));

        serviceTemplateMapper.deleteById(id);
    }

    @Transactional
    public ServiceTemplateDTO copyTemplate(Integer id, ServiceTemplateCopyRequest request) {
        ServiceTemplate existing = serviceTemplateMapper.selectById(id);
        if (existing == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplate newTemplate = new ServiceTemplate();
        BeanUtils.copyProperties(existing, newTemplate);
        newTemplate.setId(null);
        newTemplate.setTemplateName(request.getNewTemplateName());
        if (request.getDescription() != null) {
            newTemplate.setDescription(request.getDescription());
        }
        newTemplate.setCreatedAt(LocalDateTime.now());
        newTemplate.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.insert(newTemplate);

        List<ServiceTemplateItem> existingItems = serviceTemplateItemMapper.selectList(
                new LambdaQueryWrapper<ServiceTemplateItem>()
                        .eq(ServiceTemplateItem::getTemplateId, id)
        );

        for (ServiceTemplateItem item : existingItems) {
            ServiceTemplateItem newItem = new ServiceTemplateItem();
            BeanUtils.copyProperties(item, newItem);
            newItem.setId(null);
            newItem.setTemplateId(newTemplate.getId());
            newItem.setCreatedAt(LocalDateTime.now());
            newItem.setUpdatedAt(LocalDateTime.now());
            serviceTemplateItemMapper.insert(newItem);
        }

        return findById(newTemplate.getId());
    }

    @Transactional
    public ServiceTemplateDTO toggleStatus(Integer id) {
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        String newStatus = "enabled".equals(template.getStatus()) ? "disabled" : "enabled";
        template.setStatus(newStatus);
        template.setUpdatedAt(LocalDateTime.now());

        serviceTemplateMapper.updateById(template);

        return findById(id);
    }

    public ServiceTemplateUsageStats getUsageStats(Integer id) {
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        ServiceTemplateUsageStats stats = new ServiceTemplateUsageStats();
        stats.setTemplateId(id);
        stats.setTemplateName(template.getTemplateName());

        Integer totalUsageCount = countUsage(id).intValue();
        stats.setTotalUsageCount(totalUsageCount);

        stats.setActiveServiceCount(countActiveServices(id));

        stats.setMerchantCount(countMerchantsUsingTemplate(id));

        stats.setLastUsedTime(getLastUsedTime(id));

        return stats;
    }

    private Long countUsage(Integer templateId) {
        Map<String, Object> params = new HashMap<>();
        params.put("templateId", templateId);
        return serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getId, templateId));
    }

    private Integer countActiveServices(Integer templateId) {
        return 0;
    }

    private Integer countMerchantsUsingTemplate(Integer templateId) {
        return 0;
    }

    private String getLastUsedTime(Integer templateId) {
        return null;
    }

    public ServiceTemplateDTO applyTemplate(Integer id, ServiceTemplateApplyRequest request, Integer merchantId) {
        ServiceTemplate template = serviceTemplateMapper.selectById(id);
        if (template == null) {
            throw new RuntimeException("模板不存在");
        }

        if (!"enabled".equals(template.getStatus())) {
            throw new RuntimeException("模板已禁用");
        }

        return findById(id);
    }

    public long countTotal() {
        return serviceTemplateMapper.selectCount(null);
    }

    public long countByStatus(String status) {
        return serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getStatus, status));
    }

    public long countByCategoryId(Integer categoryId) {
        return serviceTemplateMapper.selectCount(new LambdaQueryWrapper<ServiceTemplate>()
                .eq(ServiceTemplate::getCategoryId, categoryId));
    }
}
