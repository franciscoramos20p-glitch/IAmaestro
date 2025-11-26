import { Audio } from "expo-av";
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

// IMPORTAR API KEY
import { OPENAI_API_KEY } from "@/constants/api";

// IMPORTAR SELECTOR DE IDIOMAS
import LanguageSelector from "../components/LanguageSelector";

export default function Traductor() {
  const [text, setText] = useState("");
  const [translated, setTranslated] = useState("");
  const [targetLang, setTargetLang] = useState("en");
  const [loading, setLoading] = useState(false);
  const [recording, setRecording] = useState<Audio.Recording | null>(null);

  // ==============================
  // INICIAR GRABACIÓN
  // ==============================
  const startRecording = async () => {
    try {
      console.log("Pidiendo permisos...");
      await Audio.requestPermissionsAsync();

      console.log("Configurando grabadora...");
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      console.log("Iniciando grabación...");
      const rec = new Audio.Recording();
      await rec.prepareToRecordAsync(
        Audio.RecordingOptionsPresets.HIGH_QUALITY
      );
      await rec.startAsync();

      setRecording(rec);
    } catch (error) {
      console.log("Error al iniciar grabación:", error);
    }
  };

  // ==============================
  // DETENER GRABACIÓN
  // ==============================
  const stopRecording = async () => {
    try {
      console.log("Deteniendo grabación...");
      if (!recording) return;

      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();
      console.log("Audio guardado en:", uri);

      setRecording(null);

      if (uri) {
        await processAudio(uri);
      }
    } catch (error) {
      console.log("Error al detener grabación:", error);
    }
  };

  // ==============================
  // PROCESAR AUDIO → WHISPER
  // (SIN readAsStringAsync, SIN Base64, SIN EncodingType)
  // ==============================
  const processAudio = async (uri: string) => {
    try {
      console.log("Procesando audio:", uri);

      // 1. Crear FormData con el archivo directamente (FORMA CORRECTA EN RN)
      const formData = new FormData();
      formData.append(
        "file",
        {
          uri,
          // en Android casi siempre será m4a (puedes ajustar si ves otro type en el log)
          type: "audio/m4a",
          name: "audio.m4a",
        } as any
      );
      formData.append("model", "whisper-1");

      // 2. Enviar a Whisper
      const response = await fetch(
        "https://api.openai.com/v1/audio/transcriptions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${OPENAI_API_KEY}`,
          },
          body: formData,
        }
      );

      const result = await response.json();
      console.log("WHISPER RESULT:", result);

      if (result.text) {
        setText(result.text);
      } else {
        Alert.alert("Error", "No se pudo convertir el audio.");
      }
    } catch (error) {
      console.log("Error procesando audio:", error);
      Alert.alert("Error", "No se pudo convertir el audio a texto.");
    }
  };

  // ==============================
  // TRADUCIR TEXTO
  // ==============================
  const translateText = async () => {
    if (!text.trim()) {
      Alert.alert("Error", "Escribe o graba algo primero.");
      return;
    }

    try {
      setLoading(true);

      const prompt = `Traduce al idioma ${targetLang}: ${text}`;

      const response = await fetch(
        "https://api.openai.com/v1/chat/completions",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${OPENAI_API_KEY}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "gpt-3.5-turbo",
            messages: [{ role: "user", content: prompt }],
          }),
        }
      );

      const res = await response.json();
      const output = res.choices?.[0]?.message?.content || "";
      setTranslated(output);
    } catch (e) {
      console.log("Error al traducir:", e);
      Alert.alert("Error", "No se pudo traducir");
    }

    setLoading(false);
  };

  // ==============================
  // UI
  // ==============================
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.label}>Idioma destino:</Text>

      <LanguageSelector onSelect={setTargetLang} />

      <TextInput
        style={styles.input}
        multiline
        placeholder="Escribe o habla algo..."
        placeholderTextColor="#777"
        value={text}
        onChangeText={setText}
      />

      <TouchableOpacity
        style={styles.micBtn}
        onPress={recording ? stopRecording : startRecording}
      >
        <Text style={styles.micText}>
          {recording ? "Detener 🔴" : "Hablar 🎤"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.translateBtn} onPress={translateText}>
        <Text style={styles.translateText}>
          {loading ? "Traduciendo..." : "Traducir"}
        </Text>
      </TouchableOpacity>

      {translated !== "" && (
        <View style={styles.outputBox}>
          <Text style={styles.output}>{translated}</Text>
        </View>
      )}
    </ScrollView>
  );
}

// ==============================
// ESTILOS
// ==============================
const styles = StyleSheet.create({
  container: {
    padding: 20,
  },
  label: {
    color: "#fff",
    fontSize: 18,
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#111",
    color: "#fff",
    padding: 15,
    borderRadius: 10,
    minHeight: 120,
    marginBottom: 20,
  },
  micBtn: {
    backgroundColor: "#222",
    padding: 15,
    borderRadius: 10,
    marginBottom: 20,
  },
  micText: {
    textAlign: "center",
    color: "#fff",
    fontSize: 16,
  },
  translateBtn: {
    backgroundColor: "#3366ff",
    padding: 15,
    borderRadius: 10,
  },
  translateText: {
    color: "#fff",
    textAlign: "center",
    fontSize: 16,
  },
  outputBox: {
    backgroundColor: "#000",
    padding: 20,
    borderRadius: 10,
    marginTop: 20,
  },
  output: {
    color: "#00ff99",
    fontSize: 18,
  },
});