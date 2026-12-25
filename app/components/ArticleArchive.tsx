"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ArticleCard, ArticleGroups } from "./ArticleLibrary";
import {
  articleCategories,
  articles,
  groupArticlesByCategory,
  groupArticlesByMonth,
  monthHeading,
} from "../data/articles";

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
  const query = params.toString();
  const path = window.location.pathname.endsWith("/") ? window.location.pathname : `${window.location.pathname}/`;
  window.history.replaceState(null, "", query ? `${path}?${query}` : path);
  window.dispatchEvent(new Event("archive-filter-change"));
}

export default function ArticleArchive({ initialView = "date" }: { initialView?: "date" | "category" }) {
  const category = useSyncExternalStore(subscribe, () => readParam("category"), () => "");
  const query = useSyncExternalStore(subscribe, () => readParam("q"), () => "");
  const viewParam = useSyncExternalStore(subscribe, () => readParam("view"), () => "");
  const view = viewParam === "date" || viewParam === "category" ? viewParam : initialView;
  const needle = query.trim().toLowerCase();

  const filtered = useMemo(
    () => articles.filter(article => {
      if (category && article.category !== category) return false;
      if (!needle) return true;
      return [article.title, article.summary, article.category].join("\n").toLowerCase().includes(needle);
    }),
    [category, needle],
  );
  const knownCategory = !category || articleCategories.some(item => item.name === category);

  const setView = (next: "date" | "category") => writeParams(params => {
    if (next === initialView) params.delete("view");
    else params.set("view", next);
  });

  const monthGroups = groupArticlesByMonth(filtered).map(group => ({
    key: group.key,
    heading: monthHeading(group.key),
    items: group.items,
  }));
  const categoryGroups = groupArticlesByCategory(filtered).map(group => ({
    key: group.key,
    heading: group.key,
    items: group.items,
  }));

  return <div className="library-archive">
    <div className="library-toolbar">
      <label className="library-search">
        <input
          type="search"
          value={query}
          placeholder="搜索标题或摘要"
          aria-label="搜索文章"
          enterKeyHint="search"
          onChange={event => writeParams(params => {
            const next = event.target.value;
            if (next) params.set("q", next);
            else params.delete("q");
          })}
        />
      </label>
      <div className="library-toolbar-row">
        <div className="library-views" role="group" aria-label="排列方式">
          <button className={view === "date" ? "is-active" : ""} type="button" onClick={() => setView("date")}>按日期</button>
          <button className={view === "category" ? "is-active" : ""} type="button" onClick={() => setView("category")}>按分类</button>
        </div>
        <nav className="library-filters" aria-label="文章分类">
          <button className={`library-filter${!category ? " is-active" : ""}`} type="button" onClick={() => writeParams(params => params.delete("category"))}>
            全部<b>{articles.length}</b>
          </button>
          {articleCategories.map(item => (
            <button
              className={`library-filter${category === item.name ? " is-active" : ""}`}
              type="button"
              onClick={() => writeParams(params => params.set("category", item.name))}
              key={item.name}
            >
              {item.name}<b>{item.count}</b>
            </button>
          ))}
        </nav>
      </div>
    </div>

    {!knownCategory || filtered.length === 0 ? (
      <p className="library-empty">{needle ? "没有匹配的文章。" : "这个分类下暂时没有文章。"}</p>
    ) : needle ? (
      <>
        <p className="library-search-count">找到 {filtered.length} 篇</p>
        <div className="library-grid">
          {filtered.map((item, index) => <ArticleCard item={item} index={index} key={item.slug} />)}
        </div>
      </>
    ) : view === "date" ? (
      <ArticleGroups groups={monthGroups} />
    ) : category ? (
      <div className="library-grid">
        {filtered.map((item, index) => <ArticleCard item={item} index={index} key={item.slug} />)}
      </div>
    ) : (
      <ArticleGroups groups={categoryGroups} />
    )}
  </div>;
}
