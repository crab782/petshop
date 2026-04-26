package com.petshop.entity.oa;

import com.baomidou.mybatisplus.annotation.IdType;
import com.baomidou.mybatisplus.annotation.TableId;
import com.baomidou.mybatisplus.annotation.TableName;
import com.petshop.enums.BookStatus;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * 图书资料室实体
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
@TableName("oa_library")
@Schema(description = "图书资料室")
public class OaLibrary {

    /**
     * 主键 ID
     */
    @TableId(type = IdType.AUTO)
    @Schema(description = "主键 ID")
    private Integer id;

    /**
     * 图书编号
     */
    @Schema(description = "图书编号")
    private String bookNo;

    /**
     * ISBN
     */
    @Schema(description = "ISBN")
    private String isbn;

    /**
     * 图书名称
     */
    @Schema(description = "图书名称")
    private String bookName;

    /**
     * 作者
     */
    @Schema(description = "作者")
    private String author;

    /**
     * 出版社
     */
    @Schema(description = "出版社")
    private String publisher;

    /**
     * 出版日期
     */
    @Schema(description = "出版日期")
    private LocalDateTime publishDate;

    /**
     * 版次
     */
    @Schema(description = "版次")
    private String edition;

    /**
     * 图书分类
     */
    @Schema(description = "图书分类")
    private String category;

    /**
     * 关键词
     */
    @Schema(description = "关键词")
    private String keywords;

    /**
     * 图书简介
     */
    @Schema(description = "图书简介")
    private String summary;

    /**
     * 图书封面 URL
     */
    @Schema(description = "图书封面 URL")
    private String coverUrl;

    /**
     * 总数量
     */
    @Schema(description = "总数量")
    private Integer totalQuantity;

    /**
     * 在馆数量
     */
    @Schema(description = "在馆数量")
    private Integer availableQuantity;

    /**
     * 借出数量
     */
    @Schema(description = "借出数量")
    private Integer borrowedQuantity;

    /**
     * 图书状态
     */
    @Schema(description = "图书状态")
    private BookStatus status;

    /**
     * 存放位置
     */
    @Schema(description = "存放位置")
    private String location;

    /**
     * 书架号
     */
    @Schema(description = "书架号")
    private String shelfNo;

    /**
     * 图书价格
     */
    @Schema(description = "图书价格")
    private java.math.BigDecimal price;

    /**
     * 入库日期
     */
    @Schema(description = "入库日期")
    private LocalDateTime entryDate;

    /**
     * 管理员 ID
     */
    @Schema(description = "管理员 ID")
    private Integer managerId;

    /**
     * 管理员姓名
     */
    @Schema(description = "管理员姓名")
    private String managerName;

    /**
     * 借阅人 ID
     */
    @Schema(description = "借阅人 ID")
    private Integer borrowerId;

    /**
     * 借阅人姓名
     */
    @Schema(description = "借阅人姓名")
    private String borrowerName;

    /**
     * 借阅人部门
     */
    @Schema(description = "借阅人部门")
    private String borrowerDepartment;

    /**
     * 借阅日期
     */
    @Schema(description = "借阅日期")
    private LocalDateTime borrowDate;

    /**
     * 应还日期
     */
    @Schema(description = "应还日期")
    private LocalDateTime dueDate;

    /**
     * 实际归还日期
     */
    @Schema(description = "实际归还日期")
    private LocalDateTime returnDate;

    /**
     * 续借次数
     */
    @Schema(description = "续借次数")
    private Integer renewCount;

    /**
     * 最大续借次数
     */
    @Schema(description = "最大续借次数")
    private Integer maxRenewCount;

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
