package com.petshop.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

public abstract class BaseService<M extends BaseMapper<T>, T> extends ServiceImpl<M, T> {
    
    @Transactional(readOnly = true)
    public T findById(Integer id) {
        return baseMapper.selectById(id);
    }
    
    @Transactional(readOnly = true)
    public T findById(Long id) {
        return baseMapper.selectById(id);
    }
    
    @Transactional(readOnly = true)
    public List<T> findAll() {
        return baseMapper.selectList(null);
    }
    
    @Transactional(readOnly = true)
    public Page<T> findByPage(int pageNum, int pageSize) {
        Page<T> page = new Page<>(pageNum, pageSize);
        return baseMapper.selectPage(page, null);
    }
    
    @Transactional(readOnly = true)
    public Page<T> findByPage(int pageNum, int pageSize, LambdaQueryWrapper<T> wrapper) {
        Page<T> page = new Page<>(pageNum, pageSize);
        return baseMapper.selectPage(page, wrapper);
    }
    
    @Transactional
    public T create(T entity) {
        baseMapper.insert(entity);
        return entity;
    }
    
    @Transactional
    public T update(T entity) {
        baseMapper.updateById(entity);
        return entity;
    }
    
    @Transactional
    public boolean deleteById(Integer id) {
        return baseMapper.deleteById(id) > 0;
    }
    
    @Transactional
    public boolean deleteById(Long id) {
        return baseMapper.deleteById(id) > 0;
    }
    
    @Transactional
    public boolean deleteBatch(List<Integer> ids) {
        return baseMapper.deleteBatchIds(ids) > 0;
    }
    
    @Transactional
    public boolean deleteBatchIds(List<Long> ids) {
        return baseMapper.deleteBatchIds(ids) > 0;
    }
    
    @Transactional(readOnly = true)
    public long count(LambdaQueryWrapper<T> wrapper) {
        return baseMapper.selectCount(wrapper);
    }
    
    @Transactional(readOnly = true)
    public boolean exists(LambdaQueryWrapper<T> wrapper) {
        return baseMapper.selectCount(wrapper) > 0;
    }
}
