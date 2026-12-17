// Sertifikat PDF (A4 yotiq) — pdf-lib + DejaVu shrifti (o‘zbek lotin va kirill harflari uchun)
import { PDFDocument, PDFName, PDFString, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import REGULAR from "./fonts/DejaVuSans.ttf";
import BOLD from "./fonts/DejaVuSans-Bold.ttf";

const OYLAR = ["yanvar", "fevral", "mart", "aprel", "may", "iyun", "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr"];

// Emoji va shriftda yo'q belgilarni olib tashlaydi
const tozala = (t) => String(t || "").replace(/[\u{1F000}-\u{1FFFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();

export async function sertifikatPDF({ ism, test, mavzu, ball, jami, foiz, sana, raqam }) {
  ism = tozala(ism); test = tozala(test); mavzu = tozala(mavzu);
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const f = await doc.embedFont(REGULAR, { subset: true });
  const fb = await doc.embedFont(BOLD, { subset: true });
  const W = 842, H = 595;
  const p = doc.addPage([W, H]);

  const toq = rgb(0.06, 0.09, 0.16);
  const oltin = rgb(0.85, 0.66, 0.29);
  const kul = rgb(0.42, 0.45, 0.5);

  p.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(0.99, 0.98, 0.95) });
  p.drawRectangle({ x: 18, y: 18, width: W - 36, height: H - 36, borderColor: toq, borderWidth: 3 });
  p.drawRectangle({ x: 28, y: 28, width: W - 56, height: H - 56, borderColor: oltin, borderWidth: 1.5 });
  p.drawRectangle({ x: 0, y: H - 8, width: W, height: 8, color: oltin });
  p.drawRectangle({ x: 0, y: 0, width: W, height: 8, color: oltin });

  const markaz = (t, y, size, font, color = toq) => {
    const w = font.widthOfTextAtSize(t, size);
    p.drawText(t, { x: (W - w) / 2, y, size, font, color });
  };
  const sigdir = (t, maxW, size, font) => {
    while (font.widthOfTextAtSize(t, size) > maxW && size > 12) size -= 1;
    return size;
  };

  // Kanal havolalari: yozuv bosilganda t.me sahifasi ochiladi (PDF link annotatsiyasi)
  const kanalQator = "@kimyo_noldann  ·  @biokimyoatm";
  markaz(kanalQator, H - 70, 13, f, kul);
  const qx = (W - f.widthOfTextAtSize(kanalQator, 13)) / 2;
  const havola = (matn, oldingi, url) => {
    const x1 = qx + f.widthOfTextAtSize(oldingi, 13);
    return doc.context.register(doc.context.obj({
      Type: "Annot", Subtype: "Link", Border: [0, 0, 0],
      Rect: [x1, H - 74, x1 + f.widthOfTextAtSize(matn, 13), H - 58],
      A: { Type: "Action", S: "URI", URI: PDFString.of(url) },
    }));
  };
  p.node.set(PDFName.of("Annots"), doc.context.obj([
    havola("@kimyo_noldann", "", "https://t.me/kimyo_noldann"),
    havola("@biokimyoatm", "@kimyo_noldann  ·  ", "https://t.me/biokimyoatm"),
  ]));
  markaz("SERTIFIKAT", H - 135, 50, fb, toq);
  p.drawRectangle({ x: W / 2 - 60, y: H - 152, width: 120, height: 2.5, color: oltin });
  markaz("Ushbu sertifikat", H - 195, 16, f, kul);
  const s = sigdir(ism, W - 160, 36, fb);
  markaz(ism, H - 245, s, fb, toq);
  p.drawRectangle({ x: W / 2 - 220, y: H - 258, width: 440, height: 1, color: kul });

  const qator1 = `«${test}»${mavzu ? ` (${mavzu})` : ""}`;
  markaz(qator1, H - 295, sigdir(qator1, W - 140, 15, fb), fb, toq);
  markaz(`testini ${ball}/${jami} (${foiz}%) natija bilan muvaffaqiyatli topshirgani uchun beriladi.`, H - 320, 15, f, toq);

  // Natija doirasi
  p.drawCircle({ x: W / 2, y: 150, size: 46, borderColor: oltin, borderWidth: 3, color: rgb(1, 0.97, 0.88) });
  markaz(`${foiz}%`, 142, 24, fb, toq);

  const [y, m, d] = (sana || "").split("-");
  const sanaMatn = y ? `${Number(d)}-${OYLAR[Number(m) - 1]} ${y}-yil` : "";
  p.drawText(`Sana: ${sanaMatn}`, { x: 70, y: 70, size: 12, font: f, color: kul });
  const rq = `№ ${raqam}`;
  p.drawText(rq, { x: W - 70 - f.widthOfTextAtSize(rq, 12), y: 70, size: 12, font: f, color: kul });
  markaz("Muallif: Najmiddin Axmadjonov — kimyo o‘qituvchisi", 70, 12, f, kul);

  return doc.save();
}
