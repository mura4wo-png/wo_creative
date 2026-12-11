package com.wocreative.backend;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Locale;

@RestController
@RequestMapping("/api/board")
@CrossOrigin(origins = "http://localhost:5173")
public class BoardController {

    public record BoardPost(
        int number,
        String author,
        String content,
        String postedAt
    ) {}

    public record CreateBoardPostRequest(
        String author,
        String content
    ) {}

    private static final DateTimeFormatter FORMATTER =
        DateTimeFormatter.ofPattern("yyyy/MM/dd(E) HH:mm:ss", Locale.JAPANESE);

    private final BoardPostRepository repository;

    public BoardController(BoardPostRepository repository) {
        this.repository = repository;
    }

    @GetMapping
    public List<BoardPost> getPosts() {
        return repository.findAllByOrderByPostNumberAsc()
            .stream()
            .map(e -> new BoardPost(
                e.getPostNumber(),
                e.getAuthor(),
                e.getContent(),
                e.getPostedAt()
            ))
            .toList();
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public BoardPost createPost(@RequestBody CreateBoardPostRequest request) {
        if (request == null || request.content() == null || request.content().isBlank()) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "本文は必須です");
        }

        String author = (request.author() == null || request.author().isBlank())
            ? "名無しさん"
            : request.author().trim();

        int nextNumber = repository.findMaxPostNumber() + 1;
        String postedAt = LocalDateTime.now().format(FORMATTER);

        BoardPostEntity saved = repository.save(
            new BoardPostEntity(nextNumber, author, request.content().trim(), postedAt)
        );

        return new BoardPost(
            saved.getPostNumber(),
            saved.getAuthor(),
            saved.getContent(),
            saved.getPostedAt()
        );
    }
}