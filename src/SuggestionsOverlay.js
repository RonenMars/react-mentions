import React, { Children, useState, useEffect } from "react";
import PropTypes from "prop-types";
import { inline } from "substyle";
import { defaultStyle } from "./utils";

import { getSuggestionHtmlId } from "./utils";
import Suggestion from "./Suggestion";
import LoadingIndicator from "./LoadingIndicator";

function SuggestionsOverlay({
  id,
  suggestions = {},
  a11ySuggestionsListLabel,
  focusIndex,
  position,
  left,
  right,
  top,
  scrollFocusedIntoView,
  isLoading,
  isOpened,
  onSelect = () => null,
  ignoreAccents,
  containerRef,
  children,
  style,
  customSuggestionsContainer,
  onMouseDown,
  onMouseEnter
}) {
  const [ulElement, setUlElement] = useState(undefined);

  useEffect(() => {
    if (
      !ulElement ||
      ulElement.offsetHeight >= ulElement.scrollHeight ||
      !scrollFocusedIntoView
    ) {
      return;
    }
    const scrollTop = ulElement.scrollTop;

    const focusedItem = ulElement.querySelector(
      `#${getSuggestionHtmlId(id, focusIndex)}`
    );
    if (!focusedItem) return;

    let { top, bottom } = focusedItem.getBoundingClientRect();
    const { top: topContainer } = ulElement.getBoundingClientRect();
    top = top - topContainer + scrollTop;
    bottom = bottom - topContainer + scrollTop;

    if (top < scrollTop) {
      ulElement.scrollTop = top;
    } else if (bottom > ulElement.offsetHeight) {
      ulElement.scrollTop = bottom - ulElement.offsetHeight;
    }
  }, [focusIndex, scrollFocusedIntoView, ulElement]);

  const renderSuggestions = () => {
    let globalIndex = 0;
    const items = Object.values(suggestions).reduce(
      (accResults, { results, queryInfo }) => {
        const { childIndex } = queryInfo;
        const mentionChild = Children.toArray(children)[childIndex];
        const sectionTitle = mentionChild && mentionChild.props.sectionTitle;

        const groupItems = results.map(result => {
          const item = renderSuggestion(result, queryInfo, globalIndex);
          globalIndex++;
          return item;
        });

        if (sectionTitle && groupItems.length > 0) {
          return [
            ...accResults,
            <li
              key={`section-title-${childIndex}`}
              role="presentation"
              {...style("sectionTitle")}
            >
              {sectionTitle}
            </li>,
            ...groupItems
          ];
        }

        return [...accResults, ...groupItems];
      },
      []
    );

    const suggestionsToRender = (
      <ul
        ref={setUlElement}
        id={id}
        role="listbox"
        aria-label={a11ySuggestionsListLabel}
        {...style("list")}
      >
        {items}
      </ul>
    );

    if (customSuggestionsContainer)
      return customSuggestionsContainer(suggestionsToRender);
    return suggestionsToRender;
  };

  const renderSuggestion = (result, queryInfo, index) => {
    const isFocused = index === focusIndex;
    const { childIndex, query } = queryInfo;
    const { renderSuggestion } = Children.toArray(children)[childIndex].props;

    return (
      <Suggestion
        style={style("item")}
        key={`${childIndex}-${getID(result)}`}
        id={getSuggestionHtmlId(id, index)}
        query={query}
        index={index}
        ignoreAccents={ignoreAccents}
        renderSuggestion={renderSuggestion}
        suggestion={result}
        focused={isFocused}
        onClick={() => select(result, queryInfo)}
        onMouseEnter={() => handleMouseEnter(index)}
      />
    );
  };

  const renderLoadingIndicator = () => {
    if (!isLoading) {
      return;
    }

    return <LoadingIndicator style={style("loadingIndicator")} />;
  };

  const handleMouseEnter = (index, ev) => {
    if (onMouseEnter) {
      onMouseEnter(index);
    }
  };

  const select = (suggestion, queryInfo) => {
    onSelect(suggestion, queryInfo);
  };

  const getID = suggestion => {
    if (typeof suggestion === "string") {
      return suggestion;
    }
    return suggestion.id;
  };

  if (!isOpened) {
    return null;
  }

  return (
    <div
      {...inline({ position: position || "absolute", left, right, top }, style)}
      onMouseDown={onMouseDown}
      ref={containerRef}
    >
      {renderSuggestions()}
      {renderLoadingIndicator()}
    </div>
  );
}

SuggestionsOverlay.propTypes = {
  id: PropTypes.string.isRequired,
  suggestions: PropTypes.object.isRequired,
  a11ySuggestionsListLabel: PropTypes.string,
  focusIndex: PropTypes.number,
  position: PropTypes.string,
  left: PropTypes.number,
  right: PropTypes.number,
  top: PropTypes.number,
  scrollFocusedIntoView: PropTypes.bool,
  isLoading: PropTypes.bool,
  isOpened: PropTypes.bool.isRequired,
  onSelect: PropTypes.func,
  ignoreAccents: PropTypes.bool,
  customSuggestionsContainer: PropTypes.func,
  containerRef: PropTypes.oneOfType([
    PropTypes.func,
    PropTypes.shape({
      current:
        typeof Element === "undefined"
          ? PropTypes.any
          : PropTypes.instanceOf(Element)
    })
  ])
};

const styled = defaultStyle({
  zIndex: 1,
  backgroundColor: "white",
  marginTop: 14,
  minWidth: 100,

  list: {
    margin: 0,
    padding: 0,
    listStyleType: "none"
  },

  sectionTitle: {
    cursor: "default"
  }
});

export default styled(SuggestionsOverlay);
