package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 通讯录实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_contact")
@Schema(description = "通讯录")
public class OaContact {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 用户 ID（商家用户 ID）
     */
    @Schema(description = "用户 ID")
    private Integer userId;

    /**
     * 姓名
     */
    @Schema(description = "姓名")
    private String name;

    /**
     * 性别（0-未知，1-男，2-女）
     */
    @Schema(description = "性别")
    private Integer gender;

    /**
     * 头像
     */
    @Schema(description = "头像")
    private String avatar;

    /**
     * 部门 ID
     */
    @Schema(description = "部门 ID")
    private Integer departmentId;

    /**
     * 部门名称
     */
    @Schema(description = "部门名称")
    private String departmentName;

    /**
     * 职位
     */
    @Schema(description = "职位")
    private String position;

    /**
     * 工号
     */
    @Schema(description = "工号")
    private String employeeNo;

    /**
     * 手机号
     */
    @Schema(description = "手机号")
    private String phone;

    /**
     * 分机号
     */
    @Schema(description = "分机号")
    private String extension;

    /**
     * 邮箱
     */
    @Schema(description = "邮箱")
    private String email;

    /**
     * 企业微信 ID
     */
    @Schema(description = "企业微信 ID")
    private String wechatWorkId;

    /**
     * 钉钉 ID
     */
    @Schema(description = "钉钉 ID")
    private String dingtalkId;

    /**
     * 办公地点
     */
    @Schema(description = "办公地点")
    private String officeLocation;

    /**
     * 直属上级 ID
     */
    @Schema(description = "直属上级 ID")
    private Integer supervisorId;

    /**
     * 直属上级姓名
     */
    @Schema(description = "直属上级姓名")
    private String supervisorName;

    /**
     * 入职日期
     */
    @Schema(description = "入职日期")
    private LocalDateTime joinDate;

    /**
     * 离职日期
     */
    @Schema(description = "离职日期")
    private LocalDateTime leaveDate;

    /**
     * 状态（0-在职，1-离职，2-实习，3-试用）
     */
    @Schema(description = "状态")
    private Integer status;

    /**
     * 排序
     */
    @Schema(description = "排序")
    private Integer sort;

    /**
     * 是否公开（0-否，1-是）
     */
    @Schema(description = "是否公开")
    private Integer isPublic;

    /**
     * 备注
     */
    @Schema(description = "备注")
    private String remark;

    /**
     * 创建时间
     */
    @Schema(description = "创建时间")
    private LocalDateTime createdAt;

    /**
     * 更新时间
     */
    @Schema(description = "更新时间")
    private LocalDateTime updatedAt;
}
