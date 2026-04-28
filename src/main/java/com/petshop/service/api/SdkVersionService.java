package com.petshop.service.api;

import com.baomidou.mybatisplus.extension.service.IService;
import com.petshop.dto.api.SdkVersionDTO;
import com.petshop.entity.api.SdkVersion;

import java.util.List;

/**
 * SDK 版本服务接口
 */
public interface SdkVersionService extends IService<SdkVersion> {

    /**
     * 发布 SDK 版本
     *
     * @param sdkName SDK 名称
     * @param version 版本号
     * @param language 编程语言
     * @param downloadUrl 下载地址
     * @param docUrl 文档地址
     * @param changelog 更新日志
     * @return SDK 版本 DTO
     */
    SdkVersionDTO publishVersion(String sdkName, String version, String language,
                                  String downloadUrl, String docUrl, String changelog);

    /**
     * 根据 ID 获取版本
     *
     * @param versionId 版本 ID
     * @return SDK 版本 DTO
     */
    SdkVersionDTO getVersionById(Integer versionId);

    /**
     * 获取最新版本
     *
     * @param language 编程语言
     * @return SDK 版本 DTO
     */
    SdkVersionDTO getLatestVersion(String language);

    /**
     * 根据语言获取所有版本
     *
     * @param language 编程语言
     * @return SDK 版本列表
     */
    List<SdkVersionDTO> getVersionsByLanguage(String language);

    /**
     * 增加下载次数
     *
     * @param versionId 版本 ID
     * @return 操作是否成功
     */
    boolean incrementDownloadCount(Integer versionId);

    /**
     * 标记为最新版本
     *
     * @param language 编程语言
     * @param versionId 版本 ID
     * @return 操作是否成功
     */
    boolean markAsLatest(String language, Integer versionId);

    /**
     * 弃用版本
     *
     * @param versionId 版本 ID
     * @return 操作是否成功
     */
    boolean deprecateVersion(Integer versionId);
}
