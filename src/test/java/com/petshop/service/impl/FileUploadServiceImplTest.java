package com.petshop.service.impl;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.mock.web.MockMultipartFile;

import java.nio.file.Files;
import java.nio.file.Path;

import static org.junit.jupiter.api.Assertions.*;

class FileUploadServiceImplTest {

    @TempDir
    Path tempDir;

    @Test
    void uploadImageReturnsUrlAndWritesFile() throws Exception {
        FileUploadServiceImpl service = new FileUploadServiceImpl(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "file", "pet.png", "image/png", new byte[]{1, 2, 3}
        );

        String url = service.uploadFile(file, "adoption");

        assertNotNull(url);
        assertTrue(url.startsWith("/uploads/adoption/"));
        assertTrue(url.endsWith(".png"));
        String relative = url.substring("/uploads/".length());
        assertTrue(Files.exists(tempDir.resolve(relative)));
    }

    @Test
    void uploadRejectsUnsupportedExtension() {
        FileUploadServiceImpl service = new FileUploadServiceImpl(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "file", "script.exe", "application/octet-stream", new byte[]{1}
        );

        assertThrows(IllegalArgumentException.class, () -> service.uploadFile(file));
    }

    @Test
    void uploadRejectsEmptyFile() {
        FileUploadServiceImpl service = new FileUploadServiceImpl(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "file", "empty.png", "image/png", new byte[0]
        );

        assertThrows(IllegalArgumentException.class, () -> service.uploadFile(file));
    }

    @Test
    void uploadRejectsPathTraversal() {
        FileUploadServiceImpl service = new FileUploadServiceImpl(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "file", "pet.jpg", "image/jpeg", new byte[]{1}
        );

        assertThrows(IllegalArgumentException.class, () -> service.uploadFile(file, "../outside"));
    }

    @Test
    void deleteFileRemovesUploadedFile() throws Exception {
        FileUploadServiceImpl service = new FileUploadServiceImpl(tempDir.toString());
        MockMultipartFile file = new MockMultipartFile(
                "file", "pet.jpg", "image/jpeg", new byte[]{1}
        );

        String url = service.uploadFile(file, "adoption");
        Path uploaded = tempDir.resolve(url.substring("/uploads/".length()));
        assertTrue(Files.exists(uploaded));

        service.deleteFile(url);

        assertFalse(Files.exists(uploaded));
    }
}
