import QRCode from "qrcode";

export async function qrSvg(url: string): Promise<string> {
  return QRCode.toString(url, {
    type: "svg",
    margin: 1,
    width: 256,
    color: {
      dark: "#141612",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });
}

export async function qrDataUrl(url: string): Promise<string> {
  return QRCode.toDataURL(url, {
    margin: 1,
    width: 320,
    color: {
      dark: "#141612",
      light: "#ffffff",
    },
    errorCorrectionLevel: "M",
  });
}
