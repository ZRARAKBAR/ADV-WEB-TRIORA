
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { api } from "../api/api";

export default function ProductDetails() {
  const { id } = useParams();

  const [product, setProduct] = useState(null);
  const [error, setError] = useState("");

  // Review states
  const [reviews, setReviews] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [reviewLoading, setReviewLoading] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // Add review states
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState("");

  // Fetch product
  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const { data } = await api.get(`/products/${id}`);
        setProduct(data.product);
      } catch (err) {
        setError("Unable to load product.");
      }
    };

    fetchProduct();
  }, [id]);

  // Fetch product reviews with pagination
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setReviewLoading(true);
        setReviewError("");

        const { data } = await api.get(
          `/reviews/product/${id}`,
          {
            params: {
              page,
              limit: 2,
            },
          }
        );

        setReviews(data.reviews || []);
        setTotalPages(data.total_pages || 1);
      } catch (err) {
        setReviewError(
          err.response?.data?.message || "Unable to load reviews."
        );
      } finally {
        setReviewLoading(false);
      }
    };

    fetchReviews();
  }, [id, page]);

  // Submit review
  const handleReviewSubmit = async (e) => {
    e.preventDefault();

    if (!rating || rating < 1 || rating > 5) {
      setReviewError("Please select a valid rating.");
      return;
    }

    try {
      setSubmitting(true);
      setReviewError("");
      setSuccess("");

      await api.post("/reviews", {
        product: id,
        rating,
        comment,
      });

      setComment("");
      setRating(5);
      setPage(1);
      setSuccess("Your review has been submitted successfully.");

      // Refresh reviews
      const { data } = await api.get(
        `/reviews/product/${id}`,
        {
          params: {
            page: 1,
            limit: 2,
          },
        }
      );

      setReviews(data.reviews || []);
      setTotalPages(data.total_pages || 1);

    } catch (err) {
      setReviewError(
        err.response?.data?.message ||
        "Unable to submit review. Please login first."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (error) return <p>{error}</p>;
  if (!product) return <p>Loading product...</p>;

  return (
    <div className="container">

      {/* PRODUCT DETAILS */}
      <section className="product-details">
        <h1>{product.name}</h1>

        <p>{product.description}</p>

        <h2>
          Rs. {product.discountPrice || product.price}
        </h2>
      </section>

      <hr />

      {/* CUSTOMER REVIEWS */}
      <section className="reviews-section">

        <h2>Customer Reviews</h2>

        {reviewLoading ? (
          <p>Loading reviews...</p>
        ) : reviewError ? (
          <p>{reviewError}</p>
        ) : reviews.length === 0 ? (
          <p>No reviews yet. Be the first to review this product!</p>
        ) : (
          <>
            {reviews.map((review) => (
              <div
                key={review._id}
                className="review-card"
                style={{
                  border: "1px solid #ddd",
                  padding: "15px",
                  marginBottom: "15px",
                  borderRadius: "8px",
                }}
              >
                <h4>
                  {review.user?.name || "Customer"}
                </h4>

                <div style={{ color: "#f5a623" }}>
                  {"★".repeat(review.rating)}
                  {"☆".repeat(5 - review.rating)}
                </div>

                <p>{review.comment}</p>

                <small>
                  {new Date(review.createdAt).toLocaleDateString()}
                </small>
              </div>
            ))}

            {/* PAGINATION */}
            <div className="review-pagination">

              <button
                disabled={page === 1 || reviewLoading}
                onClick={() => setPage((prev) => prev - 1)}
              >
                Previous
              </button>

              <span style={{ margin: "0 15px" }}>
                Page {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages || reviewLoading}
                onClick={() => setPage((prev) => prev + 1)}
              >
                Next
              </button>

            </div>
          </>
        )}

      </section>

      <hr />

      {/* ADD REVIEW */}
      <section className="add-review-section">

        <h2>Write a Review</h2>

        {success && (
          <p style={{ color: "green" }}>{success}</p>
        )}

        <form onSubmit={handleReviewSubmit}>

          <label>Your Rating</label>

          <div style={{ margin: "10px 0" }}>
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setRating(star)}
                style={{
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  fontSize: "25px",
                  color: star <= rating ? "#f5a623" : "#ccc",
                }}
              >
                ★
              </button>
            ))}
          </div>

          <label htmlFor="review-comment">
            Your Comment
          </label>

          <textarea
            id="review-comment"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Share your experience with this product..."
            maxLength={1500}
            rows={4}
            style={{
              display: "block",
              width: "100%",
              padding: "10px",
              margin: "10px 0",
            }}
          />

          <button
            type="submit"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>

        </form>

      </section>

    </div>
  );
}
