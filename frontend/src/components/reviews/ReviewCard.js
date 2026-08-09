import RatingStars from "./RatingStars";

function ReviewCard({ review }) {
  return (
    <div>
      <h3>{review.customer_name}</h3>

      <RatingStars
        value={review.rating}
        editable={false}
        size={20}
      />

      <p>{review.comment}</p>
    </div>
  );
}

export default ReviewCard;