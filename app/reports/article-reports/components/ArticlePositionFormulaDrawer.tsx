"use client";

import React from "react";
import FormulaDrawer from "@/shared/components/production/FormulaDrawer";
import {
  ARTICLE_POSITION_FORMULAS,
  ARTICLE_POSITION_IDENTITY,
  type ArticlePositionColumnKey,
} from "./articlePositionFormulas";

export interface ArticlePositionFormulaDrawerProps {
  columnKey: ArticlePositionColumnKey | null;
  onClose: () => void;
}

/**
 * Right-side drawer showing how one Article reports column is calculated.
 */
export default function ArticlePositionFormulaDrawer({ columnKey, onClose }: ArticlePositionFormulaDrawerProps) {
  return (
    <FormulaDrawer
      info={columnKey ? ARTICLE_POSITION_FORMULAS[columnKey] : null}
      onClose={onClose}
      titleId="article-position-formula-title"
      identity={ARTICLE_POSITION_IDENTITY}
    />
  );
}
