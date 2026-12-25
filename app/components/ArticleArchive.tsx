"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ArticleGroups } from "./ArticleLibrary";
import { articleCategories, articles, groupArticlesByMonth, monthHeading } from "../data/articles";

function readParam(name: string) {
  return new URLSearchParams(window.location.search).get(name) || "";
}

function subscribe(callback: () => void) {
  window.addEventListener("popstate", callback);
  window.addEventListener("archive-filter-change", callback);
  return () => {
    window.removeEventListener("popstate", callback);
    window.removeEventListener("archive-filter-change", callback);
  };
}

function writeParams(mutate: (params: URLSearchParams) => void) {
  const params = new URLSearchParams(window.location.search);
  mutate(params);
  params.delete("kind");
  const query = params.toString();
  const path = window.location.pathname.endsWith("/") ? window.location.pathname : `${window.location.pathname}/`;
  window.history.replaceState(null, "", query ? `${path}?${query}` : path);
  window.dispatchEvent(new Event("archive-filter-change"));
}

export default function ArticleArchive() {
  const category = useSyncExternalStore(subscribe, () => readParam("category"), () => "");
  const query = useSyncExternalStore(subscribe, () => readParam("q"), () => "");
  const needle = query.trim().toLowerCase();
  const knownCategory = !category || articleCategories.some(item => item.name === category);

  const filtered = useMemo(
    () => articles.filter(article => {
      if (category && article.category !== category) return false;
      if (!needle) return true;
      return [article.title, article.summary, article.category].join("\n").toLowerCase().includes(needle);
    }),
    [category, needle],
  );
  const groups = groupArticlesByMonth(filtered).map(group => ({
    key: group.key,
    heading: monthHeading(group.key),
    items: group.items,
  }));

  const selectCategory = (next: string) => writeParams(params => {
    if (next) params.set("category", next);
    else params.delete("category");
  });

  return <div className="catalogue">
    <div className="catalogue-facets" role="group" aria-label="文章分类">
      <button className={!category ? "is-active" : ""} type="button" onClick={() => selectCategory("")}>全部<span>{articles.length}</span></button>
      {articleCategories.map(item => (
        <button
          className={category === item.name ? "is-active" : ""}
          type="button"
          onClick={() => selectCategory(item.name)}
          key={item.name}
        >
          {item.name}<span>{item.count}</span>
        </button>
      ))}
    </div>

    <label className="library-search">
        <input
          type="search"
          value={query}
          placeholder="搜索文章"
          aria-label="搜索文章"
          enterKeyHint="search"
          onChange={event => writeParams(params => {
            const next = event.target.value;
            if (next) params.set("q", next);
            else params.delete("q");
          })}
        />
    </label>

    {!knownCategory || filtered.length === 0 ? (
      <p className="library-empty">没有匹配的文章。</p>
    ) : (
      <ArticleGroups groups={groups} />
    )}
    <p className="catalogue-foot">{filtered.length === articles.length ? `共 ${articles.length} 篇` : `找到 ${filtered.length} 篇`}</p>
  </div>;
}
