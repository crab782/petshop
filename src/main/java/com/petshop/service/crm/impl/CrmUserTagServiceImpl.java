package com.petshop.service.crm.impl;

import com.petshop.service.crm.CrmUserTagService;
import com.petshop.entity.crm.CrmUserTag;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class CrmUserTagServiceImpl implements CrmUserTagService {

    @Override
    public List<CrmUserTag> getTagsByUserId(Integer userId) {
        return List.of();
    }

    @Override
    public List<CrmUserTag> getTagsByUserIdAndType(Integer userId, String tagType) {
        return List.of();
    }

    @Override
    public CrmUserTag createTag(CrmUserTag tag) {
        return null;
    }

    @Override
    public CrmUserTag updateTag(CrmUserTag tag) {
        return null;
    }

    @Override
    public void deleteTag(Integer tagId) {
        // TODO
    }

    @Override
    public void deleteTagsByUserId(Integer userId) {
        // TODO
    }

    @Override
    public void batchDeleteTags(List<Integer> tagIds) {
        // TODO
    }

    @Override
    public List<CrmUserTag> getTagsByTagName(String tagName) {
        return List.of();
    }

    @Override
    public List<CrmUserTag> getTagsByTagType(String tagType) {
        return List.of();
    }

}