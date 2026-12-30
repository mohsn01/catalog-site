import { Quote } from "lucide-react";

type Comment = { body: string; user: { name: string } };

// Purely presentational: pulls the most recent real comment as an editorial
// pull-quote. Renders nothing when a product has no comments yet — never
// fabricates a review.
export function ReviewQuoteStrip({ comments }: { comments: Comment[] }) {
  const latest = comments[0];
  if (!latest) return null;

  return (
    <div className="mt-6 flex items-start gap-3 rounded-xl border border-dasom-hairline bg-dasom-cream-deep px-4 py-3">
      <Quote size={18} className="mt-0.5 shrink-0 text-dasom-blush-dark" />
      <p className="text-sm italic text-dasom-espresso">
        &ldquo;{latest.body}&rdquo;
        <span className="ml-1.5 not-italic font-medium text-dasom-plum">— {latest.user.name}</span>
      </p>
    </div>
  );
}
