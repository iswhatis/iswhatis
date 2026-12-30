import furtherReading from "@/data/further-reading.json";

export type FurtherReadingItem = {
  title: string;
  outlet: string;
  year: number;
  url: string;
  relation: string;
};

type FurtherReadingMap = Record<string, FurtherReadingItem[]>;

const DATA = furtherReading as FurtherReadingMap;

export function loadFurtherReading(page: string): FurtherReadingItem[] {
  return DATA[page] ?? [];
}
