const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mongoose = require('mongoose');

// Configure test environment before loading app/config
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_only_finbridge_siy_jwt_secret_key_2026';

const config = require('../config/env');
config.jwtSecret = process.env.JWT_SECRET;

const app = require('../app');
const { connectDB } = require('../config/db');
const User = require('../models/User');
const Business = require('../models/Business');
const Transaction = require('../models/Transaction');
const Alert = require('../models/Alert');

describe('FinBridge SIY Backend API & Security Validation', () => {
  let server;
  let baseUrl;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('connectDB reports missing MONGODB_URI cleanly without crashing', async () => {
    const res = await connectDB('');
    assert.equal(res.connected, false);
    assert.equal(res.reason, 'MONGODB_URI_MISSING');
  });

  it('GET /api/health returns 200 and reports databaseConnected=false when offline', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.success, true);
    assert.equal(body.data.databaseConnected, false);
  });

  it('returns 503 DATABASE_UNAVAILABLE for DB routes when MongoDB is disconnected', async () => {
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ramesh Agarwal',
        email: 'ramesh@test.in',
        password: 'Password123',
      }),
    });
    assert.equal(res.status, 503);
    const body = await res.json();
    assert.equal(body.success, false);
    assert.equal(body.error.code, 'DATABASE_UNAVAILABLE');
  });
});

