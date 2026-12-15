import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import app from '../server.js';
import { connectDB, disconnectDB } from '../config/db.js';
import { seedInitialData } from '../utils/seedTemplates.js';

let server;
let baseUrl;

test.before(async () => {
  process.env.NODE_ENV = 'test';
  await connectDB();
  await seedInitialData();
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}/api`;
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await disconnectDB();
});

const request = async (path, { method = 'GET', body, token } = {}) => {
  const headers = {};
  if (body) headers['Content-Type'] = 'application/json';
  if (token) headers['Authorization'] = `Bearer ${token}`;

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const contentType = res.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) {
    const buf = Buffer.from(await res.arrayBuffer());
    return { status: res.status, buffer: buf };
  }
  const json = await res.json().catch(() => ({}));
  return { status: res.status, data: json };
};

test('Portify End-to-End API Flow', async () => {
  // 1. Health Check
  const health = await request('/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.success, true);

  // 2. Templates seeded (at least 8)
  const tplRes = await request('/templates');
  assert.equal(tplRes.status, 200);
  assert.ok(tplRes.data.templates.length >= 8, 'Expected at least 8 templates');
  const firstTemplate = tplRes.data.templates[0];
  const secondTemplate = tplRes.data.templates[1];

  // 3. Register User A & User B
  const regA = await request('/auth/register', {
    method: 'POST',
    body: { name: 'Adarsh Chodankar', email: 'adarsh@test.com', password: 'Password123' },
  });
  assert.equal(regA.status, 201);
  assert.ok(regA.data.token);
  const tokenA = regA.data.token;

  const regB = await request('/auth/register', {
    method: 'POST',
    body: { name: 'Other User', email: 'other@test.com', password: 'Password123' },
  });
  assert.equal(regB.status, 201);
  const tokenB = regB.data.token;

  // 4. Create Portfolio
  const createRes = await request('/portfolios', {
    method: 'POST',
    token: tokenA,
    body: {
      title: 'Adarsh Portfolio',
      templateId: firstTemplate._id,
      personalInformation: {
        fullName: 'Adarsh Chodankar',
        designation: 'Full-Stack Developer',
        location: 'Goa, India',
        email: 'adarsh@test.com',
        shortIntro: 'Building scalable web apps.',
      },
      about: {
        aboutMe: 'Passionate software engineer specializing in React, Node.js, and MongoDB.',
      },
      skills: [{ name: 'React', category: 'frameworks', level: 'Expert', proficiency: 95 }],
      projects: [{ name: 'Portify', description: 'AI portfolio builder', technologies: ['React', 'Node.js'] }],
    },
  });
  assert.equal(createRes.status, 201);
  const portfolio = createRes.data.portfolio;
  assert.equal(portfolio.slug, 'adarsh-chodankar');
  assert.equal(portfolio.status, 'draft');

  // 5. Ownership Protection (User B cannot access or edit User A's portfolio)
  const forbiddenGet = await request(`/portfolios/${portfolio._id}`, { token: tokenB });
  assert.equal(forbiddenGet.status, 403);
  const forbiddenPut = await request(`/portfolios/${portfolio._id}`, {
    method: 'PUT',
    token: tokenB,
    body: { title: 'Hacked' },
  });
  assert.equal(forbiddenPut.status, 403);

  // 6. Unpublished Portfolio is Protected from Public Access
  const draftPublic = await request(`/public/${portfolio.slug}`);
  assert.equal(draftPublic.status, 404);

  // 7. Live Editor Update & Template Switching
  const updateRes = await request(`/portfolios/${portfolio._id}`, {
    method: 'PUT',
    token: tokenA,
    body: {
      templateId: secondTemplate._id,
      themeSettings: { primaryColor: '#6d28d9', fontFamily: 'Space Grotesk', buttonStyle: 'pill' },
    },
  });
  assert.equal(updateRes.status, 200);
  assert.equal(updateRes.data.portfolio.templateId._id, secondTemplate._id);
  assert.equal(updateRes.data.portfolio.themeSettings.buttonStyle, 'pill');

  // 8. Slug Check
  const slugTaken = await request(`/portfolios/check-slug/${portfolio.slug}`, { token: tokenA });
  assert.equal(slugTaken.data.available, false);
  const slugFree = await request('/portfolios/check-slug/unique-new-slug-123', { token: tokenA });
  assert.equal(slugFree.data.available, true);

  // 9. Publish Portfolio & Verify Public Access
  const pubRes = await request(`/portfolios/${portfolio._id}/publish`, { method: 'PUT', token: tokenA });
  assert.equal(pubRes.status, 200);
  assert.equal(pubRes.data.portfolio.status, 'published');

  const publicGet = await request(`/public/${portfolio.slug}`);
  assert.equal(publicGet.status, 200);
  assert.equal(publicGet.data.portfolio.personalInformation.fullName, 'Adarsh Chodankar');

  // 10. Analytics Tracking & Retrieval
  const viewRes = await request(`/analytics/${portfolio._id}/view`, {
    method: 'POST',
    body: { section: 'projects' },
  });
  assert.equal(viewRes.status, 200);
  assert.equal(viewRes.data.tracked, true);

  const analyticsRes = await request(`/analytics/${portfolio._id}`, { token: tokenA });
  assert.equal(analyticsRes.status, 200);
  assert.ok(analyticsRes.data.analytics.totalViews >= 1);

  // 11. PDF Export
  const pdfRes = await request(`/portfolios/${portfolio._id}/pdf`, { token: tokenA });
  assert.equal(pdfRes.status, 200);
  assert.equal(pdfRes.buffer.subarray(0, 5).toString(), '%PDF-');

  // 12. AI Endpoints (Fallback / OpenAI)
  const aiAbout = await request('/ai/about-generator', {
    method: 'POST',
    token: tokenA,
    body: { fullName: 'Adarsh Chodankar', designation: 'Full-Stack Developer', skills: ['React', 'Node.js'] },
  });
  assert.equal(aiAbout.status, 200);
  assert.ok(aiAbout.data.generatedText.length > 10);

  const aiReview = await request('/ai/portfolio-review', {
    method: 'POST',
    token: tokenA,
    body: { portfolio },
  });
  assert.equal(aiReview.status, 200);
  assert.ok(typeof aiReview.data.review.completenessScore === 'number');

  // 13. Duplicate Portfolio
  const dupRes = await request(`/portfolios/${portfolio._id}/duplicate`, { method: 'POST', token: tokenA });
  assert.equal(dupRes.status, 201);
  assert.notEqual(dupRes.data.portfolio.slug, portfolio.slug);
  assert.equal(dupRes.data.portfolio.status, 'draft');

  // 14. Admin Access Control
  const userAdminDenied = await request('/admin/dashboard', { token: tokenA });
  assert.equal(userAdminDenied.status, 403);

  const adminLogin = await request('/auth/login', {
    method: 'POST',
    body: { email: process.env.ADMIN_EMAIL || 'admin@portify.app', password: process.env.ADMIN_PASSWORD || 'Admin@1234' },
  });
  assert.equal(adminLogin.status, 200);
  const adminToken = adminLogin.data.token;

  const adminDash = await request('/admin/dashboard', { token: adminToken });
  assert.equal(adminDash.status, 200);
  assert.ok(adminDash.data.stats.totalUsers >= 3);
  assert.ok(adminDash.data.stats.totalPortfolios >= 2);
});
