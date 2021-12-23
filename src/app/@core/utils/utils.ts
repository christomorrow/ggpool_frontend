
export class Utils {

  public static formatTebibyte(tebibyte: number, precision: number = 3) {
    const LABELS = ['TiB', 'PiB', 'EiB'];
    const BASE = 1024;
    for (let i = 0; i < LABELS.length; i++) {
      if (tebibyte < BASE) {
        return `${tebibyte.toFixed(precision)} ${LABELS[i]}`;
      }
      tebibyte = tebibyte / BASE;
    }
    return `${tebibyte.toFixed(precision)} EiB`;
  }

}
