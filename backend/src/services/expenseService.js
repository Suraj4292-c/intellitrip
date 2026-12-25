const prisma = require('../utils/prisma');
const ApiError = require('../utils/ApiError');

async function createExpense({ userId, tripId, category, title, amountInr, notes, spentAt, splitType, splitMemberIds, customSplits }) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId }, include: { members: true } });
  if (!trip) throw ApiError.notFound('Trip not found');

  let splitsData = [];
  if (splitType === 'CUSTOM' && customSplits?.length) {
    const sum = customSplits.reduce((s, c) => s + c.shareAmountInr, 0);
    if (Math.abs(sum - amountInr) > 1) throw ApiError.badRequest('Custom split amounts must add up to the total expense amount');
    splitsData = customSplits.map((c) => ({ tripMemberId: c.tripMemberId || null, userId: c.userId || null, shareAmountInr: c.shareAmountInr }));
  } else {
    // EQUAL split across the given member ids (or all trip members if none specified)
    const memberIds = splitMemberIds?.length ? splitMemberIds : trip.members.map((m) => m.id);
    const participantCount = Math.max(memberIds.length, 1);
    const share = Math.round((amountInr / participantCount) * 100) / 100;
    splitsData = memberIds.map((id) => ({ tripMemberId: id, shareAmountInr: share }));
    if (!splitsData.length) {
      // No trip members recorded yet - split fully to the payer.
      splitsData = [{ userId, shareAmountInr: amountInr }];
    }
  }

  return prisma.expense.create({
    data: {
      tripId,
      paidByUserId: userId,
      category,
      title,
      amountInr,
      notes: notes || null,
      spentAt: spentAt ? new Date(spentAt) : new Date(),
      splits: { create: splitsData },
    },
    include: { splits: true, paidBy: { select: { fullName: true } } },
  });
}

async function listForTrip(userId, tripId) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
  if (!trip) throw ApiError.notFound('Trip not found');
  return prisma.expense.findMany({
    where: { tripId },
    include: { splits: { include: { tripMember: true, user: { select: { fullName: true } } } }, paidBy: { select: { fullName: true } } },
    orderBy: { spentAt: 'desc' },
  });
}

/** Aggregates totals, per-person shares, and remaining budget for a trip. */
async function getSummary(userId, tripId) {
  const trip = await prisma.trip.findFirst({ where: { id: tripId, userId }, include: { members: true } });
  if (!trip) throw ApiError.notFound('Trip not found');

  const expenses = await prisma.expense.findMany({ where: { tripId }, include: { splits: true } });

  const totalSpentInr = expenses.reduce((s, e) => s + e.amountInr, 0);
  const byCategory = {};
  for (const e of expenses) {
    byCategory[e.category] = (byCategory[e.category] || 0) + e.amountInr;
  }

  const perPerson = {};
  for (const e of expenses) {
    for (const split of e.splits) {
      const key = split.tripMemberId || split.userId || 'unassigned';
      perPerson[key] = (perPerson[key] || 0) + split.shareAmountInr;
    }
  }

  const remainingBudgetInr = trip.budgetInr != null ? trip.budgetInr - totalSpentInr : null;

  return {
    tripId,
    totalSpentInr,
    byCategory,
    perPerson,
    budgetInr: trip.budgetInr,
    remainingBudgetInr,
    isOverBudget: remainingBudgetInr != null ? remainingBudgetInr < 0 : false,
    expenseCount: expenses.length,
  };
}

async function settleSplit(userId, splitId, isSettled) {
  const split = await prisma.expenseSplit.findUnique({ where: { id: splitId }, include: { expense: true } });
  if (!split) throw ApiError.notFound('Expense split not found');
  const trip = await prisma.trip.findFirst({ where: { id: split.expense.tripId, userId } });
  if (!trip) throw ApiError.forbidden();
  return prisma.expenseSplit.update({ where: { id: splitId }, data: { isSettled } });
}

async function remove(userId, expenseId) {
  const expense = await prisma.expense.findUnique({ where: { id: expenseId }, include: { trip: true } });
  if (!expense || expense.trip.userId !== userId) throw ApiError.notFound('Expense not found');
  await prisma.expense.delete({ where: { id: expenseId } });
}

module.exports = { createExpense, listForTrip, getSummary, settleSplit, remove };
