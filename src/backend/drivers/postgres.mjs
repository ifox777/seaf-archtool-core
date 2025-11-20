/*
  Copyright (C) 2025 Sber

  Licensed under the Apache License, Version 2.0 (the "License");
  you may not use this file except in compliance with the License.
  You may obtain a copy of the License at

          http://www.apache.org/licenses/LICENSE-2.0

  Unless required by applicable law or agreed to in writing, software
  distributed under the License is distributed on an "AS IS" BASIS,
  WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
  See the License for the specific language governing permissions and
  limitations under the License.

  Maintainers:
      Vladislav Markin <markinvy@yandex.ru>, Sber

  Contributors:
      Vladislav Markin <markinvy@yandex.ru>, Sber - 2025
      Saveliy Zaznobin <zaznobins@yandex.ru>, Sber - 2025
*/


// Подключение и работа с Postgres
import { Pool } from 'pg';
import {getLoggerWithTag} from '@global/logger/v2/logger.mjs';

const LOG_TAG = 'postgres-driver';
const logger = getLoggerWithTag(LOG_TAG);


export class PostgresCacheDriver {
  constructor(config) {
    this.pool = new Pool(config);
    this.tableName = 'cache';
  }

  async init() {
    const createTableQuery = `
      CREATE TABLE IF NOT EXISTS ${this.tableName}
      (
        id varchar(128) PRIMARY KEY,
        value text
      );
    `;

    try {
      const client = await this.pool.connect();
      try {
        await client.query(createTableQuery);
      } catch (err) {
        logger.error(() => `Error on cache table creation: ${err.toString()}`);
      } finally {
        client.release();
      }
    } catch (err) {
      logger.error(() => `Error on connection establish: ${err.toString()}`);
    }
  }

  async set(key, value) {
    const query = `
      INSERT INTO ${this.tableName} (id, value)
      VALUES ($1, $2)
      ON CONFLICT (id)
      DO UPDATE SET value = EXCLUDED.value;
    `;
    await this.queryWithPool(query, [key, value]);
  }

  async get(key) {
    const query = `SELECT value FROM ${this.tableName} WHERE id = $1`;
    const result = await this.queryWithPool(query, [key]);
    return result.rows[0]?.value ?? null;
  }

  async del(key) {
    const query = `DELETE FROM ${this.tableName} WHERE id = $1`;
    await this.queryWithPool(query, [key]);
  }
  
  async rename(from, to) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(`DELETE FROM ${this.tableName} WHERE id = $1`, [to]);
      await client.query(`UPDATE ${this.tableName} SET id = $2 WHERE id = $1`, [from, to]);
      await client.query('COMMIT');
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  async clear(key) {
    const query = `DELETE FROM ${this.tableName} WHERE id LIKE $1`;
    await this.queryWithPool(query, [key + '%']);
  }

  async retainClear(key, notKey) {
    const query = `DELETE FROM ${this.tableName} WHERE id LIKE $1 and not id LIKE $2`;
    await this.queryWithPool(query, [key + '%', notKey + '%']);
  }

  async close() {
    await this.pool.end();
  }

  async queryWithPool(query, params) {
    const client = await this.pool.connect();
    try {
      return await client.query(query, params);
    } finally {
      client.release();
    }
  }
}
let driver = null;

export default async function() {
  if (driver) return driver;

  driver = new PostgresCacheDriver({
    'connectionString': process.env.VUE_APP_DOCHUB_POSTGRES_URL,
    idleTimeoutMillis: 300000, // 5 минут вместо 30 секунд
    connectionTimeoutMillis: 5000,
    allowExitOnIdle: false // предотвращает закрытие при простое
  });
  await driver.init();

  logger.info(() => 'Postgres driver successfully initialized');

  return driver;
}
