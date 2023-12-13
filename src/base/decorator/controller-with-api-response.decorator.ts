// import { Controller, Get, RequestMethod, applyDecorators } from '@nestjs/common';
// import { METHOD_METADATA } from '@nestjs/common/constants';
// import { ApiExtraModels, ApiResponse, getSchemaPath } from '@nestjs/swagger';
// import 'reflect-metadata';
// import { OKResponse } from '../interceptor/common-response.interceptor';
// import { Paginate } from 'nestjs-paginate';

// /*
//     Reflect.getMetadata(
//             METHOD_METADATA,
//             target.prototype[property]
//             // target.prototype[property]
//             // property
//     );
//     和
//     Reflect.getMetadata(
//             METHOD_METADATA,
//             target.prototype
//             // target.prototype[property]
//             property
//     );
//     两者不一样，我没学到家，我也不知道为什么。。
//     已解决：
//     gpt的答案：
//     Reflect.getMetadata 是用于从对象的元数据中读取信息的函数。在 JavaScript 中，元数据通常用于存储关于数据的数据，比如数据的类型，创建日期，或者其他与数据相关但并非数据本身的信息。
// 在你给出的两个例子中，Reflect.getMetadata 的使用方式稍有不同，这导致了它们返回的结果也不同。
// Reflect.getMetadata(METHOD_METADATA, target.prototype[property]):
// 这个调用试图从 target.prototype[property] 这个方法对象上获取元数据。换句话说，它正在尝试获取与特定方法关联的元数据。
// 2. Reflect.getMetadata(METHOD_METADATA, target.prototype, property):
// 这个调用试图从 target.prototype 对象上获取名为 property 的元数据。这意味着它正在尝试获取与目标对象的特定属性关联的元数据。
// 两者的主要区别在于他们获取元数据的对象不同。第一个是从方法对象本身获取元数据，而第二个是从对象的原型（也就是该对象所属的类）上获取关于某个属性的元数据。因此，如果方法和属性有不同的元数据，或者只在其中一个上定义了元数据，那么这两个调用将返回不同的结果。
// */

// // console.log(RequestMethod);

// // console.log(Object.values(RequestMethod).filter(value => typeof value === 'number'));

// /* eslint-disable @typescript-eslint/ban-types */
// const ControllerWithApiResponseDoc: ClassDecorator = target => {
//     applyDecorators(Controller())(target);

//     const requestMethods = Object.values(RequestMethod).filter(
//         value => typeof value === 'number'
//     );
//     const aaa = Reflect.ownKeys(target.prototype)
//         .filter(property =>
//             requestMethods.includes(
//                 Reflect.getOwnMetadata(METHOD_METADATA, target.prototype[property])
//             )
//         )
//         .forEach(property => {
//             applyDecorators(
//                 ApiExtraModels(OKResponse),
//                 ApiResponse({
//                     //   status:'ccc',
//                     schema: {
//                         allOf: [
//                             { $ref: getSchemaPath(OKResponse) },
//                             {
//                                 properties: {
//                                     //   data: '',
//                                 },
//                             },
//                         ],
//                     },
//                 })
//             )(
//                 target.prototype,
//                 property,
//                 Object.getOwnPropertyDescriptor(target.prototype, property)
//             );
//         });
//     // console.log(aaa);
// };

// const Lalala: MethodDecorator = (target, key, descriptor) => {
//     Reflect.defineMetadata(METHOD_METADATA, 'get', target, key);
//     console.log(Object.getOwnPropertyDescriptor(target, 'ccc'));

//     return descriptor;
// };

// const Xixixi: ClassDecorator = target => {
//     console.log(
//         Reflect.ownKeys(target.prototype).forEach(property => console.log(property))
//     );
// };

// // @Xixixi
// // @ControllerWithApiResponseDoc
// // // @Controller()
// // class Aaa {
// //     // @Reflect.metadata(METHOD_METADATA, 'get')
// //     // @Lalala
// //     @Get()
// //     ccc() {
// //         console.log('lalala');
// //     }
// //     @Get()
// //     bbb() {
// //         console.log('lalala');
// //     }
// //     t66() {
// //         console.log('lalala');
// //     }
// // }
