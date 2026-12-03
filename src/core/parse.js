// Разбор входных данных: CSV вида `date,author,commits` и ISO-дат.

/**
 * Разобрать строку "YYYY-MM-DD" в локальную полночную Date.
 * @throws {Error} если строка не является календарной датой
 */
export function parseISODate(text) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(text).trim());
  if (!m) {
    throw new Error(`Не похоже на дату "YYYY-MM-DD": ${text}`);
  }
  const date = new Date(Number(m[1]), Number(m[2]), Number(m[3]));
  if (Number.isNaN(date.getTime())) {
    throw new Error(`Несуществующая дата: ${text}`);
  }
  return date;
}

/** Разобрать одну строку CSV с учётом кавычек и "" внутри полей. */
export function splitCSVLine(line) {
  const fields = [];
  let current = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (inQuotes) {
      if (ch === '"') {
        if (line[i + 1] === '"') {
          current += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        current += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      fields.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  fields.push(current.trim());
  return fields;
}

/**
 * Разобрать CSV с активностью в записи.
 * Пустые строки, строки "# ..." (комментарии), заголовок и мусорные строки
 * пропускаются. Поле author может содержать кавычки ("").
 *
 * @returns {Array<{day: string, author: string, commits: number}>}
 */
export function parseCSV(text) {
  const records = [];
  for (const raw of String(text).split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;

    const fields = splitCSVLine(line);
    if (fields.length < 3) continue;

    const [day, author, commitsRaw] = fields;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue; // заголовок и явный мусор

    const commits = Number.parseInt(commitsRaw, 10);
    if (!Number.isInteger(commits) || commits < 0) continue;
    if (!author) continue;

    records.push({ day, author, commits });
  }
  return records;
}
