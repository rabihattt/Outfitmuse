import mongoose from "mongoose";

const recommendationFeedbackSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, index: true },
    outfitKey: { type: String, required: true },
    itemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: "Wardrobe", required: true }],
    liked: { type: Boolean, default: false },
    disliked: { type: Boolean, default: false },
    saved: { type: Boolean, default: false }
}, { timestamps: true });

recommendationFeedbackSchema.index({ userId: 1, outfitKey: 1 }, { unique: true });

export default mongoose.model("RecommendationFeedback", recommendationFeedbackSchema);
