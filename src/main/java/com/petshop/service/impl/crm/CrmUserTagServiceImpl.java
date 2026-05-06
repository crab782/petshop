package com.petshop.service.impl.crm;

import com.petshop.entity.crm.CrmUserTag;
import com.petshop.service.impl.crm.CrmUserTagServiceImpl;


import com.petshop.service.crm.CrmUserTagService;


import org.springframework.stereotype.Service;
import java.util.List;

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
        // TODO: implement
    }

    @Override
    public void deleteTagsByUserId(Integer userId) {
        // TODO: implement
    }

    @Override
    public void batchDeleteTags(List<Integer> tagIds) {
        // TODO: implement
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
