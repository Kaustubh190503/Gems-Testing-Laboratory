import { useRef, useState, useEffect, useLayoutEffect } from "react";

/* ─────────────────────────────────────────────────────────────────────────────
   CARD SIZE
   The certificate is a standard ID-card size (CR80): 85.6 mm × 54 mm.
   It is laid out on a 642 × 405 px canvas (same aspect ratio) and exported to a
   PDF page of exactly 85.6 × 54 mm, so it prints at true card size.
───────────────────────────────────────────────────────────────────────────── */
const CARD_W    = 642;
const CARD_H    = 405;
const PDF_W_MM  = 85.6;
const PDF_H_MM  = 54;
const LOGO_URL  = "/gtl-logo.png";

const RED  = "#8B0000";
const GOLD = "#C9A84C";
const INK  = "#1a1a1a";

const GTL = {
  name:           "GEM TESTING LABORATORY",
  address:        "46, Civil Lines, Hotel Oberai Anand Complex, Bareilly (U.P.)-243001",
  phone:          "Ph: (9412193950)",
  owner:          "CHANDAN ARORA",
  designation:    "GEMMOLOGIST",
  qualifications: "DIAMOND GRADER, DGI, MDGI",
};

const BACK_NOTES = [
  "This report describes the properties of the given specimen on the said Date & Time.",
  "Limitations of the Mounted Jewellery applicable.",
];
const DIAMOND_INFO = [
  "Diamond is the Hardest Gemstone ranging from Transparent to Opaque varieties & is found in all colors.",
  "Diamond is also synthesized in Laboratory by Flux Fusion & CVD techniques.",
  "Diamond may also be enhanced / treated by following techniques:",
];
const TREATMENTS   = ["Fracture Filling", "Coating", "HPHT", "Irradiation"];
const GRADING_INFO = [
  "Diamond grading is on the basis of Color, Clarity, Cut & Carat size.",
  "Ranging from IF (internal flawless), VVS, VS, SI, S, P.",
  "Color starting from D, E, F, G (Rare), H, I, J, K to S-X or Dark Cape.",
];
const DISCLAIMER =
  "GTL, Bareilly nor any of its employees shall be responsible for any action that may be taken on the basis of this report.";

async function toBase64(url) {
  if (!url) return null;
  if (url.startsWith("data:")) return url;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const blob = await res.blob();
    return new Promise(resolve => {
      const r = new FileReader();
      r.onloadend = () => resolve(r.result);
      r.readAsDataURL(blob);
    });
  } catch { return null; }
}

function buildRows(cert) {
  const gem = cert.gemstone || "Diamond";
  const wt  = cert.weight
    ? cert.weight.toString().toLowerCase().includes("ct") ? cert.weight : `${cert.weight} ct`
    : null;

  const candidates = [
    { label: `${gem} Est. Wt.`,     value: wt,                     always: true },
    { label: "Color",               value: cert.color },
    { label: "Clarity",             value: cert.clarity },
    { label: "Type of Cut",         value: cert.cut },
    { label: "Origin",              value: cert.origin },
    { label: "Optical Class",       value: cert.opticalClass },
    { label: "Optical Character",   value: cert.opticalCharacter },
    { label: "Refractive Index",    value: cert.refractiveIndex },
    { label: "Dimensions",          value: cert.dimensions },
    { label: "Description",         value: cert.description,        multiline: true },
  ];

  return candidates.filter(r => r.always || (r.value && r.value.trim() !== ""));
}

// ─── GTL logo (shared emblem image) ───────────────────────────────────────────
function GTLLogo({ size = 54, src = LOGO_URL }) {
  return (
    <img src={src} alt="GTL" width={size} height={size}
      style={{ width: size, height: size, objectFit: "contain", flexShrink: 0, display: "block" }} />
  );
}

// ─── Corner ornament ──────────────────────────────────────────────────────────
function CornerOrnament({ position }) {
  const rot = { tl: 0, tr: 90, br: 180, bl: 270 }[position];
  return (
    <svg width="13" height="13" viewBox="0 0 24 24"
      style={{
        position: "absolute", zIndex: 3,
        top:    position.includes("t") ? 12 : "auto",
        bottom: position.includes("b") ? 12 : "auto",
        left:   position.includes("l") ? 12 : "auto",
        right:  position.includes("r") ? 12 : "auto",
        transform: `rotate(${rot}deg)`,
      }}>
      <path d="M2,2 L14,2 L14,4 L4,4 L4,14 L2,14 Z" fill={RED} opacity="0.75"/>
      <circle cx="2" cy="2" r="1.6" fill={RED}/>
    </svg>
  );
}

