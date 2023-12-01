import * as dayjs from 'dayjs';
import * as utc from 'dayjs/plugin/utc';

export const removeObjectArrDuplicates = <Ret = any[]>(
    objArr: Ret[],
    referenceField: string | number
) => {
    const resultMap = new Map<typeof referenceField, Ret>();
    objArr.forEach(
        obj =>
            !resultMap.has(obj[referenceField]) && resultMap.set(obj[referenceField], obj)
    );
    return Array.from(resultMap.values());
};

// Another method
// const retServiceTypes = Object.values(
//     serviceEntities
//         .map<FilterData>(({ serviceType: { id, name } }) => ({
//             id,
//             prompt: name,
//         }))
//         .reduce<Record<number, FilterData>>((reducedObj, { id, prompt }) => {
//             if (reducedObj[id]) {
//                 return reducedObj;
//             }
//             reducedObj[id] = { id, prompt };
//             return reducedObj;
//         }, {})
// );

/**
 * Get the formatted date according to the string of tokens passed in.
 *
 * To escape characters, wrap them in square brackets (e.g. [MM]).
 * ```
 * dayjs().format()// => current date in ISO8601, without fraction seconds e.g. '2020-04-02T08:02:17-05:00'
 * dayjs('2019-01-25').format('[YYYYescape] YYYY-MM-DDTHH:mm:ssZ[Z]')// 'YYYYescape 2019-01-25T00:00:00-02:00Z'
 * dayjs('2019-01-25').format('DD/MM/YYYY') // '25/01/2019'
 * ```
 * Docs: https://day.js.org/docs/en/display/format
 * @param dateObj
 * @param formatStr
 */
export const convertUTCToFormatedDateStr = (dateObj: Date, formatTemplate: string) => {
    dayjs.extend(utc);
    return dayjs.utc(dateObj).format(formatTemplate);
};
