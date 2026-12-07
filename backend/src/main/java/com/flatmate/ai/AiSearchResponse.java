package com.flatmate.ai;

import com.flatmate.common.PageResponse;
import com.flatmate.match.MatchResponse;
import com.flatmate.match.SearchFilters;

/** The filters the query was turned into, plus the first page of results for them. */
public record AiSearchResponse(SearchFilters filters, boolean aiGenerated, PageResponse<MatchResponse> results) {
}