// ─── Shared page frame (borders, corners, watermark, gold bars) ───────────────
function Frame({ logoSrc }) {
  const bar = `linear-gradient(90deg, rgba(139,0,0,0), ${RED}, ${GOLD}, ${RED}, rgba(139,0,0,0))`;
  return (
    <>
      <div style={{ position: "absolute", inset: "4px", border: `3px double ${RED}`, pointerEvents: "none", zIndex: 2 }}/>
      <div style={{ position: "absolute", inset: "10px", border: `1px solid ${RED}`, opacity: 0.35, pointerEvents: "none", zIndex: 2 }}/>
      <CornerOrnament position="tl"/>
      <CornerOrnament position="tr"/>
      <CornerOrnament position="bl"/>
      <CornerOrnament position="br"/>
      <img src={logoSrc} alt="" style={{
        position: "absolute", top: "50%", left: "50%", width: 250, height: 250,
        transform: "translate(-50%,-50%)", opacity: 0.06, pointerEvents: "none", zIndex: 1,
      }}/>
      <div style={{ position: "absolute", top: 0,    left: 0, right: 0, height: 3, background: bar, zIndex: 3 }}/>
      <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: 3, background: bar, zIndex: 3 }}/>
    </>
  );
}

// The card must look identical no matter what the website's global CSS says
// (the site sets body letter-spacing / weight and a tall line-height), so every
// inherited text property is reset here.
const pageStyle = {
  width: `${CARD_W}px`, height: `${CARD_H}px`,
  background: "#ffffff",
  fontFamily: "Georgia, 'Times New Roman', serif",
  fontSize: "10px", fontWeight: 400, fontStyle: "normal",
  letterSpacing: "normal", wordSpacing: "normal", lineHeight: "normal",
  textTransform: "none", textAlign: "left", textIndent: 0,
  color: INK,
  boxSizing: "border-box",
  position: "relative",
  overflow: "hidden",
};

// Content column: fixed card size. If a certificate has so much content that it
// would be cut off at the bottom, the whole column is scaled down until it fits.
const columnStyle = {
  position: "absolute", top: 0, left: 0, zIndex: 2,
  width: `${CARD_W}px`, height: `${CARD_H}px`,
  transformOrigin: "top left",
  boxSizing: "border-box",
  display: "flex", flexDirection: "column",
};

function useFitToCard(deps) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let k = 1;
    const apply = () => {
      el.style.width     = `${CARD_W / k}px`;
      el.style.height    = `${CARD_H / k}px`;
      el.style.transform = k < 1 ? `scale(${k})` : "none";
    };
    const padBottom = parseFloat(getComputedStyle(el).paddingBottom) || 0;
    const overflows = () => {
      const last = el.lastElementChild;
      if (!last) return false;
      const bottom = last.offsetTop + last.offsetHeight;
      return bottom > el.clientHeight - padBottom + 0.5 || el.scrollHeight > el.clientHeight + 1;
    };
    apply();
    while (overflows() && k > 0.72) {
      k = Math.round((k - 0.01) * 100) / 100;
      apply();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
  return ref;
}

