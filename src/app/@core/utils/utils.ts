
export class Utils {

  public static formatTebibyte(tebibyte: number, precision: number = 3) {
    const LABELS = ['TiB', 'PiB', 'EiB'];
    const BASE = 1024;
    for (let i = 0; i < LABELS.length; i++) {
      if (tebibyte < BASE) {
        return [tebibyte.toFixed(precision), LABELS[i]];
      }
      tebibyte = tebibyte / BASE;
    }
    return [tebibyte.toFixed(precision), 'EiB'];
  }

  /**
  * Create a 24 hour from now bucket of 10 minute increments.
  * Note data pass 24 hours from now will be ommitted.
  * Transform data into format:
  * {   # 144 (24 hours * 6 (10-minutes)) time slots
  *     "21:00": {
  *         "validPoints": 123,     # Sum of all harvesters for slot
  *         "invalidPoints": 133,   # Sum of all harvesters for slot
  *     },
  *     "21:10": {...},
  *     "21:20": {...},
  *     ...,
  *     "20:50": {...},
  * }
  * @param    {String} dataDict  Dict of objects.  Objects must contain attributes 'date'.
  * @param    {String} valueName  The property name of data (e.g. size, avg).
  * @param    {Boolean} is_sum  Whether data is an aggregate, otherwise we take the last data point.
  * @return   {Dict} Dicionary of data with 24 hour in 10 minute increment time slot.
  */
  public static createTimeBuckets(dataDict: {[key: string]: any[]}, valueName, is_sum) {
    const dataKeys = Object.keys(dataDict);
    const bucketedData = {};
    const dateNow = new Date();
    const aDayAgo = dateNow.getTime() - (24 * 60 * 60 * 1000);

    // 1. Generate 10 minute slots for one day as dictionary keys.
    for (let hour: number = 0; hour < 24; hour++) {
      for (let min: number = 0; min < 60; min += 10) {
        const hourStr: string = hour.toString().padStart(2, '0');
        const minStr: string = min.toString().padStart(2, '0');
        const timeSlot: string = `${hourStr}:${minStr}`;
        bucketedData[timeSlot] = {};
        dataKeys.forEach((key: string) => {
          bucketedData[timeSlot][key] = 0;
        });
      }
    }

    for (const [key, dataList] of Object.entries(dataDict)) {
      for (let i = 0; i < dataList.length; i++) {
        const data = dataList[i];
        const date = new Date(data.date);
        if (date.getTime() >= aDayAgo) {
          const bucketHour: number = date.getHours();
          const bucketMin: number = date.getMinutes();
          const bucketHourStr: string = bucketHour.toString().padStart(2, '0');
          const bucketMinStr: string = (Math.floor(bucketMin / 10) * 10).toString().padStart(2, '0');
          const timeSlot = `${bucketHourStr}:${bucketMinStr}`;
          if (key in bucketedData[timeSlot] && is_sum) {
            bucketedData[timeSlot][key] += data[valueName];
          } else {
            bucketedData[timeSlot][key] = data[valueName];
          }
        }
      }
    }
    return bucketedData;
  }

}
