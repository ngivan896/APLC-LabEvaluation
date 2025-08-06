# Weather Data Functional Programming CLI

A TypeScript/Node.js CLI application for weather data analysis, designed with functional programming principles.

## Project Description
This project allows users to interactively analyze weather data from a JSON file using a command-line interface. All operations are implemented using functional programming concepts such as pure functions, higher-order functions, lambda expressions, currying, and partial application.

---

## Basic Functional Requirements
- Display all weather records in a readable format (MinTemp, MaxTemp, Rainfall, WindGustSpeed, etc.)
- Search days with MaxTemp > 35°C or WindGustSpeed > 40 km/h
- Count how many days it rained today (RainToday == 'Yes')
- Map each record to calculate a new field: DailyRange = MaxTemp - MinTemp
- Sort the data by MaxTemp, Rainfall, and Humidity3pm (descending)
- Use lambda expressions, currying, and partial application for:
  - Detecting hot-and-dry days (MaxTemp > 35 and Humidity3pm < 30)
  - Filtering records by wind direction (e.g., WindDir9am == 'NW')
- Knowledgebase queries:
  - List all days where RainTomorrow == 'Yes'
  - Identify days with MaxTemp > 30 AND WindGustSpeed > 40
  - List days where RainToday == 'No' but RainTomorrow == 'Yes'
- All results are paginated (10 per page) with navigation and menu options.

---

## Additional Functional Features
- **Custom User-defined Filter:**
  - Users can input any field, operator, and value (e.g., MaxTemp > 25) to dynamically filter records.
- **Statistics / Aggregation:**
  - Calculate the average MaxTemp for all days with RainToday == 'Yes'.
  - Count the number of days for each WindDir9am (wind direction) using reduce for grouping.
- **Robust Input Validation:**
  - All user inputs are strictly validated using pure validation functions for day, field, and number inputs.
  - Friendly error messages and reusable validation logic.
- **Code Comments and Documentation:**
  - All major functions and modules are documented with English comments, describing their functional nature, parameters, and return values.
  - This README clearly separates basic and additional features, and highlights functional programming concepts.

---

## Functional Programming Concepts Used
- Pure functions and higher-order functions (map, filter, reduce)
- Lambda expressions (arrow functions)
- Currying and partial application
- Function composition (in custom filter and pipeline logic)
- Immutability (no mutation of original data)

---

## Setup & Usage
1. Install dependencies:
   ```bash
   npm install
   ```
2. Place your `weather.json` data file in the project root.
3. Start the CLI:
   ```bash
   npm start
   ```
4. Follow the interactive menu to explore all features.

---

## Author 
- Author: Ivan Ng TP066537

# Prolog Usage Guide
node src/json2pl.js -- convert json to pl
## How to Consult the Knowledge Base

1. Open SWI-Prolog.
2. In the Prolog terminal, load (consult) the weather.pl file with:

```
?- consult('C:/Program Files/swipl/6/weather.pl').
```
Or
```
?- ['C:/Program Files/swipl/6/weather.pl'].
```

---

## Example Queries

### 1. List all days where RainTomorrow == 'Yes'

```prolog
?- weather(Day, _, "Yes", _, _).
```

**Count total days:**
```prolog
?- findall(Day, weather(Day, _, "Yes", _, _), Days), length(Days, Count).
```

---

### 2. Identify days with MaxTemp > 30 AND WindGustSpeed > 40

```prolog
?- weather(Day, _, _, MaxTemp, WindGustSpeed), MaxTemp > 30, WindGustSpeed > 40.
```

**Show all matching days at once:**
```prolog
?- findall(Day, (weather(Day, _, _, MaxTemp, WindGustSpeed), MaxTemp > 30, WindGustSpeed > 40), Days).
```

---

### 3. List days where RainToday == 'No' but RainTomorrow == 'Yes'

```prolog
?- weather(Day, "No", "Yes", _, _).
```

**Show all matching days at once:**
```prolog
?- findall(Day, weather(Day, "No", "Yes", _, _), Days).
```

**Count total days:**
```prolog
?- findall(Day, weather(Day, "No", "Yes", _, _), Days), length(Days, Count).
```

---

> Press semicolon `;` in the Prolog terminal to see the next result, until there are no more.

---
