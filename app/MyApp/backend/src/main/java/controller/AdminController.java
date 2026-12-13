package com.phoneaccessories.backend.controller;

import com.phoneaccessories.backend.entity.Address;
import com.phoneaccessories.backend.entity.User;
import com.phoneaccessories.backend.repository.AddressRepository;
import com.phoneaccessories.backend.service.UserService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "*")
public class AdminController {

    @Autowired
    private UserService userService;

    @Autowired
    private AddressRepository addressRepository;

    private String str(Map<String, Object> body, String key) {
        if (body == null || body.get(key) == null) return null;
        return String.valueOf(body.get(key)).trim();
    }

    private String firstNonEmpty(Map<String, Object> body, String... keys) {
        for (String k : keys) {
            String val = str(body, k);
            if (val != null && !val.isEmpty()) return val;
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> nestedAddress(Map<String, Object> body) {
        if (body != null && body.get("address") instanceof Map) {
            return (Map<String, Object>) body.get("address");
        }
        return null;
    }

    private Map<String, Object> toCustomerView(User u) {
        List<Address> addrs = addressRepository.findByUserId(u.getId());
        Map<String, Object> m = new HashMap<>();
        m.put("id", u.getId());
        m.put("userId", u.getId());
        m.put("name", u.getName());
        m.put("shopName", u.getShopName());
        m.put("phone", u.getPhone());
        m.put("alternatePhone", u.getAlternatePhone());
        m.put("email", u.getEmail());
        m.put("gstNumber", u.getGstNumber());
        m.put("isApproved", u.getIsApproved());
        m.put("photoUrl", u.getPhotoUrl());
        m.put("address", addrs.isEmpty() ? null : addrs.get(0));
        return m;
    }

    @GetMapping("/customers")
    public ResponseEntity<?> listCustomers() {
        List> list = userService.getAllUsers().stream()
                .map(this::toCustomerView)
                .collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @GetMapping("/customers/{id}")
    public ResponseEntity<?> getCustomer(@PathVariable Long id) {
        Optional<User> opt = userService.getUserById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(404).body(Map.of("message", "Customer not found"));
        }
        return ResponseEntity.ok(toCustomerView(opt.get()));
    }

    @PostMapping("/customers")
    public ResponseEntity<?> createCustomer(@RequestBody Map<String, Object> body) {
        try {
            Map<String, Object> addrMap = nestedAddress(body);
            String name = str(body, "name");
            String shopName = str(body, "shopName");
            String phone = str(body, "phone");
            String alternatePhone = str(body, "alternatePhone");
            String email = str(body, "email");
            String gstNumber = str(body, "gstNumber");

            String line1 = firstNonEmpty(body, "line1", "addressLine");
            String line2 = firstNonEmpty(body, "line2");
            String city = firstNonEmpty(body, "city");
            String state = firstNonEmpty(body, "state");
            String pincode = firstNonEmpty(body, "pincode");

            if (addrMap != null) {
                if (line1 == null) line1 = str(addrMap, "line1");
                if (line2 == null) line2 = str(addrMap, "line2");
                if (city == null) city = str(addrMap, "city");
                if (state == null) state = str(addrMap, "state");
                if (pincode == null) pincode = str(addrMap, "pincode");
            }

            User saved = userService.createCustomer(
                    name, shopName, phone, alternatePhone, email, gstNumber,
                    line1, line2, city, state, pincode
            );
            Map<String, Object> res = new HashMap<>();
            res.put("message", "Customer created successfully");
            res.put("customer", toCustomerView(saved));
            return ResponseEntity.ok(res);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/customers/{id}")
    public ResponseEntity<?> updateCustomer(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        try {
            Map<String, Object> addrMap = nestedAddress(body);
            String name = str(body, "name");
            String shopName = str(body, "shopName");
            String phone = str(body, "phone");
            String alternatePhone = str(body, "alternatePhone");
            String email = str(body, "email");
            String gstNumber = str(body, "gstNumber");

            String line1 = firstNonEmpty(body, "line1", "addressLine");
            String line2 = firstNonEmpty(body, "line2");
            String city = firstNonEmpty(body, "city");
            String state = firstNonEmpty(body, "state");
            String pincode = firstNonEmpty(body, "pincode");

            if (addrMap != null) {
                if (line1 == null) line1 = str(addrMap, "line1");
                if (line2 == null) line2 = str(addrMap, "line2");
                if (city == null) city = str(addrMap, "city");
                if (state == null) state = str(addrMap, "state");
                if (pincode == null) pincode = str(addrMap, "pincode");
            }

            User updated = userService.updateCustomer(
                    id, name, shopName, phone, alternatePhone, email, gstNumber,
                    line1, line2, city, state, pincode
            );
            Map<String, Object> res = new HashMap<>();
            res.put("message", "Customer updated successfully");
            res.put("customer", toCustomerView(updated));
            return ResponseEntity.ok(res);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<?> deleteCustomer(@PathVariable Long id) {
        try {
            userService.deleteUser(id);
            return ResponseEntity.ok(Map.of("message", "Customer deleted successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }
}