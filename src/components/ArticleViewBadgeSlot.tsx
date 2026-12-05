import { connection } from "next/server";
import { getArticleViews } from "@/lib/views-store";
import { ArticleViewCount } from "./ArticleViewCount";

export async function ArticleViewBadgeSlot({
  articleId,
}: {
  articleId: string;
}) {
  await connection();
  const initialViews = await getArticleViews(articleId);

  return (
    <ArticleViewCount
      articleId={articleId}
      initialViews={initialViews}
      track
      showLabel
      iconClassName="h-4 w-4 text-[#D90404]"
      className="inline-flex items-center gap-1.5 font-bold text-[#0B111A]"
    />
  );
}
