import credits from "@/data/photo-credits.json";

export type PhotoCredit = {
  id: string;
  title: string;
  file: string;
  sourceUrl: string;
  author: string;
  authorUrl: string;
  license: string;
  licenseUrl: string;
  changes: string;
};

export function loadPhotoCredits(): PhotoCredit[] {
  return credits.photos;
}

export function photoCreditById(id: string): PhotoCredit | undefined {
  return credits.photos.find((photo) => photo.id === id);
}
