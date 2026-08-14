import React from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

export function RegisterScreen() {
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>Daftar</Text>
      <TextInput placeholder="Nama" placeholderTextColor="#9ca3af" style={styles.input} />
      <TextInput placeholder="Email" placeholderTextColor="#9ca3af" style={styles.input} />
      <TextInput placeholder="Password" placeholderTextColor="#9ca3af" secureTextEntry style={styles.input} />
      <TouchableOpacity style={styles.button} onPress={() => navigation.navigate('Home' as never)}>
        <Text style={styles.buttonText}>Buat Akun</Text>
      </TouchableOpacity>
      <TouchableOpacity onPress={() => navigation.navigate('Login' as never)}>
        <Text style={styles.link}>Sudah punya akun? Masuk</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:16, backgroundColor:'#0b0d1e' },
  heading: { color:'#fff', fontSize:28, fontWeight:'800', marginBottom:18 },
  input: { backgroundColor:'#0f1724', color:'#fff', padding:12, borderRadius:10, marginBottom:12 },
  button: { backgroundColor:'#f59e0b', padding:12, borderRadius:10, alignItems:'center', marginTop:6 },
  buttonText: { color:'#081130', fontWeight:'800' },
  link: { color:'#9ca3af', marginTop:12 }
});

export default RegisterScreen;
