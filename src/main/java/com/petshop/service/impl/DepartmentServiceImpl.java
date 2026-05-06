package com.petshop.service.impl;

import com.petshop.entity.Department;
import com.petshop.service.impl.DepartmentServiceImpl;


import com.petshop.service.DepartmentService;


import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    @Override
    public Department create(Department department) {
        return null;
    }

    @Override
    public Department update(Department department) {
        return null;
    }

    @Override
    public Department findById(Integer id) {
        return null;
    }

    @Override
    public Department findByIdWithPetType(Integer id) {
        return null;
    }

    @Override
    public List<Department> findAll() {
        return List.of();
    }

    @Override
    public List<Department> findActive() {
        return List.of();
    }

    @Override
    public List<Department> findByPetTypeId(Integer petTypeId) {
        return List.of();
    }

    @Override
    public void delete(Integer id) {
        // TODO: implement
    }

    @Override
    public Department toggleStatus(Integer id) {
        return null;
    }

    @Override
    public void batchDelete(List<Integer> ids) {
        // TODO: implement
    }

    @Override
    public int batchEnable(List<Integer> ids) {
        return 0;
    }

    @Override
    public int batchDisable(List<Integer> ids) {
        return 0;
    }

    @Override
    public Department enable(Integer id) {
        return null;
    }

    @Override
    public Department disable(Integer id) {
        return null;
    }

    @Override
    public long countByPetTypeId(Integer petTypeId) {
        return 0;
    }

    @Override
    public long countByStatus(String status) {
        return 0;
    }

    @Override
    public List<Department> findByStatus(String status) {
        return List.of();
    }
}
