import { createServerFn } from "@tanstack/react-start";

export interface WebIntoAppBundleResponse {
  ok: boolean;
  fileName: string;
  mimeType: string;
  base64Data: string;
  byteLength: number;
  error?: string;
}

async function readPublicBinaryAsBase64(
  relPath: string,
  downloadName: string,
  mimeType: string,
): Promise<WebIntoAppBundleResponse> {
  try {
    const fs = await import("node:fs");
    const path = await import("node:path");
    const fullPath = path.resolve(process.cwd(), relPath);

    if (!fs.existsSync(fullPath)) {
      return {
        ok: false,
        fileName: "",
        mimeType: "",
        base64Data: "",
        byteLength: 0,
        error: `Arquivo ${relPath} não encontrado.`,
      };
    }

    const buffer = fs.readFileSync(fullPath);
    return {
      ok: true,
      fileName: downloadName,
      mimeType,
      base64Data: buffer.toString("base64"),
      byteLength: buffer.byteLength,
    };
  } catch (error) {
    return {
      ok: false,
      fileName: "",
      mimeType: "",
      base64Data: "",
      byteLength: 0,
      error:
        error instanceof Error
          ? error.message
          : "Erro ao ler arquivo binário no servidor.",
    };
  }
}

export const downloadWebIntoAppZipBinary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/radarb3-webintoapp.zip",
    "radarb3-webintoapp.zip",
    "application/zip",
  );
});

export const downloadWebIntoAppIconBinary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/icon-512.png",
    "radarb3-icon-512x512.png",
    "image/png",
  );
});

export const downloadGooglePlayFeatureBinary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/radarb3-feature-1024x500.png",
    "radarb3-googleplay-1024x500.png",
    "image/png",
  );
});

export const downloadPlayStorePhone1Binary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/playstore-phone-1-painel.png",
    "radarb3-telefone-1-painel-1080x1920.png",
    "image/png",
  );
});

export const downloadPlayStorePhone2Binary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/playstore-phone-2-grafico.png",
    "radarb3-telefone-2-grafico-1080x1920.png",
    "image/png",
  );
});

export const downloadPlayStorePhone3Binary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/playstore-phone-3-carteira.png",
    "radarb3-telefone-3-carteira-1080x1920.png",
    "image/png",
  );
});

export const downloadPlayStorePhone4Binary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/playstore-phone-4-whatsapp.png",
    "radarb3-telefone-4-alertas-1080x1920.png",
    "image/png",
  );
});

export const downloadPlayStoreTablet1Binary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/playstore-tablet-1-painel.png",
    "radarb3-tablet-1-painel-1920x1080.png",
    "image/png",
  );
});

export const downloadPlayStoreTablet2Binary = createServerFn({
  method: "GET",
}).handler(async (): Promise<WebIntoAppBundleResponse> => {
  return readPublicBinaryAsBase64(
    "public/playstore-tablet-2-carteira.png",
    "radarb3-tablet-2-carteira-1920x1080.png",
    "image/png",
  );
});
