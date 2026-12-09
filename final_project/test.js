/**
 * Simple smoke test for final_project/router/general.js
 * Verifies that the Axios-based routes work for all books, ISBN, author, title.
 *
 * Usage: node final_project/test.js
 */
process.env.PORT = process.env.PORT || '5055';

const axios = require('axios');
const app = require('./index.js');

const BASE = `http://localhost:${process.env.PORT}`;

const main = async () => {
  const results = [];
  const check = async (name, fn) => {
    try {
      const detail = await fn();
      results.push({ name, ok: true, detail });
    } catch (error) {
      results.push({ name, ok: false, detail: error.message });
    }
  };

  await check('GET / (all books)', async () => {
    const { status, data } = await axios.get(`${BASE}/`);
    if (status !== 200) throw new Error(`status ${status}`);
    if (Object.keys(data).length === 0) throw new Error('empty payload');
    return `${Object.keys(data).length} books`;
  });

  await check('GET /isbn/1', async () => {
    const { status, data } = await axios.get(`${BASE}/isbn/1`);
    if (status !== 200 || data.title !== 'Pride and Prejudice') throw new Error(`bad payload ${status}`);
    return data.title;
  });

  await check('GET /author/George Orwell', async () => {
    const { status, data } = await axios.get(`${BASE}/author/George%20Orwell`);
    if (status !== 200) throw new Error(`status ${status}`);
    const count = Object.keys(data).length;
    if (count !== 2) throw new Error(`expected 2 books, got ${count}`);
    return `${count} books`;
  });

  await check('GET /title/Animal Farm', async () => {
    const { status, data } = await axios.get(`${BASE}/title/Animal%20Farm`);
    if (status !== 200) throw new Error(`status ${status}`);
    if (Object.keys(data).length !== 1) throw new Error('expected 1 book');
    return 'Animal Farm';
  });

  await check('GET /isbn/999 -> 404', async () => {
    try {
      await axios.get(`${BASE}/isbn/999`);
      throw new Error('expected 404');
    } catch (error) {
      if (error.response && error.response.status === 404) return '404 as expected';
      throw error;
    }
  });

  await check('GET /author/Unknown -> 404', async () => {
    try {
      await axios.get(`${BASE}/author/Unknown`);
      throw new Error('expected 404');
    } catch (error) {
      if (error.response && error.response.status === 404) return '404 as expected';
      throw error;
    }
  });

  console.log('\n--- general.js smoke test ---');
  for (const r of results) {
    console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.name}: ${r.detail}`);
  }

  const failed = results.filter((r) => !r.ok).length;
  console.log(`\n${results.length - failed}/${results.length} passed\n`);
  process.exit(failed === 0 ? 0 : 1);
};

main();
