// @ts-nocheck
import { OPENAI_API_KEY } from "@env";
import OpenAI from "openai";
import React, { useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function Imagenes() {
  const [prompt, setPrompt] = useState("");
  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  // Cliente OpenAI
  const client = new OpenAI({
    apiKey: OPENAI_API_KEY,
    dangerouslyAllowBrowser: true,
  });

  const generarImagen = async () => {
    if (!prompt.trim()) return;

    setLoading(true);
    setImage(null);

    try {
      const result = await client.images.generate({
        model: "dall-e-3",
        prompt: prompt,
        size: "1024x1024",
      });

      const url = result.data[0].url;
      setImage(url);

    } catch (error) {
      console.error("Image API Error:", error);
      setImage("fail");
    }

    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Imagen IA 🎨</Text>

      <TextInput
        style={styles.input}
        placeholder="Describe la imagen..."
        placeholderTextColor="#aaa"
        value={prompt}
        onChangeText={setPrompt}
      />

      <TouchableOpacity style={styles.btn} onPress={generarImagen}>
        <Text style={styles.btnText}>Generar Imagen</Text>
      </TouchableOpacity>

      {loading && (
        <ActivityIndicator size="large" color="#0af" style={{ marginTop: 20 }} />
      )}

      {/* Imagen generada */}
      {image && image !== "fail" && (
        <Image source={{ uri: image }} style={styles.image} />
      )}

      {/* Error */}
      {image === "fail" && (
        <Text style={styles.errorTxt}>
          ⚠ No se pudo generar la imagen. Inténtalo más tarde.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
    padding: 15,
  },
  title: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "bold",
    textAlign: "center",
    marginBottom: 15,
  },
  input: {
    backgroundColor: "#222",
    color: "#fff",
    padding: 12,
    borderRadius: 8,
    fontSize: 16,
    marginBottom: 15,
  },
  btn: {
    backgroundColor: "#4a90e2",
    padding: 12,
    borderRadius: 8,
    alignSelf: "center",
    width: "90%",
  },
  btnText: {
    color: "#fff",
    textAlign: "center",
    fontWeight: "bold",
  },
  image: {
    width: "100%",
    height: 300,
    marginTop: 20,
    borderRadius: 8,
  },
  errorTxt: {
    color: "#ff6666",
    textAlign: "center",
    marginTop: 20,
    fontWeight: "bold",
  },
});