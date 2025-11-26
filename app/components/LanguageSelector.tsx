import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";

export const LANGUAGES = [
  { code: "en", label: "Inglés", flag: "🇺🇸" },
  { code: "es", label: "Español", flag: "🇪🇸" },
  { code: "pt", label: "Portugués", flag: "🇵🇹" },
  { code: "fr", label: "Francés", flag: "🇫🇷" },
  { code: "de", label: "Alemán", flag: "🇩🇪" },
  { code: "it", label: "Italiano", flag: "🇮🇹" },
  { code: "ja", label: "Japonés", flag: "🇯🇵" },
];

export default function LanguageSelector({ selected, onSelect }: any) {
  return (
    <View style={styles.container}>
      {LANGUAGES.map((lang) => (
        <TouchableOpacity
          key={lang.code}
          style={[
            styles.item,
            selected === lang.code && styles.selectedItem,
          ]}
          onPress={() => onSelect(lang.code)}
        >
          <Text style={styles.flag}>{lang.flag}</Text>
          <Text style={styles.label}>{lang.label}</Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    marginVertical: 10,
  },
  item: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#1e1e1e",
    padding: 10,
    borderRadius: 8,
    margin: 5,
  },
  selectedItem: {
    backgroundColor: "#007AFF",
  },
  flag: {
    fontSize: 22,
    marginRight: 8,
  },
  label: {
    color: "white",
    fontSize: 16,
  },
});