import React, { useState } from "react";
import {
View,
Text,
TextInput,
TouchableOpacity,
StyleSheet,
ActivityIndicator,
} from "react-native";
import { supabase } from "../lib/supabase";
import { PINK } from "../theme";

export default function AuthScreen() {
const [mode, setMode] = useState<"login" | "register">("login");
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [loading, setLoading] = useState(false);
const [message, setMessage] = useState("");
const [isError, setIsError] = useState(false);

const handleSubmit = async () => {
    setMessage("");
    setIsError(false);

    const cleanEmail = email.trim();
    if (!cleanEmail || password.length < 6) {
      setIsError(true);
      setMessage("Isi email valid dan kata sandi minimal 6 karakter.");
      return;
    }

    setLoading(true);
    try {
      if (mode === "register") {
        const { error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
        setMessage("Akun berhasil dibuat! Silakan masuk.");
        setMode("login");
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) throw error;
      }
    } catch (err: any) {
      setIsError(true);
      setMessage(err?.message || "Autentikasi gagal.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>U3 • EXPO</Text>
        </View>
        <Text style={styles.title}>Remindly Pink</Text>
        <Text style={styles.subtitle}>
          {mode === "login"
            ? "Masuk untuk mengelola tugas kuliahmu"
            : "Buat akun baru untuk mulai mencatat tugas"}
        </Text>

        {message ? (
          <View
            style={[
              styles.alert,
              { backgroundColor: isError ? PINK.dangerBg : PINK.successBg },
            ]}
          >
            <Text
              style={{
                color: isError ? PINK.dangerText : PINK.successText,
                fontSize: 13,
              }}
            >
              {message}
            </Text>
          </View>
        ) : null}

        <Text style={styles.label}>Email</Text>
        <TextInput
          style={styles.input}
          placeholder="nama@email.com"
          placeholderTextColor={PINK.muted}
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />

        <Text style={styles.label}>Kata Sandi</Text>
        <TextInput
          style={styles.input}
          placeholder="Minimal 6 karakter"
          placeholderTextColor={PINK.muted}
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <TouchableOpacity
          style={styles.btnPrimary}
          onPress={handleSubmit}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnPrimaryText}>
              {mode === "login" ? "Masuk" : "Daftar Akun"}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchBtn}
          onPress={() => {
            setMessage("");
            setMode(mode === "login" ? "register" : "login");
          }}
        >
          <Text style={styles.switchText}>
            {mode === "login"
              ? "Belum punya akun? Daftar"
              : "Sudah punya akun? Masuk"}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: PINK.bg,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },
  card: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: PINK.card,
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: PINK.border,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: PINK.softPink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    marginBottom: 10,
  },
  badgeText: { color: PINK.primaryDark, fontSize: 11, fontWeight: "700" },
  title: { fontSize: 26, fontWeight: "800", color: PINK.primaryDark },
  subtitle: { color: PINK.muted, marginTop: 4, marginBottom: 18, fontSize: 14 },
  alert: { padding: 12, borderRadius: 12, marginBottom: 14 },
  label: { color: PINK.text, fontWeight: "600", marginBottom: 6, fontSize: 13 },
  input: {
    backgroundColor: PINK.bg,
    borderWidth: 1,
    borderColor: PINK.border,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 14,
    color: PINK.text,
  },
  btnPrimary: {
    backgroundColor: PINK.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 4,
  },
  btnPrimaryText: { color: "#fff", fontWeight: "700", fontSize: 15 },
  switchBtn: { marginTop: 16, alignItems: "center" },
  switchText: { color: PINK.primaryDark, fontWeight: "600", fontSize: 13 },
});
