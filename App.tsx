import { StatusBar } from "expo-status-bar";
import { StyleSheet, Text, View } from "react-native";
import { useEffect } from "react";
import DatabaseTest from "./src/components/DatabaseTest";

export default function App() {
  useEffect(() => {
    console.log("App started successfully");
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Budget Planner</Text>
      <Text style={styles.subtitle}>
        Welcome to your personal budget management app
      </Text>
      <DatabaseTest />
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    lineHeight: 24,
  },
});
