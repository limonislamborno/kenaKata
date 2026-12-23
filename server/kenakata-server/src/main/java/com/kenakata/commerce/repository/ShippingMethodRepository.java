package com.kenakata.commerce.repository;

import com.kenakata.commerce.entity.ShippingMethod;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ShippingMethodRepository extends JpaRepository<ShippingMethod, Long> {
    List<ShippingMethod> findByIsActiveTrueOrderBySortOrderAscIdAsc();
    List<ShippingMethod> findAllByOrderBySortOrderAscIdAsc();
    Optional<ShippingMethod> findByCode(String code);
}
