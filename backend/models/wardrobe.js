
import mongoose from "mongoose";

const wardrobeSchema = new mongoose.Schema(
    {
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        name: {
            type: String,
            required: true,
            trim: true
        },

        category: {
            type: String,
            required: true,
            enum: [
                "Tops",
                "Bottoms",
                "Dresses",
                "Outerwear",
                "Shoes",
                "Bags",
                "Accessories"
            ]
        },

        garmentType: { type: String, default: "", trim: true },
        classificationConfidence: { type: Number, min: 0, max: 100, default: null },

        color: {
            type: String,
            default: "",
            trim: true
        },

        pattern: { type: String, default: "", trim: true },
        fabric: { type: String, default: "", trim: true },
        fit: { type: String, default: "", trim: true },
        length: { type: String, default: "", trim: true },
        styleTags: [{ type: String, trim: true }],
        comfortType: { type: String, default: "", trim: true },
        breathable: { type: Boolean, default: null },
        quickDry: { type: Boolean, default: null },
        waterResistant: { type: Boolean, default: null },

        season: {
            type: String,
            default: "All Season"
        },

        occasion: {
            type: [String],
            default: ["Casual"]
        },

        imageUrl: {
            type: String,
            required: true
        },

        imagePublicId: {
            type: String,
            default: ""
        }
    },
    {
        timestamps: true
    }
);

const Wardrobe = mongoose.model("Wardrobe", wardrobeSchema);

export default Wardrobe;
