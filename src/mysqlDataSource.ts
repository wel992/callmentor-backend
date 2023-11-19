import { DataSource, DataSourceOptions } from 'typeorm';

export const dataSourceOptions: DataSourceOptions = {
    type: 'mysql',
    host: 'localhost',
    port: 3306,
    username: 'lalala',
    password: '123',
    database: 'Lalala',
    // entities: [userEntity],
    synchronize: true,
    logging: true,
};

export default new DataSource(dataSourceOptions);
