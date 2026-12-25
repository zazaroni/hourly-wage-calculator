// 시급계산기 계산 로직 (화면과 분리)
(function (root) {
  // 새 최저임금이 고시되면 여기에 한 줄 추가
  const MIN_WAGE = { 2026: 10320, 2027: 10700 };
  const WEEKS_PER_MONTH = 365 / 7 / 12; // 약 4.345주

  function calcHours(o) {
    const total = o.hoursPerDay * o.daysPerWeek;
    // 하루 8시간, 주 40시간을 넘는 시간은 연장근로
    const regular = Math.min(Math.min(o.hoursPerDay, 8) * o.daysPerWeek, 40);
    const overtime = total - regular;
    const night = Math.min(o.nightHours || 0, total);
    // 주휴: 주 소정근로 15시간 이상일 때, 40시간 기준 8시간에 비례
    const holiday = o.weeklyHoliday && regular >= 15 ? (regular / 40) * 8 : 0;

    // 40시간 근무 시 고용노동부 기준(209시간)과 같아지도록 시간 단위 올림
    const monthlyBase = Math.ceil((regular + holiday) * WEEKS_PER_MONTH);
    const otRate = o.fivePlus ? 1.5 : 1;
    const nightRate = o.fivePlus ? 0.5 : 0;
    return {
      total, regular, overtime, night, holiday, monthlyBase, otRate, nightRate,
      weeklyPaid: regular + holiday + overtime * otRate + night * nightRate,
      monthlyPaid: monthlyBase + (overtime * otRate + night * nightRate) * WEEKS_PER_MONTH,
    };
  }

  function fromHourly(wage, o) {
    const h = calcHours(o);
    const monthly = wage * h.monthlyPaid;
    const deduction = monthly * ((o.deductionRate || 0) / 100);
    return {
      hours: h,
      wage,
      daily: wage * (Math.min(o.hoursPerDay, 8) + Math.max(o.hoursPerDay - 8, 0) * h.otRate),
      weekly: wage * h.weeklyPaid,
      monthly,
      yearly: monthly * 12,
      holidayWeekly: wage * h.holiday,
      extraWeekly: wage * (h.overtime * h.otRate + h.night * h.nightRate),
      deduction,
      net: monthly - deduction,
    };
  }

  function fromMonthly(salary, o) {
    const h = calcHours(o);
    return fromHourly(h.monthlyPaid > 0 ? salary / h.monthlyPaid : 0, o);
  }

  const api = { MIN_WAGE, WEEKS_PER_MONTH, calcHours, fromHourly, fromMonthly };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.WageCalc = api;
})(typeof window !== "undefined" ? window : globalThis);
