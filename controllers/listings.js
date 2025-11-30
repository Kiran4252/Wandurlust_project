const Listing = require("../models/listing");

module.exports.index = async (req, res) => {
    try {
        const allListings = await Listing.find({});
        return res.render("listings/index.ejs", { allListings });
    } catch (err) {
        req.flash("error", "Cannot fetch listings");
        return req.session.save(() => res.redirect("/"))
    }
};

module.exports.renderNewForm = (req, res) => {
    res.render("listings/new.ejs");
};

module.exports.showListing = async (req, res) => {
    const { id } = req.params;
    try {
    const listing = await Listing.findById(id)
        .populate({
            path: "reviews",
            populate: {
                path: "author",
            },
        })
        .populate("owner");

    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return req.session.save(() => 
            res.redirect("/listings"));
    }

     return res.render("listings/show.ejs", { listing });
} catch (err) {
    req.flash("error" , "Error fetching the listing");
    return req.session.save(() => res.redirect("/listings"));
}
};

module.exports.createListing = async (req, res) => {
    // let url = req.file.path;
    // let filename = req.file.filename;
    try {
        const { path: url, filename } = req.file || {};
        const newListing = new Listing(req.body.listing);
        newListing.owner = req.user._id;

        if (req.file) {
            newListing.image = { url, filename };
        }

        await newListing.save();

        req.flash("success", "New Listing Created!");
        return req.session.save(() => res.redirect("/listings"));
    } catch (err) {
        req.flash("error", err.message);
        return req.session.save(() => res.redirect("/listings/new"));
    }
};

module.exports.renderEditForm = async (req, res) => {
    const { id } = req.params;
     try {
    const listing = await Listing.findById(id);
    if (!listing) {
        req.flash("error", "Listing you requested for does not exist!");
        return req.session.save(() => 
            res.redirect("/listings"));
    }

    let originalImageUrl = listing.image.url;
    if (originalImageUrl) {
    originalImageUrl = originalImageUrl.replace("/upload", "/upload/h_200,w_250");
    }
     return res.render("listings/edit.ejs", { listing, originalImageUrl });
} catch (err) {
    req.flash("error", "Error loading edit form.");
    return req.session.save(() => res.redirect("/listings"));
}
};

module.exports.updateListing = async (req, res) => {
    const { id } = req.params;
    try {
    const listing = await Listing.findByIdAndUpdate(id, { ...req.body.listing }, {new: true});

    if (req.file) {
        // let url = req.file.path;
        // let filename = req.file.filename;
        const { path: url, filename } = req.file;
        listing.image = { url, filename };
        await listing.save();
    }

    req.flash("success", "Listing Updated!");
    return req.session.save(() => res.redirect(`/listings/${id}`));
} catch (err) {
        req.flash("error", err.message);
        return req.session.save(() => res.redirect(`/listings/${id}/edit`));
    }
};

module.exports.destroyListing = async (req, res) => {
    const { id } = req.params;
    try {
        const deletedListing = await Listing.findByIdAndDelete(id);
        if (!deletedListing) {
            req.flash("error", "Listing not found!");
            return req.session.save(() => res.redirect("/listings"));
        }

        req.flash("success", "Listing Deleted!");
        return req.session.save(() => res.redirect("/listings"));
    } catch (err) {
        req.flash("error", "Error deleting listing.");
        return req.session.save(() => res.redirect("/listings"));
    }
};