package com.kenakata.cms.repository;

import com.kenakata.cms.entity.SiteSetting;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface SiteSettingRepository extends JpaRepository<SiteSetting, Long> {
    Optional<SiteSetting> findBySettingKey(String settingKey);
    List<SiteSetting> findByIsPublicTrueOrderBySettingGroupAscSettingKeyAsc();
    List<SiteSetting> findAllByOrderBySettingGroupAscSettingKeyAsc();
}
