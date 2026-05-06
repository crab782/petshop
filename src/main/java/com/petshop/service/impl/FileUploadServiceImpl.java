package com.petshop.service.impl;

import com.petshop.service.impl.FileUploadServiceImpl;


import com.petshop.service.FileUploadService;


import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

@Service
public class FileUploadServiceImpl implements FileUploadService {

    @Override
    public String uploadFile(MultipartFile file, String path) {
        return "";
    }

    @Override
    public String uploadFile(MultipartFile file) {
        return "";
    }

    @Override
    public void deleteFile(String filePath) {
        // TODO: implement
    }
}
