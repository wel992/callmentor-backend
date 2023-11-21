import { registerAs } from '@nestjs/config';
const devConfig = registerAs<Configurations>('development', () => ({}));
const prodConfig = registerAs<Configurations>('production', () => ({}));
const testConfig = registerAs<Configurations>('test', () => ({}));

const configObjMap = {
    development: devConfig,
    production: prodConfig,
    test: testConfig,
};

export default configObjMap[process.env.NODE_ENV];

export interface Configurations {
    database?: string;
}
