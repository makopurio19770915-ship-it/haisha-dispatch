/* Shared civil-date logic: no timezone conversion; overnight return offset retained. */
(function(root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.DispatchBatch = factory();
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  const MAX_DATES = 31;
  function dateNumber(day) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day || '')) throw Error('date');
    const n = Date.parse(day + 'T00:00:00Z');
    if (!Number.isFinite(n) || new Date(n).toISOString().slice(0,10) !== day) throw Error('date');
    return n;
  }
  function parts(value) {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d$/.test(value)) throw Error('datetime');
    const day=value.slice(0,10); return {day, timestamp:dateNumber(day),time:value.slice(11)};
  }
  function buildOccurrences(pickupDt, returnDt, days) {
    const pickup=parts(pickupDt);
    const ret=returnDt ? parts(returnDt) : null;
    if (ret && returnDt <= pickupDt) throw Error('return');
    if (!Array.isArray(days) || !days.length || days.length > MAX_DATES || new Set(days).size !== days.length) throw Error('count');
    return [...days].sort().map(day=>{
      const timestamp=dateNumber(day);
      const arrival=ret ? new Date(timestamp+ret.timestamp-pickup.timestamp).toISOString().slice(0,10)+'T'+ret.time : '';
      return {pickupDt:day+'T'+pickup.time,returnDt:arrival};
    });
  }
  return {MAX_DATES,buildOccurrences,dateNumber};
});
