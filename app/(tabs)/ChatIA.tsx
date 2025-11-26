import { OPENAI_API_KEY } from "@env";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Speech from "expo-speech";
import OpenAI from "openai";
import React, { useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { LIMIT_CHAT, getLimitKey } from "../../utils/limits";

const openai = new OpenAI({
  apiKey: OPENAI_API_KEY,
});

type Message = {
  from: "Tú" | "IA";
  text: string;
};

export default function ChatIA() {
  const [text, setText] = useState<string>("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [voiceEnabled, setVoiceEnabled] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);

  const handleSend = async () => {
    if (!text.trim()) return;

    // ==============================
    //      LÍMITE DIARIO CHAT
    // ==============================
    const key = getLimitKey("chat"); // clave única: chat_YYYY-MM-DD
    const used = Number(await AsyncStorage.getItem(key)) || 0;

    if (used >= LIMIT_CHAT) {
      Alert.alert(
        "Límite diario alcanzado",
        `Has usado tus ${LIMIT_CHAT} mensajes gratis de hoy.\n\nActiva IA PRO para mensajes ilimitados.`
      );
      return;
    }

    // Registrar el uso
    await AsyncStorage.setItem(key, String(used + 1));

    const userMessage: Message = { from: "Tú", text };
    setMessages((prev) => [...prev, userMessage]);
    setText("");
    setLoading(true);

    try {
      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content:
              "Eres un asistente amable que responde en español de forma clara y útil.",
          },
          { role: "user", content: userMessage.text },
        ],
      });

      const botReply =
        response.choices[0].message.content || "No pude responder en este momento.";

      const botMessage: Message = { from: "IA", text: botReply };
      setMessages((prev) => [...prev, botMessage]);

      if (voiceEnabled) {
        Speech.speak(botReply, { language: "es-MX" });
      }
    } catch (error) {
      console.log("Error IA:", error);
      Alert.alert("Error", "La IA no está disponible temporalmente.");
    }

    setLoading(false);
  };

  const toggleVoice = () => {
    setVoiceEnabled((prev) => !prev);
    if (voiceEnabled) {
      Speech.stop();
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Chat IA</Text>

      <ScrollView style={styles.chatBox}>
        {messages.map((msg, index) => (
          <Text
            key={index}
            style={msg.from === "Tú" ? styles.userMsg : styles.botMsg}
          >
            {msg.from}: {msg.text}
          </Text>
        ))}
      </ScrollView>

      <TextInput
        style={styles.input}
        placeholder="Escribe tu mensaje..."
        placeholderTextColor="#aaa"
        value={text}
        onChangeText={setText}
        multiline
      />

      <View style={styles.buttonsRow}>
        <TouchableOpacity
          style={[styles.smallBtn, !voiceEnabled && styles.smallBtnOff]}
          onPress={toggleVoice}
        >
          <Text style={styles.smallBtnText}>
            {voiceEnabled ? "Voz: ON" : "Voz: OFF"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.btn, loading && styles.btnDisabled]}
          onPress={handleSend}
          disabled={loading}
        >
          <Text style={styles.btnText}>
            {loading ? "Enviando..." : "Enviar"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000", padding: 20 },
  title: {
    color: "#fff",
    fontSize: 22,
    marginBottom: 15,
    textAlign: "center",
    fontWeight: "bold",
  },
  chatBox: { flex: 1, marginBottom: 10 },
  userMsg: { color: "#4aa7e2", marginVertical: 5, fontSize: 16 },
  botMsg: { color: "#0f0", marginVertical: 5, fontSize: 16 },
  input: {
    backgroundColor: "#222",
    color: "#fff",
    padding: 12,
    borderRadius: 6,
    marginBottom: 10,
    maxHeight: 100,
  },
  buttonsRow: {
    flexDirection: "row",
    gap: 10,
  },
  btn: {
    flex: 1,
    backgroundColor: "#4aa7e2",
    padding: 12,
    borderRadius: 6,
  },
  btnDisabled: {
    opacity: 0.6,
  },
  btnText: {
    textAlign: "center",
    color: "#fff",
    fontWeight: "bold",
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: "#4aa7e2",
    justifyContent: "center",
  },
  smallBtnOff: {
    borderColor: "#666",
  },
  smallBtnText: {
    color: "#fff",
    fontSize: 14,
  },
});