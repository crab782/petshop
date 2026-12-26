package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.dto.PageResponse;
import com.petshop.entity.AdoptionPet;
import com.petshop.mapper.AdoptionPetMapper;
import com.petshop.service.AdoptionPetService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.List;

@Service
public class AdoptionPetServiceImpl implements AdoptionPetService {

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
}
