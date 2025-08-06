const inquirer = require('inquirer');
const fs = require('fs');
const path = require('path');

// Read weather.json data
const dataPath = path.join(process.cwd(), 'weather.json');
const rawData = fs.readFileSync(dataPath, 'utf-8');
const weatherData = rawData.split('\n').filter(Boolean).map((line: string) => JSON.parse(line));

/**
 * Validate that input is a valid day number (1 to maxDay).
 * @param input User input string
 * @param maxDay Maximum allowed day
 * @returns true if valid, error message otherwise
 */
function validateDay(input: string, maxDay: number): true | string {
  const n = Number(input);
  if (!Number.isInteger(n) || n < 1 || n > maxDay) {
    return `Please enter an integer between 1 and ${maxDay}`;
  }
  return true;
}

/**
 * Validate that input is a valid field name in the weather data.
 * @param input User input string
 * @param sampleRecord A sample record to check field existence
 * @returns true if valid, error message otherwise
 */
function validateField(input: string, sampleRecord: any): true | string {
  if (!input.trim()) return 'Please enter a field name.';
  if (!(input in sampleRecord)) return `Field '${input}' does not exist.`;
  return true;
}

/**
 * Validate that input is a valid number.
 * @param input User input string
 * @returns true if valid, error message otherwise
 */
function validateNumber(input: string): true | string {
  if (isNaN(Number(input))) return 'Please enter a valid number.';
  return true;
}

// Helper: prompt user to return to main menu or quit
async function afterResultPrompt() {
  const { nextAction } = await inquirer.prompt([
    {
      type: 'list',
      name: 'nextAction',
      message: 'What do you want to do next?',
      choices: [
        { name: 'Return to main menu', value: 'menu' },
        { name: 'Quit', value: 'quit' }
      ]
    }
  ]);
  if (nextAction === 'quit') {
    console.log('Bye!');
    process.exit(0);
  }
}

// Helper: prompt user to return to functional menu, main menu, or quit (for option 6)
async function afterFunctionalPrompt() {
  const { nextAction } = await inquirer.prompt([
    {
      type: 'list',
      name: 'nextAction',
      message: 'What do you want to do next?',
      choices: [
        { name: 'Return to functional query menu', value: 'func' },
        { name: 'Return to main menu', value: 'menu' },
        { name: 'Quit', value: 'quit' }
      ]
    }
  ]);
  if (nextAction === 'quit') {
    console.log('Bye!');
    process.exit(0);
  }
  return nextAction;
}

// Helper: prompt user to return to knowledgebase menu, main menu, or quit (for option 7)
async function afterKnowledgePrompt() {
  const { nextAction } = await inquirer.prompt([
    {
      type: 'list',
      name: 'nextAction',
      message: 'What do you want to do next?',
      choices: [
        { name: 'Return to knowledgebase query menu', value: 'kb' },
        { name: 'Return to main menu', value: 'menu' },
        { name: 'Quit', value: 'quit' }
      ]
    }
  ]);
  if (nextAction === 'quit') {
    console.log('Bye!');
    process.exit(0);
  }
  return nextAction;
}

// Helper: prompt user to return to extreme menu, main menu, or quit (for option 2)
async function afterExtremePrompt() {
  const { nextAction } = await inquirer.prompt([
    {
      type: 'list',
      name: 'nextAction',
      message: 'What do you want to do next?',
      choices: [
        { name: 'Return to extreme weather menu', value: 'extreme' },
        { name: 'Return to main menu', value: 'menu' },
        { name: 'Quit', value: 'quit' }
      ]
    }
  ]);
  if (nextAction === 'quit') {
    console.log('Bye!');
    process.exit(0);
  }
  return nextAction;
}

// Helper: function composition (pipe)
function pipe(...fns: Function[]) {
  return (x: any) => fns.reduce((v, f) => f(v), x);
}

