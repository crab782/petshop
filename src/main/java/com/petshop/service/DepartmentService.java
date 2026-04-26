package com.petshop.service;

import com.petshop.entity.Department;

import java.util.List;

public interface DepartmentService {

    Department create(Department department);

    Department update(Department department);

    Department findById(Integer id);

    Department findByIdWithPetType(Integer id);

    List<Department> findAll();

    List<Department> findActive();

    List<Department> findByPetTypeId(Integer petTypeId);

    void delete(Integer id);

    Department toggleStatus(Integer id);

    void batchDelete(List<Integer> ids);

    int batchEnable(List<Integer> ids);

    int batchDisable(List<Integer> ids);

    Department enable(Integer id);

    Department disable(Integer id);

    long countByPetTypeId(Integer petTypeId);

    long countByStatus(String status);

    List<Department> findByStatus(String status);
}
