'use strict';

const assert = require('node:assert/strict');
const { PassThrough, Writable } = require('node:stream');
const test = require('node:test');

const { AccountStore, parseAmount, runAccountApp } = require('./index');

test('ACC-001 initializes and displays the starting balance', async () => {
  const output = await runWithInput('1\n4\n');

  assert.match(output, /Current balance: 001000\.00/);
  assert.equal(countMenus(output), 2);
});

test('ACC-002 reports an invalid menu choice and continues without changing balance', async () => {
  const output = await runWithInput('5\n1\n4\n');

  assert.match(output, /Invalid choice, please select 1-4\./);
  assert.match(output, /Current balance: 001000\.00/);
  assert.equal(countMenus(output), 3);
});

test('ACC-003 credits the account and retains the updated balance', async () => {
  const output = await runWithInput('2\n125.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 001125\.00/);
  assert.match(output, /Current balance: 001125\.00/);
});

test('ACC-004 accepts a zero credit without changing the balance', async () => {
  const output = await runWithInput('2\n0.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 001000\.00/);
  assert.match(output, /Current balance: 001000\.00/);
});

test('ACC-005 debits less than the available balance', async () => {
  const output = await runWithInput('3\n250.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 000750\.00/);
  assert.match(output, /Current balance: 000750\.00/);
});

test('ACC-006 permits a debit equal to the available balance', async () => {
  const output = await runWithInput('3\n1000.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 000000\.00/);
  assert.match(output, /Current balance: 000000\.00/);
});

test('ACC-007 rejects a debit greater than the balance without changing it', async () => {
  const output = await runWithInput('3\n1000.01\n1\n4\n');

  assert.match(output, /Insufficient funds for this debit\./);
  assert.match(output, /Current balance: 001000\.00/);
  assert.doesNotMatch(output, /Amount debited\./);
});

test('ACC-008 accepts a zero debit without changing the balance', async () => {
  const output = await runWithInput('3\n0.00\n1\n4\n');

  assert.match(output, /Amount debited\. New balance: 001000\.00/);
  assert.match(output, /Current balance: 001000\.00/);
});

test('ACC-009 carries the balance across multiple operations', async () => {
  const output = await runWithInput('2\n100.00\n3\n40.00\n1\n4\n');

  assert.match(output, /Amount credited\. New balance: 001100\.00/);
  assert.match(output, /Amount debited\. New balance: 001060\.00/);
  assert.match(output, /Current balance: 001060\.00/);
});

test('ACC-010 exits and displays the goodbye message without another menu', async () => {
  const output = await runWithInput('4\n');

  assert.match(output, /Exiting the program\. Goodbye!/);
  assert.equal(countMenus(output), 1);
});

test('ACC-011 starts a fresh process with the initial balance', async () => {
  const firstRun = await runWithInput('2\n50.00\n4\n');
  const nextRun = await runWithInput('1\n4\n');

  assert.match(firstRun, /Amount credited\. New balance: 001050\.00/);
  assert.match(nextRun, /Current balance: 001000\.00/);
});

test('rejects a credit that would overflow the COBOL balance field without mutation', () => {
  const account = new AccountStore(99999998n);

  assert.equal(account.credit(parseAmount('0.01')), true);
  assert.equal(account.credit(parseAmount('0.01')), false);
  assert.equal(account.getBalance(), 99999999n);
});

async function runWithInput(text) {
  const input = new PassThrough();
  const output = createOutput();
  input.end(text);
  await runAccountApp({ input, output });
  return output.text();
}

function createOutput() {
  let text = '';
  const output = new Writable({
    write(chunk, encoding, callback) {
      text += chunk.toString();
      callback();
    },
  });

  output.text = () => text;
  return output;
}

function countMenus(output) {
  return (output.match(/Account Management System/g) ?? []).length;
}
