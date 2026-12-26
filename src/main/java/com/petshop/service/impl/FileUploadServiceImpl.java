package com.petshop.service.impl;

import com.petshop.service.FileUploadService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Locale;
import java.util.Set;
import java.util.UUID;

@Service
public class FileUploadServiceImpl implements FileUploadService {

    private static final Set<String> ALLOWED_EXTENSIONS = Set.of(
            "jpg", "jpeg", "png", "gif", "webp", "pdf"
    );

    private final Path uploadRoot;

    public FileUploadServiceImpl(@Value("${app.upload.dir:uploads}") String uploadDir) {
        this.uploadRoot = Paths.get(uploadDir).toAbsolutePath().normalize();
    }

    @Override
    public String uploadFile(MultipartFile file, String path) throws IOException {
        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("上传文件不能为空");
        }

        String originalName = StringUtils.cleanPath(
                file.getOriginalFilename() == null ? "" : file.getOriginalFilename()
        );
        String extension = getExtension(originalName);
        if (!ALLOWED_EXTENSIONS.contains(extension)) {
            throw new IllegalArgumentException("不支持的文件类型");
        }

        String relativeDir = sanitizeRelativePath(path);
        Path targetDir = uploadRoot.resolve(relativeDir).normalize();
        if (!targetDir.startsWith(uploadRoot)) {
            throw new IllegalArgumentException("上传路径不合法");
        }

        Files.createDirectories(targetDir);

        String fileName = UUID.randomUUID().toString().replace("-", "") + "." + extension;
        Path targetFile = targetDir.resolve(fileName).normalize();
        if (!targetFile.startsWith(uploadRoot)) {
            throw new IllegalArgumentException("上传路径不合法");
        }

        file.transferTo(targetFile);

        String relativePath = uploadRoot.relativize(targetFile).toString().replace('\\', '/');
        return "/uploads/" + relativePath;
    }

    @Override
    public String uploadFile(MultipartFile file) throws IOException {
        return uploadFile(file, "images");
    }

    @Override
    public void deleteFile(String filePath) throws IOException {
        if (!StringUtils.hasText(filePath)) {
            return;
        }
        String relativePath = filePath.startsWith("/uploads/")
                ? filePath.substring("/uploads/".length())
                : filePath;
        Path targetFile = uploadRoot.resolve(relativePath).normalize();
        if (!targetFile.startsWith(uploadRoot)) {
            throw new IllegalArgumentException("删除路径不合法");
        }
        Files.deleteIfExists(targetFile);
    }

    private String getExtension(String fileName) {
        int index = fileName.lastIndexOf('.');
        if (index < 0 || index == fileName.length() - 1) {
            return "";
        }
        return fileName.substring(index + 1).toLowerCase(Locale.ROOT);
    }

    private String sanitizeRelativePath(String path) {
        if (!StringUtils.hasText(path)) {
            return "images";
        }
        String normalized = path.replace('\\', '/').replaceAll("^/+", "").replaceAll("/+$", "");
        if (normalized.isEmpty() || normalized.contains("..")) {
            throw new IllegalArgumentException("上传路径不合法");
        }
        return normalized;
    }
}
