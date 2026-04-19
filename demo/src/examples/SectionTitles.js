import React from "react";

import { Mention, MentionsInput } from "../../../src";

import { provideExampleValue } from "./higher-order";

import defaultStyle from "./defaultStyle";
import defaultMentionStyle from "./defaultMentionStyle";

const breakingBad = [
  { id: "walter", display: "Walter White" },
  { id: "jesse", display: "Jesse Pinkman" },
  { id: "gus", display: 'Gustavo "Gus" Fring' }
];

const international = [
  { id: "pipilu", display: "皮皮鲁" },
  { id: "luxixi", display: "鲁西西" },
  { id: "satoshi1", display: "中本聪" }
];

const sectionTitleStyle = {
  padding: "4px 15px",
  fontSize: 12,
  fontWeight: "bold",
  color: "#888",
  borderBottom: "1px solid rgba(0,0,0,0.08)",
  cursor: "default"
};

const style = {
  ...defaultStyle,
  suggestions: {
    ...defaultStyle.suggestions,
    sectionTitle: sectionTitleStyle
  }
};

function SectionTitles({ value, onChange, onAdd }) {
  return (
    <div className="section-titles">
      <h3>Section titles in suggestions</h3>
      <p>
        Use <code>sectionTitle</code> on each <code>{"<Mention>"}</code> to
        group suggestions under labeled headers. Type <code>@</code> to see the
        sections.
      </p>

      <MentionsInput
        value={value}
        onChange={onChange}
        style={style}
        placeholder={"Type '@' to mention someone"}
        a11ySuggestionsListLabel={"Suggested mentions"}
      >
        <Mention
          trigger="@"
          data={breakingBad}
          sectionTitle="Breaking Bad"
          onAdd={onAdd}
          style={defaultMentionStyle}
        />
        <Mention
          trigger="@"
          data={international}
          sectionTitle="International"
          onAdd={onAdd}
          style={{ backgroundColor: "#d1c4e9" }}
        />
      </MentionsInput>
    </div>
  );
}

const asExample = provideExampleValue("");

export default asExample(SectionTitles);
