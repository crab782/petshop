package com.petshop.service.crm.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.crm.CrmUserTag;
import com.petshop.mapper.crm.CrmUserTagMapper;
import com.petshop.service.crm.CrmUserTagService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class CrmUserTagServiceImpl implements CrmUserTagService {

    @Autowired
    private CrmUserTagMapper crmUserTagMapper;

    @Override
    public List<CrmUserTag> getTagsByUserId(Integer userId) {
        return crmUserTagMapper.selectByUserId(userId);
    }

    @Override
    public List<CrmUserTag> getTagsByUserIdAndType(Integer userId, String tagType) {
        return crmUserTagMapper.selectByUserIdAndTagType(userId, tagType);
    }

    @Override
    public CrmUserTag createTag(CrmUserTag tag) {
        tag.setCreatedAt(LocalDateTime.now());
        tag.setUpdatedAt(LocalDateTime.now());
        crmUserTagMapper.insert(tag);
        return tag;
    }

    @Override
    public CrmUserTag updateTag(CrmUserTag tag) {
        tag.setUpdatedAt(LocalDateTime.now());
        crmUserTagMapper.updateById(tag);
        return tag;
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteTag(Integer tagId) {
        crmUserTagMapper.deleteById(tagId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void deleteTagsByUserId(Integer userId) {
        crmUserTagMapper.deleteByUserId(userId);
    }

    @Override
    @Transactional(rollbackFor = Exception.class)
    public void batchDeleteTags(List<Integer> tagIds) {
        for (Integer tagId : tagIds) {
            crmUserTagMapper.deleteById(tagId);
        }
    }

    @Override
    public List<CrmUserTag> getTagsByTagName(String tagName) {
        LambdaQueryWrapper<CrmUserTag> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmUserTag::getTagName, tagName);
        return crmUserTagMapper.selectList(wrapper);
    }

    @Override
    public List<CrmUserTag> getTagsByTagType(String tagType) {
        LambdaQueryWrapper<CrmUserTag> wrapper = new LambdaQueryWrapper<>();
        wrapper.eq(CrmUserTag::getTagType, tagType);
        return crmUserTagMapper.selectList(wrapper);
    }
}
