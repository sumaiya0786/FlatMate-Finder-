package com.flatmate.ai;

import com.flatmate.match.SearchFilters;

public record QueryInterpretation(SearchFilters filters, boolean aiGenerated) {
}
