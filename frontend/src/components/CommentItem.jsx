import { formatDate } from '../utils/formatDate.js';

export default function CommentItem({ comment }) {
  return (
    <article className="comment-item">
      <header className="comment-item__header">
        <strong>{comment.createdBy?.name ?? 'Unknown'}</strong>
        <time dateTime={comment.createdAt}>{formatDate(comment.createdAt)}</time>
      </header>
      <p className="comment-item__message">{comment.message}</p>
    </article>
  );
}
