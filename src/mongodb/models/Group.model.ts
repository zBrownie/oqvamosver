import mongoose, { Schema, Document, Model } from "mongoose";

export interface ITitle {
  _id: mongoose.Types.ObjectId;
  type: "movie" | "series";
  title: string;
  genre?: string;
  year?: number;
  totalEpisodes?: number;
  totalSeasons?: number;
  watchedBy: { userId: mongoose.Types.ObjectId; watchedAt: Date }[];
  episodeProgress: {
    userId: mongoose.Types.ObjectId;
    season: number;
    episode: number;
  }[];
}

export interface IGroup extends Document {
  name: string;
  owner: mongoose.Types.ObjectId;
  members: mongoose.Types.ObjectId[];
  titles: ITitle[];
  inviteCode: string;
  createdAt: Date;
  updatedAt: Date;
}

const TitleSchema = new Schema<ITitle>({
  type: { type: String, enum: ["movie", "series"], required: true },
  title: { type: String, required: true, trim: true },
  genre: { type: String, trim: true },
  year: { type: Number },
  totalEpisodes: { type: Number },
  totalSeasons: { type: Number },
  watchedBy: [
    {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      watchedAt: { type: Date, default: Date.now },
    },
  ],
  episodeProgress: [
    {
      userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
      season: { type: Number, default: 1 },
      episode: { type: Number, default: 1 },
    },
  ],
});

const GroupSchema = new Schema<IGroup>(
  {
    name: { type: String, required: true, trim: true },
    owner: { type: Schema.Types.ObjectId, ref: "User", required: true },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
    titles: [TitleSchema],
    inviteCode: { type: String, required: true, unique: true },
  },
  { timestamps: true },
);

delete (mongoose.models as any).Group;

const Group: Model<IGroup> = mongoose.model<IGroup>("Group", GroupSchema);

export default Group;
