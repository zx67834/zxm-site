"use client";

import Link from "next/link";
import { useMemo, useSyncExternalStore } from "react";
import { articleCategories, articles, formatArticleDate, getArticleHref, type Article } from "../data/articles";

const machineCategories = new Set(["HackMyVM", "春秋"]);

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

function kindOf(article: Article) {
  return machineCategories.has(article.category) ? "machine" : "notes";
}

function archiveDate(publishedAt: string) {
  const [year, month, day] = publishedAt.split("-");
  return `${year}.${Number(month)}.${Number(day)}`;
}

export default function ArticleArchive() {
  const category = useSyncExternalStore(subscribe, () => readParam("category"), () => "");
  const kind = useSyncExternalStore(subscribe, () => readParam("kind"), () => "");
  const query = useSyncExternalStore(subscribe, () => readParam("q"), () => "");
  const needle = query.trim().toLowerCase();
  const notesCount = articles.filter(article => kindOf(article) === "notes").length;
  const machineCount = articles.length - notesCount;

  const filtered = useMemo(
    () => articles.filter(article => {
      if (kind === "notes" && kindOf(article) !== "notes") return false;
      if (kind === "machine" && kindOf(article) !== "machine") return false;
      if (category && article.category !== category) return false;
      if (!needle) return true;
      return [article.title, article.summary, article.category].join("\n").toLowerCase().includes(needle);
    }),
    [category, kind, needle],
  );
  const knownCategory = !category || articleCategories.some(item => item.name === category);

  const setKind = (next: string) => writeParams(params => {
    if (next) params.set("kind", next);
    else params.delete("kind");
  });

  return <div className="catalogue">
    <div className="catalogue-facets" role="group" aria-label="文章范围">
      <button className={!kind ? "is-active" : ""} type="button" onClick={() => setKind("")}>全部<span>{articles.length}</span></button>
      <button className={kind === "notes" ? "is-active" : ""} type="button" onClick={() => setKind("notes")}>笔记<span>{notesCount}</span></button>
      <button className={kind === "machine" ? "is-active" : ""} type="button" onClick={() => setKind("machine")}>靶机<span>{machineCount}</span></button>
    </div>

    <div className="catalogue-bar">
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
      <label className="catalogue-pick">
        <select
          aria-label="分类"
          value={knownCategory ? category : ""}
          onChange={event => writeParams(params => {
            const next = event.target.value;
            if (next) params.set("category", next);
            else params.delete("category");
          })}
        >
          <option value="">全部分类</option>
          {articleCategories.map(item => <option value={item.name} key={item.name}>{item.name} ({item.count})</option>)}
        </select>
      </label>
    </div>

    {!knownCategory || filtered.length === 0 ? (
      <p className="library-empty">没有匹配的文章。</p>
    ) : (
      <div className="catalogue-list">
        {filtered.map(article => (
          <Link className="catalogue-record" href={getArticleHref(article)} key={article.slug}>
            <time dateTime={article.publishedAt} title={formatArticleDate(article.publishedAt)}>{archiveDate(article.publishedAt)}</time>
            <strong>{article.title}</strong>
            <span>{article.category}</span>
          </Link>
        ))}
      </div>
    )}
    <p className="catalogue-foot">{filtered.length === articles.length ? `共 ${articles.length} 篇` : `找到 ${filtered.length} 篇`}</p>
  </div>;
}
