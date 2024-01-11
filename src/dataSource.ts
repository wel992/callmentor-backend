import { DataSource, DataSourceOptions } from 'typeorm';
import { envConfigObj } from './config';

export const [dataSourceOptions] = envConfigObj()?.databases;

export default new DataSource(dataSourceOptions as DataSourceOptions);
