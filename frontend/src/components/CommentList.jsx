import CommentItem from './CommentItem.jsx';

export default function CommentList({ comments }) {
  return (
    <section className="comment-list">
      <h3 className="section-title">Comments</h3>
      {comments.length === 0 ? (
        <p className="empty-state">No comments yet.</p>
      ) : (
        <div className="comment-list__items">
          {comments.map((comment) => (
            <CommentItem key={comment.id} comment={comment} />
          ))}
        </div>
      )}
    </section>
  );
}
