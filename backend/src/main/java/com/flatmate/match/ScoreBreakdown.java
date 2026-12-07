package com.flatmate.match;

/** Per-category fit, each 0-100. */
public record ScoreBreakdown(int location, int budget, int lifestyle, int schedule, int age, int gender) {
}
