const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

/** The account owner in splits and balances. Everyone else is a trip member id. */
const ME = 'me';

const details = {
  paidByMember: { select: { id: true, name: true } },
  splits: { include: { tripMember: { select: { id: true, name: true } } } },
};

async function findTrip(userId, tripId) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId }, include: { members: { orderBy: { createdAt: 'asc' } } } });
  if (!trip) throw ApiError.notFound('That trip could not be found.');
  return trip;
}

/** Splits whole rupees evenly. The first people pay the odd rupees, so the shares always add up. */
function equalShares(total, count) {
  const base = Math.floor(total / count);
  const extra = total - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < extra ? 1 : 0));
}

function resolveShares({ amountInr, splitBetween, customSplits }, people) {
  if (customSplits) {
    const total = customSplits.reduce((sum, s) => sum + s.shareAmountInr, 0);
    if (total !== amountInr) throw ApiError.badRequest(`The shares add up to ₹${total}, not ₹${amountInr}.`);
    return customSplits;
  }
  const chosen = splitBetween || people;
  return equalShares(amountInr, chosen.length).map((shareAmountInr, i) => ({ person: chosen[i], shareAmountInr }));
}

async function createExpense(userId, { tripId, category, title, amountInr, notes, spentAt, paidBy, splitBetween, customSplits }) {
  const trip = await findTrip(userId, tripId);
  const people = [ME, ...trip.members.map((m) => m.id)];
  const shares = resolveShares({ amountInr, splitBetween, customSplits }, people);
  const involved = shares.map((s) => s.person);
  if (new Set(involved).size !== involved.length) throw ApiError.badRequest('Each person can appear only once in a split.');
  if ([paidBy, ...involved].some((person) => !people.includes(person))) throw ApiError.badRequest('Someone in this split is not on the trip.');

  return prisma.expense.create({
    data: {
      tripId,
      category,
      title,
      amountInr,
      notes: notes || null,
      spentAt: spentAt ? new Date(spentAt) : new Date(),
      paidByUserId: paidBy === ME ? userId : null,
      paidByMemberId: paidBy === ME ? null : paidBy,
      splits: {
        create: shares.map(({ person, shareAmountInr }) => ({
          shareAmountInr,
          userId: person === ME ? userId : null,
          tripMemberId: person === ME ? null : person,
          // What someone owes themselves is already paid.
          isSettled: person === paidBy,
        })),
      },
    },
    include: details,
  });
}

async function listForTrip(userId, tripId) {
  await findTrip(userId, tripId);
  return prisma.expense.findMany({ where: { tripId }, include: details, orderBy: [{ spentAt: 'desc' }, { createdAt: 'desc' }] });
}

/** Totals for the trip, and how much each person still has to give or get back. */
async function getSummary(userId, tripId) {
  const trip = await findTrip(userId, tripId);
  const expenses = await prisma.expense.findMany({ where: { tripId }, include: { splits: true } });

  const people = new Map([ME, ...trip.members.map((m) => m.id)].map((id) => [id, { id, paidInr: 0, shareInr: 0, balanceInr: 0 }]));
  const names = new Map(trip.members.map((m) => [m.id, m.name]));
  const byCategory = {};
  let totalSpentInr = 0;

  for (const expense of expenses) {
    const payer = people.get(expense.paidByMemberId || ME);
    totalSpentInr += expense.amountInr;
    byCategory[expense.category] = (byCategory[expense.category] || 0) + expense.amountInr;
    payer.paidInr += expense.amountInr;
    for (const split of expense.splits) {
      const person = people.get(split.tripMemberId || ME);
      person.shareInr += split.shareAmountInr;
      if (!split.isSettled) {
        person.balanceInr -= split.shareAmountInr;
        payer.balanceInr += split.shareAmountInr;
      }
    }
  }

  return {
    totalSpentInr,
    byCategory,
    people: [...people.values()].map((p) => ({ ...p, name: names.get(p.id) || null })),
    budgetInr: trip.budgetInr,
    remainingBudgetInr: trip.budgetInr == null ? null : trip.budgetInr - totalSpentInr,
  };
}

async function settleSplit(userId, splitId, isSettled) {
  const split = await prisma.expenseSplit.findFirst({ where: { id: splitId, expense: { trip: { userId } } } });
  if (!split) throw ApiError.notFound('That share could not be found.');
  return prisma.expenseSplit.update({ where: { id: splitId }, data: { isSettled } });
}

async function remove(userId, expenseId) {
  const { count } = await prisma.expense.deleteMany({ where: { id: expenseId, trip: { userId } } });
  if (!count) throw ApiError.notFound('That expense could not be found.');
}

module.exports = { createExpense, listForTrip, getSummary, settleSplit, remove };
