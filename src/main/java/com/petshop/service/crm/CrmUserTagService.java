package com.petshop.service.crm;

import com.petshop.entity.crm.CrmUserTag;

import java.util.List;

public interface CrmUserTagService {

    List<CrmUserTag> getTagsByUserId(Integer userId);

    List<CrmUserTag> getTagsByUserIdAndType(Integer userId, String tagType);

    CrmUserTag createTag(CrmUserTag tag);

    CrmUserTag updateTag(CrmUserTag tag);

    void deleteTag(Integer tagId);

    void deleteTagsByUserId(Integer userId);

    void batchDeleteTags(List<Integer> tagIds);

    List<CrmUserTag> getTagsByTagName(String tagName);

    List<CrmUserTag> getTagsByTagType(String tagType);
}
