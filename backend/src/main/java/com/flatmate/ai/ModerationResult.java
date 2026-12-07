package com.flatmate.ai;

public record ModerationResult(boolean flagged, String reason) {

    public static final ModerationResult CLEAN = new ModerationResult(false, null);
}
