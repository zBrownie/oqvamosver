export interface Member {
  _id: string;
  name: string;
  email: string;
}
export interface WatchedBy {
  userId: string;
  watchedAt: string;
}
export interface EpProgress {
  userId: string;
  season: number;
  episode: number;
}
export interface Title {
  _id: string;
  type: "movie" | "series";
  title: string;
  genre?: string;
  year?: number;
  totalEpisodes?: number;
  totalSeasons?: number;
  watchedBy: WatchedBy[];
  episodeProgress: EpProgress[];
}
export interface Group {
  _id: string;
  name: string;
  members: Member[];
  titles: Title[];
  inviteCode: string;
}
