const USE_SAMPLE = true; // Set to true to use sample data, false to fetch from API
const API_KEY = "YOUR_API_KEY_HERE"; // Replace with your actual API key

async function getPrices(symbol, interval = "1day") {
  if (USE_SAMPLE) return sampleXOM;
  const url = `https://api.twelvedata.com/time_series?symbol=${symbol}&interval=1day&outputsize=250&apikey=${API_KEY}`;
  const response = await fetch(url);
  const data = await response.json();
  console.log(data.meta);
  if (data.status === "error") {
    console.log("API error:", data.message);
    return [];
  }

  return data.values;
}

function drawChart(list, dates){
  if (list.length === 0) return;

  const ctx = document.getElementById('myChart').getContext('2d');
  const high = Math.max(...list);
  const low = Math.min(...list);
  const averageClose = average(list);
  const highIndex = list.indexOf(high);
  const lowIndex = list.indexOf(low);
  const highPoints = list.map((_, index) => index === highIndex ? high : null);
  const lowPoints = list.map((_, index) => index === lowIndex ? low : null);

  new Chart(ctx, {
    type: "line",
    data: {
      labels: dates,
      datasets: [
        {
          label: "XOM close",
          data: list
        },
        {
          label: "Highest close",
          data: highPoints,
          showLine: false,
          pointRadius: 6,
          pointBackgroundColor: "red",
          pointBorderColor: "red"
        },
        {
          label: "Lowest close",
          data: lowPoints,
          showLine: false,
          pointRadius: 6,
          pointBackgroundColor: "red",
          pointBorderColor: "red"
        },
        {
          label: "Average close",
          data: list.map(() => averageClose),
          pointRadius: 0,
          borderColor: "orange",
          borderDash: [6, 4]
        }
      ]
    }
  });
}
function average(list){
  const sum = list.reduce((acc, val) => acc + val, 0);
  return sum / list.length;
}

function calculateReturns(prices) {
  const returns = [];
  for (let i = 1; i < prices.length; i++) {
    const dailyReturn = (prices[i] - prices[i - 1]) / prices[i - 1];
    returns.push(dailyReturn);
  }
  return returns;
}

function standardDeviation(list) {
  const avg = average(list);
  const variance = list.reduce((acc, val) => acc + Math.pow(val - avg, 2), 0) / list.length;
  return Math.sqrt(variance);
}

async function main() {
  const values = await getPrices("XOM");
  const reversedList= values.toReversed();
  const dates = reversedList.map(item => item.datetime);
  const closingPrices = reversedList.map(item => parseFloat(item.close));
  drawChart(closingPrices, dates);
  const returns = calculateReturns(closingPrices);
  const stdev = standardDeviation(returns);
  const percentageStdev = stdev * 100;
  const stdevRounded = percentageStdev.toFixed(2);
  console.log("Population Standard Deviation of Returns:", stdevRounded + "%");
  const annualVolatility = stdev * Math.sqrt(252);
  const percentageAnnualVolatility = annualVolatility * 100;
  const annualVolatilityRounded = percentageAnnualVolatility.toFixed(2);
  console.log("Annualized Volatility:", annualVolatilityRounded + "%");
  document.getElementById("annualVolatility").textContent = `Annualized Volatility: ${annualVolatilityRounded}%`;
  document.getElementById("populationStdev").textContent = `Population Standard Deviation of Returns: ${stdevRounded}%`;
  
}
main();
