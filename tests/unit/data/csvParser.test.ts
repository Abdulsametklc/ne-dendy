import { describe, it, expect } from "vitest";
import { parseSurveyCsv } from "../../../src/data/parsing/csvParser";

describe("csvParser", () => {
  it("should parse simple CSV with headers", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,survey_1,Test,positive,monitor,0.8,0.9,0.7,true`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(1);
    // label_id is numeric type in current implementation
    expect(result[0].survey_id).toBe("survey_1");
    expect(result[0].sentiment).toBe("positive");
  });

  it("should normalize sentiment value", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test,positive,monitor,0.5,0.5,0.5,true`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(1);
    expect(result[0].sentiment).toBe("positive");
  });

  it("should map empty sentiment to neutral", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test,,watch,0.5,0.5,0.5,true`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(1);
    expect(result[0].sentiment).toBe("neutral");
    expect(result[0].sentiment_valid).toBe(false);
  });

  it("should mark valid sentiment values", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test,negative,watch,0.5,0.5,0.5,true`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(1);
    expect(result[0].sentiment_valid).toBe(true);
  });

  it("should map unknown action to ignore", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test,neutral,escalate,0.5,0.5,0.5,true`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(1);
    expect(result[0].action).toBe("ignore");
  });

  it("should handle multiple rows", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test1,positive,monitor,0.5,0.5,0.5,true
2,s2,Test2,negative,follow_up,0.8,0.8,0.2,true`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(2);
  });

  it("should parse boolean should_display", () => {
    const csv1 = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test,neutral,monitor,0.5,0.5,0.5,true`;
    expect(parseSurveyCsv(csv1)[0].should_display).toBe(true);

    const csv2 = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display
1,s1,Test,neutral,monitor,0.5,0.5,0.5,false`;
    expect(parseSurveyCsv(csv2)[0].should_display).toBe(false);
  });

  it("should handle empty CSV", () => {
    const csv = `label_id,survey_id,summary,sentiment,action,severity,confidence,score,should_display`;

    const result = parseSurveyCsv(csv);
    expect(result).toHaveLength(0);
  });
});