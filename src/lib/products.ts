import cover1 from "@/assets/cover-1.jpg";
import cover2 from "@/assets/cover-2.jpg";
import cover3 from "@/assets/cover-3.jpg";
import cover4 from "@/assets/cover-4.jpg";

export type Product = {
  id: string;
  title: string;
  artist: string;
  cover: string;
  price: number;
  key: string;
  bpm: number;
  duration: string;
  genre: string;
  language: string;
  tags: string[];
};

export const products: Product[] = [
  { id: "holy-fire", title: "Holy Fire", artist: "MJM Worship", cover: cover1, price: 29, key: "G", bpm: 72, duration: "5:42", genre: "Worship", language: "English", tags: ["Anthem", "Spirit"] },
  { id: "rise-up", title: "Rise Up", artist: "Elena Cross", cover: cover2, price: 24, key: "D", bpm: 84, duration: "4:18", genre: "Contemporary", language: "English", tags: ["Uplifting", "Hope"] },
  { id: "lifted-high", title: "Lifted High", artist: "Grace Collective", cover: cover3, price: 32, key: "A", bpm: 76, duration: "6:05", genre: "Worship", language: "English", tags: ["Praise", "Live"] },
  { id: "spirit-wind", title: "Spirit Wind", artist: "MJM Worship", cover: cover4, price: 27, key: "E", bpm: 90, duration: "5:10", genre: "Gospel", language: "English", tags: ["Spirit", "Modern"] },
  { id: "sagrado", title: "Sagrado", artist: "Daniel Mendes", cover: cover1, price: 26, key: "Bm", bpm: 68, duration: "4:55", genre: "Worship", language: "Português", tags: ["Adoração"] },
  { id: "alturas", title: "Alturas", artist: "Coro Celeste", cover: cover2, price: 30, key: "C", bpm: 80, duration: "5:28", genre: "Adoración", language: "Español", tags: ["Cumbre"] },
  { id: "kingdom-come", title: "Kingdom Come", artist: "Elena Cross", cover: cover3, price: 28, key: "F#m", bpm: 74, duration: "5:33", genre: "Worship", language: "English", tags: ["Reign"] },
  { id: "dove-descend", title: "Dove Descend", artist: "MJM Worship", cover: cover4, price: 25, key: "G", bpm: 70, duration: "4:42", genre: "Spontaneous", language: "English", tags: ["Soaking"] },
];