// ─── FRONT PAGE ───────────────────────────────────────────────────────────────
export function CertFront({ cert, imageBase64, pageRef, logoSrc = LOGO_URL }) {
  const gem   = cert.gemstone || "Diamond";
  const rows  = buildRows(cert);
  const title = cert.certificateTitle || `${gem} Jewellery Identification Certificate`;

  // Density tiers keep long certificates inside the fixed card height
  const hasComments = !!(cert.specificComments && cert.specificComments.trim());
  const n     = rows.length + (hasComments ? 1 : 0);
  const dense = n >= 9 ? 2 : n >= 7 ? 1 : 0;
  const valFont = [10.5, 10, 9][dense];
  const lblFont = [9.5, 9, 8.5][dense];
  const padV    = [4, 2.2, 1][dense];
  const logoPx  = dense === 2 ? 46 : 54;

  const titleFont = title.length > 48 ? 9.5 : title.length > 40 ? 10.5 : 11.5;

  // Photo / QR sizes (bigger on normal certificates, smaller on very full ones)
  const photoW = [102, 98, 92][dense];
  const photoH = [66, 64, 60][dense];
  const qrPx   = [68, 64, 60][dense];

  const colRef = useFitToCard([cert, imageBase64, logoSrc]);

  return (
    <div ref={pageRef} style={pageStyle}>
      <Frame logoSrc={logoSrc}/>

      <div ref={colRef} style={{ ...columnStyle, padding: "14px 27px 14px" }}>

        {/* ── HEADER: single logo on the left, lab details centred ── */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <GTLLogo size={logoPx} src={logoSrc}/>
          <div style={{ flex: 1, textAlign: "center" }}>
            <div style={{
              fontSize: "19px", fontWeight: 900, letterSpacing: "3px",
              textTransform: "uppercase", lineHeight: "20px",
            }}>{GTL.name}</div>
            <div style={{ height: "4px" }}/>
            {dense === 2 ? (
              <div style={{ fontSize: "8.5px", color: "#555", lineHeight: "12px" }}>{GTL.address} &nbsp;|&nbsp; {GTL.phone}</div>
            ) : (
              <>
                <div style={{ fontSize: "8.5px", color: "#555", lineHeight: "12px" }}>{GTL.address}</div>
                <div style={{ fontSize: "8.5px", color: "#555", lineHeight: "12px" }}>{GTL.phone}</div>
              </>
            )}
          </div>
          <div style={{ width: logoPx, flexShrink: 0 }}/>
        </div>

        {/* Ornamental separator */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px", margin: "4px 0 4px" }}>
          <div style={{ flex: 1, height: "1.2px", background: RED }}/>
          <span style={{ color: GOLD, fontSize: "9px", lineHeight: 1 }}>◆</span>
          <span style={{ color: RED,  fontSize: "7px", lineHeight: 1 }}>✦</span>
          <span style={{ color: GOLD, fontSize: "9px", lineHeight: 1 }}>◆</span>
          <div style={{ flex: 1, height: "1.2px", background: RED }}/>
        </div>

        {/* ── CERTIFICATE TITLE (admin-defined) ── */}
        <div style={{
          textAlign: "center", marginBottom: "4px",
          background: "linear-gradient(135deg, #fafafa 0%, #f5f0e8 50%, #fafafa 100%)",
          border: `1px solid ${RED}`, padding: "4px 10px",
        }}>
          <div style={{
            fontSize: `${titleFont}px`, fontWeight: "bold", color: RED,
            letterSpacing: "1.6px", textTransform: "uppercase", lineHeight: "14px",
          }}>
            ◈&nbsp; {title} &nbsp;◈
          </div>
        </div>

        {/* IC / Name / Date */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          background: "#f9f6f0", borderLeft: `3px solid ${RED}`,
          padding: "3px 9px", marginBottom: "3px", fontSize: "10px", lineHeight: "14px",
        }}>
          <div>
            <span style={{ color: "#666", fontStyle: "italic" }}>IC: </span>
            <strong style={{ letterSpacing: "0.6px" }}>{cert.certificateId}</strong>
          </div>
          <div>
            <span style={{ color: "#666", fontStyle: "italic" }}>Name: </span>
            <strong>{cert.ownerName}</strong>
          </div>
          <div>
            <span style={{ color: "#666", fontStyle: "italic" }}>Date: </span>
            <strong>
              {new Date(cert.createdAt || Date.now()).toLocaleDateString("en-IN",
                { day: "2-digit", month: "short", year: "numeric" })}
            </strong>
          </div>
        </div>

        {/* ── Results label (left) + NATURAL text (exact centre of card, no box) ── */}
        <div style={{
          display: "grid", gridTemplateColumns: "1fr auto 1fr", alignItems: "center",
          marginBottom: "3px",
        }}>
          <div style={{ fontSize: "8.5px", fontStyle: "italic", color: "#555", lineHeight: "12px" }}>
            The examination results are as follows:
          </div>
          <div style={{
            color: "#1a6fb5", fontWeight: "bold", fontSize: "12px", letterSpacing: "1.6px",
            textTransform: "uppercase", lineHeight: "20px", height: "20px",
            whiteSpace: "nowrap", textAlign: "center",
          }}>
            Natural {gem}
          </div>
          <div/>
        </div>

        {/* ── BODY ── */}
        <div style={{ display: "flex", gap: "12px", alignItems: "flex-start", flex: "1 0 auto" }}>

          {/* Results table */}
          <div style={{ flex: 1, minWidth: 0 }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <tbody>
                {rows.map((r, idx) => (
                  <tr key={r.label} style={{ background: idx % 2 === 0 ? "#fafaf8" : "#f4f0e8" }}>
                    <td style={{
                      fontWeight: "bold", color: RED, fontSize: `${lblFont}px`,
                      lineHeight: `${Math.round(valFont * 1.25)}px`,
                      padding: `${padV}px 8px`, width: "108px", whiteSpace: "nowrap",
                      verticalAlign: "baseline", borderLeft: `2px solid ${RED}`,
                    }}>{r.label}</td>
                    <td style={{
                      fontWeight: "bold", color: INK, fontSize: `${valFont}px`,
                      padding: `${padV}px 6px`, verticalAlign: "baseline",
                      lineHeight: `${Math.round(valFont * 1.25)}px`,
                      borderBottom: "1px solid #e8e0d0",
                    }}>{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            {hasComments && (
              <div style={{
                marginTop: "3px", fontSize: "8.5px", lineHeight: "12px",
                borderLeft: `2px solid ${GOLD}`, paddingLeft: "6px",
              }}>
                <strong>Specific Comments:</strong> {cert.specificComments}
              </div>
            )}
          </div>

          {/* Photo + QR */}
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: "5px", flexShrink: 0, width: `${photoW + 2}px` }}>
            <div style={{
              width: `${photoW}px`, height: `${photoH}px`, border: `1.6px solid ${RED}`,
              overflow: "hidden", background: "#f5f5f5", position: "relative",
              display: "flex", alignItems: "center", justifyContent: "center",
            }}>
              {imageBase64
                ? <img src={imageBase64} alt="jewelry" style={{ width: "100%", height: "100%", objectFit: "cover" }}/>
                : <span style={{ color: "#aaa", fontSize: "8px" }}>No Image</span>}
            </div>
            {cert.qrCode && (
              <div style={{ textAlign: "center" }}>
                <div style={{ fontSize: "6px", color: "#888", letterSpacing: "0.8px", marginBottom: "2px", textTransform: "uppercase", lineHeight: "8px" }}>
                  Scan to Verify
                </div>
                <div style={{ border: `1px solid ${RED}`, padding: "2px", display: "inline-block", lineHeight: 0 }}>
                  <img src={cert.qrCode} alt="QR" style={{ width: `${qrPx}px`, height: `${qrPx}px`, display: "block" }}/>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Conclusion */}
        <div style={{
          background: "linear-gradient(90deg, rgba(139,0,0,0.09), rgba(139,0,0,0))",
          borderLeft: `3px solid ${RED}`, padding: "3px 9px",
          display: "flex", gap: "8px", alignItems: "baseline", marginTop: "2px", marginBottom: "3px",
        }}>
          <span style={{ fontWeight: "bold", fontSize: "9.5px", color: RED, whiteSpace: "nowrap", lineHeight: "14px" }}>Conclusion:</span>
          <span style={{ fontWeight: "bold", fontSize: "10.5px", lineHeight: "14px" }}>
            {cert.conclusion || "Result Confirm Natural Origin"}
          </span>
        </div>

        {/* ── FOOTER ── */}
        <div style={{
          marginTop: "auto", borderTop: `1px solid ${GOLD}`, paddingTop: "4px",
          display: "flex", justifyContent: "space-between", alignItems: "flex-end",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <div style={{
              width: "34px", height: "34px", borderRadius: "50%",
              border: `1.5px solid ${RED}`, color: RED,
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              fontSize: "4.5px", letterSpacing: "0.3px", textTransform: "uppercase", lineHeight: "6px",
              background: "radial-gradient(circle, #fff9f0, #fff)",
            }}>
              <span style={{ fontSize: "7.5px", fontWeight: "bold", lineHeight: "9px" }}>GTL</span>
              <span>Bareilly</span>
              <span>Official</span>
            </div>
            <div style={{ fontSize: "8px", color: "#666", fontStyle: "italic", lineHeight: "11px" }}>
              <div>Authenticated by</div>
              <div style={{ fontWeight: "bold", color: INK, fontSize: "9px", fontStyle: "normal", lineHeight: "12px" }}>{GTL.name}</div>
            </div>
          </div>

          <div style={{ textAlign: "right", lineHeight: "11px" }}>
            <div style={{ width: "110px", height: dense === 2 ? "5px" : "8px", borderBottom: "1px solid #aaa", marginBottom: "2px", marginLeft: "auto" }}/>
            <div style={{ fontWeight: "bold", fontSize: "9.5px" }}>{GTL.owner}</div>
            <div style={{ fontSize: "7.5px", color: "#555" }}>{GTL.designation} · {GTL.qualifications}</div>
            <div style={{ fontStyle: "italic", fontSize: "7.5px", color: RED }}>Authorised Signatory</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── BACK PAGE ────────────────────────────────────────────────────────────────
export function CertBack({ backRef, logoSrc = LOGO_URL }) {
  const colRef = useFitToCard([logoSrc]);
  const bullet = (color, mark = "◆") => (
    <span style={{ color, flexShrink: 0, fontSize: "8.5px", lineHeight: "15px" }}>{mark}</span>
  );
  const line = { display: "flex", gap: "6px", marginBottom: "5px", lineHeight: "15px", fontSize: "10.5px" };

  return (
    <div ref={backRef} style={pageStyle}>
      <Frame logoSrc={logoSrc}/>

      <div ref={colRef} style={{ ...columnStyle, padding: "16px 28px 14px" }}>

        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
          <GTLLogo size={36} src={logoSrc}/>
          <div style={{ flex: 1, textAlign: "center", fontWeight: 900, fontSize: "14px", letterSpacing: "3px", lineHeight: "18px" }}>
            {GTL.name}
          </div>
          <div style={{ width: 36, flexShrink: 0 }}/>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "6px", margin: "5px 0 7px" }}>
          <div style={{ flex: 1, height: "1px", background: RED }}/>
          <span style={{ color: GOLD, fontSize: "9px", lineHeight: 1 }}>◆</span>
          <div style={{ flex: 1, height: "1px", background: RED }}/>
        </div>

        {/* Note */}
        <div style={{
          background: "#f9f6f0", border: `1px solid ${RED}`, borderLeft: `4px solid ${RED}`,
          padding: "6px 10px", marginBottom: "8px",
        }}>
          <div style={{ fontWeight: "bold", fontSize: "9.5px", color: RED, letterSpacing: "1.6px", marginBottom: "3px", textTransform: "uppercase", lineHeight: "13px" }}>Note</div>
          {BACK_NOTES.map((t, i) => (
            <div key={i} style={line}>{bullet(RED)}<span>{t}</span></div>
          ))}
        </div>

        {/* Diamond info */}
        <div style={{ background: "#f4f0e8", border: `1px solid ${GOLD}`, padding: "6px 10px", marginBottom: "8px" }}>
          <div style={{ fontWeight: "bold", fontSize: "9.5px", color: "#7a5c00", letterSpacing: "1.6px", marginBottom: "3px", textTransform: "uppercase", lineHeight: "13px" }}>
            General Information on Diamonds
          </div>
          {DIAMOND_INFO.map((t, i) => (
            <div key={i} style={line}>{bullet(GOLD, "◈")}<span>{t}</span></div>
          ))}
          <div style={{ paddingLeft: "16px", fontSize: "10px", lineHeight: "15px", fontWeight: "bold", color: "#444" }}>
            {TREATMENTS.join("   •   ")}
          </div>
        </div>

        {/* Grading info */}
        <div>
          {GRADING_INFO.map((t, i) => (
            <div key={i} style={line}>{bullet(RED)}<span>{t}</span></div>
          ))}
        </div>

        {/* Disclaimer */}
        <div style={{
          marginTop: "auto", borderTop: `1px solid ${GOLD}`, paddingTop: "5px",
          fontSize: "9px", color: "#555", lineHeight: "13px", fontStyle: "italic",
        }}>
          {DISCLAIMER}
        </div>
      </div>
    </div>
  );
}

// ─── Capture helper ───────────────────────────────────────────────────────────
// Native browser rendering (foreignObject) keeps text exactly where it appears on
// screen. If a browser can't do that, fall back to the standard html2canvas path.
function looksBlank(canvas) {
  try {
    const t = document.createElement("canvas");
    t.width = 48; t.height = 30;
    const c = t.getContext("2d");
    c.drawImage(canvas, 0, 0, 48, 30);
    const d = c.getImageData(0, 0, 48, 30).data;
    for (let i = 0; i < d.length; i += 4) {
      if (d[i + 3] > 0 && (d[i] < 245 || d[i + 1] < 245 || d[i + 2] < 245)) return false;
    }
    return true;
  } catch { return false; }
}

async function snapshot(html2canvas, el) {
  const base = {
    scale: 4, useCORS: true, allowTaint: true, backgroundColor: "#ffffff",
    logging: false, imageTimeout: 0, width: CARD_W, height: CARD_H,
  };
  try {
    const c = await html2canvas(el, { ...base, foreignObjectRendering: true });
    if (c && c.width > 0 && c.height > 0 && !looksBlank(c)) return c;
  } catch (err) {
    console.warn("Native render failed, using fallback:", err);
  }
  return html2canvas(el, base);
}

// ─── DOWNLOAD BUTTON ──────────────────────────────────────────────────────────
export function DownloadCertButton({ cert, imageUrl, compact = false }) {
  const [loading, setLoading]         = useState(false);
  const [imageBase64, setImageBase64] = useState(null);
  const [logoBase64, setLogoBase64]   = useState(null);
  const frontRef = useRef(null);
  const backRef  = useRef(null);

  useEffect(() => {
    if (imageUrl) toBase64(imageUrl).then(setImageBase64);
  }, [imageUrl]);

  useEffect(() => {
    toBase64(LOGO_URL).then(setLogoBase64);
  }, []);

  const handleDownload = async () => {
    setLoading(true);
    try {
      const [{ default: jsPDF }, { default: html2canvas }] = await Promise.all([
        import("jspdf"),
        import("html2canvas"),
      ]);

      if (document.fonts?.ready) await document.fonts.ready;
      await new Promise(r => setTimeout(r, 150));

      // True card size: 85.6 mm × 54 mm, landscape
      const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: [PDF_W_MM, PDF_H_MM] });
      const frontCanvas = await snapshot(html2canvas, frontRef.current);
      pdf.addImage(frontCanvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, PDF_W_MM, PDF_H_MM);

      pdf.addPage([PDF_W_MM, PDF_H_MM], "landscape");
      const backCanvas = await snapshot(html2canvas, backRef.current);
      pdf.addImage(backCanvas.toDataURL("image/jpeg", 0.95), "JPEG", 0, 0, PDF_W_MM, PDF_H_MM);

      pdf.save(`${cert.certificateId}-GTL-Certificate.pdf`);
    } catch (err) {
      console.error("PDF error:", err);
      alert("Could not generate PDF: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  const logoSrc = logoBase64 || LOGO_URL;

  return (
    <>
      <div aria-hidden="true"
        style={{ position: "fixed", left: "-9999px", top: 0, pointerEvents: "none", zIndex: -999 }}>
        <CertFront cert={cert} imageBase64={imageBase64} pageRef={frontRef} logoSrc={logoSrc} />
        <div style={{ marginTop: "20px" }}>
          <CertBack backRef={backRef} logoSrc={logoSrc} />
        </div>
      </div>

      <button
        onClick={handleDownload}
        disabled={loading}
        className={compact
          ? "flex-1 text-center py-2 rounded-sm text-[10px] tracking-[0.1em] uppercase border border-gold/40 text-gold hover:bg-gold/10 transition-colors"
          : "btn-gold flex-1 text-center px-8 py-4 rounded-sm text-xs"}
        style={compact ? {} : { minWidth: "240px" }}
      >
        {loading ? (
          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            <span style={{ width: "11px", height: "11px", border: "2px solid currentColor",
              borderTopColor: "transparent", borderRadius: "50%", display: "inline-block",
              animation: "spin 0.7s linear infinite" }} />
            Generating PDF…
          </span>
        ) : compact ? "↓ GTL PDF" : "↓ Download GTL Certificate PDF"}
      </button>
    </>
  );
}

// ─── Navbar logo ──────────────────────────────────────────────────────────────
export function GTLNavLogo() {
  return (
    <img src={LOGO_URL} alt="GTL" width="38" height="38"
      style={{ width: 38, height: 38, objectFit: "contain", flexShrink: 0 }} />
  );
}
