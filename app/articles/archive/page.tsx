import Link from "next/link";
import ArticleArchive from "../../components/ArticleArchive";
import NodeField from "../../components/NodeField";
import SiteLogo from "../../components/SiteLogo";
import ThemeToggle from "../../components/ThemeToggle";
import { articles } from "../../data/articles";

export default function ArticlesArchivePage() {
  return <main className="subpage">
    <div className="subpage-background"><NodeField /></div>
    <nav className="subpage-nav preview-container preview-container--wide">
      <SiteLogo />
      <div><Link href="/">首页</Link><Link href="/links">友链</Link><Link href="/terminal">终端</Link><ThemeToggle /></div>
    </nav>
    <section className="subpage-content preview-container">
      <p className="section-label">ARCHIVE</p>
      <h1>文章归档</h1>
      <p className="subpage-lead">一共 {articles.length} 篇，按时间从新到旧。笔记、靶机和分类都在这一页里筛。</p>
      <ArticleArchive />
    </section>
  </main>;
}
