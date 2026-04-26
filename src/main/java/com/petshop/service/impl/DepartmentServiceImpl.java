package com.petshop.service.impl;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.petshop.entity.Department;
import com.petshop.entity.PetType;
import com.petshop.mapper.DepartmentMapper;
import com.petshop.mapper.PetTypeMapper;
import com.petshop.service.DepartmentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class DepartmentServiceImpl implements DepartmentService {

    @Autowired
    private DepartmentMapper departmentMapper;

    @Autowired
    private PetTypeMapper petTypeMapper;

    @Override
    @Transactional
    public Department create(Department department) {
        Department existing = departmentMapper.selectOne(new LambdaQueryWrapper<Department>()
                .eq(Department::getName, department.getName()));
        if (existing != null) {
            throw new RuntimeException("科室名称已存在");
        }
        if (department.getPetTypeId() != null) {
            PetType petType = petTypeMapper.selectById(department.getPetTypeId());
            if (petType == null) {
                throw new RuntimeException("宠物类型不存在");
            }
        }
        department.setCreatedAt(LocalDateTime.now());
        department.setUpdatedAt(LocalDateTime.now());
        if (department.getStatus() == null) {
            department.setStatus("active");
        }
        departmentMapper.insert(department);
        return department;
    }

    @Override
    @Transactional
    public Department update(Department department) {
        Department existingDepartment = departmentMapper.selectById(department.getId());
        if (existingDepartment == null) {
            throw new RuntimeException("科室不存在");
        }
        
        if (!existingDepartment.getName().equals(department.getName())) {
            Department duplicate = departmentMapper.selectOne(new LambdaQueryWrapper<Department>()
                    .eq(Department::getName, department.getName()));
            if (duplicate != null) {
                throw new RuntimeException("科室名称已存在");
            }
        }
        
        if (department.getPetTypeId() != null) {
            PetType petType = petTypeMapper.selectById(department.getPetTypeId());
            if (petType == null) {
                throw new RuntimeException("宠物类型不存在");
            }
        }
        
        existingDepartment.setName(department.getName());
        existingDepartment.setPetTypeId(department.getPetTypeId());
        existingDepartment.setDescription(department.getDescription());
        existingDepartment.setIcon(department.getIcon());
        existingDepartment.setUpdatedAt(LocalDateTime.now());
        
        departmentMapper.updateById(existingDepartment);
        
        PetType petType = petTypeMapper.selectById(existingDepartment.getPetTypeId());
        existingDepartment.setPetType(petType);
        return existingDepartment;
    }

    @Override
    public Department findById(Integer id) {
        return departmentMapper.selectById(id);
    }

    @Override
    public Department findByIdWithPetType(Integer id) {
        Department department = departmentMapper.selectById(id);
        if (department != null && department.getPetTypeId() != null) {
            PetType petType = petTypeMapper.selectById(department.getPetTypeId());
            department.setPetType(petType);
        }
        return department;
    }

    @Override
    public List<Department> findAll() {
        List<Department> departments = departmentMapper.selectList(null);
        for (Department dept : departments) {
            if (dept.getPetTypeId() != null) {
                PetType petType = petTypeMapper.selectById(dept.getPetTypeId());
                dept.setPetType(petType);
            }
        }
        return departments;
    }

    @Override
    public List<Department> findActive() {
        List<Department> departments = departmentMapper.selectAllActive();
        for (Department dept : departments) {
            if (dept.getPetTypeId() != null) {
                PetType petType = petTypeMapper.selectById(dept.getPetTypeId());
                dept.setPetType(petType);
            }
        }
        return departments;
    }

    @Override
    public List<Department> findByPetTypeId(Integer petTypeId) {
        List<Department> departments = departmentMapper.selectByPetTypeId(petTypeId);
        for (Department dept : departments) {
            if (dept.getPetTypeId() != null) {
                PetType petType = petTypeMapper.selectById(dept.getPetTypeId());
                dept.setPetType(petType);
            }
        }
        return departments;
    }

    @Override
    @Transactional
    public void delete(Integer id) {
        Department department = departmentMapper.selectById(id);
        if (department == null) {
            throw new RuntimeException("科室不存在");
        }
        departmentMapper.deleteById(id);
    }

    @Override
    @Transactional
    public Department toggleStatus(Integer id) {
        Department department = departmentMapper.selectById(id);
        if (department == null) {
            throw new RuntimeException("科室不存在");
        }
        String newStatus = "active".equals(department.getStatus()) ? "inactive" : "active";
        department.setStatus(newStatus);
        department.setUpdatedAt(LocalDateTime.now());
        departmentMapper.updateById(department);
        return department;
    }

    @Override
    @Transactional
    public void batchDelete(List<Integer> ids) {
        for (Integer id : ids) {
            Department department = departmentMapper.selectById(id);
            if (department == null) {
                throw new RuntimeException("科室 ID " + id + " 不存在");
            }
        }
        for (Integer id : ids) {
            departmentMapper.deleteById(id);
        }
    }

    @Override
    @Transactional
    public int batchEnable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            Department department = departmentMapper.selectById(id);
            if (department != null) {
                department.setStatus("active");
                department.setUpdatedAt(LocalDateTime.now());
                departmentMapper.updateById(department);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public int batchDisable(List<Integer> ids) {
        int count = 0;
        for (Integer id : ids) {
            Department department = departmentMapper.selectById(id);
            if (department != null) {
                department.setStatus("inactive");
                department.setUpdatedAt(LocalDateTime.now());
                departmentMapper.updateById(department);
                count++;
            }
        }
        return count;
    }

    @Override
    @Transactional
    public Department enable(Integer id) {
        Department department = departmentMapper.selectById(id);
        if (department != null) {
            department.setStatus("active");
            department.setUpdatedAt(LocalDateTime.now());
            departmentMapper.updateById(department);
        }
        return department;
    }

    @Override
    @Transactional
    public Department disable(Integer id) {
        Department department = departmentMapper.selectById(id);
        if (department != null) {
            department.setStatus("inactive");
            department.setUpdatedAt(LocalDateTime.now());
            departmentMapper.updateById(department);
        }
        return department;
    }

    @Override
    public long countByPetTypeId(Integer petTypeId) {
        return departmentMapper.selectCount(new LambdaQueryWrapper<Department>()
                .eq(Department::getPetTypeId, petTypeId));
    }

    @Override
    public long countByStatus(String status) {
        return departmentMapper.selectCount(new LambdaQueryWrapper<Department>()
                .eq(Department::getStatus, status));
    }

    @Override
    public List<Department> findByStatus(String status) {
        List<Department> departments = departmentMapper.selectList(new LambdaQueryWrapper<Department>()
                .eq(Department::getStatus, status));
        for (Department dept : departments) {
            if (dept.getPetTypeId() != null) {
                PetType petType = petTypeMapper.selectById(dept.getPetTypeId());
                dept.setPetType(petType);
            }
        }
        return departments;
    }
}
