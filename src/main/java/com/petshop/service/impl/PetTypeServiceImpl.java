package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.PetType;
import com.petshop.mapper.PetTypeMapper;
import com.petshop.service.PetTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class PetTypeServiceImpl implements PetTypeService {

    @Autowired
    private PetTypeMapper petTypeMapper;

    @Override
    @Transactional
    public PetType create(PetType petType) {
        PetType existing = petTypeMapper.selectOne(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getName, petType.getName()));
        if (existing != null) {
            throw new RuntimeException("宠物类型名称已存在");
        }
        petType.setCreatedAt(LocalDateTime.now());
        petType.setUpdatedAt(LocalDateTime.now());
        if (petType.getEnabled() == null) {
            petType.setEnabled(true);
        }
        petTypeMapper.insert(petType);
        return petType;
    }

    @Override
    @Transactional
    public PetType update(PetType petType) {
        PetType existingPetType = petTypeMapper.selectById(petType.getId());
        if (existingPetType == null) {
            throw new RuntimeException("宠物类型不存在");
        }
        
        if (!existingPetType.getName().equals(petType.getName())) {
            PetType duplicate = petTypeMapper.selectOne(new LambdaQueryWrapper<PetType>()
                    .eq(PetType::getName, petType.getName()));
            if (duplicate != null) {
                throw new RuntimeException("宠物类型名称已存在");
            }
        }
        
        existingPetType.setName(petType.getName());
        existingPetType.setIcon(petType.getIcon());
        existingPetType.setCode(petType.getCode());
        existingPetType.setSpecialRequirements(petType.getSpecialRequirements());
        existingPetType.setSortOrder(petType.getSortOrder());
        existingPetType.setEnabled(petType.getEnabled());
        existingPetType.setUpdatedAt(LocalDateTime.now());
        
        petTypeMapper.updateById(existingPetType);
        return existingPetType;
    }

    @Override
    public PetType findById(Integer id) {
        return petTypeMapper.selectById(id);
    }

    @Override
    public List<PetType> findAll() {
        return petTypeMapper.selectList(new LambdaQueryWrapper<PetType>()
                .orderByAsc(PetType::getSortOrder)
                .orderByAsc(PetType::getName));
    }

    @Override
    public List<PetType> findActive() {
        return petTypeMapper.selectAllActive();
    }

    @Override
    public List<PetType> findByEnabled(Boolean enabled) {
        return petTypeMapper.selectList(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getEnabled, enabled)
                .orderByAsc(PetType::getSortOrder)
                .orderByAsc(PetType::getName));
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        PetType petType = petTypeMapper.selectById(id);
        if (petType == null) {
            throw new RuntimeException("宠物类型不存在");
        }
        petTypeMapper.deleteById(id);
    }

    @Override
    @Transactional
    public PetType toggleStatus(Integer id) {
        PetType petType = petTypeMapper.selectById(id);
        if (petType == null) {
            throw new RuntimeException("宠物类型不存在");
        }
        boolean newStatus = !Boolean.TRUE.equals(petType.getEnabled());
        petType.setEnabled(newStatus);
        petType.setUpdatedAt(LocalDateTime.now());
        petTypeMapper.updateById(petType);
        return petType;
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            PetType petType = petTypeMapper.selectById(id);
            if (petType == null) {
                throw new RuntimeException("宠物类型 ID " + id + " 不存在");
            }
        }
        for (Integer id : ids) {
            petTypeMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public int batchEnable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            PetType petType = petTypeMapper.selectById(id);
            if (petType != null) {
                petType.setEnabled(true);
                petType.setUpdatedAt(LocalDateTime.now());
                petTypeMapper.updateById(petType);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public int batchDisable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            PetType petType = petTypeMapper.selectById(id);
            if (petType != null) {
                petType.setEnabled(false);
                petType.setUpdatedAt(LocalDateTime.now());
                petTypeMapper.updateById(petType);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public PetType enable(Integer id) {
        PetType petType = petTypeMapper.selectById(id);
        if (petType != null) {
            petType.setEnabled(true);
            petType.setUpdatedAt(LocalDateTime.now());
            petTypeMapper.updateById(petType);
        }
        return petType;
    }

    @Override
    @Transactional
    public PetType disable(Integer id) {
        PetType petType = petTypeMapper.selectById(id);
        if (petType != null) {
            petType.setEnabled(false);
            petType.setUpdatedAt(LocalDateTime.now());
            petTypeMapper.updateById(petType);
        }
        return petType;
    }

    @Override
    public long countByEnabled(Boolean enabled) {
        return petTypeMapper.selectCount(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getEnabled, enabled));
    }

    @Override
    public long countByStatus(Boolean enabled) {
        return countByEnabled(enabled);
    }

    @Override
    public List<PetType> findByStatus(Boolean enabled) {
        return petTypeMapper.selectList(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getEnabled, enabled)
                .orderByAsc(PetType::getSortOrder)
                .orderByAsc(PetType::getName));
    }
}
