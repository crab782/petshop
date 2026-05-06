package com.petshop.service.impl;

import com.petshop.service.impl.OaMaterialServiceImpl;


import com.petshop.dto.OaMaterialDTO;
import com.petshop.service.OaMaterialService;


import org.springframework.stereotype.Service;
import java.util.List;
import org.springframework.web.multipart.MultipartFile;

@Service
public class OaMaterialServiceImpl implements OaMaterialService {

    @Override
    public Long uploadMaterial(MultipartFile file, String title, String description, String permission, Long merchantId, Long userId) {
        return 0;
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
