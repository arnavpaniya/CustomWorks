declare module "qrcode" {
  export interface QRCodeOptions {
    width?: number;
    margin?: number;
    errorCorrectionLevel?: "L" | "M" | "Q" | "H";
  }
  export function toDataURL(text: string, options?: QRCodeOptions): Promise<string>;
}
