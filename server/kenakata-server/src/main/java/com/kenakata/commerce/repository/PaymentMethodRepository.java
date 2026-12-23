package com.kenakata.commerce.repository;

import com.kenakata.commerce.entity.PaymentMethod;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface PaymentMethodRepository extends JpaRepository<PaymentMethod, Long> {
    List<PaymentMethod> findByIsActiveTrueOrderBySortOrderAscIdAsc();
    List<PaymentMethod> findAllByOrderBySortOrderAscIdAsc();
    Optional<PaymentMethod> findByCode(String code);
}
