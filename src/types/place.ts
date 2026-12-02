export type Upazila =
  | 'Thanchi'
  | 'Ruma'
  | 'Alikadam'
  | 'Rowangchhari'
  | 'Naikhongchhari'
  | 'Lama'
  | 'Bandarban Sadar';

export type PlaceCategory =
  | 'Waterfall'
  | 'Mountain'
  | 'Viewpoint'
  | 'Village'
  | 'Lake'
  | 'River'
  | 'Stream'
  | 'Khum'
  | 'Cave'
  | 'Tunnel'
  | 'Temple'
  | 'Forest'
  | 'Tourist Spot';

export type Difficulty = 'Easy' | 'Moderate' | 'Challenging' | 'Extreme';

export interface Place {
  id: number;
  name: string;
  bnName: string;
  category: PlaceCategory;
  area: Upazila;
  tagline: string;
  description: string;
  difficulty: Difficulty;
  bestSeason: string;
  permitRequired: boolean;
  howToReach: string;
  highlights: string[];
  image: string;
  isNewAddition?: boolean;
}

export interface ImageCredit {
  title: string;
  artist: string;
  license: string;
  sourceUrl: string;
}

export interface UpazilaGuide {
  name: Upazila;
  bnName: string;
  nickname: string;
  summary: string;
  gateway: string;
  permitNote: string;
  bestFor: string[];
  accentColor: string;
}
