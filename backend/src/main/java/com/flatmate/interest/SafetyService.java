package com.flatmate.interest;

import com.flatmate.auth.UserRepository;
import com.flatmate.common.exception.BadRequestException;
import com.flatmate.common.exception.ConflictException;
import com.flatmate.common.exception.NotFoundException;
import com.flatmate.profile.Profile;
import com.flatmate.profile.ProfileMapper;
import com.flatmate.profile.ProfileRepository;
import com.flatmate.profile.ProfileSummary;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SafetyService {

    private final BlockRepository blockRepository;
    private final ReportRepository reportRepository;
    private final ShortlistRepository shortlistRepository;
    private final UserRepository userRepository;
    private final ProfileRepository profileRepository;

    /** Blocking is idempotent and also removes the pair from each other's shortlists. */
    @Transactional
    public void block(Long blockerId, Long targetId) {
        requireOtherUser(blockerId, targetId);
        if (!blockRepository.existsByBlockerIdAndBlockedId(blockerId, targetId)) {
            Block block = new Block();
            block.setBlockerId(blockerId);
            block.setBlockedId(targetId);
            blockRepository.save(block);
            log.info("User id={} blocked user id={}", blockerId, targetId);
        }
        shortlistRepository.deleteBetween(blockerId, targetId);
    }

    @Transactional
    public void unblock(Long blockerId, Long targetId) {
        blockRepository.deleteEntry(blockerId, targetId);
    }

    @Transactional(readOnly = true)
    public List<ProfileSummary> blocked(Long blockerId) {
        List<Long> ids = blockRepository.findByBlockerIdOrderByCreatedAtDesc(blockerId).stream()
                .map(Block::getBlockedId)
                .toList();
        Map<Long, Profile> profiles = profileRepository.findByUserIdIn(ids).stream()
                .collect(Collectors.toMap(Profile::getUserId, Function.identity()));
        return ids.stream()
                .filter(profiles::containsKey)
                .map(id -> ProfileMapper.toSummary(profiles.get(id)))
                .toList();
    }

    @Transactional
    public void report(Long reporterId, ReportRequest request) {
        requireOtherUser(reporterId, request.reportedId());
        if (reportRepository.existsByReporterIdAndReportedIdAndStatus(
                reporterId, request.reportedId(), ReportStatus.OPEN)) {
            throw new ConflictException("You have already reported this user and the report is still open");
        }
        Report report = new Report();
        report.setReporterId(reporterId);
        report.setReportedId(request.reportedId());
        report.setReason(request.reason().trim());
        String details = request.details();
        report.setDetails(details == null || details.isBlank() ? null : details.trim());
        reportRepository.save(report);
        log.info("User id={} reported user id={}", reporterId, request.reportedId());
    }

    private void requireOtherUser(Long userId, Long targetId) {
        if (userId.equals(targetId)) {
            throw new BadRequestException("You cannot do this to yourself");
        }
        if (!userRepository.existsById(targetId)) {
            throw new NotFoundException("User not found");
        }
    }
}
