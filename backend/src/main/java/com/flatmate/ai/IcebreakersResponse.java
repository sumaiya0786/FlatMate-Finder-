package com.flatmate.ai;

import java.util.List;

public record IcebreakersResponse(List<String> suggestions, boolean aiGenerated) {
}
