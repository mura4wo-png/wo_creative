package com.wocreative.backend;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface BoardPostRepository extends JpaRepository<BoardPostEntity, Long> {

    List<BoardPostEntity> findAllByOrderByPostNumberAsc();

    @Query("SELECT COALESCE(MAX(b.postNumber), 0) FROM BoardPostEntity b")
    int findMaxPostNumber();
}