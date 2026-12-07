import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { createServer as createNetServer } from 'node:net';
import { after, before, test } from 'node:test';
import bcrypt from 'bcryptjs';
import { parse } from 'dotenv';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';

const testUrl = process.env.TEST_DATABASE_URL;
if (!testUrl) throw new Error('Set TEST_DATABASE_URL to a disposable local database named portfolio_test.');
const parsedUrl = new URL(testUrl);
if (!['localhost', '127.0.0.1', '[::1]'].includes(parsedUrl.hostname) || parsedUrl.pathname !== '/portfolio_test') {
  throw new Error('Tests require a local database named portfolio_test; remote databases are not allowed.');
}

process.env.DATABASE_URL = testUrl;
process.env.JWT_SECRET = 'ci-only-secret-not-for-production';
process.env.LLM_PROVIDER = '';

const { createServer } = await import('../mcp-server/server.js');
const { generateToken } = await import('../src/lib/jwt.js');
const { getPrisma } = await import('../src/lib/prisma.js');
const prisma = getPrisma();
const adminToken = generateToken({ isAuthenticated: true, role: 'admin' });
const memberToken = generateToken({ isAuthenticated: true, role: 'member' });
const adminId = 'ci-admin@example.test';
const adminPassword = 'ci-test-password';
let child;
let baseUrl;
let client;
let mcpServer;

async function freePort() {
  const server = createNetServer();
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  await new Promise((resolve, reject) => server.close((err) => err ? reject(err) : resolve()));
  return port;
}

async function waitForServer(url) {
  for (let attempt = 0; attempt < 100; attempt++) {
    if (child.exitCode !== null) throw new Error(`Next.js exited with code ${child.exitCode}`);
    try {
      await fetch(`${url}/api/blog`);
      return;
    } catch {
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  }
  throw new Error('Next.js did not start within 20 seconds');
}

function parseTool(result) {
  assert.notEqual(result.isError, true, JSON.stringify(result));
  return JSON.parse(result.content[0].text);
}

before(async () => {
  const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
  client = new Client({ name: 'ci-integration-tests', version: '1.0.0' });
  mcpServer = createServer();
  await mcpServer.connect(serverTransport);
  await client.connect(clientTransport);

  const port = await freePort();
  baseUrl = `http://127.0.0.1:${port}`;
  const passwordHash = await bcrypt.hash(adminPassword, 4);
  // Next expands dollar signs from inherited variables when that key also
  // appears in an env file. Escape only for local runs with such a file.
  const hasPasswordInEnvFile = ['.env.production.local', '.env.local', '.env.production', '.env']
    .some((path) => existsSync(path) && Object.hasOwn(parse(readFileSync(path)), 'ADMIN_PASSWORD'));
  child = spawn(process.execPath, ['node_modules/next/dist/bin/next', 'start', '-p', String(port)], {
    env: {
      ...process.env,
      ADMIN_ID: adminId,
      ADMIN_PASSWORD: hasPasswordInEnvFile ? passwordHash.replaceAll('$', '\\$') : passwordHash,
    },
    stdio: ['ignore', 'ignore', 'inherit'],
  });
  await waitForServer(baseUrl);
});

after(async () => {
  if (child && child.exitCode === null) {
    const exited = once(child, 'exit');
    child.kill('SIGTERM');
    await exited;
  }
  await client?.close();
  await mcpServer?.close();
  await prisma.$disconnect();
});

test('seeded homepage, project and sitemap render', async () => {
  const home = await fetch(baseUrl);
  assert.equal(home.status, 200);
  assert.match(await home.text(), /Himesh/i);
  assert.equal((await fetch(`${baseUrl}/projects/nepal-denim`)).status, 200);
  assert.equal((await fetch(`${baseUrl}/projects/does-not-exist`)).status, 404);
  assert.equal((await fetch(`${baseUrl}/sitemap.xml`)).status, 200);
});

test('HTTP login and blog routes enforce sessions and support CRUD', async () => {
  const blog = { title: 'CI test blog', description: 'A test blog description', image: 'https://example.test/image.png', body: 'A sufficiently long test blog body.' };
  const request = (method, body, cookie) => fetch(`${baseUrl}/api/blog`, {
    method,
    headers: { 'content-type': 'application/json', ...(cookie ? { cookie } : {}) },
    body: JSON.stringify(body),
  });

  assert.equal((await request('POST', blog)).status, 401);
  assert.equal((await request('POST', blog, 'accessToken=invalid')).status, 401);
  assert.equal((await request('POST', blog, `accessToken=${memberToken}`)).status, 403);
  assert.equal((await request('POST', { ...blog, title: 'x' }, `accessToken=${adminToken}`)).status, 400);

  const login = await fetch(`${baseUrl}/api/admin-login`, {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ Id: adminId, password: adminPassword }),
  });
  assert.equal(login.status, 200, JSON.stringify(await login.clone().json()));
  const cookie = login.headers.get('set-cookie');
  assert.match(cookie, /HttpOnly/i);
  const created = await request('POST', blog, cookie.split(';')[0]);
  assert.equal(created.status, 201);
  const id = (await created.json()).blog.id;
  try {
    const list = await fetch(`${baseUrl}/api/blog`);
    assert.equal(list.status, 200);
    assert.ok((await list.json()).blogs.some((item) => item.id === id));
    const updated = await request('PATCH', { id, title: 'Updated CI title' }, `accessToken=${adminToken}`);
    assert.equal(updated.status, 200);
    assert.equal((await updated.json()).blog.title, 'Updated CI title');
    const deleted = await request('DELETE', { id }, `accessToken=${adminToken}`);
    assert.equal(deleted.status, 200);
    assert.equal((await deleted.json()).blog.id, id);
  } finally {
    await prisma.blog.deleteMany({ where: { id } });
  }
});

test('MCP tools expose public data and enforce admin authorization', async () => {
  const tools = (await client.listTools()).tools.map((tool) => tool.name);
  for (const name of ['get_experience_info', 'create_blog', 'update_blog', 'delete_blog']) assert.ok(tools.includes(name));
  const experience = await client.callTool({ name: 'get_experience_info', arguments: { query: 'experience' } });
  assert.ok(Array.isArray(parseTool(experience).experience));

  const args = { title: 'MCP test blog', description: 'A test blog description', image: 'https://example.test/image.png', body: 'A sufficiently long test blog body.' };
  for (const token of ['invalid', memberToken]) {
    const denied = await client.callTool({ name: 'create_blog', arguments: { ...args, accessToken: token } });
    assert.equal(denied.isError, true);
  }
  const created = parseTool(await client.callTool({ name: 'create_blog', arguments: { ...args, accessToken: adminToken } }));
  const id = created.blog.id;
  try {
    const updated = parseTool(await client.callTool({ name: 'update_blog', arguments: { accessToken: adminToken, blogId: id, title: 'Updated MCP title' } }));
    assert.equal(updated.blog.title, 'Updated MCP title');
    const deleted = parseTool(await client.callTool({ name: 'delete_blog', arguments: { accessToken: adminToken, blogId: id } }));
    assert.equal(deleted.deletedBlog.id, id);
  } finally {
    await prisma.blog.deleteMany({ where: { id } });
  }
});
