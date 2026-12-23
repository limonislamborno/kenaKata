package com.kenakata.cms.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;

@Entity
@Table(name = "E_T_NEWSLETTER_SUBSCRIBERS")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class NewsletterSubscriber {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "E_S_NEWSLETTER_SUBS_GEN")
    @SequenceGenerator(name = "E_S_NEWSLETTER_SUBS_GEN", sequenceName = "E_S_NEWSLETTER_SUBS", allocationSize = 1)
    @Column(name = "ID")
    private Long id;

    @Column(name = "EMAIL", nullable = false, unique = true, length = 180)
    private String email;

    @Column(name = "IS_ACTIVE", nullable = false)
    @Builder.Default
    private Boolean isActive = true;

    @Column(name = "SUBSCRIBED_AT", nullable = false, updatable = false)
    private Instant subscribedAt;

    @PrePersist
    void onCreate() {
        if (subscribedAt == null) subscribedAt = Instant.now();
    }
}
