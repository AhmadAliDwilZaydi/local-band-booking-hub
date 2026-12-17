import senja from "@/assets/bands/senja-akustik.jpg";
import kopi from "@/assets/bands/kopi-hitam.jpg";
import gamelan from "@/assets/bands/gamelan-groove.jpg";
import malam from "@/assets/bands/malam-minggu.jpg";
import jazz from "@/assets/bands/jazz-kota-tua.jpg";
import dangdut from "@/assets/bands/rindu-dangdut.jpg";
import baja from "@/assets/bands/baja-hitam.jpg";
import keroncong from "@/assets/bands/keroncong-tugu.jpg";
import langit from "@/assets/bands/langit-biru.jpg";
import reggae from "@/assets/bands/pantai-reggae.jpg";
import type { CoverKey } from "./types";

export const COVERS: Record<CoverKey, { src: string; label: string }> = {
  "senja-akustik": { src: senja, label: "Trio akustik" },
  "kopi-hitam": { src: kopi, label: "Band pop" },
  "gamelan-groove": { src: gamelan, label: "Etnik gamelan" },
  "malam-minggu": { src: malam, label: "Band pesta" },
  "jazz-kota-tua": { src: jazz, label: "Kuartet jazz" },
  "rindu-dangdut": { src: dangdut, label: "Orkes dangdut" },
  "baja-hitam": { src: baja, label: "Band rock" },
  "keroncong-tugu": { src: keroncong, label: "Keroncong" },
  "langit-biru": { src: langit, label: "Band indie" },
  "pantai-reggae": { src: reggae, label: "Band reggae" },
};
