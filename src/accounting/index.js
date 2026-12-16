'use strict';

const readline = require('node:readline');

const STARTING_BALANCE_CENTS = 100000n;
const MAX_BALANCE_CENTS = 99999999n;

class AccountStore {
  #balanceCents;

  constructor(balanceCents = STARTING_BALANCE_CENTS) {
    if (
      typeof balanceCents !== 'bigint' ||
      balanceCents < 0n ||
      balanceCents > MAX_BALANCE_CENTS
    ) {
      throw new RangeError('Balance must be between 0.00 and 999999.99.');
    }

    this.#balanceCents = balanceCents;
  }

  getBalance() {
    return this.#balanceCents;
  }

  credit(amountCents) {
    assertValidAmount(amountCents);

    const updatedBalance = this.#balanceCents + amountCents;
    if (updatedBalance > MAX_BALANCE_CENTS) {
      return false;
    }

    this.#balanceCents = updatedBalance;
    return true;
  }

  debit(amountCents) {
    assertValidAmount(amountCents);

    if (this.#balanceCents < amountCents) {
      return false;
    }

    this.#balanceCents -= amountCents;
    return true;
  }
}

function assertValidAmount(amountCents) {
  if (
    typeof amountCents !== 'bigint' ||
    amountCents < 0n ||
    amountCents > MAX_BALANCE_CENTS
  ) {
    throw new RangeError('Amount must be between 0.00 and 999999.99.');
  }
}

function parseAmount(input) {
  if (typeof input !== 'string') {
    return null;
  }

  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(input.trim());
  if (!match) {
    return null;
  }

  const wholeUnits = BigInt(match[1]);
  const fractionalUnits = BigInt((match[2] ?? '').padEnd(2, '0'));
  const amountCents = wholeUnits * 100n + fractionalUnits;

  return amountCents <= MAX_BALANCE_CENTS ? amountCents : null;
}

function formatAmount(amountCents) {
  const wholeUnits = (amountCents / 100n).toString().padStart(6, '0');
  const fractionalUnits = (amountCents % 100n).toString().padStart(2, '0');
  return `${wholeUnits}.${fractionalUnits}`;
}

async function runAccountApp({
  input = process.stdin,
  output = process.stdout,
  account = new AccountStore(),
} = {}) {
  const lineReader = readline.createInterface({ input, crlfDelay: Infinity });
  const lines = lineReader[Symbol.asyncIterator]();

  async function prompt(message) {
    output.write(`${message}\n`);
    const result = await lines.next();
    return result.done ? null : result.value.trim();
  }

  try {
    while (true) {
      output.write(
        '--------------------------------\n' +
          'Account Management System\n' +
          '1. View Balance\n' +
          '2. Credit Account\n' +
          '3. Debit Account\n' +
          '4. Exit\n' +
          '--------------------------------\n',
      );

      const choice = await prompt('Enter your choice (1-4):');
      if (choice === null) {
        return;
      }

      if (choice === '1') {
        output.write(`Current balance: ${formatAmount(account.getBalance())}\n`);
      } else if (choice === '2' || choice === '3') {
        const action = choice === '2' ? 'credit' : 'debit';
        const inputAmount = await prompt(`Enter ${action} amount:`);
        if (inputAmount === null) {
          return;
        }

        const amountCents = parseAmount(inputAmount);
        if (amountCents === null) {
          output.write(
            'Invalid amount. Enter a value from 0.00 to 999999.99 with up to two decimal places.\n',
          );
          continue;
        }

        if (action === 'credit') {
          if (!account.credit(amountCents)) {
            output.write(
              'Credit exceeds the maximum supported balance of 999999.99.\n',
            );
            continue;
          }

          output.write(
            `Amount credited. New balance: ${formatAmount(account.getBalance())}\n`,
          );
        } else if (!account.debit(amountCents)) {
          output.write('Insufficient funds for this debit.\n');
        } else {
          output.write(
            `Amount debited. New balance: ${formatAmount(account.getBalance())}\n`,
          );
        }
      } else if (choice === '4') {
        output.write('Exiting the program. Goodbye!\n');
        return;
      } else {
        output.write('Invalid choice, please select 1-4.\n');
      }
    }
  } finally {
    lineReader.close();
  }
}

if (require.main === module) {
  runAccountApp().catch((error) => {
    console.error('Unable to run the account management application:', error);
    process.exitCode = 1;
  });
}

module.exports = {
  AccountStore,
  formatAmount,
  parseAmount,
  runAccountApp,
};
