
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

  public static formatPebibyte(tebibyte: number, precision: number = 3) {
    return (tebibyte / 1024).toFixed(precision);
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
  * @return   {Map} Orderd dict of data with 24 hour in 10 minute increment time slot.
  */
  public static createTimeBuckets(dataDict: {[key: string]: any[]}, valueName, is_sum) {
    const dataKeys = Object.keys(dataDict);
    const bucketedData = new Map();

    // 1. Generate 144x10 minute slots for one day as dictionary keys starting from a day ago.
    const dateNow = new Date();
    const minuteDiff = dateNow.getMinutes() - Math.floor(dateNow.getMinutes() / 10) * 10;
    const timeADayAgo = dateNow.getTime() - (24 * 60 * 60 * 1000) - (minuteDiff * 60 * 1000);
    const startDate = new Date(timeADayAgo);
    for (let i = 0; i < 144; i++) {
      startDate.setMinutes(startDate.getMinutes() + 10);
      const dayStr: number = startDate.getDate();
      const hourStr: string = startDate.getHours().toString().padStart(2, '0');
      const minStr: string = startDate.getMinutes().toString().padStart(2, '0');
      const timeSlot: string = `${dayStr}:${hourStr}:${minStr}`;
      const data = {};
      dataKeys.forEach((key: string) => {
        data[key] = 0;
      });
      bucketedData.set(timeSlot, data);
    }
    const lastTimeSlot = Array.from(bucketedData.keys()).pop();

    let hasLastValue = false;
    for (const [key, dataList] of Object.entries(dataDict)) {
      let timeSlot = '';
      for (let i = 0; i < dataList.length; i++) {
        const data = dataList[i];
        const date = new Date(data.date);
        const bucketDay: number = date.getDate();
        const bucketHour: number = date.getHours();
        const bucketMin: number = date.getMinutes();
        const bucketHourStr: string = bucketHour.toString().padStart(2, '0');
        const bucketMinStr: string = (Math.floor(bucketMin / 10) * 10).toString().padStart(2, '0');
        timeSlot = `${bucketDay}:${bucketHourStr}:${bucketMinStr}`;
        if (bucketedData.has(timeSlot)) {
          const bucketItem = bucketedData.get(timeSlot);
          if (is_sum) {
            bucketItem[key] += data[valueName];
          } else {
            bucketItem[key] = data[valueName];
          }
        }
      }
      if (lastTimeSlot === timeSlot) {
        hasLastValue = true;
      }
    }
    // Delete last bucket if we don't have any value.  This prevents graph dipping to 0.
    if (!hasLastValue) {
      bucketedData.set(lastTimeSlot, {});
    }
    return bucketedData;
  }

  public static roundPrecision(value: number, precision: number) {
    const decimal_place = 10 ** precision;
    return Math.round(value * decimal_place) / decimal_place;
  }

  public static getAverageSeries(series) {
    // Creates an average line over |series|.
    // TODO: There's a better implementation called cubic regression (best fit line).
    const averages: number[] = [];
    const getAverage = (array) => array.reduce((a, b) => a + b) / array.length;
    const avgWindow = 4;
    for (let i = 0; i < series.length; i++) {
      const startIndex = Math.max(0, i - avgWindow);
      const endIndex = Math.max(0, i + avgWindow);
      const avgValue = Utils.roundPrecision(getAverage(series.slice(startIndex, endIndex)), 3);
      averages.push(avgValue);
    }
    return averages;
  }

  public static numDaysBetween(d1, d2) {
    const diff = Math.abs(d1.getTime() - d2.getTime());
    return diff / (1000 * 60 * 60 * 24);
  }

  public static getFutureDateDeltaFromDay(day) {
    const DAYS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayIndex = DAYS.indexOf(day) + 1;
    if (dayIndex === 0) {
      return null;
    }
    const dateNow = new Date();
    const futureDate = new Date();
    let futureIndex = (dayIndex + (7 - dateNow.getUTCDay())) % 7;
    if (futureIndex === 0) {
      futureIndex = 7;
    }
    futureDate.setUTCDate(dateNow.getUTCDate() + futureIndex);
    futureDate.setUTCHours(0, 0, 0, 0);
    return futureDate.getTime() - dateNow.getTime();
  }

  public static formatTotalSeconds(deltaDate) {
    const _second = 1000;
    const _minute = _second * 60;
    const _hour = _minute * 60;
    const _day = _hour * 24;
    const days = Math.floor(deltaDate / _day);
    const hours = Math.floor((deltaDate % _day) / _hour);
    const minutes = Math.floor((deltaDate % _hour) / _minute);
    const seconds = Math.floor((deltaDate % _minute) / _second);
    let results = '';
    results += days > 0 ? `${days}d ` : '';
    results += hours > 0 ? `${hours}h ` : '';
    results += minutes > 0 ? `${minutes}m ` : '';
    results += seconds > 0 ? `${seconds}s` : '';
    return results;
  }
}
