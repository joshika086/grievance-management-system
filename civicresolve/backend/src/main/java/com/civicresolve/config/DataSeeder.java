package com.civicresolve.config;

import com.civicresolve.entity.Department;
import com.civicresolve.entity.Role;
import com.civicresolve.entity.User;
import com.civicresolve.repository.DepartmentRepository;
import com.civicresolve.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final DepartmentRepository departmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.name}")
    private String adminName;

    @Value("${app.admin.email}")
    private String adminEmail;

    @Value("${app.admin.mobile}")
    private String adminMobile;

    @Value("${app.admin.password}")
    private String adminPassword;

    public DataSeeder(
            DepartmentRepository departmentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder
    ) {
        this.departmentRepository = departmentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedDepartments();
        seedAdminAccount();
    }

    private void seedDepartments() {
        List<DepartmentSpec> defaults = List.of(
                new DepartmentSpec(
                        "Water Supply Department",
                        "WATER",
                        "Handles water leakage, low water pressure, pipeline bursts, and drinking water supply issues.",
                        "water@civicresolve.gov"
                ),
                new DepartmentSpec(
                        "Electricity Department",
                        "ELECTRICITY",
                        "Handles power outages, street light failures, damaged cables, and transformer issues.",
                        "electricity@civicresolve.gov"
                ),
                new DepartmentSpec(
                        "Roads Department",
                        "ROADS",
                        "Handles potholes, damaged roads, broken footpaths, and road safety markings.",
                        "roads@civicresolve.gov"
                ),
                new DepartmentSpec(
                        "Sanitation Department",
                        "SANITATION",
                        "Handles street cleanliness, public toilet maintenance, and hygiene complaints.",
                        "sanitation@civicresolve.gov"
                ),
                new DepartmentSpec(
                        "Waste Management Department",
                        "WASTE",
                        "Handles uncollected garbage, overflowing bins, illegal dumping, and recycling.",
                        "waste@civicresolve.gov"
                ),
                new DepartmentSpec(
                        "Drainage Department",
                        "DRAINAGE",
                        "Handles blocked drains, sewage overflow, waterlogging, and stormwater drain repair.",
                        "drainage@civicresolve.gov"
                ),
                new DepartmentSpec(
                        "Public Transportation Department",
                        "TRANSPORT",
                        "Handles bus stop conditions, route delays, public transit safety, and shelter repairs.",
                        "transport@civicresolve.gov"
                )
        );

        for (DepartmentSpec spec : defaults) {
            if (!departmentRepository.existsByCodeIgnoreCase(spec.code())) {
                Department dept = new Department();
                dept.setName(spec.name());
                dept.setCode(spec.code());
                dept.setDescription(spec.description());
                dept.setContactEmail(spec.email());
                dept.setActive(true);
                departmentRepository.save(dept);
            }
        }
    }

    private void seedAdminAccount() {
        if (!userRepository.existsByEmailIgnoreCase(adminEmail)) {
            User admin = new User();
            admin.setFullName(adminName);
            admin.setEmail(adminEmail.toLowerCase());
            admin.setMobileNumber(adminMobile);
            admin.setPassword(passwordEncoder.encode(adminPassword));
            admin.setRole(Role.ADMIN);
            userRepository.save(admin);
        }
    }

    private record DepartmentSpec(String name, String code, String description, String email) {}
}
