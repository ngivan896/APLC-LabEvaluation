const fs = require('fs');
const path = require('path');

const inputPath = path.join(__dirname, '../weather.json');
const outputPath = path.join(__dirname, '../weather.pl');

const lines = fs.readFileSync(inputPath, 'utf8').split('\n').filter(Boolean);

const facts = lines.map((line, idx) => {
  const item = JSON.parse(line);
  const day = `"Day${idx + 1}"`;
  const rainToday = `"${item.RainToday}"`;
  const rainTomorrow = `"${item.RainTomorrow}"`;
  const maxTemp = item.MaxTemp;
  const windGustSpeed = item.WindGustSpeed;
  return `weather(${day}, ${rainToday}, ${rainTomorrow}, ${maxTemp}, ${windGustSpeed}).`;
});

fs.writeFileSync(outputPath, facts.join('\n'), 'utf8');
console.log('Prolog facts with Day field written to weather.pl');