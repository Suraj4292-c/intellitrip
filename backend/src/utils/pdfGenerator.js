const path = require('path');
const PDFDocument = require('pdfkit');

// Mukta covers Latin and Devanagari, so Hindi and Marathi plans print correctly.
const font = (weight) => path.join(__dirname, '../../assets', `Mukta-${weight}.ttf`);
const INK = '#1c2321';
const MUTED = '#56615d';
const GREEN = '#0f6b47';

const rupees = (amount) => `₹${Number(amount || 0).toLocaleString('en-IN')}`;
const formatDate = (date) => new Date(date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });

/** Builds the itinerary document. The caller pipes and ends it. */
function generateItineraryPdf(plan) {
  const doc = new PDFDocument({ size: 'A4', margin: 50, bufferPages: true, info: { Title: plan.tripTitle } });
  doc.registerFont('regular', font('Regular')).registerFont('bold', font('Bold'));
  const write = (weight, size, color, text, options) => doc.font(weight).fontSize(size).fillColor(color).text(text, options);

  write('bold', 22, INK, plan.tripTitle);
  if (plan.summary) write('regular', 11, MUTED, plan.summary);
  doc.moveDown(0.5);
  const people = `${plan.travelers} ${plan.travelers === 1 ? 'traveller' : 'travellers'}`;
  write('regular', 11, INK, `${formatDate(plan.startDate)} to ${formatDate(plan.endDate)}, ${people}`);
  if (plan.estimatedBudget) write('regular', 11, INK, `Estimated budget: ${rupees(plan.estimatedBudget)}`);

  for (const day of plan.days) {
    doc.moveDown(1);
    // Keep a day's heading together with its first stop.
    if (doc.y > doc.page.height - 160) doc.addPage();
    write('bold', 15, GREEN, `Day ${day.day}: ${day.title || ''}`);
    write('regular', 10, MUTED, [formatDate(day.date), day.weatherSummary].filter(Boolean).join(', '));
    for (const stop of day.activities) {
      doc.moveDown(0.4);
      if (doc.y > doc.page.height - 110) doc.addPage();
      write('bold', 12, INK, [stop.startTime, stop.name].filter(Boolean).join('  '));
      if (stop.description) write('regular', 10, INK, stop.description);
      const facts = [stop.duration, stop.estimatedCost ? `about ${rupees(stop.estimatedCost)} per person` : 'free entry or no fixed cost', stop.weatherNote];
      write('regular', 9, MUTED, facts.filter(Boolean).join(', '));
    }
  }

  const { start, count } = doc.bufferedPageRange();
  for (let i = start; i < start + count; i += 1) {
    doc.switchToPage(i);
    // Text below the bottom margin would otherwise start a new page.
    doc.page.margins.bottom = 0;
    doc.font('regular').fontSize(8).fillColor(MUTED).text(`IntelliTrip, page ${i + 1} of ${count}`, 50, doc.page.height - 34, { align: 'center' });
  }
  return doc;
}

module.exports = { generateItineraryPdf };
