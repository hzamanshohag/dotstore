
import mongoose, {
  Schema,
  Types,
  model,
  models,
  type Document,
} from "mongoose";

export interface IProductReview extends Document {
  product: Types.ObjectId;
  name: string;
  text: string;
  rating: number;
  createdAt: Date;
  updatedAt: Date;
}

const productReviewSchema = new Schema<IProductReview>(
  {
    product: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    text: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },

    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: {
        validator: Number.isInteger,
        message: "Rating must be a whole number between 1 and 5.",
      },
    },
  },
  {
    timestamps: true,
  }
);

productReviewSchema.index({
  product: 1,
  createdAt: -1,
});

const ProductReview =
  models.ProductReview ||
  model<IProductReview>("ProductReview", productReviewSchema);

export default ProductReview;
