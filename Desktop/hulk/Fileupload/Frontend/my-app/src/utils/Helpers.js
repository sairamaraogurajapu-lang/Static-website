export const formatNumber = (num) => new Intl.NumberFormat().format(num);

export const formatDecimal = (num, decimals = 4) =>
  num !== null && num !== undefined ? Number(num).toFixed(decimals) : "—";