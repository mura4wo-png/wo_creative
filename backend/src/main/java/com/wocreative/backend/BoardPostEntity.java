package com.wocreative.backend;

import jakarta.persistence.*;
import java.time.OffsetDateTime;

@Entity
@Table(name = "board_posts", schema = "public")
public class BoardPostEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "post_number", nullable = false)
    private int postNumber;

    @Column(name = "author", nullable = false)
    private String author;

    @Column(name = "content", nullable = false, columnDefinition = "text")
    private String content;

    @Column(name = "posted_at", nullable = false)
    private String postedAt;

    @Column(name = "created_at", insertable = false, updatable = false)
    private OffsetDateTime createdAt;

    public BoardPostEntity() {}

    public BoardPostEntity(int postNumber, String author, String content, String postedAt) {
        this.postNumber = postNumber;
        this.author = author;
        this.content = content;
        this.postedAt = postedAt;
    }

    public Long getId() { return id; }
    public int getPostNumber() { return postNumber; }
    public String getAuthor() { return author; }
    public String getContent() { return content; }
    public String getPostedAt() { return postedAt; }
}