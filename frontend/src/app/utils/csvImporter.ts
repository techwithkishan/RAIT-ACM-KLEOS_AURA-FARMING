import { supabase } from "../supabase";

/**
 * Simple CSV text parser (handles standard comma-separated rows)
 */
export function parseCSV(text: string): Record<string, string>[] {
  const lines = text.split(/\r?\n/).filter((line) => line.trim() !== "");
  if (lines.length < 2) return [];

  const headers = lines[0].split(",").map((h) => h.trim().replace(/^["']|["']$/g, ""));
  const records: Record<string, string>[] = [];

  for (let i = 1; i < lines.length; i++) {
    const values = lines[i].split(",").map((v) => v.trim().replace(/^["']|["']$/g, ""));
    const entry: Record<string, string> = {};
    headers.forEach((header, index) => {
      entry[header] = values[index] || "";
    });
    records.push(entry);
  }

  return records;
}

/**
 * Dynamically inserts CSV records into a Supabase table.
 * Automatically saves new/unmapped CSV headers into the 'additional_metadata' JSONB column.
 */
export async function importCSVToTable(
  tableName: string,
  csvText: string,
  knownColumns: string[]
) {
  const records = parseCSV(csvText);
  if (records.length === 0) return { success: false, message: "No records found in CSV." };

  const insertData = records.map((record) => {
    const formattedRecord: Record<string, any> = {};
    const additionalMetadata: Record<string, any> = {};

    // Sort values into known database columns vs dynamic extra metadata
    Object.entries(record).forEach(([key, value]) => {
      if (knownColumns.includes(key)) {
        // Parse numerical columns
        if (
          key.startsWith("tag_") ||
          key.startsWith("lang_") ||
          key.includes("solved") ||
          key.includes("rating") ||
          key.includes("ranking") ||
          key.includes("stars_count")
        ) {
          formattedRecord[key] = value ? Number(value) : 0;
        } else {
          formattedRecord[key] = value;
        }
      } else {
        // Automatically save new/unmapped columns to the JSONB column
        additionalMetadata[key] = value;
      }
    });

    formattedRecord["additional_metadata"] = additionalMetadata;
    return formattedRecord;
  });

  const { data, error } = await supabase.from(tableName).upsert(insertData);

  if (error) {
    console.error(`Error importing to ${tableName}:`, error);
    return { success: false, error };
  }

  return { success: true, count: records.length, data };
}