// Main menu options
const mainMenu = async () => {
  const { action } = await inquirer.prompt([
    {
      type: 'list',
      name: 'action',
      message: 'Select a function:',
      loop: false, // Disable menu looping
      choices: [
        { name: '1. Display all weather records', value: 'display' },
        { name: '2. Search days with MaxTemp > 35°C or WindGustSpeed > 40 km/h', value: 'extreme' },
        { name: '3. Count how many days it rained today (RainToday == Yes)', value: 'rainToday' },
        { name: '4. Map DailyRange = MaxTemp - MinTemp', value: 'dailyRange' },
        { name: '5. Sort by MaxTemp, Rainfall, Humidity3pm (desc)', value: 'sort' },
        { name: '6. Functional queries (lambda/curry/partial)', value: 'functional' },
        { name: '7. Knowledgebase queries', value: 'knowledge' },
        { name: '8. Custom User-defined Filter', value: 'customFilter' },
        { name: '9. Statistics / Aggregation', value: 'statistics' },
        { name: 'Exit', value: 'exit' }
      ]
    }
  ]);

  switch (action) {
    case 'display': {
      // Paginated display, 10 records per page, support n(next), p(prev), j(jump), m(menu)
      const pageSize = 10;
      let page = 0;
      const totalPages = Math.ceil(weatherData.length / pageSize);
      const showPage = () => {
        console.clear();
        const start = page * pageSize;
        const end = start + pageSize;
        const pageData = weatherData.slice(start, end).map(({ MinTemp, MaxTemp, Rainfall, WindGustSpeed }: any, idx: number) => ({
          Day: start + idx + 1,
          MinTemp,
          MaxTemp,
          Rainfall,
          WindGustSpeed: Number(WindGustSpeed)
        }));
        console.table(pageData);
        console.log(`Page ${page + 1} / ${totalPages}`);
        console.log("n: next page, p: previous page, j: jump to day, m: main menu");
      };
      showPage();
      const promptPage = async () => {
        const { nav } = await inquirer.prompt([
          {
            type: 'input',
            name: 'nav',
            message: 'Action (n/p/j/m):',
            validate: (input: string) => ['n', 'p', 'j', 'm'].includes(input) ? true : 'Please enter n, p, j or m'
          }
        ]);
        if (nav === 'n') {
          if (page < totalPages - 1) page++;
          showPage();
          await promptPage();
        } else if (nav === 'p') {
          if (page > 0) page--;
          showPage();
          await promptPage();
        } else if (nav === 'j') {
          const { day } = await inquirer.prompt([
            {
              type: 'input',
              name: 'day',
              message: `Enter the Day number to jump to (1-${weatherData.length}):`,
              validate: (input: string) => {
                const n = Number(input);
                return Number.isInteger(n) && n >= 1 && n <= weatherData.length ? true : `Please enter an integer between 1 and ${weatherData.length}`;
              }
            }
          ]);
          page = Math.floor((Number(day) - 1) / pageSize);
          showPage();
          await promptPage();
        } else if (nav === 'm') {
          return;
        }
      };
      await promptPage();
      await afterResultPrompt();
      break;
    }
    case 'extreme': {
      // Extreme weather submenu
      let repeatExtreme = true;
      while (repeatExtreme) {
        const { extremeType } = await inquirer.prompt([
          {
            type: 'list',
            name: 'extremeType',
            message: 'Select extreme weather condition:',
            choices: [
              { name: '1. MaxTemp > 35°C', value: 'maxTemp' },
              { name: '2. WindGustSpeed > 40 km/h', value: 'windGust' },
              { name: 'Back to main menu', value: 'backToMenu' }
            ]
          }
        ]);
        if (extremeType === 'backToMenu') {
          repeatExtreme = false;
          break;
        }
        let filteredDays: any[] = [];
        if (extremeType === 'maxTemp') {
          filteredDays = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => rec.MaxTemp > 35);
        } else if (extremeType === 'windGust') {
          filteredDays = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => Number(rec.WindGustSpeed) > 40);
        }
        console.table(
          filteredDays.map(({ Day, MinTemp, MaxTemp, Rainfall, WindGustSpeed }: any) => ({
            Day,
            MinTemp,
            MaxTemp,
            Rainfall,
            WindGustSpeed: Number(WindGustSpeed)
          }))
        );
        console.log(`Total days: ${filteredDays.length}`);
        const nextAction = await afterExtremePrompt();
        if (nextAction === 'extreme') continue;
        if (nextAction === 'menu') repeatExtreme = false;
        break;
      }
      break;
    }
    case 'rainToday': {
      // Count how many days it rained today (RainToday == 'Yes')
      const rainDays = weatherData
        .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
        .filter((rec: any) => rec.RainToday === 'Yes');
      console.table(
        rainDays.map(({ Day, MinTemp, MaxTemp, Rainfall, WindGustSpeed }: any) => ({
          Day,
          MinTemp,
          MaxTemp,
          Rainfall,
          WindGustSpeed: Number(WindGustSpeed)
        }))
      );
      console.log(`Total days it rained today: ${rainDays.length}`);
      await afterResultPrompt();
      break;
    }
    case 'dailyRange': {
      // Map each record to add DailyRange = MaxTemp - MinTemp, paginated display
      const mapped = weatherData.map((rec: any, idx: number) => ({
        Day: idx + 1,
        MinTemp: rec.MinTemp,
        MaxTemp: rec.MaxTemp,
        DailyRange: rec.MaxTemp - rec.MinTemp,
        Rainfall: rec.Rainfall,
        WindGustSpeed: Number(rec.WindGustSpeed)
      }));
      const pageSize = 10;
      let page = 0;
      const totalPages = Math.ceil(mapped.length / pageSize);
      const showPage = () => {
        console.clear();
        const start = page * pageSize;
        const end = start + pageSize;
        console.table(mapped.slice(start, end));
        console.log(`Page ${page + 1} / ${totalPages}`);
        console.log("n: next page, p: previous page, j: jump to day, m: main menu");
      };
      showPage();
      const promptPage = async () => {
        const { nav } = await inquirer.prompt([
          {
            type: 'input',
            name: 'nav',
            message: 'Action (n/p/j/m):',
            validate: (input: string) => ['n', 'p', 'j', 'm'].includes(input) ? true : 'Please enter n, p, j or m'
          }
        ]);
        if (nav === 'n') {
          if (page < totalPages - 1) page++;
          showPage();
          await promptPage();
        } else if (nav === 'p') {
          if (page > 0) page--;
          showPage();
          await promptPage();
        } else if (nav === 'j') {
          const { day } = await inquirer.prompt([
            {
              type: 'input',
              name: 'day',
              message: `Enter the Day number to jump to (1-${mapped.length}):`,
              validate: (input: string) => {
                const n = Number(input);
                return Number.isInteger(n) && n >= 1 && n <= mapped.length ? true : `Please enter an integer between 1 and ${mapped.length}`;
              }
            }
          ]);
          page = Math.floor((Number(day) - 1) / pageSize);
          showPage();
          await promptPage();
        } else if (nav === 'm') {
          return;
        }
      };
      await promptPage();
      await afterResultPrompt();
      break;
    }
    case 'sort': {
      // Sort by MaxTemp, Rainfall, Humidity3pm (descending), paginated display
      const sorted = weatherData
        .map((rec: any, idx: number) => ({
          Day: idx + 1,
          MinTemp: rec.MinTemp,
          MaxTemp: rec.MaxTemp,
          Rainfall: rec.Rainfall,
          Humidity3pm: rec.Humidity3pm,
          WindGustSpeed: Number(rec.WindGustSpeed)
        }))
        .sort((a: any, b: any) => {
          if (b.MaxTemp !== a.MaxTemp) return b.MaxTemp - a.MaxTemp;
          if (b.Rainfall !== a.Rainfall) return b.Rainfall - a.Rainfall;
          return b.Humidity3pm - a.Humidity3pm;
        });
      const pageSize = 10;
      let page = 0;
      const totalPages = Math.ceil(sorted.length / pageSize);
      const showPage = () => {
        console.clear();
        const start = page * pageSize;
        const end = start + pageSize;
        console.table(sorted.slice(start, end));
        console.log(`Page ${page + 1} / ${totalPages}`);
        console.log("n: next page, p: previous page, j: jump to day, m: main menu");
      };
      showPage();
      const promptPage = async () => {
        const { nav } = await inquirer.prompt([
          {
            type: 'input',
            name: 'nav',
            message: 'Action (n/p/j/m):',
            validate: (input: string) => ['n', 'p', 'j', 'm'].includes(input) ? true : 'Please enter n, p, j or m'
          }
        ]);
        if (nav === 'n') {
          if (page < totalPages - 1) page++;
          showPage();
          await promptPage();
        } else if (nav === 'p') {
          if (page > 0) page--;
          showPage();
          await promptPage();
        } else if (nav === 'j') {
          const { day } = await inquirer.prompt([
            {
              type: 'input',
              name: 'day',
              message: `Enter the Day number to jump to (1-${sorted.length}):`,
              validate: (input: string) => {
                const n = Number(input);
                return Number.isInteger(n) && n >= 1 && n <= sorted.length ? true : `Please enter an integer between 1 and ${sorted.length}`;
              }
            }
          ]);
          page = Math.floor((Number(day) - 1) / pageSize);
          showPage();
          await promptPage();
        } else if (nav === 'm') {
          return;
        }
      };
      await promptPage();
      await afterResultPrompt();
      break;
    }
    case 'functional': {
      // Functional queries submenu
      let repeatFunc = true;
      while (repeatFunc) {
        const { funcType } = await inquirer.prompt([
          {
            type: 'list',
            name: 'funcType',
            message: 'Select functional query:',
            choices: [
              { name: '1. Detect hot-and-dry days (MaxTemp > 35 and Humidity3pm < 30)', value: 'hotdry' },
              { name: '2. Filter by wind direction (WindDir9am)', value: 'winddir' },
              { name: 'Back to main menu', value: 'backToMenu' }
            ]
          }
        ]);
        if (funcType === 'backToMenu') {
          repeatFunc = false;
          break;
        }
        let filtered: any[] = [];
        let displayRows: any[] = [];
        if (funcType === 'hotdry') {
          // Lambda: hot-and-dry days
          filtered = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => rec.MaxTemp > 35 && rec.Humidity3pm < 30);
          displayRows = filtered.map(({ Day, MinTemp, MaxTemp, Rainfall, Humidity3pm, WindGustDir, WindGustSpeed }: any) => ({
            Day,
            MinTemp,
            MaxTemp,
            Rainfall,
            Humidity3pm,
            WindGustDir,
            WindGustSpeed: Number(WindGustSpeed)
          }));
        } else if (funcType === 'winddir') {
          // Partial application: filter by wind direction
          const { dir } = await inquirer.prompt([
            {
              type: 'input',
              name: 'dir',
              message: 'Enter wind direction for WindDir9am (e.g., NW, SE, E):',
              validate: (input: string) => input.trim() ? true : 'Please enter a wind direction.'
            }
          ]);
          filtered = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => rec.WindDir9am === dir);
          displayRows = filtered.map(({ Day, WindDir9am, MinTemp, MaxTemp, Rainfall, WindGustSpeed, Humidity3pm }: any) => ({
            Day,
            WindDir9am,
            MinTemp,
            MaxTemp,
            Rainfall,
            WindGustSpeed: Number(WindGustSpeed),
            Humidity3pm
          }));
        }
        // Paginate results
        const pageSize = 10;
        let page = 0;
        const totalPages = Math.ceil(displayRows.length / pageSize);
        const showPage = () => {
          console.clear();
          const start = page * pageSize;
          const end = start + pageSize;
          console.table(displayRows.slice(start, end));
          console.log(`Page ${page + 1} / ${totalPages}`);
          console.log("n: next page, p: previous page, j: jump to day, m: main menu");
        };
        if (displayRows.length === 0) {
          console.log('No records found.');
          const nextAction = await afterFunctionalPrompt();
          if (nextAction === 'func') continue;
          if (nextAction === 'menu') repeatFunc = false;
          break;
        }
        showPage();
        const promptPage = async () => {
          const { nav } = await inquirer.prompt([
            {
              type: 'input',
              name: 'nav',
              message: 'Action (n/p/j/m):',
              validate: (input: string) => ['n', 'p', 'j', 'm'].includes(input) ? true : 'Please enter n, p, j or m'
            }
          ]);
          if (nav === 'n') {
            if (page < totalPages - 1) page++;
            showPage();
            await promptPage();
          } else if (nav === 'p') {
            if (page > 0) page--;
            showPage();
            await promptPage();
          } else if (nav === 'j') {
            const { day } = await inquirer.prompt([
              {
                type: 'input',
                name: 'day',
                message: `Enter the Day number to jump to (1-${displayRows.length}):`,
                validate: (input: string) => {
                  const n = Number(input);
                  return Number.isInteger(n) && n >= 1 && n <= displayRows.length ? true : `Please enter an integer between 1 and ${displayRows.length}`;
                }
              }
            ]);
            page = Math.floor((Number(day) - 1) / pageSize);
            showPage();
            await promptPage();
          } else if (nav === 'm') {
            return;
          }
        };
        await promptPage();
        const nextAction = await afterFunctionalPrompt();
        if (nextAction === 'func') continue;
        if (nextAction === 'menu') repeatFunc = false;
        break;
      }
      break;
    }
    case 'knowledge': {
      // Knowledgebase queries submenu
      let repeatKb = true;
      while (repeatKb) {
        const { kbType } = await inquirer.prompt([
          {
            type: 'list',
            name: 'kbType',
            message: 'Select knowledgebase query:',
            choices: [
              { name: '1. List all days where RainTomorrow == Yes', value: 'rainTomorrowYes' },
              { name: '2. Identify days with MaxTemp > 30 AND WindGustSpeed > 40', value: 'maxTempWind' },
              { name: '3. List days where RainToday == No but RainTomorrow == Yes', value: 'rainNoTodayYesTomorrow' },
              { name: 'Back to main menu', value: 'backToMenu' }
            ]
          }
        ]);
        if (kbType === 'backToMenu') {
          repeatKb = false;
          break;
        }
        let filtered: any[] = [];
        let displayRows: any[] = [];
        if (kbType === 'rainTomorrowYes') {
          filtered = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => rec.RainTomorrow === 'Yes');
          displayRows = filtered.map(({ Day, MinTemp, MaxTemp, Rainfall, WindGustSpeed, RainTomorrow }: any) => ({
            Day,
            MinTemp,
            MaxTemp,
            Rainfall,
            WindGustSpeed: Number(WindGustSpeed),
            RainTomorrow
          }));
        } else if (kbType === 'maxTempWind') {
          filtered = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => rec.MaxTemp > 30 && Number(rec.WindGustSpeed) > 40);
          displayRows = filtered.map(({ Day, MinTemp, MaxTemp, Rainfall, WindGustSpeed }: any) => ({
            Day,
            MinTemp,
            MaxTemp,
            Rainfall,
            WindGustSpeed: Number(WindGustSpeed)
          }));
        } else if (kbType === 'rainNoTodayYesTomorrow') {
          filtered = weatherData
            .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
            .filter((rec: any) => rec.RainToday === 'No' && rec.RainTomorrow === 'Yes');
          displayRows = filtered.map(({ Day, MinTemp, MaxTemp, Rainfall, RainToday, RainTomorrow }: any) => ({
            Day,
            MinTemp,
            MaxTemp,
            Rainfall,
            RainToday,
            RainTomorrow
          }));
        }
        // Paginate results
        const pageSize = 10;
        let page = 0;
        const totalPages = Math.ceil(displayRows.length / pageSize);
        const showPage = () => {
          console.clear();
          const start = page * pageSize;
          const end = start + pageSize;
          console.table(displayRows.slice(start, end));
          console.log(`Page ${page + 1} / ${totalPages}`);
          console.log("n: next page, p: previous page, j: jump to day, m: main menu");
        };
        if (displayRows.length === 0) {
          console.log('No records found.');
          const nextAction = await afterKnowledgePrompt();
          if (nextAction === 'kb') continue;
          if (nextAction === 'menu') repeatKb = false;
          break;
        }
        showPage();
        const promptPage = async () => {
          const { nav } = await inquirer.prompt([
            {
              type: 'input',
              name: 'nav',
              message: 'Action (n/p/j/m):',
              validate: (input: string) => ['n', 'p', 'j', 'm'].includes(input) ? true : 'Please enter n, p, j or m'
            }
          ]);
          if (nav === 'n') {
            if (page < totalPages - 1) page++;
            showPage();
            await promptPage();
          } else if (nav === 'p') {
            if (page > 0) page--;
            showPage();
            await promptPage();
          } else if (nav === 'j') {
            const { day } = await inquirer.prompt([
              {
                type: 'input',
                name: 'day',
                message: `Enter the Day number to jump to (1-${displayRows.length}):`,
                validate: (input: string) => {
                  const n = Number(input);
                  return Number.isInteger(n) && n >= 1 && n <= displayRows.length ? true : `Please enter an integer between 1 and ${displayRows.length}`;
                }
              }
            ]);
            page = Math.floor((Number(day) - 1) / pageSize);
            showPage();
            await promptPage();
          } else if (nav === 'm') {
            return;
          }
        };
        await promptPage();
        const nextAction = await afterKnowledgePrompt();
        if (nextAction === 'kb') continue;
        if (nextAction === 'menu') repeatKb = false;
        break;
      }
      break;
    }
    case 'customFilter': {
      // Custom User-defined Filter submenu
      let repeatCustom = true;
      while (repeatCustom) {
        // Step 1: let user input field, operator, value
        const sampleRecord = weatherData[0] || {};
        const { field } = await inquirer.prompt([
          {
            type: 'input',
            name: 'field',
            message: 'Enter field name (e.g., MaxTemp, RainToday, WindGustSpeed):',
            validate: (input: string) => validateField(input, sampleRecord)
          }
        ]);
        const { operator } = await inquirer.prompt([
          {
            type: 'list',
            name: 'operator',
            message: 'Select operator:',
            choices: ['>', '>=', '<', '<=', '==', '!=']
          }
        ]);
        let valuePrompt = {
          type: 'input',
          name: 'value',
          message: 'Enter value to compare:',
          validate: (input: string) => input.trim() ? true : 'Please enter a value.'
        };
        if ([">", ">=", "<", "<="].includes(operator)) {
          valuePrompt.validate = (input: string) => {
            if (!input.trim()) return 'Please enter a value.';
            if (isNaN(Number(input))) return 'Please enter a value.';
            return true;
          };
        }
        const { value } = await inquirer.prompt([valuePrompt]);
        // Step 2: build filter function
        let filterFn: (rec: any) => boolean;
        if ([">", ">=", "<", "<="].includes(operator)) {
          const numValue = Number(value);
          filterFn = (rec: any) => {
            const recValue = Number(rec[field]);
            switch (operator) {
              case '>': return recValue > numValue;
              case '>=': return recValue >= numValue;
              case '<': return recValue < numValue;
              case '<=': return recValue <= numValue;
              default: return false;
            }
          };
        } else if (operator === '==') {
          filterFn = (rec: any) => String(rec[field]) === value;
        } else if (operator === '!=') {
          filterFn = (rec: any) => String(rec[field]) !== value;
        } else {
          filterFn = () => false;
        }
        // Step 3: apply filter
        let filtered = weatherData
          .map((rec: any, idx: number) => ({ ...rec, Day: idx + 1 }))
          .filter(filterFn);
        let displayRows = filtered.map((rec: any) => {
          // Show Day and the selected field, plus MinTemp, MaxTemp, Rainfall, WindGustSpeed
          return {
            Day: rec.Day,
            [field]: rec[field],
            MinTemp: rec.MinTemp,
            MaxTemp: rec.MaxTemp,
            Rainfall: rec.Rainfall,
            WindGustSpeed: Number(rec.WindGustSpeed)
          };
        });
        // Paginate results
        const pageSize = 10;
        let page = 0;
        const totalPages = Math.ceil(displayRows.length / pageSize);
        const showPage = () => {
          console.clear();
          const start = page * pageSize;
          const end = start + pageSize;
          console.table(displayRows.slice(start, end));
          console.log(`Page ${page + 1} / ${totalPages}`);
          console.log("n: next page, p: previous page, j: jump to day, m: main menu");
        };
        if (displayRows.length === 0) {
          console.log('No records found.');
        } else {
          showPage();
          const promptPage = async () => {
            const { nav } = await inquirer.prompt([
              {
                type: 'input',
                name: 'nav',
                message: 'Action (n/p/j/m):',
                validate: (input: string) => ['n', 'p', 'j', 'm'].includes(input) ? true : 'Please enter n, p, j or m'
              }
            ]);
            if (nav === 'n') {
              if (page < totalPages - 1) page++;
              showPage();
              await promptPage();
            } else if (nav === 'p') {
              if (page > 0) page--;
              showPage();
              await promptPage();
            } else if (nav === 'j') {
              const { day } = await inquirer.prompt([
                {
                  type: 'input',
                  name: 'day',
                  message: `Enter the Day number to jump to (1-${displayRows.length}):`,
                  validate: (input: string) => validateDay(input, displayRows.length)
                }
              ]);
              page = Math.floor((Number(day) - 1) / pageSize);
              showPage();
              await promptPage();
            } else if (nav === 'm') {
              return;
            }
          };
          await promptPage();
        }
        // After result, allow user to return to filter menu, main menu, or quit
        const { nextAction } = await inquirer.prompt([
          {
            type: 'list',
            name: 'nextAction',
            message: 'What do you want to do next?',
            choices: [
              { name: 'Return to custom filter menu', value: 'filter' },
              { name: 'Return to main menu', value: 'menu' },
              { name: 'Quit', value: 'quit' }
            ]
          }
        ]);
        if (nextAction === 'filter') continue;
        if (nextAction === 'menu') repeatCustom = false;
        if (nextAction === 'quit') {
          console.log('Bye!');
          process.exit(0);
        }
        break;
      }
      break;
    }
    case 'statistics': {
      // Statistics / Aggregation submenu
      let repeatStats = true;
      while (repeatStats) {
        const { statType } = await inquirer.prompt([
          {
            type: 'list',
            name: 'statType',
            message: 'Select statistics/aggregation query:',
            choices: [
              { name: '1. Average MaxTemp for days with RainToday == Yes', value: 'avgMaxTempRain' },
              { name: '2. Count of days for each WindDir9am', value: 'windDirCount' },
              { name: 'Back to main menu', value: 'backToMenu' }
            ]
          }
        ]);
        if (statType === 'backToMenu') {
          repeatStats = false;
          break;
        }
        if (statType === 'avgMaxTempRain') {
          const rainDays = weatherData.filter((rec: any) => rec.RainToday === 'Yes');
          const avg = rainDays.length > 0 ? rainDays.reduce((sum: number, rec: any) => sum + Number(rec.MaxTemp), 0) / rainDays.length : 0;
          console.log(`Average MaxTemp for days with RainToday == 'Yes': ${avg.toFixed(2)}`);
        } else if (statType === 'windDirCount') {
          const counts = weatherData.reduce((acc: Record<string, number>, rec: any) => {
            const dir = rec.WindDir9am;
            acc[dir] = (acc[dir] || 0) + 1;
            return acc;
          }, {});
          console.table(Object.entries(counts).map(([dir, count]) => ({ WindDir9am: dir, Days: count })));
        }
        const { nextAction } = await inquirer.prompt([
          {
            type: 'list',
            name: 'nextAction',
            message: 'What do you want to do next?',
            choices: [
              { name: 'Return to statistics menu', value: 'stats' },
              { name: 'Return to main menu', value: 'menu' },
              { name: 'Quit', value: 'quit' }
            ]
          }
        ]);
        if (nextAction === 'stats') continue;
        if (nextAction === 'menu') repeatStats = false;
        if (nextAction === 'quit') {
          console.log('Bye!');
          process.exit(0);
        }
        break;
      }
      break;
    }
    case 'exit':
      console.log('Bye!');
      process.exit(0);
  }

  // Return to main menu
  await mainMenu();
};

mainMenu();