package com.petshop.mapper.his;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.his.HisExaminationItem;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * HIS 检查项目 Mapper 接口
 */
@Mapper
public interface HisExaminationItemMapper extends BaseMapper<HisExaminationItem> {

    /**
     * 根据项目编码查询检查项目
     */
    HisExaminationItem selectByItemCode(@Param("itemCode") String itemCode);

    /**
     * 根据商家 ID 查询启用的检查项目列表
     */
    List<HisExaminationItem> selectEnabledByMerchantId(@Param("merchantId") Long merchantId);

    /**
     * 根据类别查询检查项目
     */
    List<HisExaminationItem> selectByCategory(
        @Param("merchantId") Long merchantId,
        @Param("category") String category
    );

    /**
     * 搜索检查项目（支持多条件）
     */
    List<HisExaminationItem> searchExaminationItems(
        @Param("merchantId") Long merchantId,
        @Param("itemName") String itemName,
        @Param("itemCategory") String itemCategory,
        @Param("status") String status
    );

    /**
     * 统计各类别检查项目数量
     */
    int countByCategory(
        @Param("merchantId") Long merchantId,
        @Param("itemCategory") String itemCategory
    );

    /**
     * 查询需要预约的检查项目
     */
    List<HisExaminationItem> selectRequiresAppointment(@Param("merchantId") Long merchantId);

    /**
     * 批量更新检查项目状态
     */
    int batchUpdateStatus(
        @Param("ids") List<Long> ids,
        @Param("status") String status
    );

    /**
     * 获取检查项目最大排序号
     */
    Integer getMaxSortOrder(@Param("merchantId") Long merchantId);
}
