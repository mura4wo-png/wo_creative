package com.wocreative.backend;

import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "http://localhost:5173")
public class PostController {

    public record PostResponse(
        int id,
        String title,
        String category,
        String character,
        List<String> tags,
        String date,
        String summary,
        String detail,
        String imageColor
    ) {}

    @GetMapping
    public List<PostResponse> getPosts() {
        return List.of(
            new PostResponse(
                1,
                "Spring Boot から返ってきたテスト投稿",
                "illustration",
                "アオイ",
                List.of("テスト", "API"),
                "2026-12-05",
                "バックエンド連携の確認用データです。",
                "React 側から fetch('http://localhost:8080/api/posts') で取得できます。",
                "#dbeafe"
            )
        );
    }
}