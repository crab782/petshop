package com.petshop.service.pms.impl;

import com.petshop.service.pms.PmsServiceCategoryService;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.pms.ServiceCategoryRequest;
import com.petshop.entity.pms.PmsServiceCategory;
import com.baomidou.mybatisplus.extension.service.IService;
import org.springframework.data.domain.Pageable;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class PmsServiceCategoryServiceImpl extends ServiceImpl<BaseMapper<PmsServiceCategory>, PmsServiceCategory> implements PmsServiceCategoryService {

    public PmsServiceCategoryServiceImpl() { super(); }

    @Override
    public Page<PmsServiceCategory> listCategories(Integer parentId, Integer status, String keyword, Pageable pageable) {
        return null;
    }

    @Override
    public List<PmsServiceCategory> getTreeStructure(Integer parentId) {
        return List.of();
    }

    @Override
    public PmsServiceCategory getById(Integer id) {
        return null;
    }

    @Override
    public PmsServiceCategory create(ServiceCategoryRequest request) {
        return null;
    }

    @Override
    public PmsServiceCategory update(Integer id, ServiceCategoryRequest request) {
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
    public void updateSort(Integer id, Integer sort) {
        // TODO
    }

    @Override
    public List<PmsServiceCategory> listEnabledCategories() {
        return List.of();
    }

}