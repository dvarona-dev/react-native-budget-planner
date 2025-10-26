import { Platform } from "react-native";
import * as schema from "./schema";

// Check if we're running on web and handle SharedArrayBuffer issue
const isWeb = Platform.OS === "web";

let db: any;

if (isWeb) {
  // For web platform, we need to handle the SharedArrayBuffer issue
  // This is a known limitation of expo-sqlite on web
  console.warn(
    "Web platform detected. SQLite functionality is limited on web. Consider using native platforms for full database functionality."
  );

  // Create a simple in-memory mock for web testing
  const mockDb: Record<string, any[]> = {
    users: [],
    categories: [],
    transactions: [],
  };

  // Create a table name mapping to avoid circular dependency issues
  const tableNameMap = new Map();

  // Helper function to get table name from Drizzle table object
  const getTableName = (table: any): string => {
    console.log("Getting table name for:", table);

    // Try different ways to extract table name
    if (table._?.name) {
      console.log("Found table name in table._.name:", table._.name);
      return table._.name;
    }
    if (table.name) {
      console.log("Found table name in table.name:", table.name);
      return table.name;
    }
    if (table._?.tableName) {
      console.log("Found table name in table._.tableName:", table._.tableName);
      return table._.tableName;
    }

    // Check if we've seen this table object before
    if (tableNameMap.has(table)) {
      return tableNameMap.get(table);
    }

    // Try to get table name from the table's toString or other properties
    const tableString = table.toString ? table.toString() : String(table);
    console.log("Table string representation:", tableString);

    let tableName = "unknown";
    if (tableString.includes("users")) tableName = "users";
    else if (tableString.includes("categories")) tableName = "categories";
    else if (tableString.includes("transactions")) tableName = "transactions";

    // Cache the mapping for future use
    tableNameMap.set(table, tableName);

    console.log("Mapped table to name:", tableName);
    return tableName;
  };

  db = {
    select: () => ({
      from: (table: any) => {
        const tableName = getTableName(table);
        console.log("Query table name:", tableName);
        console.log("Available tables in mockDb:", Object.keys(mockDb));
        const data = mockDb[tableName] || [];
        console.log("Data for table", tableName, ":", data);

        return {
          limit: (count: number) => Promise.resolve(data.slice(0, count)),
          // Return a Promise that resolves to the data
          then: (onFulfilled: any, onRejected?: any) => {
            return Promise.resolve(data).then(onFulfilled, onRejected);
          },
        };
      },
    }),
    insert: (table: any) => ({
      values: (values: any) => ({
        returning: () => {
          const tableName = getTableName(table);
          console.log("Insert table name:", tableName);
          console.log("MockDb before insert:", mockDb);

          // Ensure the array exists
          if (!mockDb[tableName]) {
            mockDb[tableName] = [];
          }

          const newRecord = {
            id: Date.now() + Math.random(),
            ...values,
            createdAt: new Date(),
          };

          console.log("New record to insert:", newRecord);
          mockDb[tableName].push(newRecord);
          console.log("MockDb after insert:", mockDb);

          return Promise.resolve([newRecord]);
        },
      }),
    }),
  };
} else {
  // For native platforms, use the real SQLite database
  try {
    const { drizzle } = require("drizzle-orm/expo-sqlite");
    const { openDatabaseSync } = require("expo-sqlite");

    const expo = openDatabaseSync("budget-planner.db");
    db = drizzle(expo, { schema });
    console.log("SQLite database initialized successfully");
  } catch (error) {
    console.error("Failed to initialize SQLite database:", error);
    throw error;
  }
}

export { db };
export * from "./schema";
