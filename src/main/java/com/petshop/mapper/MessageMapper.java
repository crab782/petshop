package com.petshop.mapper;

import com.baomidou.mybatisplus.core.mapper.BaseMapper;
import com.petshop.entity.Message;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;
import org.apache.ibatis.annotations.Select;
import org.apache.ibatis.annotations.Update;

import java.util.List;

@Mapper
public interface MessageMapper extends BaseMapper<Message> {

    @Select("SELECT * FROM message WHERE user_id = #{userId} ORDER BY created_at DESC")
    List<Message> findByUserId(@Param("userId") Long userId);

    @Select("SELECT * FROM message WHERE user_id = #{userId} AND is_read = false ORDER BY created_at DESC")
    List<Message> findUnreadByUserId(@Param("userId") Long userId);

    @Select("SELECT COUNT(*) FROM message WHERE user_id = #{userId} AND is_read = false")
    int countUnreadByUserId(@Param("userId") Long userId);

    @Update("UPDATE message SET is_read = true WHERE user_id = #{userId}")
    int markAllAsReadByUserId(@Param("userId") Long userId);

    @Update("<script>" +
            "UPDATE message SET is_read = true WHERE id IN " +
            "<foreach collection='ids' item='id' open='(' separator=',' close=')'>" +
            "#{id}" +
            "</foreach>" +
            " AND user_id = #{userId}" +
            "</script>")
    int markAsReadByIds(@Param("ids") List<Long> ids, @Param("userId") Long userId);

    @Update("<script>" +
            "UPDATE message SET is_deleted = true WHERE id IN " +
            "<foreach collection='ids' item='id' open='(' separator=',' close=')'>" +
            "#{id}" +
            "</foreach>" +
            " AND user_id = #{userId}" +
            "</script>")
    int deleteByIds(@Param("ids") List<Long> ids, @Param("userId") Long userId);

    @Select("SELECT * FROM message WHERE user_id = #{userId} AND type = #{type} ORDER BY created_at DESC")
    List<Message> findByUserIdAndType(@Param("userId") Long userId, @Param("type") String type);

    @Select("<script>" +
            "SELECT * FROM message WHERE user_id = #{userId} " +
            "<if test='type != null and type != \"\"'> AND type = #{type}</if>" +
            "<if test='isRead != null'> AND is_read = #{isRead}</if>" +
            "<if test='priority != null'> AND priority = #{priority}</if>" +
            " ORDER BY created_at DESC LIMIT #{offset}, #{limit}" +
            "</script>")
    List<Message> findByConditions(@Param("userId") Long userId, 
                                    @Param("type") String type, 
                                    @Param("isRead") Boolean isRead,
                                    @Param("priority") Integer priority,
                                    @Param("offset") int offset,
                                    @Param("limit") int limit);

    @Select("SELECT COUNT(*) FROM message WHERE user_id = #{userId} AND status = #{status}")
    int countByUserIdAndStatus(@Param("userId") Long userId, @Param("status") String status);
}
