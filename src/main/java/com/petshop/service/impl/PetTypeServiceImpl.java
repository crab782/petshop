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
        if (petType.getStatus() == null) {
            petType.setStatus("active");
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
        existingPetType.setCategory(petType.getCategory());
        existingPetType.setDescription(petType.getDescription());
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
                .orderByAsc(PetType::getCategory)
                .orderByAsc(PetType::getName));
    }

    @Override
    public List<PetType> findActive() {
        return petTypeMapper.selectAllActive();
    }

    @Override
    public List<PetType> findByCategory(String category) {
        return petTypeMapper.selectByCategory(category);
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
        String newStatus = "active".equals(petType.getStatus()) ? "inactive" : "active";
        petType.setStatus(newStatus);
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
                petType.setStatus("active");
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
                petType.setStatus("inactive");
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
            petType.setStatus("active");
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
            petType.setStatus("inactive");
            petType.setUpdatedAt(LocalDateTime.now());
            petTypeMapper.updateById(petType);
        }
        return petType;
    }

    @Override
    public long countByCategory(String category) {
        return petTypeMapper.selectCount(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getCategory, category));
    }

    @Override
    public long countByStatus(String status) {
        return petTypeMapper.selectCount(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getStatus, status));
    }

    @Override
    public List<PetType> findByStatus(String status) {
        return petTypeMapper.selectList(new LambdaQueryWrapper<PetType>()
                .eq(PetType::getStatus, status)
                .orderByAsc(PetType::getCategory)
                .orderByAsc(PetType::getName));
    }
}
