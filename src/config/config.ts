import { registerAs } from '@nestjs/config';

const devConfig = registerAs<Configurations>(process.env.NODE_ENV, () => ({}));
const prodConfig = registerAs<Configurations>(process.env.NODE_ENV, () => ({}));
const testConfig = registerAs<Configurations>(process.env.NODE_ENV, () => ({}));

const configObjMap = {
    development: devConfig,
    production: prodConfig,
    test: testConfig,
};

export default configObjMap[process.env.NODE_ENV];

export interface Configurations {
    database?: string;
}
