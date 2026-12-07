package com.flatmate.admin;

import com.flatmate.auth.RefreshTokenRepository;
import com.flatmate.auth.Role;
import com.flatmate.auth.User;
import com.flatmate.auth.UserRepository;
import com.flatmate.auth.UserStatus;
import com.flatmate.chat.MessageRepository;
import com.flatmate.common.PageResponse;
import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.NotFoundException;
import com.flatmate.interest.InterestRepository;
import com.flatmate.interest.InterestStatus;
import com.flatmate.interest.Report;
import com.flatmate.interest.ReportRepository;
import com.flatmate.interest.ReportStatus;
import com.flatmate.profile.Profile;
import com.flatmate.profile.ProfileRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collection;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class AdminService {

    private static final int MAX_PAGE_SIZE = 100;

    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;
    private final InterestRepository interestRepository;
    private final MessageRepository messageRepository;
    private final ReportRepository reportRepository;
    private final RefreshTokenRepository refreshTokenRepository;

    @Transactional(readOnly = true)
    public AdminStatsResponse stats() {
        long active = userRepository.countByStatus(UserStatus.ACTIVE);
        long blocked = userRepository.countByStatus(UserStatus.BLOCKED);
        return new AdminStatsResponse(
                active + blocked, active, blocked,
                profileRepository.count(),
                interestRepository.countByStatus(InterestStatus.PENDING),
                interestRepository.countByStatus(InterestStatus.ACCEPTED),
                interestRepository.countByStatus(InterestStatus.REJECTED),
                messageRepository.count(),
                messageRepository.countByFlaggedTrue(),
                reportRepository.countByStatus(ReportStatus.OPEN));
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminReportResponse> reports(ReportStatus status, int page, int size) {
        Pageable pageable = pageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<Report> reports = status == null
                ? reportRepository.findAll(pageable)
                : reportRepository.findByStatus(status, pageable);

        Set<Long> userIds = new HashSet<>();
        reports.forEach(r -> {
            userIds.add(r.getReporterId());
            userIds.add(r.getReportedId());
        });
        Map<Long, User> users = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));
        Map<Long, String> names = namesByUserId(userIds);

        return PageResponse.of(reports).map(r -> new AdminReportResponse(
                r.getId(), person(users, names, r.getReporterId()), person(users, names, r.getReportedId()),
                r.getReason(), r.getDetails(), r.getStatus(), r.getCreatedAt()));
    }

    @Transactional
    public AdminReportResponse updateReport(Long reportId, ReportStatus status) {
        Report report = reportRepository.findById(reportId)
                .orElseThrow(() -> new NotFoundException("Report not found"));
        report.setStatus(status);
        Set<Long> userIds = Set.of(report.getReporterId(), report.getReportedId());
        Map<Long, User> users = userRepository.findAllById(userIds).stream()
                .collect(Collectors.toMap(User::getId, Function.identity()));
        Map<Long, String> names = namesByUserId(userIds);
        return new AdminReportResponse(report.getId(), person(users, names, report.getReporterId()),
                person(users, names, report.getReportedId()), report.getReason(), report.getDetails(),
                report.getStatus(), report.getCreatedAt());
    }

    @Transactional(readOnly = true)
    public PageResponse<AdminUserResponse> users(String query, int page, int size) {
        Pageable pageable = pageable(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<User> users = userRepository.findByEmailContainingIgnoreCase(query == null ? "" : query.trim(), pageable);
        Map<Long, String> names = namesByUserId(users.getContent().stream().map(User::getId).toList());
        return PageResponse.of(users).map(u -> toUserResponse(u, names.get(u.getId())));
    }

    /** Blocking also revokes every refresh token, so the user is signed out everywhere. */
    @Transactional
    public AdminUserResponse setBlocked(Long adminId, Long userId, boolean blocked) {
        User user = userRepository.findById(userId).orElseThrow(() -> new NotFoundException("User not found"));
        if (blocked && (user.getRole() == Role.ADMIN || user.getId().equals(adminId))) {
            throw new BadRequestException("Admin accounts cannot be blocked");
        }
        user.setStatus(blocked ? UserStatus.BLOCKED : UserStatus.ACTIVE);
        if (blocked) {
            refreshTokenRepository.revokeAllByUserId(userId);
        }
        log.info("Admin id={} {} user id={}", adminId, blocked ? "blocked" : "unblocked", userId);
        return toUserResponse(user, namesByUserId(List.of(userId)).get(userId));
    }

    private Map<Long, String> namesByUserId(Collection<Long> userIds) {
        if (userIds.isEmpty()) {
            return Map.of();
        }
        return profileRepository.findByUserIdIn(userIds).stream()
                .collect(Collectors.toMap(Profile::getUserId, Profile::getName));
    }

    private static AdminReportResponse.Person person(Map<Long, User> users, Map<Long, String> names, Long userId) {
        User user = users.get(userId);
        return new AdminReportResponse.Person(userId, user == null ? null : user.getEmail(), names.get(userId),
                user == null ? null : user.getStatus());
    }

    private static AdminUserResponse toUserResponse(User u, String name) {
        return new AdminUserResponse(u.getId(), u.getEmail(), name, u.getRole(), u.getStatus(), u.getCreatedAt());
    }

    private static Pageable pageable(int page, int size, Sort sort) {
        return PageRequest.of(Math.max(0, page), Math.max(1, Math.min(size, MAX_PAGE_SIZE)), sort);
    }
}
