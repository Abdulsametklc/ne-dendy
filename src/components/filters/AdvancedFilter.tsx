import React from "react";
import type { Sentiment, Action } from "../../data/types/survey.types";
import { SENTIMENT_LABELS, ACTION_LABELS } from "../../data/constants/surveyMapping";

interface AdvancedFilterProps {
  sentiments: Sentiment[];
  actions: Action[];
  availableActions: Action[];
  onSentimentChange: (sentiments: Sentiment[]) => void;
  onActionChange: (actions: Action[]) => void;
  onSearchChange: (search: string) => void;
  disabled?: boolean;
}

export function AdvancedFilter({
  sentiments,
  actions,
  availableActions,
  onSentimentChange,
  onActionChange,
  onSearchChange,
  disabled = false
}: AdvancedFilterProps) {
  const allSentiments: Sentiment[] = ["positive", "neutral", "negative"];
  const allActions: Action[] = availableActions;

  const toggleSentiment = (s: Sentiment) => {
    if (sentiments.includes(s)) {
      onSentimentChange(sentiments.filter((x) => x !== s));
    } else {
      onSentimentChange([...sentiments, s]);
    }
  };

  const toggleAction = (a: Action) => {
    if (actions.includes(a)) {
      onActionChange(actions.filter((x) => x !== a));
    } else {
      onActionChange([...actions, a]);
    }
  };

  return (
    <div className="advanced-filter">
      <div className="filter-section">
        <label>Duygu Durumu</label>
        <div className="checkbox-group">
          {allSentiments.map((s) => (
            <label key={s}>
              <input
                type="checkbox"
                checked={sentiments.includes(s)}
                onChange={() => toggleSentiment(s)}
                disabled={disabled}
              />
              <span className={`filter-label sentiment-${s}`}>
                {SENTIMENT_LABELS[s]}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <label>Aksiyon Önceliği</label>
        <div className="checkbox-group">
          {allActions.length === 0 ? (
            <span className="secondary-text">Bu anket icin aksiyon kaydi bulunmuyor</span>
          ) : allActions.map((a) => (
            <label key={a}>
              <input
                type="checkbox"
                checked={actions.includes(a)}
                onChange={() => toggleAction(a)}
                disabled={disabled}
              />
              <span className={`filter-label action-${a}`}>
                {ACTION_LABELS[a]}
              </span>
            </label>
          ))}
        </div>
      </div>

      <div className="filter-section">
        <label>Arama</label>
        <input
          type="text"
          placeholder="Özet, tema veya içerikte ara..."
          onChange={(e) => onSearchChange(e.target.value)}
          disabled={disabled}
          className="search-input"
        />
      </div>
    </div>
  );
}
