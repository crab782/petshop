package com.petshop.service.impl.pms;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.petshop.dto.pms.ServiceCategoryRequest;
import com.petshop.entity.pms.PmsServiceCategory;
import com.petshop.exception.BadRequestException;
import com.petshop.exception.ResourceNotFoundException;
import com.petshop.mapper.pms.PmsServiceCategoryMapper;
import com.petshop.service.pms.PmsServiceCategoryService;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import jakarta.annotation.Resource;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

/**
 * 服务分类服务实现类
 */
@Slf4j
@Service
public class PmsServiceCategoryServiceImpl extends ServiceImpl<PmsServiceCategoryMapper, PmsServiceCategory> implements PmsServiceCategoryService {

    @Resource
    private PmsServiceCategoryMapper categoryMapper;

    @Override
    public Page<PmsServiceCategory> listCategories(Integer parentId, Integer status, String keyword, Pageable pageable) {
        Page<PmsServiceCategory> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        
        LambdaQueryWrapper<PmsServiceCategory> wrapper = new LambdaQueryWrapper<>();
        if (parentId != null) {
            wrapper.eq(PmsServiceCategory::getParentId, parentId);
        }
        if (status != null) {
            wrapper.eq(PmsServiceCategory::getStatus, status);
        }
        if (keyword != null && !keyword.trim().isEmpty()) {
            wrapper.and(w -> w.like(PmsServiceCategory::getName, keyword)
                    .or().like(PmsServiceCategory::getCode, keyword));
        }
        wrapper.orderByAsc(PmsServiceCategory::getSort)
               .orderByAsc(PmsServiceCategory::getId);
        
        return categoryMapper.selectPage(page, wrapper);
    }

    @Override
    public List<PmsServiceCategory> getTreeStructure(Integer parentId) {
        if (parentId == null) {
            parentId = 0;
        }
        return categoryMapper.selectByParentId(parentId);
    }

    @Override
    public PmsServiceCategory getById(Integer id) {
        PmsServiceCategory category = categoryMapper.selectById(id);
        if (category == null) {
            throw new ResourceNotFoundException("分类不存在");
        }
        return category;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceCategory create(ServiceCategoryRequest request) {
        PmsServiceCategory existing = categoryMapper.selectByCode(request.getCategoryCode());
        if (existing != null) {
            throw new BadRequestException("分类编码已存在");
        }

        PmsServiceCategory category = new PmsServiceCategory();
        category.setParentId(request.getParentId() != null ? request.getParentId() : 0);
        category.setName(request.getCategoryName());
        category.setCode(request.getCategoryCode());
        category.setDescription(request.getDescription());
        category.setIcon(request.getIcon());
        category.setSort(request.getSortOrder() != null ? request.getSortOrder() : 0);
        category.setStatus(request.getStatus() != null ? request.getStatus() : 1);
        
        if (category.getParentId() > 0) {
            PmsServiceCategory parent = getById(category.getParentId());
            category.setLevel(parent.getLevel() + 1);
        } else {
            category.setLevel(1);
        }
        
        category.setCreatedAt(LocalDateTime.now());
        
        categoryMapper.insert(category);
        log.info("创建服务分类成功，id: {}, name: {}", category.getId(), category.getName());
        return category;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public PmsServiceCategory update(Integer id, ServiceCategoryRequest request) {
        PmsServiceCategory category = getById(id);
        
        if (!category.getCode().equals(request.getCategoryCode())) {
            PmsServiceCategory existing = categoryMapper.selectByCode(request.getCategoryCode());
            if (existing != null && !existing.getId().equals(id)) {
                throw new BadRequestException("分类编码已存在");
            }
            category.setCode(request.getCategoryCode());
        }
        
        category.setName(request.getCategoryName());
        category.setDescription(request.getDescription());
        category.setIcon(request.getIcon());
        if (request.getSortOrder() != null) {
            category.setSort(request.getSortOrder());
        }
        if (request.getStatus() != null) {
            category.setStatus(request.getStatus());
        }
        category.setUpdatedAt(LocalDateTime.now());
        
        categoryMapper.updateById(category);
        log.info("更新服务分类成功，id: {}, name: {}", id, category.getName());
        return category;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void delete(Integer id) {
        PmsServiceCategory category = getById(id);
        
        LambdaQueryWrapper<PmsServiceCategory> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(PmsServiceCategory::getParentId, id);
        Long count = categoryMapper.selectCount(wrapper);
        if (count > 0) {
            throw new BadRequestException("该分类下存在子分类，无法删除");
        }
        
        categoryMapper.deleteById(id);
        log.info("删除服务分类成功，id: {}, name: {}", id, category.getName());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            try {
                delete(id);
            } catch (Exception e) {
                log.error("批量删除分类失败，id: {}, error: {}", id, e.getMessage());
            }
        }
        log.info("批量删除分类完成，总数：{}", ids.size());
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateStatus(Integer id, Integer status) {
        PmsServiceCategory category = getById(id);
        category.setStatus(status);
        category.setUpdatedAt(LocalDateTime.now());
        categoryMapper.updateById(category);
        log.info("更新分类状态成功，id: {}, status: {}", id, status);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void updateSort(Integer id, Integer sort) {
        PmsServiceCategory category = getById(id);
        category.setSort(sort);
        category.setUpdatedAt(LocalDateTime.now());
        categoryMapper.updateById(category);
        log.info("更新分类排序成功，id: {}, sort: {}", id, sort);
    }

    @Override
    public List<PmsServiceCategory> listEnabledCategories() {
        return categoryMapper.selectEnabledCategories();
    }
}
