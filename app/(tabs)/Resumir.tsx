// @ts-nocheck
import { OPENAI_API_KEY } from '@env';
import OpenAI from "openai";
import { useState } from "react";
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";

export default function Resumir() {
  const [texto, setTexto] = useState("");
  const [resumen, setResumen] = useState("");

  const client = new OpenAI({
    apiKey: OPENAI_API_KEY,
    dangerouslyAllowBrowser: true,
  });

  const resumirTexto = async () => {
    if (!texto.trim()) return;

    try {
      const res = await client.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "Resume el texto en pocas líneas sin perder información importante" },
          { role: "user", content: texto }
        ],
      });

      setResumen(res.choices[0].message.content);

    } catch (error) {
      console.error(error);
      setResumen("❌ Error al resumir el texto.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Resumidor ✍</Text>

      <TextInput
        style={styles.input}
        placeholder="Pega un texto largo aquí..."
        placeholderTextColor="#aaa"
        value={texto}
        onChangeText={setTexto}
        multiline
      />

      <TouchableOpacity style={styles.btn} onPress={resumirTexto}>
        <Text style={styles.btnText}>Resumir</Text>
      </TouchableOpacity>

      <ScrollView style={styles.box}>
        <Text style={styles.result}>
          {resumen || "Resultado del resumen aparecerá aquí..."}
        </Text>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", padding: 15 },
  title: { color: "#fff", fontSize: 22, fontWeight: "bold", marginBottom: 15, textAlign: "center" },
  input: {
    backgroundColor: "#111",
    color: "#fff",
    padding: 12,
    height: 160,
    borderRadius: 8,
    marginBottom: 12,
  },
  btn: {
    backgroundColor: "#0af",
    padding: 14,
    borderRadius: 8,
    marginBottom: 15,
  },
  btnText: { color: "#fff", fontSize: 16, fontWeight: "bold", textAlign: "center" },
  box: {
    backgroundColor: "#111",
    padding: 12,
    borderRadius: 8,
    flex: 1,
  },
  result: { color: "#0f0", fontSize: 16 },
});