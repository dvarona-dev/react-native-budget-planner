import React, { useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Platform,
} from "react-native";
import { db } from "../db/client";
import { users, categories, transactions } from "../db/schema";

interface TestResult {
  test: string;
  status: "success" | "error" | "pending";
  message: string;
  data?: any;
}

export default function DatabaseTest() {
  const [results, setResults] = useState<TestResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addResult = (
    test: string,
    status: "success" | "error" | "pending",
    message: string,
    data?: any
  ) => {
    setResults((prev) => [...prev, { test, status, message, data }]);
  };

  const clearResults = () => {
    setResults([]);
  };

  const testDatabaseConnection = async () => {
    try {
      console.log("Testing database connection...");
      console.log("Platform:", Platform.OS);
      console.log("DB object:", db);
      console.log("Users table object:", users);

      // Test basic connection by querying a simple table
      const result = await db.select().from(users).limit(1);
      console.log("Query result:", result);

      addResult(
        "Database Connection",
        "success",
        "Successfully connected to database"
      );
    } catch (error) {
      console.error("Database connection error:", error);
      console.error("Error stack:", (error as Error).stack);
      addResult("Database Connection", "error", `Connection failed: ${error}`);
    }
  };

  const testInsertUser = async () => {
    try {
      console.log("Testing insert user...");
      console.log("Users table object:", users);

      const newUser = await db
        .insert(users)
        .values({
          name: "Test User",
          email: "test@example.com",
        })
        .returning();

      console.log("Insert user result:", newUser);
      addResult(
        "Insert User",
        "success",
        "User inserted successfully",
        newUser[0]
      );
    } catch (error) {
      console.error("Insert user error:", error);
      console.error("Error stack:", (error as Error).stack);
      addResult("Insert User", "error", `Insert failed: ${error}`);
    }
  };

  const testInsertCategory = async () => {
    try {
      console.log("Testing insert category...");
      console.log("Categories table object:", categories);

      const newCategory = await db
        .insert(categories)
        .values({
          name: "Food",
          color: "#FF6B6B",
        })
        .returning();

      console.log("Insert category result:", newCategory);
      addResult(
        "Insert Category",
        "success",
        "Category inserted successfully",
        newCategory[0]
      );
    } catch (error) {
      console.error("Insert category error:", error);
      addResult("Insert Category", "error", `Insert failed: ${error}`);
    }
  };

  const testQueryUsers = async () => {
    try {
      console.log("Querying users...");
      const allUsers = await db.select().from(users);
      console.log("Users query result:", allUsers);
      addResult(
        "Query Users",
        "success",
        `Found ${allUsers.length} users`,
        allUsers
      );
    } catch (error) {
      console.error("Query users error:", error);
      addResult("Query Users", "error", `Query failed: ${error}`);
    }
  };

  const testQueryCategories = async () => {
    try {
      const allCategories = await db.select().from(categories);
      addResult(
        "Query Categories",
        "success",
        `Found ${allCategories.length} categories`,
        allCategories
      );
    } catch (error) {
      addResult("Query Categories", "error", `Query failed: ${error}`);
    }
  };

  const testInsertTransaction = async () => {
    try {
      // First get a category to reference
      const existingCategories = await db.select().from(categories).limit(1);
      if (existingCategories.length === 0) {
        addResult(
          "Insert Transaction",
          "error",
          "No categories available to reference"
        );
        return;
      }

      const newTransaction = await db
        .insert(transactions)
        .values({
          amount: 2500, // $25.00 in cents
          description: "Test transaction",
          categoryId: existingCategories[0].id,
        })
        .returning();

      addResult(
        "Insert Transaction",
        "success",
        "Transaction inserted successfully",
        newTransaction[0]
      );
    } catch (error) {
      console.error("Insert transaction error:", error);
      addResult("Insert Transaction", "error", `Insert failed: ${error}`);
    }
  };

  const testQueryTransactions = async () => {
    try {
      const allTransactions = await db.select().from(transactions);
      addResult(
        "Query Transactions",
        "success",
        `Found ${allTransactions.length} transactions`,
        allTransactions
      );
    } catch (error) {
      addResult("Query Transactions", "error", `Query failed: ${error}`);
    }
  };

  const runAllTests = async () => {
    setIsLoading(true);
    clearResults();

    // Add a small delay to ensure database is properly initialized
    await new Promise((resolve) => setTimeout(resolve, 100));

    await testDatabaseConnection();
    await testInsertUser();
    await testInsertCategory();
    await testQueryUsers();
    await testQueryCategories();
    await testInsertTransaction();
    await testQueryTransactions();

    setIsLoading(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "success":
        return "#4CAF50";
      case "error":
        return "#F44336";
      case "pending":
        return "#FF9800";
      default:
        return "#666";
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Database Test</Text>

      {Platform.OS === "web" && (
        <View style={styles.warningContainer}>
          <Text style={styles.warningText}>
            ⚠️ Web Platform: Using mock database. For full SQLite functionality,
            test on native platforms (iOS/Android).
          </Text>
        </View>
      )}

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={[styles.button, styles.primaryButton]}
          onPress={runAllTests}
          disabled={isLoading}
        >
          <Text style={styles.buttonText}>
            {isLoading ? "Running Tests..." : "Run All Tests"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, styles.secondaryButton]}
          onPress={clearResults}
        >
          <Text style={styles.buttonText}>Clear Results</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.resultsContainer}>
        {results.map((result, index) => (
          <View key={index} style={styles.resultItem}>
            <View style={styles.resultHeader}>
              <Text style={styles.testName}>{result.test}</Text>
              <View
                style={[
                  styles.statusBadge,
                  { backgroundColor: getStatusColor(result.status) },
                ]}
              >
                <Text style={styles.statusText}>
                  {result.status.toUpperCase()}
                </Text>
              </View>
            </View>
            <Text style={styles.resultMessage}>{result.message}</Text>
            {result.data && (
              <Text style={styles.resultData}>
                {JSON.stringify(result.data, null, 2)}
              </Text>
            )}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#f5f5f5",
  },
  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
    textAlign: "center",
    color: "#333",
  },
  warningContainer: {
    backgroundColor: "#FFF3CD",
    borderColor: "#FFEAA7",
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    marginBottom: 20,
  },
  warningText: {
    color: "#856404",
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  buttonContainer: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 20,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    minWidth: 120,
    alignItems: "center",
  },
  primaryButton: {
    backgroundColor: "#2196F3",
  },
  secondaryButton: {
    backgroundColor: "#757575",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
  resultsContainer: {
    marginTop: 10,
  },
  resultItem: {
    backgroundColor: "white",
    padding: 15,
    marginBottom: 10,
    borderRadius: 8,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 8,
  },
  testName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#333",
    flex: 1,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  statusText: {
    color: "white",
    fontSize: 12,
    fontWeight: "bold",
  },
  resultMessage: {
    fontSize: 14,
    color: "#666",
    marginBottom: 8,
  },
  resultData: {
    fontSize: 12,
    color: "#888",
    fontFamily: "monospace",
    backgroundColor: "#f0f0f0",
    padding: 8,
    borderRadius: 4,
  },
});
