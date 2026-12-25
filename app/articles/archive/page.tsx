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
      <p className="section-label">ARTICLES</p>
      <h1>文章</h1>
      <p className="subpage-lead">一共 {articles.length} 篇。按日期看时间线，按分类翻目录，都在这一页。</p>
      <ArticleArchive initialView="category" />
    </section>
  </main>;
}
