package com.kenakata.security.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "E_T_USER_ADDRESSES")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class UserAddress {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_USER_ADDRESSES_GEN")
    @SequenceGenerator(name = "E_S_USER_ADDRESSES_GEN", sequenceName = "E_S_USER_ADDRESSES", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "USER_ID", nullable = false)
    private Long userId;

    @Column(name = "LABEL", nullable = false, length = 60)
    @Builder.Default
    private String label = "Home";

    @Column(name = "RECIPIENT_NAME", nullable = false, length = 150)
    private String recipientName;

    @Column(name = "PHONE", nullable = false, length = 40)
    private String phone;

    @Column(name = "ADDRESS_LINE1", nullable = false, length = 255)
    private String addressLine1;

    @Column(name = "ADDRESS_LINE2", length = 255)
    private String addressLine2;

    @Column(name = "CITY", nullable = false, length = 100)
    private String city;

    @Column(name = "STATE_DIVISION", length = 100)
    private String stateDivision;

    @Column(name = "POSTAL_CODE", length = 30)
    private String postalCode;

    @Column(name = "COUNTRY", nullable = false, length = 100)
    @Builder.Default
    private String country = "Bangladesh";

    @Column(name = "IS_DEFAULT", nullable = false)
    @Builder.Default
    private Boolean isDefault = false;
}
