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
