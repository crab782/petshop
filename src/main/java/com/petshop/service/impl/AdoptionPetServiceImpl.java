package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;
import com.petshop.mapper.AdoptionPetMapper;
import com.petshop.service.AdoptionPetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Set;

@Service
public class AdoptionPetServiceImpl implements AdoptionPetService {

    private static final Set<String> TYPES = Set.of("cat", "dog", "other");
    private static final Set<String> GENDERS = Set.of("male", "female");
    private static final Set<String> STATUSES = Set.of("available", "pending", "adopted", "offline");

    @Autowired
    private AdoptionPetMapper adoptionPetMapper;

    @Override
    public PageResponse<AdoptionPet> getPets(String keyword, String type, String gender,
                                            Integer minAge, Integer maxAge, String status,
                                            int page, int pageSize) {
        int currentPage = Math.max(page, 1);
        int currentPageSize = pageSize <= 0 ? 10 : Math.min(pageSize, 100);

        LambdaQueryWrapper<AdoptionPet> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.and(w -> w.like(AdoptionPet::getName, keyword)
                    .or()
                    .like(AdoptionPet::getBreed, keyword)
                    .or()
                    .like(AdoptionPet::getDescription, keyword));
        }
        if (StringUtils.hasText(type) && !"all".equalsIgnoreCase(type)) {
            wrapper.eq(AdoptionPet::getType, type);
        }
        if (StringUtils.hasText(gender) && !"all".equalsIgnoreCase(gender)) {
            wrapper.eq(AdoptionPet::getGender, gender);
        }
        if (minAge != null) {
            wrapper.ge(AdoptionPet::getAge, minAge);
        }
        if (maxAge != null) {
            wrapper.le(AdoptionPet::getAge, maxAge);
        }
        if (StringUtils.hasText(status) && !"all".equalsIgnoreCase(status)) {
            wrapper.eq(AdoptionPet::getStatus, status);
        }
        wrapper.orderByDesc(AdoptionPet::getCreatedAt);

        // 当前项目自定义 SqlSessionFactory 未挂载分页插件，这里显式 count + limit 保证分页正确。
        Long count = adoptionPetMapper.selectCount(wrapper);
        long total = count == null ? 0L : count;
        long offset = (long) (currentPage - 1) * currentPageSize;
        wrapper.last("LIMIT " + offset + ", " + currentPageSize);
        List<AdoptionPet> records = adoptionPetMapper.selectList(wrapper);
        int totalPages = (int) Math.ceil((double) total / currentPageSize);

        return PageResponse.<AdoptionPet>builder()
                .data(records)
                .total(total)
                .page(currentPage)
                .pageSize(currentPageSize)
                .totalPages(totalPages)
                .build();
    }

    @Override
    public AdoptionPet getPetById(Integer id) {
        return adoptionPetMapper.selectById(id);
    }

    @Override
    public AdoptionPet createPet(AdoptionPet pet) {
        if (pet == null) {
            throw new IllegalArgumentException("领养宠物信息不能为空");
        }
        if (!StringUtils.hasText(pet.getName())) {
            throw new IllegalArgumentException("宠物名称不能为空");
        }
        if (!StringUtils.hasText(pet.getType())) {
            pet.setType("other");
        }
        validatePetFields(pet);
        if (!StringUtils.hasText(pet.getStatus())) {
            pet.setStatus("available");
        }
        if (pet.getAge() == null) {
            pet.setAge(0);
        }
        if (pet.getSterilized() == null) {
            pet.setSterilized(false);
        }
        LocalDateTime now = LocalDateTime.now();
        pet.setId(null);
        pet.setCreatedAt(now);
        pet.setUpdatedAt(now);
        adoptionPetMapper.insert(pet);
        return pet;
    }

    @Override
    public AdoptionPet updatePet(Integer id, AdoptionPet pet) {
        AdoptionPet existing = adoptionPetMapper.selectById(id);
        if (existing == null) {
            return null;
        }
        if (pet == null) {
            throw new IllegalArgumentException("领养宠物信息不能为空");
        }
        if (pet.getName() != null && !StringUtils.hasText(pet.getName())) {
            throw new IllegalArgumentException("宠物名称不能为空");
        }
        validatePetFields(pet);
        pet.setId(id);
        pet.setUpdatedAt(LocalDateTime.now());
        adoptionPetMapper.updateById(pet);
        return adoptionPetMapper.selectById(id);
    }

    @Override
    public boolean deletePet(Integer id) {
        if (adoptionPetMapper.selectById(id) == null) {
            return false;
        }
        return adoptionPetMapper.deleteById(id) > 0;
    }

    @Override
    public AdoptionPet updatePetStatus(Integer id, String status) {
        validateStatus(status);
        AdoptionPet existing = adoptionPetMapper.selectById(id);
        if (existing == null) {
            return null;
        }
        existing.setStatus(status);
        existing.setUpdatedAt(LocalDateTime.now());
        adoptionPetMapper.updateById(existing);
        return adoptionPetMapper.selectById(id);
    }

    private void validatePetFields(AdoptionPet pet) {
        if (StringUtils.hasText(pet.getType()) && !TYPES.contains(pet.getType())) {
            throw new IllegalArgumentException("无效的宠物类型");
        }
        if (StringUtils.hasText(pet.getGender()) && !GENDERS.contains(pet.getGender())) {
            throw new IllegalArgumentException("无效的宠物性别");
        }
        if (pet.getAge() != null && pet.getAge() < 0) {
            throw new IllegalArgumentException("宠物年龄不能为负数");
        }
        if (StringUtils.hasText(pet.getStatus())) {
            validateStatus(pet.getStatus());
        }
    }

    private void validateStatus(String status) {
        if (!StringUtils.hasText(status) || !STATUSES.contains(status)) {
            throw new IllegalArgumentException("无效的领养状态");
        }
    }
}