describe('FinBridge SIY Routes, Auth, Ownership & CSV Upload (Mocked Mongoose Store)', () => {
  let server;
  let baseUrl;

  // In-memory store strictly inside the test suite
  const usersStore = [];
  const businessesStore = [];
  const transactionsStore = [];

  // Save originals to restore cleanly
  const origReadyState = Object.getOwnPropertyDescriptor(mongoose.connection, 'readyState');
  const origUserFindOne = User.findOne;
  const origUserFindById = User.findById;
  const origUserCreate = User.create;
  const origBizFind = Business.find;
  const origBizFindById = Business.findById;
  const origBizCreate = Business.create;
  const origTxFind = Transaction.find;
  const origTxFindById = Transaction.findById;
  const origTxCreate = Transaction.create;
  const origTxCount = Transaction.countDocuments;
  const origTxInsertMany = Transaction.insertMany;
  const origAlertFind = Alert.find;

  let userAToken;
  let userBToken;
  let businessAId;
  let createdTxId;

  before(async () => {
    Object.defineProperty(mongoose.connection, 'readyState', {
      configurable: true,
      get: () => 1,
    });

    User.findOne = ({ email }) => {
      const found = usersStore.find((u) => u.email === email) || null;
      return {
        select: async () => found,
        then: (resolve) => resolve(found),
      };
    };

    User.findById = async (id) =>
      usersStore.find((u) => u._id.toString() === id.toString()) || null;

    User.create = async (data) => {
      const id = new mongoose.Types.ObjectId();
      const doc = {
        _id: id,
        fullName: data.fullName,
        email: data.email,
        passwordHash: data.passwordHash,
        phone: data.phone || '',
        role: data.role || 'OWNER',
        isActive: true,
        createdAt: new Date(),
        save: async function save() {
          return this;
        },
        toSafeObject: function toSafeObject() {
          return {
            id: this._id.toString(),
            fullName: this.fullName,
            email: this.email,
            phone: this.phone,
            role: this.role,
            isActive: this.isActive,
          };
        },
      };
      usersStore.push(doc);
      return doc;
    };

    Business.find = ({ ownerId }) => ({
      sort: async () =>
        businessesStore.filter((b) => b.ownerId.toString() === ownerId.toString()),
    });

    Business.findById = async (id) =>
      businessesStore.find((b) => b._id.toString() === id.toString()) || null;

    Business.create = async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...data,
        currency: 'INR',
        createdAt: new Date(),
        updatedAt: new Date(),
        save: async function save() {
          this.updatedAt = new Date();
          return this;
        },
      };
      businessesStore.push(doc);
      return doc;
    };

    Transaction.find = (filter) => {
      let items = transactionsStore.filter((t) => {
        if (filter.businessId && t.businessId.toString() !== filter.businessId.toString()) {
          return false;
        }
        if (filter.type && t.type !== filter.type) return false;
        if (filter.$or) {
          const matched = filter.$or.some((cond) => {
            const [k, regex] = Object.entries(cond)[0];
            return regex.test(t[k]);
          });
          if (!matched) return false;
        }
        return true;
      });
      const chain = {
        sort: () => chain,
        skip: (n) => {
          items = items.slice(n);
          return chain;
        },
        limit: async (n) => items.slice(0, n),
        then: (resolve) => resolve(items),
      };
      return chain;
    };

    Transaction.countDocuments = async (filter) =>
      transactionsStore.filter((t) =>
        filter.businessId ? t.businessId.toString() === filter.businessId.toString() : true
      ).length;

    Transaction.findById = async (id) =>
      transactionsStore.find((t) => t._id.toString() === id.toString()) || null;

    Transaction.create = async (data) => {
      const doc = {
        _id: new mongoose.Types.ObjectId(),
        ...data,
        isAnomaly: false,
        anomalyFlags: [],
        createdAt: new Date(),
        save: async function save() {
          return this;
        },
        deleteOne: async function deleteOne() {
          const idx = transactionsStore.findIndex(
            (x) => x._id.toString() === this._id.toString()
          );
          if (idx !== -1) transactionsStore.splice(idx, 1);
        },
      };
      transactionsStore.push(doc);
      return doc;
    };

    Transaction.insertMany = async (docs) => {
      const created = docs.map((d) => ({
        _id: new mongoose.Types.ObjectId(),
        ...d,
        isAnomaly: false,
        anomalyFlags: [],
        createdAt: new Date(),
      }));
      transactionsStore.push(...created);
      return created;
    };

    Alert.find = () => ({
      sort: async () => [],
    });

    await new Promise((resolve) => {
      server = app.listen(0, '127.0.0.1', () => {
        const { port } = server.address();
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });
  });

  after(async () => {
    if (origReadyState) {
      Object.defineProperty(mongoose.connection, 'readyState', origReadyState);
    }
    User.findOne = origUserFindOne;
    User.findById = origUserFindById;
    User.create = origUserCreate;
    Business.find = origBizFind;
    Business.findById = origBizFindById;
    Business.create = origBizCreate;
    Transaction.find = origTxFind;
    Transaction.findById = origTxFindById;
    Transaction.create = origTxCreate;
    Transaction.countDocuments = origTxCount;
    Transaction.insertMany = origTxInsertMany;
    Alert.find = origAlertFind;
    await new Promise((resolve) => server.close(resolve));
  });

  it('registers two users, validates inputs, hashes passwords, and issues JWTs', async () => {
    const badRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fullName: 'A', email: 'bad-email', password: '123' }),
    });
    assert.equal(badRes.status, 400);

    const regA = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Ramesh Agarwal',
        email: 'ramesh@agarwal.in',
        password: 'Password@123',
      }),
    });
    assert.equal(regA.status, 201);
    const bodyA = await regA.json();
    assert.ok(bodyA.data.token);
    assert.equal(bodyA.data.user.passwordHash, undefined);
    userAToken = bodyA.data.token;

    const regB = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        fullName: 'Other Owner',
        email: 'other@msme.in',
        password: 'Password@123',
      }),
    });
    assert.equal(regB.status, 201);
    userBToken = (await regB.json()).data.token;
  });

  it('logs in User A and protects /api/auth/profile', async () => {
    const unauth = await fetch(`${baseUrl}/api/auth/profile`);
    assert.equal(unauth.status, 401);

    const loginRes = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: 'ramesh@agarwal.in',
        password: 'Password@123',
      }),
    });
    assert.equal(loginRes.status, 200);
    const loginBody = await loginRes.json();
    assert.ok(loginBody.data.token);

    const profRes = await fetch(`${baseUrl}/api/auth/profile`, {
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    assert.equal(profRes.status, 200);
    const profBody = await profRes.json();
    assert.equal(profBody.data.user.email, 'ramesh@agarwal.in');
  });

  it('creates, reads, updates businesses and blocks cross-user access with 403', async () => {
    const createRes = await fetch(`${baseUrl}/api/business`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        businessName: 'Shree Ganesh Kirana & Mart',
        businessType: 'RETAIL',
        cashReserveBalance: 85000,
      }),
    });
    assert.equal(createRes.status, 201);
    const created = await createRes.json();
    businessAId = created.data.business.id;

    const listRes = await fetch(`${baseUrl}/api/business`, {
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    assert.equal(listRes.status, 200);
    assert.equal((await listRes.json()).data.businesses.length, 1);

    const updateRes = await fetch(`${baseUrl}/api/business/${businessAId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ city: 'Jaipur' }),
    });
    assert.equal(updateRes.status, 200);
    assert.equal((await updateRes.json()).data.business.city, 'Jaipur');

    // Cross-user access blocked
    const crossRes = await fetch(`${baseUrl}/api/business/${businessAId}`, {
      headers: { Authorization: `Bearer ${userBToken}` },
    });
    assert.equal(crossRes.status, 403);
  });

  it('creates, filters, updates, deletes transactions and uploads healthy_business.csv', async () => {
    const createTx = await fetch(`${baseUrl}/api/transactions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        businessId: businessAId,
        transactionDate: '2026-12-01',
        type: 'INCOME',
        category: 'Retail Sales',
        amount: 15000,
        description: 'Manual counter sale entry',
        referenceId: 'MAN-001',
      }),
    });
    assert.equal(createTx.status, 201);
    createdTxId = (await createTx.json()).data.transaction.id;

    // Upload real Day 1 CSV dataset
    const csvPath = path.join(__dirname, '..', '..', 'dataset', 'healthy_business.csv');
    const csvBytes = fs.readFileSync(csvPath);
    const formData = new FormData();
    formData.append('businessId', businessAId);
    formData.append(
      'file',
      new Blob([csvBytes], { type: 'text/csv' }),
      'healthy_business.csv'
    );

    const uploadRes = await fetch(`${baseUrl}/api/transactions/upload`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userAToken}` },
      body: formData,
    });
    assert.equal(uploadRes.status, 201);
    const uploadBody = await uploadRes.json();
    assert.equal(uploadBody.data.insertedCount, 35);
    assert.equal(uploadBody.data.rejectedCount, 0);

    // Filter transactions
    const listTx = await fetch(
      `${baseUrl}/api/transactions?businessId=${businessAId}&type=INCOME&search=kirana`,
      { headers: { Authorization: `Bearer ${userAToken}` } }
    );
    assert.equal(listTx.status, 200);
    const listBody = await listTx.json();
    assert.ok(listBody.data.transactions.length >= 1);

    // Update & delete single transaction
    const updTx = await fetch(`${baseUrl}/api/transactions/${createdTxId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({ amount: 16500 }),
    });
    assert.equal(updTx.status, 200);
    assert.equal((await updTx.json()).data.transaction.amount, 16500);

    const delTx = await fetch(`${baseUrl}/api/transactions/${createdTxId}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${userAToken}` },
    });
    assert.equal(delTx.status, 200);
  });

  it('computes Day 4 analytics summary, FHI health, forecast, alerts, and simulation', async () => {
    const sumRes = await fetch(
      `${baseUrl}/api/analytics/summary?businessId=${businessAId}`,
      { headers: { Authorization: `Bearer ${userAToken}` } }
    );
    assert.equal(sumRes.status, 200);
    const sumBody = await sumRes.json();
    assert.equal(sumBody.data.totalIncome, 352950);
    assert.equal(sumBody.data.totalExpense, 134350);
    assert.equal(sumBody.data.totalRepayment, 21500);
    assert.equal(sumBody.data.netCashFlow, 197100);

    const healthRes = await fetch(
      `${baseUrl}/api/analytics/health?businessId=${businessAId}`,
      { headers: { Authorization: `Bearer ${userAToken}` } }
    );
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.data.status, 'READY');
    assert.ok(healthBody.data.fhiScore >= 75);
    assert.equal(healthBody.data.riskBand, 'HEALTHY');

    const fcRes = await fetch(
      `${baseUrl}/api/analytics/forecast?businessId=${businessAId}`,
      { headers: { Authorization: `Bearer ${userAToken}` } }
    );
    assert.equal(fcRes.status, 200);
    const fcBody = await fcRes.json();
    assert.equal(fcBody.data.dailyProjections.length, 30);

    const alertRes = await fetch(
      `${baseUrl}/api/analytics/alerts?businessId=${businessAId}`,
      { headers: { Authorization: `Bearer ${userAToken}` } }
    );
    assert.equal(alertRes.status, 200);
    const alertBody = await alertRes.json();
    assert.ok(Array.isArray(alertBody.data.recommendations));

    const simRes = await fetch(`${baseUrl}/api/analytics/simulate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${userAToken}`,
      },
      body: JSON.stringify({
        businessId: businessAId,
        incomeChangePercent: -20,
        receivableDelayDays: 7,
      }),
    });
    assert.equal(simRes.status, 200);
    const simBody = await simRes.json();
    assert.ok(simBody.data.balanceDifference < 0);
    assert.equal(simBody.data.simulatedForecast.dailyProjections.length, 30);
  });
});
