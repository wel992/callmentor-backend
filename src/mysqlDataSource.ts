import { DataSource, DataSourceOptions } from 'typeorm';
import { envConfigObj } from './config';

export const [dataSourceOptions] = envConfigObj()?.mysql;

export default new DataSource(dataSourceOptions as DataSourceOptions);
