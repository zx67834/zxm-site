"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { ArticleCard, ArticleGroups } from "./ArticleLibrary";
import { articleCategories, articles, groupArticlesByCategory } from "../data/articles";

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
  window.history.replaceState(null, "", query ? `/articles/archive/?${query}` : "/articles/archive/");
  window.dispatchEvent(new Event("archive-filter-change"));
}

export default function ArticleArchive() {
  const category = useSyncExternalStore(subscribe, () => readParam("category"), () => "");
  const query = useSyncExternalStore(subscribe, () => readParam("q"), () => "");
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
  const grouped = !needle && !category;

  return <div className="library-archive">
    <div className="library-toolbar">
      <div className="library-toolbar-top">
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
        <Link className="library-archive-meta" href="/articles/">全部文章 · 按日期</Link>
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

    {!knownCategory || filtered.length === 0 ? (
      <p className="library-empty">{needle ? "没有匹配的文章。" : "这个分类下暂时没有文章。"}</p>
    ) : grouped ? (
      <ArticleGroups groups={groupArticlesByCategory(filtered).map(group => ({
        key: group.key,
        heading: group.key,
        items: group.items,
      }))} />
    ) : (
      <>
        {needle ? <p className="library-search-count">找到 {filtered.length} 篇</p> : null}
        <div className="library-grid">
          {filtered.map((item, index) => <ArticleCard item={item} index={index} key={item.slug} />)}
        </div>
      </>
    )}
  </div>;
}
