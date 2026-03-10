import { useState } from "react";
import type { Sentiment, Action } from "../data/types/survey.types";

export interface FilterState {
  surveyId: string;
  selectedDate: string;
  sentiments: Sentiment[];
  actions: Action[];
  searchTerm: string;
}

const initialFilters: FilterState = {
  surveyId: "all",
  selectedDate: "all",
  sentiments: [],
  actions: [],
  searchTerm: ""
};

export function useFilterStore() {
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const updateSurveyId = (id: string) => {
    setFilters((prev) => ({ ...prev, surveyId: id, selectedDate: "all" }));
  };

  const updateSelectedDate = (selectedDate: string) => {
    setFilters((prev) => ({ ...prev, selectedDate }));
  };

  const updateSentiments = (sentiments: Sentiment[]) => {
    setFilters((prev) => ({ ...prev, sentiments }));
  };

  const updateActions = (actions: Action[]) => {
    setFilters((prev) => ({ ...prev, actions }));
  };

  const updateSearchTerm = (term: string) => {
    setFilters((prev) => ({ ...prev, searchTerm: term }));
  };

  const resetFilters = () => {
    setFilters(initialFilters);
  };

  return {
    filters,
    updateSurveyId,
    updateSelectedDate,
    updateSentiments,
    updateActions,
    updateSearchTerm,
    resetFilters
  };
}
