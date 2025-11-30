const Listing = require("../models/listing");
const Review = require("../models/review");

module.exports.createReview = async (req, res) => {
     const { id } = req.params;
    try {
        const listing = await Listing.findById(id);
        if (!listing) {
            req.flash("error", "Listing not found!");
            return req.session.save(() => res.redirect("/listings"));
        }

        const newReview = new Review(req.body.review);
        newReview.author = req.user._id;

        listing.reviews.push(newReview);

        await newReview.save();
        await listing.save();

        req.flash("success", "New Review Created!");
        return req.session.save(() => res.redirect(`/listings/${id}`));
    } catch (err) {
        req.flash("error", "Failed to create review.");
        return req.session.save(() => res.redirect(`/listings/${id}`));
    }
};

module.exports.destroyReview = async (req, res) => {
    const { id, reviewId } = req.params;
    try {
        const listing = await Listing.findById(id);
        const review = await Review.findById(reviewId);

        if (!listing || !review) {
            req.flash("error", "Listing or review not found!");
            return req.session.save(() => res.redirect(`/listings/${id}`));
        }

        await Listing.findByIdAndUpdate(id, { $pull: { reviews: reviewId } });
        await Review.findByIdAndDelete(reviewId);

        req.flash("success", "Review Deleted!");
        return req.session.save(() => res.redirect(`/listings/${id}`));
    } catch (err) {
        req.flash("error", "Failed to delete review.");
        return req.session.save(() => res.redirect(`/listings/${id}`));
    }
};