/**
 * Site photos live here so Andrew can swap in his own shots later.
 *
 * 1. Drop a replacement file in public/photos/ using the same filename,
 *    or change `src` (and width/height) below.
 * 2. Update the matching record in src/data/photo-credits.json.
 * 3. Keep width and height in sync with the file.
 *
 * Pages read only this config. No other file needs to change for a photo swap.
 */

export type SitePhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  creditId: string;
};

export const SITE_PHOTOS = {
  macMini: {
    src: "/photos/mac-mini-2018.webp",
    width: 1200,
    height: 900,
    alt: "A space-gray 2018 Mac mini sitting on a light wooden table, seen from above.",
    creditId: "mac-mini-2018",
  },
  iphone: {
    src: "/photos/iphone.webp",
    width: 1200,
    height: 1600,
    alt: "A white iPhone held in one hand, showing the back of the phone.",
    creditId: "iphone",
  },
  laptop: {
    src: "/photos/macbook-air.webp",
    width: 1200,
    height: 900,
    alt: "A silver MacBook Air open on a wooden desk.",
    creditId: "macbook-air",
  },
  miniPc: {
    src: "/photos/mini-pc.webp",
    width: 1200,
    height: 791,
    alt: "A small black Intel NUC mini PC on a white surface.",
    creditId: "mini-pc",
  },
  raspberryPi: {
    src: "/photos/raspberry-pi-5.webp",
    width: 1200,
    height: 800,
    alt: "A Raspberry Pi 5 board, top view, showing the ports and chips.",
    creditId: "raspberry-pi-5",
  },
  deskSetup: {
    src: "/photos/desk-setup.webp",
    width: 1200,
    height: 800,
    alt: "A laptop, phone, notebook, and cup of coffee on a wooden outdoor table.",
    creditId: "desk-setup",
  },
} as const satisfies Record<string, SitePhoto>;

export const DEVICE_TILES = [
  {
    id: "phone",
    label: "Phone",
    filter: "iPhone",
    photo: SITE_PHOTOS.iphone,
  },
  {
    id: "laptop",
    label: "Laptop",
    filter: "MacBook Air",
    photo: SITE_PHOTOS.laptop,
  },
  {
    id: "mini-pc",
    label: "Mini PC",
    filter: "Mini PC",
    photo: SITE_PHOTOS.miniPc,
  },
  {
    id: "raspberry-pi",
    label: "Raspberry Pi",
    filter: "Raspberry Pi",
    photo: SITE_PHOTOS.raspberryPi,
  },
] as const;
