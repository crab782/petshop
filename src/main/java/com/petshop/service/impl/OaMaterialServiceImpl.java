package com.petshop.service.impl;

import com.petshop.service.OaMaterialService;
import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.OaMaterialDTO;
import com.petshop.entity.OaMaterial;
import org.springframework.web.multipart.MultipartFile;
import java.util.List;
import org.springframework.stereotype.Service;
import com.baomidou.mybatisplus.extension.service.impl.ServiceImpl;
import com.baomidou.mybatisplus.core.mapper.BaseMapper;

@Service
public class OaMaterialServiceImpl extends ServiceImpl<BaseMapper<OaMaterial>, OaMaterial> implements OaMaterialService {

    public OaMaterialServiceImpl() { super(); }

    @Override
    public Long uploadMaterial(MultipartFile file, String title, String description, String permission, Long merchantId, Long userId) {
        return 0L;
    }

    @Override
    public boolean downloadMaterial(Long materialId, Long userId) {
        return false;
    }

    @Override
    public boolean updatePermission(Long materialId, String permission, Long userId) {
        return false;
    }

    @Override
    public boolean deleteMaterial(Long materialId, Long userId) {
        return false;
    }

    @Override
    public List<OaMaterialDTO> getMyMaterials(Long merchantId, Long userId) {
        return List.of();
    }

    @Override
    public List<OaMaterialDTO> searchMaterials(Long merchantId, Long userId, String keyword) {
        return List.of();
    }

    @Override
    public OaMaterialDTO getMaterialDetail(Long materialId, Long userId) {
        return null;
    }

    @Override
    public int getMaterialCount(Long merchantId, Long userId) {
        return 0;
    }

}