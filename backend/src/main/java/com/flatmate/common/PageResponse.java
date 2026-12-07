package com.flatmate.common;

import org.springframework.data.domain.Page;

import java.util.List;
import java.util.function.Function;

public record PageResponse<T>(List<T> content, int page, int size, long totalElements, int totalPages) {

    private static final int MAX_PAGE_SIZE = 50;

    public <R> PageResponse<R> map(Function<T, R> mapper) {
        return new PageResponse<>(content.stream().map(mapper).toList(), page, size, totalElements, totalPages);
    }

    public static <T> PageResponse<T> of(Page<T> page) {
        return new PageResponse<>(page.getContent(), page.getNumber(), page.getSize(),
                page.getTotalElements(), page.getTotalPages());
    }

    /** Pages an already ranked in-memory list (used when ordering depends on a computed score). */
    public static <T> PageResponse<T> slice(List<T> all, int page, int size) {
        int safeSize = Math.max(1, Math.min(size, MAX_PAGE_SIZE));
        int safePage = Math.max(0, page);
        long total = all.size();
        int from = (int) Math.min((long) safePage * safeSize, total);
        int to = (int) Math.min((long) from + safeSize, total);
        int totalPages = (int) Math.ceil(total / (double) safeSize);
        return new PageResponse<>(List.copyOf(all.subList(from, to)), safePage, safeSize, total, totalPages);
    }
}
