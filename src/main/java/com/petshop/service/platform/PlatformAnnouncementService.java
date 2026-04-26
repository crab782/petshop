package com.petshop.service.platform;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.petshop.dto.AnnouncementDTO;
import com.petshop.dto.platform.AnnouncementCreateRequest;
import com.petshop.dto.platform.AnnouncementUpdateRequest;
import com.petshop.entity.Announcement;
import com.petshop.mapper.AnnouncementMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PlatformAnnouncementService {
    @Autowired
    private AnnouncementMapper announcementMapper;

    public List<AnnouncementDTO> findAll(String status) {
        LambdaQueryWrapper<Announcement> wrapper = new LambdaQueryWrapper<>();
        if (status != null && !status.isEmpty()) {
            wrapper.eq(Announcement::getStatus, status);
        }
        wrapper.orderByDesc(Announcement::getCreatedAt);
        
        List<Announcement> announcements = announcementMapper.selectList(wrapper);
        return announcements.stream()
                .map(this::toDTO)
                .collect(Collectors.toList());
    }

    public org.springframework.data.domain.Page<Announcement> findAll(Pageable pageable) {
        Page<Announcement> page = new Page<>(pageable.getPageNumber() + 1, pageable.getPageSize());
        Page<Announcement> result = announcementMapper.selectPage(page, 
                new LambdaQueryWrapper<Announcement>().orderByDesc(Announcement::getCreatedAt));
        return new PageImpl<>(result.getRecords(), pageable, result.getTotal());
    }

    public AnnouncementDTO findById(Integer id) {
        Announcement announcement = announcementMapper.selectById(id);
        return announcement != null ? toDTO(announcement) : null;
    }

    public Announcement findEntityById(Integer id) {
        return announcementMapper.selectById(id);
    }

    @Transactional
    public AnnouncementDTO create(AnnouncementCreateRequest request) {
        Announcement announcement = new Announcement();
        announcement.setTitle(request.getTitle());
        announcement.setContent(request.getContent());
        announcement.setStatus(request.getStatus() != null ? request.getStatus() : "draft");
        
        announcementMapper.insert(announcement);
        return toDTO(announcement);
    }

    @Transactional
    public AnnouncementDTO update(Integer id, AnnouncementUpdateRequest request) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }
        
        if (request.getTitle() != null) {
            announcement.setTitle(request.getTitle());
        }
        if (request.getContent() != null) {
            announcement.setContent(request.getContent());
        }
        
        announcementMapper.updateById(announcement);
        return toDTO(announcement);
    }

    @Transactional
    public void delete(Integer id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }
        announcementMapper.deleteById(id);
    }

    @Transactional
    public Announcement pin(Integer id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }
        
        announcement.setIsPinned(true);
        announcementMapper.updateById(announcement);
        return announcement;
    }

    @Transactional
    public Announcement publish(Integer id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }
        
        announcement.setStatus("published");
        announcementMapper.updateById(announcement);
        return announcement;
    }

    @Transactional
    public Announcement unpublish(Integer id) {
        Announcement announcement = announcementMapper.selectById(id);
        if (announcement == null) {
            throw new IllegalArgumentException("公告不存在，ID: " + id);
        }
        
        announcement.setStatus("draft");
        announcementMapper.updateById(announcement);
        return announcement;
    }

    @Transactional
    public int batchPublish(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new IllegalArgumentException("公告 ID 列表不能为空");
        }
        int count = 0;
        for (Integer id : ids) {
            Announcement announcement = announcementMapper.selectById(id);
            if (announcement != null) {
                announcement.setStatus("published");
                announcementMapper.updateById(announcement);
                count++;
            }
        }
        return count;
    }

    @Transactional
    public int batchUnpublish(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new IllegalArgumentException("公告 ID 列表不能为空");
        }
        int count = 0;
        for (Integer id : ids) {
            Announcement announcement = announcementMapper.selectById(id);
            if (announcement != null) {
                announcement.setStatus("draft");
                announcementMapper.updateById(announcement);
                count++;
            }
        }
        return count;
    }

    @Transactional
    public int batchDelete(List<Integer> ids) {
        if (ids == null || ids.isEmpty()) {
            throw new IllegalArgumentException("公告 ID 列表不能为空");
        }
        int count = 0;
        for (Integer id : ids) {
            if (announcementMapper.selectById(id) != null) {
                announcementMapper.deleteById(id);
                count++;
            }
        }
        return count;
    }

    private AnnouncementDTO toDTO(Announcement announcement) {
        return AnnouncementDTO.builder()
                .id(announcement.getId())
                .title(announcement.getTitle())
                .content(announcement.getContent())
                .status(announcement.getStatus())
                .isPinned(announcement.getIsPinned())
                .publishTime(announcement.getCreatedAt())
                .build();
    }
}
